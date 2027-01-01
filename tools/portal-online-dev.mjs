#!/usr/bin/env node

/**
 * Online development surface: `pnpm prod` (APP_ONLINE_DEV_SPEC.md,
 * PNPM_SCRIPT_SPEC.md section 3.1).
 *
 * `prod` runs the local, live-reloading PC renderer of this repository against
 * the ALREADY DEPLOYED `cloud.production` environment. It starts only client
 * dev tooling: no API gateway, worker, database, migration, or seed process,
 * and it never builds, packages, or deploys anything.
 *
 * The lifecycle is pinned: deploymentProfile=cloud, environment=production.
 * The brand/API edge is selected by the explicit OEM domain (`--oem-domain` or
 * `SDKWORK_OEM_DOMAIN`, never the catalog default). The selected binding's
 * `environments.production.apiBaseUrl` must appear in the declared
 * `cloud.production` online-dev allow-list.
 *
 * Browser transport (`APP_ONLINE_DEV_SPEC.md` section 4):
 *   - default: cloud style - the local runtime document points every SDK base
 *     at the selected deployed edge, exactly like the deployed cloud client.
 *     The edge must allow the workstation origin in its local debug CORS
 *     policy; this session reports a missing allowance, it never widens it.
 *   - `--same-origin-fanout`: explicit fallback - the browser keeps the
 *     renderer origin and the Vite dev server fans the canonical API prefixes
 *     out to the edge (`SDKWORK_DEV_API_PROXY_TARGET`).
 *
 * Usage:
 *   pnpm prod -- --oem-domain birdcoder.com
 *   pnpm prod -- --oem-domain birdcoder.com --same-origin-fanout
 *   pnpm prod -- --oem-domain birdcoder.com --dry-run
 *   pnpm stop
 */

import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import {
  assertApplicationAccessToken,
  isApplicationAccessTokenPendingAppId,
} from '../../sdkwork-specs/tools/app-access-token.mjs';
import { resolveSelectedOem } from '../../sdkwork-specs/tools/oem-binding.mjs';
import { assertOemSurfaceConfigFile } from '../../sdkwork-specs/tools/oem-surface-config.mjs';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The one lifecycle profile `prod` may select. */
export const ONLINE_PROFILE_ID = 'cloud.production';
export const ONLINE_DEPLOYMENT_PROFILE = 'cloud';
export const ONLINE_ENVIRONMENT = 'production';

/** Declared edge carriers of the `cloud.production` topology profile. */
export const EDGE_ORIGIN_ENV = 'SDKWORK_BIRDCODER2_PORTAL_WEB_DEV_API_PROXY_TARGET';
export const EDGE_ORIGIN_LIST_ENV = 'SDKWORK_BIRDCODER2_PORTAL_WEB_DEV_API_PROXY_TARGETS';
export const INTERNAL_DEV_PORT_ENV = 'SDKWORK_BIRDCODER2_PORTAL_INTERNAL_DEV_PORT';

/** Dev-server fan-out carrier consumed by the app Vite config. */
export const DEV_API_PROXY_TARGET_ENV = 'SDKWORK_DEV_API_PROXY_TARGET';

/** Online-dev transport markers consumed by the app Vite config. */
export const ONLINE_DEV_API_ORIGIN_ENV = 'SDKWORK_ONLINE_DEV_API_ORIGIN';
export const ONLINE_DEV_SAME_ORIGIN_FANOUT_ENV = 'SDKWORK_ONLINE_DEV_SAME_ORIGIN_FANOUT';
export const ONLINE_DEV_OEM_KEY_ENV = 'SDKWORK_ONLINE_DEV_OEM_KEY';
export const ONLINE_DEV_OEM_SHA_ENV = 'SDKWORK_ONLINE_DEV_OEM_BINDING_SHA256';
export const ONLINE_DEV_BRAND_NAME_ENV = 'SDKWORK_ONLINE_DEV_BRAND_NAME';

/** Runtime surfaces `--architecture` can select. This repository ships one PC renderer. */
export const ONLINE_DEV_SURFACES = Object.freeze({
  pc: Object.freeze({
    id: 'pc',
    label: 'PC',
    kind: 'vite',
    appRoot: 'apps/sdkwork-birdcoder2-portal-pc',
    portEnv: INTERNAL_DEV_PORT_ENV,
    defaultPort: 5192,
  }),
});

export const DEV_API_PROXY_PREFIXES = Object.freeze([
  '/app/v3/api',
  '/backend/v3/api',
  '/v1',
  '/healthz',
  '/readyz',
  '/livez',
]);

const SESSION_HEARTBEAT_MS = 2_000;
const SESSION_STALE_MS = 15_000;
const HEALTH_TIMEOUT_MS = 5_000;
const CATALOG_APP_KEY = 'sdkwork-birdcoder2-portal-pc';
const HOSTED_EDGE_PATTERN = /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/u;

function fail(message) {
  throw new Error(message);
}

function trim(value) {
  return String(value ?? '').trim();
}

/**
 * Normalize an online-dev edge. `APP_ONLINE_DEV_SPEC.md` section 3: a
 * declared edge is a domain-only HTTPS origin - no port, credentials, path,
 * query, or fragment, and never loopback.
 */
export function normalizeDevEdgeOrigin(raw, label = 'edge') {
  const value = trim(raw);
  if (!value) {
    fail(`${label} is empty.`);
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    fail(`${label} must be an absolute HTTPS origin, got ${JSON.stringify(value)}.`);
  }
  if (parsed.protocol !== 'https:') {
    fail(`${label} must use HTTPS, got ${JSON.stringify(value)}.`);
  }
  if (parsed.port !== '' || parsed.username !== '' || parsed.password !== '') {
    fail(`${label} must not carry a port or credentials, got ${JSON.stringify(value)}.`);
  }
  if (parsed.pathname !== '/' || parsed.search !== '' || parsed.hash !== '') {
    fail(`${label} must be an origin without path, query, or fragment, got ${JSON.stringify(value)}.`);
  }
  if (!HOSTED_EDGE_PATTERN.test(parsed.origin)) {
    fail(`${label} must be a deployed domain-only HTTPS origin, got ${JSON.stringify(value)}.`);
  }
  return parsed.origin;
}

export function parseEnvFile(filePath) {
  const values = {};
  const source = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/u, '');
  for (const rawLine of source.split(/\r?\n/u)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }
    const separator = line.indexOf('=');
    if (separator <= 0) {
      continue;
    }
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (
      value.length >= 2
      && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

/** Read the resolved `cloud.production` topology profile. */
export function readOnlineProfileEnv(repoRoot = REPO_ROOT) {
  const filePath = path.join(repoRoot, 'etc', 'topology', `${ONLINE_PROFILE_ID}.env`);
  if (!fs.existsSync(filePath)) {
    fail(`the ${ONLINE_PROFILE_ID} topology profile is missing: ${filePath}`);
  }
  return parseEnvFile(filePath);
}

/**
 * Read the edges the selected profile declares.
 *
 * @returns {{ primary: string, allowed: ReadonlyArray<string> }}
 */
export function resolveDeclaredDevEdges(profileEnv) {
  const primaryRaw = profileEnv[EDGE_ORIGIN_ENV];
  if (!trim(primaryRaw)) {
    fail(
      `the ${ONLINE_PROFILE_ID} profile must declare ${EDGE_ORIGIN_ENV}; `
      + 'author it in etc/topology/overrides/cloud.production.env.',
    );
  }
  const primary = normalizeDevEdgeOrigin(primaryRaw, EDGE_ORIGIN_ENV);
  const listRaw = profileEnv[EDGE_ORIGIN_LIST_ENV];
  if (!trim(listRaw)) {
    fail(
      `the ${ONLINE_PROFILE_ID} profile must declare ${EDGE_ORIGIN_LIST_ENV} as the edge allow-list.`,
    );
  }
  const allowed = [...new Set(
    listRaw.split(',').map((entry) => entry.trim()).filter(Boolean)
      .map((entry) => normalizeDevEdgeOrigin(entry, EDGE_ORIGIN_LIST_ENV)),
  )];
  if (!allowed.includes(primary)) {
    fail(`${EDGE_ORIGIN_ENV} (${primary}) must be part of ${EDGE_ORIGIN_LIST_ENV}.`);
  }
  return { primary, allowed };
}

/**
 * Select the one edge of the session.
 *
 * The explicitly selected OEM binding owns the deployed production edge
 * (`environments.production.apiBaseUrl`); the `cloud.production` allow-list
 * must declare it. The declared primary is the repository's reference edge
 * and always part of that allow-list.
 */
export function selectOnlineDevEdge({ oemDomain, declared, repoRoot = REPO_ROOT }) {
  const domain = trim(oemDomain);
  if (!domain) {
    fail(
      'an OEM domain is required: pass --oem-domain <domain> or set SDKWORK_OEM_DOMAIN '
      + `(for example birdcoder.com). ${EDGE_ORIGIN_ENV} is never selected by a catalog default.`,
    );
  }
  const selectedOem = resolveSelectedOem({ rootDir: repoRoot, domain });
  if (!selectedOem) {
    fail(`no OEM binding resolves for ${domain}.`);
  }
  const edgeRaw = selectedOem.binding?.environments?.[ONLINE_ENVIRONMENT]?.apiBaseUrl;
  if (!trim(edgeRaw)) {
    fail(`OEM ${selectedOem.key} does not declare environments.${ONLINE_ENVIRONMENT}.apiBaseUrl.`);
  }
  const edgeOrigin = normalizeDevEdgeOrigin(
    edgeRaw,
    `OEM ${selectedOem.key} environments.${ONLINE_ENVIRONMENT}.apiBaseUrl`,
  );
  if (!declared.allowed.includes(edgeOrigin)) {
    fail(
      `the production edge of OEM ${selectedOem.key} (${edgeOrigin}) is not declared in `
      + `${EDGE_ORIGIN_LIST_ENV} (${declared.allowed.join(', ')}).`,
    );
  }
  return {
    key: selectedOem.key,
    domain,
    edgeOrigin,
    digest: selectedOem.digest,
    brandName: selectedOem.binding?.brand?.displayName ?? selectedOem.key,
  };
}

export function parseDevPort(raw, label = 'port') {
  const text = trim(raw);
  if (!/^[0-9]+$/u.test(text)) {
    fail(`${label} must be an integer TCP port between 1 and 65535, got ${JSON.stringify(raw)}.`);
  }
  const port = Number(text);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    fail(`${label} must be an integer TCP port between 1 and 65535, got ${JSON.stringify(raw)}.`);
  }
  return port;
}

/** Resolve the selected runtime target ids in stable order. */
export function resolveSelectedSurfaces(architecture) {
  const requested = trim(architecture) || 'all';
  const supported = Object.keys(ONLINE_DEV_SURFACES);
  const ids = requested === 'all'
    ? supported
    : [...new Set(requested.split(',').map((entry) => entry.trim()).filter(Boolean))];
  if (ids.length === 0) {
    fail(`--architecture must name a runtime target; supported: ${supported.join(', ')}.`);
  }
  const unknown = ids.filter((id) => !Object.hasOwn(ONLINE_DEV_SURFACES, id));
  if (unknown.length > 0) {
    fail(`unknown runtime target(s) ${unknown.join(', ')}; supported: ${supported.join(', ')}.`);
  }
  return [...ids].sort().map((id) => ONLINE_DEV_SURFACES[id]);
}

/** Parse the `prod` CLI. */
export function parseProdArgs(argv) {
  // `pnpm prod -- --dry-run` may forward the separator itself because the
  // script is a direct `node` invocation, not a `pnpm run` delegation.
  const args = argv.filter((token) => token !== '--');
  const { values } = parseArgs({
    args,
    options: {
      architecture: { type: 'string' },
      'api-origin': { type: 'string' },
      'browser-api-origin': { type: 'string' },
      'same-origin-fanout': { type: 'boolean', default: false },
      port: { type: 'string' },
      'deployment-profile': { type: 'string', default: ONLINE_DEPLOYMENT_PROFILE },
      environment: { type: 'string', default: ONLINE_ENVIRONMENT },
      'oem-domain': { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      'allow-unreachable': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
  });
  if (values.help) {
    return { help: true };
  }
  if (values['deployment-profile'] !== ONLINE_DEPLOYMENT_PROFILE) {
    fail(
      `prod is pinned to deployment profile ${ONLINE_DEPLOYMENT_PROFILE}; `
      + 'use `pnpm dev` or `pnpm dev:cloud` for other profiles.',
    );
  }
  if (values.environment !== ONLINE_ENVIRONMENT) {
    fail(
      `prod is pinned to environment ${ONLINE_ENVIRONMENT}; `
      + 'use `pnpm dev` or `pnpm dev:cloud` for other lifecycles.',
    );
  }
  const port = values.port === undefined ? undefined : parseDevPort(values.port, '--port');
  return {
    architecture: values.architecture,
    'api-origin': values['api-origin'],
    'browser-api-origin': values['browser-api-origin'],
    'same-origin-fanout': values['same-origin-fanout'],
    port,
    'oem-domain': values['oem-domain'],
    'dry-run': values['dry-run'],
    'allow-unreachable': values['allow-unreachable'],
  };
}

/**
 * The renderer process environment. It pins the cloud.production identity so
 * an ambient shell value (for example SDKWORK_DEPLOYMENT_PROFILE=standalone)
 * can never leak into the session.
 */
export function createOnlineRendererEnv({
  edgeOrigin,
  oemDomain,
  oemKey,
  oemBindingSha256,
  oemBrandName,
  sameOriginFanout = false,
}) {
  const env = {
    SDKWORK_DEPLOYMENT_PROFILE: ONLINE_DEPLOYMENT_PROFILE,
    SDKWORK_ENVIRONMENT: ONLINE_ENVIRONMENT,
    SDKWORK_PROFILE_ID: ONLINE_PROFILE_ID,
    SDKWORK_BIRDCODER2_PORTAL_DEPLOYMENT_PROFILE: ONLINE_DEPLOYMENT_PROFILE,
    SDKWORK_BIRDCODER2_PORTAL_ENVIRONMENT: ONLINE_ENVIRONMENT,
    SDKWORK_BIRDCODER2_PORTAL_PROFILE_ID: ONLINE_PROFILE_ID,
    SDKWORK_BIRDCODER2_PORTAL_RUNTIME_TARGET: 'browser',
    VITE_SDKWORK_DEPLOYMENT_PROFILE: ONLINE_DEPLOYMENT_PROFILE,
    VITE_SDKWORK_ENVIRONMENT: ONLINE_ENVIRONMENT,
    VITE_SDKWORK_PROFILE_ID: ONLINE_PROFILE_ID,
    VITE_SDKWORK_RUNTIME_TARGET: 'browser',
    SDKWORK_OEM_DOMAIN: oemDomain,
    [ONLINE_DEV_OEM_KEY_ENV]: oemKey,
    [ONLINE_DEV_OEM_SHA_ENV]: oemBindingSha256,
    [ONLINE_DEV_BRAND_NAME_ENV]: oemBrandName,
    [ONLINE_DEV_API_ORIGIN_ENV]: edgeOrigin,
    [ONLINE_DEV_SAME_ORIGIN_FANOUT_ENV]: sameOriginFanout ? 'true' : 'false',
    // Never inherit a stale proxy target from another session.
    [DEV_API_PROXY_TARGET_ENV]: sameOriginFanout ? edgeOrigin : '',
  };
  return env;
}

function resolveViteBin(appRootRepoRelative) {
  const candidates = [
    path.join(REPO_ROOT, appRootRepoRelative, 'node_modules', 'vite', 'bin', 'vite.js'),
    path.join(REPO_ROOT, 'node_modules', 'vite', 'bin', 'vite.js'),
  ];
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    fail(`Vite is not installed for ${appRootRepoRelative}; run \`pnpm install\` before \`pnpm prod\`.`);
  }
  return found;
}

/**
 * Build the resolved plan (one entry per selected runtime target).
 * Exported so the contract test can pin the injected keys and base URL.
 */
export function buildOnlineDevPlan({
  surfaces,
  ports,
  edgeOrigin,
  oemDomain,
  oemKey,
  oemBindingSha256,
  oemBrandName,
  sameOriginFanout = false,
  credentialTokenSource = 'committed-profile',
}) {
  return surfaces.map((surface) => {
    const port = ports[surface.id];
    if (!Number.isSafeInteger(port)) {
      fail(`${surface.portEnv} is required to plan the ${surface.id} surface.`);
    }
    const rendererOrigin = `http://127.0.0.1:${port}`;
    const baseUrl = sameOriginFanout ? rendererOrigin : edgeOrigin;
    const env = createOnlineRendererEnv({
      edgeOrigin,
      oemDomain,
      oemKey,
      oemBindingSha256,
      oemBrandName,
      sameOriginFanout,
    });
    const viteBin = resolveViteBin(surface.appRoot);
    return {
      surface,
      kind: surface.kind,
      appRoot: surface.appRoot,
      port,
      rendererOrigin,
      baseUrl,
      mode: sameOriginFanout ? 'same-origin-dev-server-fan-out' : 'cloud-edge-base',
      credentialTokenSource,
      env,
      envKeys: Object.keys(env).sort(),
      runner: {
        command: process.execPath,
        args: [
          viteBin,
          '--host', '127.0.0.1',
          '--port', String(port),
          '--strictPort',
          '--mode', ONLINE_PROFILE_ID,
        ],
      },
    };
  });
}

/** Resolve the whole online dev session from parsed options and the profile. */
export function resolveProdSession({
  options,
  profileEnv,
  env = process.env,
  oemDomain,
  repoRoot = REPO_ROOT,
}) {
  const declared = resolveDeclaredDevEdges(profileEnv);
  const selectedEdge = selectOnlineDevEdge({ oemDomain, declared, repoRoot });
  for (const [flag, value] of [
    ['--api-origin', options['api-origin']],
    ['--browser-api-origin', options['browser-api-origin']],
  ]) {
    if (value === undefined) {
      continue;
    }
    const confirmed = normalizeDevEdgeOrigin(value, flag);
    if (confirmed !== selectedEdge.edgeOrigin) {
      fail(
        `${flag} ${confirmed} cannot repoint the session: the selected OEM binding `
        + `(${selectedEdge.key}) declares ${selectedEdge.edgeOrigin}.`,
      );
    }
  }
  const surfaces = resolveSelectedSurfaces(options.architecture);
  if (options.port !== undefined && surfaces.length > 1) {
    fail(
      '--port applies to exactly one browser surface; select one of '
      + `${surfaces.map((surface) => surface.id).join(', ')} with --architecture.`,
    );
  }
  const ports = {};
  for (const surface of surfaces) {
    ports[surface.id] = options.port !== undefined
      ? options.port
      : parseDevPort(
        trim(env[surface.portEnv]) || trim(profileEnv[surface.portEnv]) || String(surface.defaultPort),
        surface.portEnv,
      );
  }
  const credentialTokenSource = trim(env.SDKWORK_ACCESS_TOKEN) ? 'process-env' : 'committed-profile';
  const plan = buildOnlineDevPlan({
    surfaces,
    ports,
    edgeOrigin: selectedEdge.edgeOrigin,
    oemDomain: selectedEdge.domain,
    oemKey: selectedEdge.key,
    oemBindingSha256: selectedEdge.digest,
    oemBrandName: selectedEdge.brandName,
    sameOriginFanout: options['same-origin-fanout'],
    credentialTokenSource,
  });
  const warnings = [];
  if (options['same-origin-fanout']) {
    warnings.push(
      '--same-origin-fanout keeps the renderer origin as the API base and fans the API prefixes out through '
      + 'the local dev server. It is the explicit fallback, not the cloud-style surface: the deployed edge '
      + 'must still accept the dev-server proxy.',
    );
  }
  return {
    options,
    oemDomain: selectedEdge.domain,
    oemKey: selectedEdge.key,
    declared,
    edgeOrigin: selectedEdge.edgeOrigin,
    surfaces,
    ports,
    plan,
    warnings,
  };
}

/** Format the resolved plan; this text is the verification artifact of the spec. */
export function formatPlan(session) {
  const { edgeOrigin, declared, options, plan } = session;
  const lines = [];
  lines.push(
    `profile   ${ONLINE_PROFILE_ID} (deploymentProfile=${ONLINE_DEPLOYMENT_PROFILE}, `
    + `environment=${ONLINE_ENVIRONMENT})`,
  );
  lines.push(`oem       ${session.oemDomain} (${session.oemKey})`);
  lines.push(
    `edge      ${edgeOrigin} (selected from the OEM binding, allow-list ${declared.allowed.join(', ')})`,
  );
  lines.push(
    options['same-origin-fanout']
      ? 'mode      same-origin-dev-server-fan-out (renderer-origin bases, dev-server proxy to the edge)'
      : 'mode      cloud-edge-base (local document, API calls target the deployed edge)',
  );
  for (const entry of plan) {
    lines.push('');
    lines.push(`surface   ${entry.surface.id} (${entry.surface.label}) kind=${entry.kind} appRoot=${entry.appRoot}`);
    lines.push(`  renderer ${entry.rendererOrigin}`);
    lines.push(`  base     ${entry.baseUrl}`);
    lines.push(`  token    public application access token from ${entry.credentialTokenSource}`);
    lines.push(`  runner   ${[entry.runner.command, ...entry.runner.args].join(' ')}`);
    for (const key of entry.envKeys) {
      lines.push(`  env      ${key}=${entry.env[key]}`);
    }
  }
  return lines;
}

/** Probe `/healthz` of the selected edge; fail closed unless explicitly allowed. */
export async function assertEdgeReachable(edgeOrigin, { allowUnreachable = false, timeoutMs = HEALTH_TIMEOUT_MS } = {}) {
  const url = `${edgeOrigin}/healthz`;
  let detail;
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.ok) {
      return { reachable: true, status: response.status };
    }
    detail = `HTTP ${response.status}`;
  } catch (error) {
    detail = error instanceof Error ? error.message : String(error);
  }
  if (allowUnreachable) {
    return { reachable: false, status: 0, detail, tolerated: true };
  }
  fail(
    `the selected edge ${url} is not reachable (${detail}). \`pnpm prod\` never falls back to a local stack; `
    + 'fix connectivity, or pass --allow-unreachable for offline diagnosis.',
  );
}

/**
 * Probe the cloud-style CORS allowance for one local renderer origin.
 * A missing allowance is reported, never repaired.
 */
export async function probeCloudStyleCors({ edgeOrigin, rendererOrigin, timeoutMs = HEALTH_TIMEOUT_MS }) {
  const url = `${edgeOrigin}/app/v3/api/system/app/runtime?app_id=${encodeURIComponent(CATALOG_APP_KEY)}`;
  try {
    const response = await fetch(url, {
      method: 'OPTIONS',
      redirect: 'follow',
      headers: {
        Origin: rendererOrigin,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization,access-token,content-type',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const allowOrigin = response.headers.get('access-control-allow-origin') ?? '';
    const allowed = allowOrigin === rendererOrigin || allowOrigin === '*';
    return {
      allowed,
      detail: allowed
        ? `HTTP ${response.status}`
        : `HTTP ${response.status} without Access-Control-Allow-Origin for ${rendererOrigin}`,
    };
  } catch (error) {
    return {
      allowed: false,
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Session registry (`pnpm stop` scope)                                       */
/* -------------------------------------------------------------------------- */

function existingAbsoluteDirectory(value) {
  const normalized = trim(value);
  if (!normalized || !path.isAbsolute(normalized)) {
    return null;
  }
  try {
    return fs.statSync(normalized).isDirectory() ? path.resolve(normalized) : null;
  } catch {
    return null;
  }
}

function repositoryRuntimeStateKey(repoRoot) {
  const real = fs.realpathSync.native(path.resolve(repoRoot));
  const canonical = process.platform === 'win32' ? real.toLowerCase() : real;
  return createHash('sha256').update(canonical).digest('hex').slice(0, 24);
}

function runtimeBaseDirectory() {
  const runnerTemp = existingAbsoluteDirectory(process.env.RUNNER_TEMP);
  if (runnerTemp) {
    return runnerTemp;
  }
  if (process.platform !== 'win32') {
    const xdgRuntime = existingAbsoluteDirectory(process.env.XDG_RUNTIME_DIR);
    if (xdgRuntime) {
      return xdgRuntime;
    }
  }
  const fallback = existingAbsoluteDirectory(os.tmpdir());
  if (!fallback) {
    fail('an existing absolute OS temporary directory is required for the development session registry.');
  }
  return fallback;
}

/**
 * The shared development-session registry path (`owner: sdkwork-app`), the
 * same file the canonical `sdkwork-app stop` reads.
 */
export function developmentSessionPath(repoRoot = REPO_ROOT) {
  return path.join(
    runtimeBaseDirectory(),
    'sdkwork',
    'sdkwork-app',
    repositoryRuntimeStateKey(repoRoot),
    'development-session.json',
  );
}

export function readRecordedSession(repoRoot = REPO_ROOT) {
  const sessionPath = developmentSessionPath(repoRoot);
  if (!fs.existsSync(sessionPath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(sessionPath, 'utf8'));
  } catch {
    return null;
  }
}

function writeRecordedSession(repoRoot, session) {
  const sessionPath = developmentSessionPath(repoRoot);
  const directory = path.dirname(sessionPath);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporaryPath = path.join(
    directory,
    `.${path.basename(sessionPath)}.${process.pid}.${randomUUID()}.tmp`,
  );
  try {
    fs.writeFileSync(
      temporaryPath,
      `${JSON.stringify({ ...session, heartbeatAt: new Date().toISOString() }, null, 2)}\n`,
      { encoding: 'utf8', flag: 'wx', mode: 0o600 },
    );
    fs.renameSync(temporaryPath, sessionPath);
  } finally {
    if (fs.existsSync(temporaryPath)) {
      fs.rmSync(temporaryPath, { force: true });
    }
  }
}

function clearRecordedSession(repoRoot = REPO_ROOT) {
  const sessionPath = developmentSessionPath(repoRoot);
  if (fs.existsSync(sessionPath)) {
    fs.rmSync(sessionPath, { force: true });
  }
  try {
    fs.rmdirSync(path.dirname(sessionPath));
  } catch (error) {
    if (!['ENOENT', 'ENOTEMPTY'].includes(error.code)) {
      throw error;
    }
  }
}

function processIsAlive(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function sessionIsFresh(session) {
  const heartbeatAt = Date.parse(session?.heartbeatAt ?? '');
  return Number.isFinite(heartbeatAt) && Date.now() - heartbeatAt <= SESSION_STALE_MS;
}

/** Fail closed instead of clobbering a live development session registry. */
export function assertNoLiveSession(repoRoot = REPO_ROOT) {
  const session = readRecordedSession(repoRoot);
  if (!session) {
    return;
  }
  if (sessionIsFresh(session) && processIsAlive(session.supervisorPid)) {
    fail(
      `another development session (pid ${session.supervisorPid}) is already recorded for this repository; `
      + 'run `pnpm stop` before starting `pnpm prod`.',
    );
  }
}

function terminatePidTree(pid) {
  try {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    } else {
      process.kill(pid, 'SIGTERM');
    }
  } catch {
    // The recorded process may already have exited.
  }
}

/** `pnpm stop`: reclaim only the session this repository recorded. */
export function stopRecordedSession(repoRoot = REPO_ROOT) {
  const session = readRecordedSession(repoRoot);
  if (!session) {
    console.log('[stop] no recorded online development session for this repository.');
    return 0;
  }
  const supervisorAlive = processIsAlive(session.supervisorPid);
  if (supervisorAlive) {
    terminatePidTree(session.supervisorPid);
  } else if (sessionIsFresh(session)) {
    for (const pid of Array.isArray(session.childPids) ? session.childPids : []) {
      if (processIsAlive(pid)) {
        terminatePidTree(pid);
      }
    }
  }
  clearRecordedSession(repoRoot);
  console.log(
    `[stop] cleared the recorded online development session `
    + `(supervisor ${session.supervisorPid}, edge ${session.edgeOrigin ?? 'unknown'}).`,
  );
  return 0;
}

function terminateChildren(children) {
  for (const child of children) {
    if (!Number.isSafeInteger(child.pid)) {
      continue;
    }
    terminatePidTree(child.pid);
  }
}

/* -------------------------------------------------------------------------- */
/* OEM build context and entrypoint                                           */
/* -------------------------------------------------------------------------- */

function prepareOemContext(oemDomain) {
  const toolPath = path.resolve(REPO_ROOT, '..', 'sdkwork-specs', 'tools', 'oem-build-context.mjs');
  // Online dev verifies the already materialized carrier set. It is a
  // development surface and must never rewrite tracked canonical carriers.
  const args = [toolPath, '--root', REPO_ROOT, '--oem-domain', oemDomain, '--check'];
  const result = spawnSync(process.execPath, args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (result.status !== 0) {
    const detail = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
    fail(
      `the OEM build context for ${oemDomain} failed`
      + `${detail ? `:\n${detail}` : '.'}`
      + `\nRun \`node ../sdkwork-specs/tools/oem-build-context.mjs --root . --oem-domain ${oemDomain}\` first.`,
    );
  }
}

/** Validate the PC surface's own public application token before serving it. */
export function assertOemPublicApplicationToken(oemDomain) {
  const surfaceId = 'sdkwork-birdcoder2-portal-pc';
  const selectedOem = resolveSelectedOem({ rootDir: REPO_ROOT, domain: oemDomain, env: {} });
  if (!selectedOem) {
    fail(`no OEM binding resolves for ${oemDomain}.`);
  }
  const appId = trim(selectedOem.binding?.surfaces?.[surfaceId]?.deployApplicationId);
  if (!appId || isApplicationAccessTokenPendingAppId(appId)) {
    fail(`OEM ${selectedOem.key} has no provisioned deploy application anchor for ${surfaceId}.`);
  }
  const verified = assertOemSurfaceConfigFile({
    rootDir: REPO_ROOT,
    domain: oemDomain,
    surfaceId,
    profileId: ONLINE_PROFILE_ID,
    format: 'vite',
  });
  const token = trim(parseEnvFile(verified.filePath).SDKWORK_ACCESS_TOKEN);
  if (!token) {
    fail(`OEM surface config ${verified.filePath} is missing SDKWORK_ACCESS_TOKEN.`);
  }
  const environmentBinding = selectedOem.binding?.environments?.[ONLINE_ENVIRONMENT] ?? {};
  const organizationId = trim(environmentBinding.organizationId ?? '0') || '0';
  assertApplicationAccessToken(token, {
    appId,
    tenantId: trim(environmentBinding.tenantId),
    organizationId,
    environment: ONLINE_ENVIRONMENT,
    deploymentProfile: ONLINE_DEPLOYMENT_PROFILE,
    runtimeTarget: 'browser',
    loginScope: organizationId === '0' ? 'TENANT' : 'ORGANIZATION',
    ownershipScope: trim(selectedOem.binding?.tokens?.ownershipScope) || 'TENANT',
  });
}

function printHelp() {
  console.log([
    'Usage: pnpm prod -- [options]',
    '',
    'Runs the local PC renderer against the already deployed cloud.production environment.',
    'The lifecycle is pinned to cloud.production; the OEM domain selects the deployed edge.',
    '',
    'Options:',
    '  --oem-domain <domain>        OEM domain (or set SDKWORK_OEM_DOMAIN); required',
    '  --architecture <id>          runtime target: pc, all (default all)',
    '  --api-origin <https origin>  confirm the selected OEM production edge',
    '  --browser-api-origin <...>   confirm the selected OEM production edge (browser)',
    '  --same-origin-fanout         explicit fallback: renderer-origin bases + Vite proxy',
    '  --port <port>                renderer port (default 5192)',
    '  --dry-run                    print the resolved plan and start nothing',
    '  --allow-unreachable          offline diagnosis; still warns',
    '  --deployment-profile cloud   fixed (must be cloud)',
    '  --environment production     fixed (must be production)',
    '  --stop                       stop the recorded session (same as pnpm stop)',
  ].join('\n'));
}

function mainEntry(argv) {
  return argv.filter((token) => token !== '--').includes('--stop');
}

async function main(argv) {
  if (mainEntry(argv)) {
    return stopRecordedSession();
  }
  const options = parseProdArgs(argv);
  if (options.help) {
    printHelp();
    return 0;
  }

  const oemDomain = trim(options['oem-domain'] ?? process.env.SDKWORK_OEM_DOMAIN).toLowerCase();
  if (!oemDomain) {
    fail(
      'an OEM domain is required: pass --oem-domain <domain> or set SDKWORK_OEM_DOMAIN '
      + '(for example birdcoder.com). The catalog default is never a selector.',
    );
  }

  // Both dry-run and a real session verify the domain-selected context in
  // place. A development command never rewrites canonical carriers.
  prepareOemContext(oemDomain);
  assertOemPublicApplicationToken(oemDomain);

  const profileEnv = readOnlineProfileEnv();
  const recordedDomain = trim(profileEnv.SDKWORK_OEM_DOMAIN).toLowerCase();
  if (recordedDomain && recordedDomain !== oemDomain) {
    fail(
      `the resolved ${ONLINE_PROFILE_ID} profile is materialized for ${recordedDomain}, `
      + `not ${oemDomain}. Run the OEM build-context materializer for ${oemDomain}.`,
    );
  }

  const session = resolveProdSession({ options, profileEnv, env: process.env, oemDomain });
  const lines = formatPlan(session);
  for (const warning of session.warnings) {
    console.warn(`[prod] warning: ${warning}`);
  }
  if (options['dry-run']) {
    console.log('[prod] dry-run: the resolved plan below is the verification artifact; nothing was started.');
    console.log(lines.map((line) => (line ? `[prod] ${line}` : '')).join('\n'));
    return 0;
  }

  assertNoLiveSession();

  const reachability = await assertEdgeReachable(session.edgeOrigin, {
    allowUnreachable: options['allow-unreachable'],
  });
  if (reachability.tolerated) {
    console.warn(
      `[prod] warning: ${session.edgeOrigin}/healthz is unreachable (${reachability.detail}); `
      + 'continuing because --allow-unreachable was passed.',
    );
  }
  if (!options['same-origin-fanout']) {
    for (const entry of session.plan) {
      const result = await probeCloudStyleCors({
        edgeOrigin: session.edgeOrigin,
        rendererOrigin: entry.rendererOrigin,
      });
      if (!result.allowed) {
        console.warn(
          `[prod] warning: ${session.edgeOrigin} does not answer a CORS preflight for ${entry.rendererOrigin} `
          + `(${result.detail}). Cloud-style debugging needs the deployed environment to allow this workstation `
          + 'origin; use --same-origin-fanout when it cannot. This session never widens the deployed policy.',
        );
      }
    }
  }

  console.log(
    `[prod] ${ONLINE_PROFILE_ID} against ${session.edgeOrigin} `
    + '(development surface, not release evidence)',
  );
  for (const line of lines) {
    console.log(`[prod] ${line}`);
  }

  const children = [];
  let shuttingDown = false;
  let heartbeat = null;

  const shutdown = (code) => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    if (heartbeat) {
      clearInterval(heartbeat);
    }
    terminateChildren(children);
    clearRecordedSession();
    process.exit(code);
  };

  for (const entry of session.plan) {
    const child = spawn(entry.runner.command, entry.runner.args, {
      cwd: path.join(REPO_ROOT, entry.appRoot),
      env: { ...process.env, ...entry.env },
      stdio: 'inherit',
      windowsHide: true,
      shell: false,
    });
    children.push(child);
    child.on('error', (error) => {
      console.error(`[prod] ${entry.surface.id}: failed to start (${error.message}).`);
      shutdown(1);
    });
    child.on('exit', (code, signal) => {
      if (shuttingDown) {
        return;
      }
      const failed = (code ?? 1) !== 0;
      console.log(`[prod] ${entry.surface.id} exited (${signal ?? code}).`);
      if (failed) {
        console.error('[prod] a surface failed; stopping the remaining surfaces.');
      }
      shutdown(failed ? (code ?? 1) : 0);
    });
  }

  const sessionRecord = () => ({
    owner: 'sdkwork-birdcoder2-portal-pc-prod',
    repoRoot: REPO_ROOT,
    supervisorPid: process.pid,
    childPids: children.map((child) => child.pid).filter((pid) => Number.isSafeInteger(pid)),
    profileId: ONLINE_PROFILE_ID,
    oemDomain: session.oemDomain,
    edgeOrigin: session.edgeOrigin,
    surfaces: session.plan.map((entry) => entry.surface.id),
    mode: options['same-origin-fanout'] ? 'same-origin-dev-server-fan-out' : 'cloud-edge-base',
  });
  writeRecordedSession(REPO_ROOT, sessionRecord());
  heartbeat = setInterval(() => {
    try {
      writeRecordedSession(REPO_ROOT, sessionRecord());
    } catch {
      // The registry heartbeat must never take the session down.
    }
  }, SESSION_HEARTBEAT_MS);
  heartbeat.unref();

  process.once('SIGINT', () => shutdown(0));
  process.once('SIGTERM', () => shutdown(0));
  return null;
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
const modulePath = path.resolve(fileURLToPath(import.meta.url));
const invoked = process.platform === 'win32'
  ? invokedPath.toLowerCase() === modulePath.toLowerCase()
  : invokedPath === modulePath;

if (invoked) {
  try {
    const code = await main(process.argv.slice(2));
    if (code !== null) {
      process.exitCode = code;
    }
  } catch (error) {
    console.error(`[prod] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
