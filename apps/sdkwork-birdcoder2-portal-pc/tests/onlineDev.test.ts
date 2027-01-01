import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const launcherUrl = pathToFileURL(path.join(repoRoot, 'tools', 'portal-online-dev.mjs')).href;

// The launcher is plain Node ESM (no TS declarations); load it by URL so the
// contract test can exercise the real resolution logic without starting Vite.
let launcherPromise: Promise<Record<string, any>> | null = null;
function loadLauncher(): Promise<Record<string, any>> {
  launcherPromise ??= import(/* @vite-ignore */ launcherUrl) as Promise<Record<string, any>>;
  return launcherPromise;
}

function prodOptions(launcher: Record<string, any>, extra: string[] = []) {
  return launcher.parseProdArgs([
    '--deployment-profile', 'cloud',
    '--environment', 'production',
    '--oem-domain', 'birdcoder.com',
    ...extra,
  ]);
}

test('the online-dev launcher pins cloud.production and rejects other lifecycles', async () => {
  const launcher = await loadLauncher();
  assert.equal(launcher.ONLINE_PROFILE_ID, 'cloud.production');
  assert.equal(launcher.ONLINE_DEPLOYMENT_PROFILE, 'cloud');
  assert.equal(launcher.ONLINE_ENVIRONMENT, 'production');
  assert.deepEqual(Object.keys(launcher.ONLINE_DEV_SURFACES), ['pc']);

  assert.throws(
    () => launcher.parseProdArgs(['--deployment-profile', 'standalone', '--environment', 'production']),
    /pinned to deployment profile cloud/u,
  );
  assert.throws(
    () => launcher.parseProdArgs(['--deployment-profile', 'cloud', '--environment', 'test']),
    /pinned to environment production/u,
  );
});

test('the cloud.production profile declares the OEM edge and its allow-list', async () => {
  const launcher = await loadLauncher();
  const profileEnv = launcher.readOnlineProfileEnv(repoRoot);
  const declared = launcher.resolveDeclaredDevEdges(profileEnv);
  assert.ok(declared.allowed.includes('https://api.birdcoder.com'));
  const selected = launcher.selectOnlineDevEdge({
    oemDomain: 'birdcoder.com',
    declared,
    repoRoot,
  });
  assert.equal(selected.key, 'birdcoder');
  assert.equal(selected.edgeOrigin, 'https://api.birdcoder.com');

  assert.throws(
    () => launcher.normalizeDevEdgeOrigin('http://api.birdcoder.com', 'probe'),
    /must use HTTPS/u,
  );
  assert.throws(
    () => launcher.normalizeDevEdgeOrigin('https://127.0.0.1:3900', 'probe'),
    /must not carry a port or credentials/u,
  );
  assert.throws(
    () => launcher.resolveDeclaredDevEdges({}),
    /must declare SDKWORK_BIRDCODER2_PORTAL_WEB_DEV_API_PROXY_TARGET/u,
  );
});

test('the selected OEM surface public token is verified before the renderer starts', async () => {
  const launcher = await loadLauncher();
  assert.doesNotThrow(() => launcher.assertOemPublicApplicationToken('birdcoder.com'));
  assert.throws(
    () => launcher.assertOemPublicApplicationToken('missing-oem.example'),
    /does not resolve|not declared|no OEM binding/u,
  );
});

test('cloud-style is the default: the local document targets the deployed edge', async () => {
  const launcher = await loadLauncher();
  const profileEnv = launcher.readOnlineProfileEnv(repoRoot);
  const options = prodOptions(launcher, ['--dry-run']);
  const session = launcher.resolveProdSession({
    options,
    profileEnv,
    env: {},
    oemDomain: 'birdcoder.com',
    repoRoot,
  });
  const [entry] = session.plan;
  assert.equal(entry.surface.id, 'pc');
  assert.equal(entry.mode, 'cloud-edge-base');
  assert.equal(entry.baseUrl, 'https://api.birdcoder.com');
  assert.equal(entry.rendererOrigin, 'http://127.0.0.1:5192');
  assert.equal(entry.env.SDKWORK_ONLINE_DEV_API_ORIGIN, 'https://api.birdcoder.com');
  assert.equal(entry.env.SDKWORK_DEPLOYMENT_PROFILE, 'cloud');
  assert.equal(entry.env.SDKWORK_ENVIRONMENT, 'production');
  assert.equal(entry.env.SDKWORK_PROFILE_ID, 'cloud.production');
  assert.equal(entry.env.SDKWORK_DEV_API_PROXY_TARGET, '');
  assert.equal(entry.env.SDKWORK_ONLINE_DEV_SAME_ORIGIN_FANOUT, 'false');
  assert.ok(entry.envKeys.includes('SDKWORK_OEM_DOMAIN'));
  assert.ok(!entry.envKeys.includes('SDKWORK_ACCESS_TOKEN'));
  assert.ok(entry.runner.args.includes('cloud.production'));

  const text = launcher.formatPlan(session).join('\n');
  assert.match(text, /cloud\.production/u);
  assert.match(text, /api\.birdcoder\.com/u);
  assert.match(text, /surface\s+pc/u);
});

test('--same-origin-fanout is explicit and wires the dev-server proxy target', async () => {
  const launcher = await loadLauncher();
  const profileEnv = launcher.readOnlineProfileEnv(repoRoot);
  const options = prodOptions(launcher, ['--same-origin-fanout']);
  const session = launcher.resolveProdSession({
    options,
    profileEnv,
    env: {},
    oemDomain: 'birdcoder.com',
    repoRoot,
  });
  const [entry] = session.plan;
  assert.equal(entry.mode, 'same-origin-dev-server-fan-out');
  assert.equal(entry.baseUrl, 'http://127.0.0.1:5192');
  assert.equal(entry.env.SDKWORK_DEV_API_PROXY_TARGET, 'https://api.birdcoder.com');
  assert.equal(entry.env.SDKWORK_ONLINE_DEV_SAME_ORIGIN_FANOUT, 'true');
  assert.match(session.warnings.join('\n'), /explicit fallback/u);

  const portOverride = launcher.resolveProdSession({
    options: prodOptions(launcher, ['--same-origin-fanout', '--port', '5999']),
    profileEnv,
    env: {},
    oemDomain: 'birdcoder.com',
    repoRoot,
  });
  assert.equal(portOverride.plan[0].baseUrl, 'http://127.0.0.1:5999');
});

test('unknown runtime targets and edge repointing fail closed', async () => {
  const launcher = await loadLauncher();
  const profileEnv = launcher.readOnlineProfileEnv(repoRoot);
  assert.throws(
    () => launcher.resolveSelectedSurfaces('mobile'),
    /unknown runtime target/u,
  );
  assert.throws(
    () => launcher.resolveProdSession({
      options: prodOptions(launcher, ['--api-origin', 'https://api.sdkwork.com']),
      profileEnv,
      env: {},
      oemDomain: 'birdcoder.com',
      repoRoot,
    }),
    /cannot repoint the session/u,
  );
});

test('the development session registry lives in the standard private state path', async () => {
  const launcher = await loadLauncher();
  const sessionPath = launcher.developmentSessionPath(repoRoot);
  assert.match(sessionPath.replace(/\\/gu, '/'), /\/sdkwork\/sdkwork-app\/[0-9a-f]{24}\/development-session\.json$/u);
});
