import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type PluginOption } from 'vite';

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

/** The document `index.html` loads before `/src/main.tsx`. */
const RUNTIME_ENV_DOCUMENT_PATH = '/runtime-env.js';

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
function portalRuntimeEnvDocumentPlugin(profileId: string, deploymentProfile: string): PluginOption {
  return createBrowserRuntimeEnvVitePlugin({
    name: 'birdcoder2-portal-pc-runtime-env-document',
    path: RUNTIME_ENV_DOCUMENT_PATH,
    resolveServeDocument: () => {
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
 * Browser renderer build and serve configuration.
 *
 * Output layout follows APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md section 2.1 and is derived from
 * the canonical helper (`dist/<deployment-profile>/<envAlias>/`), so a bare `dist/` is never a
 * publish target. The lifecycle environment comes from the shared `resolveViteEnvironment` resolver
 * rather than a local `mode.split('.')`, whose historical drift routed `demo` builds into `prod`.
 */
export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, appRoot, '');
  const lifecycleEnvironment = resolveViteEnvironment(mode, process.env);
  const deploymentProfile = String(
    process.env.SDKWORK_DEPLOYMENT_PROFILE
      ?? fileEnv.SDKWORK_DEPLOYMENT_PROFILE
      ?? mode.split('.')[0]
      ?? 'standalone',
  ).trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      portalRuntimeEnvDocumentPlugin(mode, deploymentProfile),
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
      // Workspace packages are source-linked, so Vite serves files outside the app root.
      fs: { allow: [appRoot, dependencyRoot] },
      // Generated build output is never served by the dev server. Watching it crashes the
      // dev server with EBUSY on Windows when a concurrent `pnpm build:pc:*` writes the same
      // emitted asset the watcher is holding open.
      watch: { ignored: ['**/dist/**'] },
    },
    build: {
      outDir: resolveBrowserDistOutDir(lifecycleEnvironment, deploymentProfile),
      emptyOutDir: true,
      target: 'es2020',
    },
  };
});
