import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type PluginOption } from 'vite';
import {
  createSdkworkCredentialEntryBootstrapVitePlugin,
  createSdkworkPublicApplicationAccessTokenVitePlugin,
} from '@sdkwork/iam-credential-entry/vite';

import { resolveBrowserDistOutDir } from '../../../sdkwork-specs/tools/browser-dist-layout.mjs';
import {
  assertBrowserDevRuntimeEnvDocument,
  buildBrowserDevRuntimeEnvDocument,
  buildBrowserRuntimeEnvGlobalBridge,
  buildBrowserRuntimeEnvGlobalScript,
} from '../../../sdkwork-specs/tools/browser-runtime-env.mjs';
import { createBrowserRuntimeEnvVitePlugin } from '../../../sdkwork-specs/tools/browser-runtime-env-vite.mjs';
import { resolveViteEnvironment } from '../../../sdkwork-specs/tools/vite-runtime-profile.mjs';

const appRoot = path.dirname(fileURLToPath(import.meta.url));
const dependencyRoot = path.resolve(appRoot, '..', '..', '..');
const repositoryRoot = path.resolve(appRoot, '..', '..');

/** The document `index.html` loads before `/src/main.tsx`. */
const RUNTIME_ENV_DOCUMENT_PATH = '/runtime-env.js';

/** The cloud browser runtime document SDK base keys (browser-cloud-api-base.mjs). */
const CLOUD_SDK_BASE_URL_KEYS = [
  'appApiBaseUrl',
  'backendApiBaseUrl',
  'driveAppApiBaseUrl',
  'appbaseAppApiBaseUrl',
  'deployAppApiBaseUrl',
  'openApiBaseUrl',
  'sdkBaseUrl',
] as const;

/** Dev-server fan-out carrier set by `pnpm prod --same-origin-fanout`. */
const DEV_API_PROXY_TARGET_ENV = 'SDKWORK_DEV_API_PROXY_TARGET';
const DEV_API_PROXY_PREFIXES = [
  '/app/v3/api',
  '/backend/v3/api',
  '/v1',
  '/healthz',
  '/readyz',
  '/livez',
];

/** Throw unless the value is an absolute, credential-free HTTP(S) origin. */
function normalizeDevApiProxyTarget(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${DEV_API_PROXY_TARGET_ENV} must be an absolute HTTP(S) origin.`);
  }
  if (
    (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')
    || parsed.username !== ''
    || parsed.password !== ''
    || parsed.pathname !== '/'
    || parsed.search !== ''
    || parsed.hash !== ''
  ) {
    throw new Error(
      `${DEV_API_PROXY_TARGET_ENV} must be an absolute HTTP(S) origin without credentials, path, query, or fragment.`,
    );
  }
  return parsed.origin;
}

/**
 * Vite-side fan-out for `pnpm prod --same-origin-fanout`
 * (APP_ONLINE_DEV_SPEC.md section 2). Without the carrier the dev server keeps
 * its existing behavior: no Vite proxy, because ``pnpm dev`` and
 * ``pnpm dev:cloud`` run through the development ingress that owns fan-out.
 */
function createDevApiProxy(): Record<string, { target: string; changeOrigin: boolean; secure: boolean }> | undefined {
  const target = normalizeDevApiProxyTarget(String(process.env[DEV_API_PROXY_TARGET_ENV] ?? ''));
  if (!target) {
    return undefined;
  }
  const secure = target.startsWith('https:');
  return Object.fromEntries(
    DEV_API_PROXY_PREFIXES.map((prefix) => [
      prefix,
      { target, changeOrigin: true, secure },
    ]),
  );
}

/**
 * Read the deploy-time runtime document the canonical build runner materialized
 * (`build-browser-client.mjs` writes `public/runtime-env.json` from
 * `etc/browser/runtime-env.<profileId>.json` before Vite runs).
 *
 * Reading it only at `generateBundle` keeps the built document and the dev
 * document on one contract (BROWSER_RUNTIME_ENV_SPEC.md section 3).
 */
function readMaterializedRuntimeEnvDocument(): Record<string, unknown> {
  const documentPath = path.join(appRoot, 'public', 'runtime-env.json');
  let source: string;
  try {
    source = readFileSync(documentPath, 'utf8');
  } catch {
    throw new Error(
      'public/runtime-env.json is missing; run the canonical browser build runner '
      + '(sdkwork-specs/tools/build-browser-client.mjs materializes it from etc/browser/).',
    );
  }
  return JSON.parse(source) as Record<string, unknown>;
}

/**
 * Serve the dev runtime document and emit the deploy-time one
 * (BROWSER_RUNTIME_ENV_SPEC.md sections 2-4, APP_RUNTIME_ENV_SPEC.md section 6).
 */
function buildOnlineDevEdgeRuntimeEnvDocument(edgeOrigin: string): Record<string, unknown> {
  const sourcePath = path.join(appRoot, 'etc', 'browser', 'runtime-env.cloud.production.json');
  const document = JSON.parse(readFileSync(sourcePath, 'utf8')) as Record<string, unknown>;
  if (
    document.environment !== 'production'
    || document.deploymentProfile !== 'cloud'
    || document.profileId !== 'cloud.production'
    || document.runtimeTarget !== 'browser'
  ) {
    throw new Error(`${sourcePath} is not the cloud.production browser runtime source.`);
  }
  // The online-dev session owns ONE selected edge and mirrors the deployed
  // cloud client: every SDK base targets that edge directly.
  for (const key of CLOUD_SDK_BASE_URL_KEYS) {
    if (document[key] !== undefined) {
      document[key] = edgeOrigin;
    }
  }
  document.cloudApiBaseUrl = edgeOrigin;
  document.cloudApiBaseUrls = [edgeOrigin];
  const oemKey = String(process.env.SDKWORK_ONLINE_DEV_OEM_KEY ?? '').trim();
  const oemSha = String(process.env.SDKWORK_ONLINE_DEV_OEM_BINDING_SHA256 ?? '').trim();
  const brandName = String(process.env.SDKWORK_ONLINE_DEV_BRAND_NAME ?? '').trim();
  if (oemKey) {
    document.SDKWORK_OEM = oemKey;
  }
  if (oemSha) {
    document.SDKWORK_OEM_BINDING_SHA256 = oemSha;
  }
  if (brandName) {
    document.SDKWORK_BRAND_NAME = brandName;
  }
  const oemDomain = String(process.env.SDKWORK_OEM_DOMAIN ?? '').trim();
  if (oemDomain) {
    document.SDKWORK_OEM_DOMAIN = oemDomain;
  }
  return document;
}

function portalRuntimeEnvDocumentPlugin(
  profileId: string,
  deploymentProfile: string,
  onlineDevEdgeOrigin: string,
  onlineDevSameOriginFanout: boolean,
): PluginOption {
  return createBrowserRuntimeEnvVitePlugin({
    name: 'birdcoder2-portal-pc-runtime-env-document',
    path: RUNTIME_ENV_DOCUMENT_PATH,
    resolveServeDocument: () => {
      if (onlineDevEdgeOrigin && !onlineDevSameOriginFanout) {
        const document = buildOnlineDevEdgeRuntimeEnvDocument(onlineDevEdgeOrigin);
        return buildBrowserRuntimeEnvGlobalScript(
          buildBrowserRuntimeEnvGlobalBridge(document, { deploymentProfile }),
        );
      }
      const document = buildBrowserDevRuntimeEnvDocument({ profileId });
      assertBrowserDevRuntimeEnvDocument(document, { profileId });
      return buildBrowserRuntimeEnvGlobalScript(
        buildBrowserRuntimeEnvGlobalBridge(document, { deploymentProfile }),
      );
    },
    resolveBuildAsset: () => buildBrowserRuntimeEnvGlobalScript(
      buildBrowserRuntimeEnvGlobalBridge(readMaterializedRuntimeEnvDocument(), { deploymentProfile }),
    ),
  }) as PluginOption;
}

/**
 * Reads one key from the committed per-profile Vite carrier (`.env.<mode>`).
 *
 * The public application access token of the selected profile is read straight from the carrier:
 * `loadEnv` merges `process.env`, which could promote a private operator credential over the
 * committed public token (`APP_ACCESS_TOKEN_SPEC.md` §2). The credential-entry plugin still
 * validates the value (public `alg:none` token, matching lifecycle and application anchor).
 */
function readProfileEnvValue(configDir: string, mode: string, key: string): string | undefined {
  try {
    const source = readFileSync(path.join(configDir, `.env.${mode}`), 'utf8');
    for (const rawLine of source.split(/\r?\n/u)) {
      const line = rawLine.trim();
      if (!line.startsWith(`${key}=`)) continue;
      const value = line.slice(key.length + 1).trim();
      if (value) return value;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * The deploy application anchor of this surface under the selected OEM binding.
 *
 * The profile carrier records the selected OEM (`VITE_SDKWORK_OEM`), and `etc/oem/<key>/oem.json`
 * owns the surface's `deployApplicationId`. Passing it to the credential-entry plugin proves the
 * embedded public token names the application that was actually registered; a token for a sibling
 * OEM or another application fails the build before it can be shipped.
 */
function readOemSurfaceApplicationId(configDir: string, mode: string): string | undefined {
  const oemKey = readProfileEnvValue(configDir, mode, 'VITE_SDKWORK_OEM');
  if (!oemKey) return undefined;
  try {
    const bindingPath = path.resolve(configDir, '..', '..', 'etc', 'oem', oemKey, 'oem.json');
    const binding = JSON.parse(readFileSync(bindingPath, 'utf8')) as {
      surfaces?: Record<string, { deployApplicationId?: unknown }>;
    };
    const anchor = binding.surfaces?.['sdkwork-birdcoder2-portal-pc']?.deployApplicationId;
    return typeof anchor === 'string' && anchor.trim() ? anchor.trim() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Browser renderer build and serve configuration.
 *
 * Output layout follows APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md section 2.1 and is derived from
 * the canonical helper (`dist/<deployment-profile>/<envAlias>/`), so a bare `dist/` is never a
 * publish target. The lifecycle environment comes from the shared `resolveViteEnvironment` resolver
 * rather than a local `mode.split('.')`, whose historical drift routed `demo` builds into `prod`.
 */
export default defineConfig(({ mode, command }) => {
  const fileEnv = loadEnv(mode, appRoot, '');
  const lifecycleEnvironment = resolveViteEnvironment(mode, process.env);
  const deploymentProfile = String(
    process.env.SDKWORK_DEPLOYMENT_PROFILE
      ?? fileEnv.SDKWORK_DEPLOYMENT_PROFILE
      ?? mode.split('.')[0]
      ?? 'standalone',
  ).trim();
  const onlineDevEdgeOrigin = String(process.env.SDKWORK_ONLINE_DEV_API_ORIGIN ?? '').trim();
  const onlineDevSameOriginFanout = process.env.SDKWORK_ONLINE_DEV_SAME_ORIGIN_FANOUT === 'true';

  // The renderer needs the public application access token before login
  // (`APP_ACCESS_TOKEN_SPEC.md` §2.1, `IAM_CREDENTIAL_ENTRY_SPEC.md` §4). The dev server may use
  // the private local bootstrap handoff; every build and every non-development lifecycle embeds
  // the selected profile's committed public token as a same-origin external script. Both plugins
  // fail closed when the token is missing, wrong-lifecycle, or names another application.
  const credentialPlugins: PluginOption[] = [];
  if (command === 'serve' && lifecycleEnvironment === 'development') {
    const developmentPlugin = createSdkworkCredentialEntryBootstrapVitePlugin({
      accessToken: process.env.SDKWORK_ACCESS_TOKEN,
      environment: lifecycleEnvironment,
    });
    if (developmentPlugin) {
      credentialPlugins.push(developmentPlugin as unknown as PluginOption);
    }
  } else {
    const provisionedAccessToken = String(process.env.SDKWORK_ACCESS_TOKEN ?? '').trim();
    const onlineDevProductionSession = Boolean(onlineDevEdgeOrigin);
    credentialPlugins.push(
      createSdkworkPublicApplicationAccessTokenVitePlugin({
        accessToken: onlineDevProductionSession && provisionedAccessToken
          ? provisionedAccessToken
          : readProfileEnvValue(appRoot, mode, 'SDKWORK_ACCESS_TOKEN'),
        applicationId: readOemSurfaceApplicationId(appRoot, mode),
        environment: lifecycleEnvironment,
        profileId: mode,
      }) as unknown as PluginOption,
    );
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      portalRuntimeEnvDocumentPlugin(
        mode,
        deploymentProfile,
        onlineDevEdgeOrigin,
        onlineDevSameOriginFanout,
      ),
      ...credentialPlugins,
    ],
    // React must exist exactly once in the browser bundle. Hooks read the dispatcher that
    // `react-dom` installs on its own React instance, so a second copy makes every hook call in
    // that copy fail with "Cannot read properties of null (reading 'useId')" at render time.
    // Source-linked workspace packages (for example `@sdkwork/appbase-pc-react`) resolve bare
    // specifiers from their own directory, which can land on a different `react` install than this
    // application root's. `dedupe` pins `react`/`react-dom` — including subpath imports such as
    // `react/jsx-runtime` and `react-dom/client` — to this root's copy for every importer
    // (APP_PC_ARCHITECTURE_SPEC.md section 2.0.1: no package-specifier aliases are introduced).
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    server: {
      host: '127.0.0.1',
      port: 5192,
      strictPort: true,
      proxy: createDevApiProxy(),
      // Workspace packages are source-linked, so Vite serves files outside the app root.
      fs: { allow: [appRoot, dependencyRoot] },
      // Generated build output is never served by the dev server. Watching it crashes the
      // dev server with EBUSY on Windows when a concurrent `pnpm build:pc:*` writes the same
      // emitted asset the watcher is holding open.
      // Atomic writes from editors/agents create short-lived `*.tmpdir`
      // directories and rename siblings (`*.tmp`, `*.TMP`); watching a locked
      // sibling throws EBUSY on Windows and kills the dev server, so the
      // watcher only follows real sources.
      watch: {
        ignored: [
          '**/dist/**',
          '**/*.tmpdir/**',
          '**/*.tmp',
          '**/*.TMP',
          '**/*~RF*',
          '**/~$*',
          '**/.*.swp',
        ],
      },
    },
    build: {
      outDir: resolveBrowserDistOutDir(lifecycleEnvironment, deploymentProfile),
      emptyOutDir: true,
      target: 'es2020',
    },
  };
});
