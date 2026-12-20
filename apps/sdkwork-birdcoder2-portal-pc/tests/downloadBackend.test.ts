import { beforeEach, test } from 'vitest';
import assert from 'node:assert/strict';
import {
  buildRuntimeEnvironment,
  getDownloadCatalog,
  loadDownloadBackendCatalog,
  loadDownloadCatalog,
  normalizeDeploymentsDownloadCatalog,
  readDownloadCatalogPointer,
  resetDownloadCatalog,
  resolveDownloadAppApiOrigin,
  type DownloadCatalog,
} from '@sdkwork/birdcoder2-portal-pc-core';

/**
 * The backend-owned download catalog: the per-application runtime `downloads` document and the
 * published Deployments catalog `{ catalogKey }` pointer. The document shapes below mirror the
 * app-api contracts (`AppRuntimeSettingsResponse.downloads` / `DownloadCatalogDocument`).
 */

const APP_API = 'https://api.birdcoder.com/app/v3/api';

const DEPLOYMENTS_CATALOG = {
  schemaVersion: '2026-05-18.sdkwork-download-catalog.v1',
  generatedAt: '2026-12-20T00:00:00Z',
  product: {
    id: 'app.sdkwork.birdcoder2-portal',
    name: 'BirdCoder2 Portal',
    version: '0.2.2',
    channel: 'stable',
  },
  cards: [
    {
      id: 'desktop',
      title: 'Desktop',
      description: 'Desktop installers',
      kind: 'desktop',
      actions: [
        {
          id: 'win-x64',
          label: 'Windows x64',
          platform: 'windows',
          architecture: 'x64',
          href: 'https://cdn.example.com/BirdCoder-0.2.2-win-x64.exe',
          fileName: 'BirdCoder-0.2.2-win-x64.exe',
          sha256: 'AB'.repeat(32),
        },
        {
          id: 'mac-arm64',
          label: 'macOS Apple Silicon',
          platform: 'macos',
          architecture: 'arm64',
          href: 'https://cdn.example.com/BirdCoder-0.2.2-mac-arm64.dmg',
          fileName: 'BirdCoder-0.2.2-mac-arm64.dmg',
        },
        {
          id: 'harmony-pc',
          label: 'HarmonyOS PC',
          platform: 'harmonyos',
          architecture: 'arm64',
          href: 'https://cdn.example.com/BirdCoder-0.2.2-harmony-pc.hap',
          fileName: 'BirdCoder-0.2.2-harmony-pc.hap',
        },
      ],
    },
    {
      id: 'mobile',
      title: 'Mobile',
      description: 'Mobile installers',
      kind: 'mobile',
      actions: [
        {
          id: 'ios-appstore',
          label: 'App Store',
          platform: 'ios',
          architecture: 'arm64',
          href: 'https://apps.apple.com/app/id123456',
          fileName: '',
        },
        {
          id: 'harmony-phone',
          label: 'HarmonyOS Phone',
          platform: 'harmonyos',
          architecture: 'arm64',
          href: 'https://cdn.example.com/BirdCoder-harmony-phone.hap',
          fileName: 'BirdCoder-harmony-phone.hap',
        },
      ],
    },
    {
      id: 'mini',
      title: 'Mini program',
      description: 'WeChat mini program',
      kind: 'mini-program',
      actions: [
        {
          id: 'wechat-mp',
          label: 'WeChat',
          platform: 'generic',
          architecture: 'universal',
          href: 'https://birdcoder.dev/mp/wechat',
          fileName: 'birdcoder-wechat-miniprogram',
        },
      ],
    },
    {
      id: 'container',
      title: 'Container',
      description: 'Not a portal surface',
      kind: 'container',
      actions: [
        {
          id: 'docker-amd64',
          label: 'Docker x64',
          platform: 'docker',
          architecture: 'x64',
          href: 'https://registry.example.com/birdcoder:latest',
          fileName: 'birdcoder-docker.tar',
        },
      ],
    },
    {
      id: 'hidden-card',
      title: 'Hidden',
      description: 'Hidden by the operator',
      kind: 'desktop',
      hidden: true,
      actions: [
        {
          id: 'hidden-action',
          label: 'Hidden',
          platform: 'linux',
          architecture: 'x64',
          href: 'https://cdn.example.com/hidden.AppImage',
          fileName: 'hidden.AppImage',
        },
      ],
    },
  ],
};

type RecordedCall = { url: string; headers: Record<string, string> };

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    json: async () => body,
  } as unknown as Response;
}

function fetchRecorder(handler: (url: string, call: RecordedCall) => Response | Promise<Response>) {
  const calls: RecordedCall[] = [];
  const fetchImpl = (async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const headers = { ...(init?.headers as Record<string, string> | undefined) };
    const call = { url, headers };
    calls.push(call);
    return handler(url, call);
  }) as unknown as typeof fetch;
  return { calls, fetchImpl };
}

beforeEach(() => {
  resetDownloadCatalog();
});

test('the app-api origin normalizes an origin, the shared prefix, and the standalone root', () => {
  assert.equal(resolveDownloadAppApiOrigin('https://api.birdcoder.com/'), 'https://api.birdcoder.com');
  assert.equal(
    resolveDownloadAppApiOrigin('https://api.birdcoder.com/app/v3/api'),
    'https://api.birdcoder.com',
  );
  assert.equal(resolveDownloadAppApiOrigin('/'), '');
  assert.equal(resolveDownloadAppApiOrigin('   '), '');
  assert.equal(readDownloadCatalogPointer({ catalogKey: ' birdcoder-portal ' }), 'birdcoder-portal');
  assert.equal(readDownloadCatalogPointer({ catalogKey: '  ' }), undefined);
  assert.equal(readDownloadCatalogPointer(null), undefined);
});

test('a Deployments catalog document maps to the portal catalog and drops non-portal surfaces', () => {
  const { catalog, issues } = normalizeDeploymentsDownloadCatalog(DEPLOYMENTS_CATALOG);

  assert.equal(catalog.source, 'backend');
  assert.equal(catalog.release.version, '0.2.2');
  assert.equal(catalog.release.channel, 'stable');
  assert.equal(catalog.release.releasedAt, '2026-12-20T00:00:00Z');
  assert.equal(catalog.release.downloadBaseUrl, '');

  const byId = new Map(catalog.artifacts.map((artifact) => [artifact.id, artifact]));
  const win = byId.get('win-x64');
  assert.ok(win);
  assert.equal(win.os, 'windows');
  assert.equal(win.arch, 'x64');
  assert.equal(win.format, '.exe');
  assert.equal(win.pkgName, 'BirdCoder-0.2.2-win-x64.exe');
  assert.equal(win.url, 'https://cdn.example.com/BirdCoder-0.2.2-win-x64.exe');
  assert.equal(win.sha256, 'ab'.repeat(32));
  assert.equal(win.deliveryType, 'binary');

  const mac = byId.get('mac-arm64');
  assert.equal(mac?.os, 'macos');
  assert.equal(mac?.format, '.dmg');
  assert.equal(mac?.sha256, '');

  assert.equal(byId.get('harmony-pc')?.os, 'harmonyos_pc');
  assert.equal(byId.get('harmony-phone')?.os, 'harmonyos_mobile');
  assert.equal(byId.get('ios-appstore')?.os, 'ios');
  assert.equal(byId.get('ios-appstore')?.pkgName, 'ios-appstore');

  const mini = byId.get('wechat-mp');
  assert.equal(mini?.os, 'miniprogram');
  assert.equal(mini?.deliveryType, 'qr');
  assert.equal(mini?.installChannel, 'qr');
  assert.equal(mini?.qrUrl, 'https://birdcoder.dev/mp/wechat');

  assert.equal(byId.has('docker-amd64'), false);
  assert.equal(byId.has('hidden-action'), false);
  assert.ok(
    issues.some((issue) => issue.path === 'cards[3].actions[0].platform'),
    'the container action is reported as not a portal platform',
  );
});

test('a Deployments catalog without usable artifacts normalizes to the empty catalog', () => {
  for (const document of [null, 'nope', [], {}, { product: {}, cards: [] }]) {
    const { catalog } = normalizeDeploymentsDownloadCatalog(document);
    assert.equal(catalog.source, 'empty');
    assert.deepEqual(catalog.artifacts, []);
  }
});

test('the application runtime pointer resolves the linked Deployments catalog (anonymous)', async () => {
  const { calls, fetchImpl } = fetchRecorder((url) => {
    if (url.includes('/system/app/runtime')) {
      return jsonResponse({
        code: 0,
        data: { downloads: { catalogKey: 'birdcoder-portal' } },
      });
    }
    if (url.endsWith('/downloads/catalog/birdcoder-portal')) {
      return jsonResponse({ code: 0, data: DEPLOYMENTS_CATALOG });
    }
    return jsonResponse({}, 404);
  });

  const result = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    applicationKey: 'sdkwork-birdcoder2-portal-pc',
    catalogKey: 'unused-fallback',
    fetchImpl,
  });

  assert.ok(result);
  assert.equal(result.catalog.source, 'backend');
  assert.equal(result.catalog.artifacts.length, 6);

  assert.equal(calls.length, 2);
  assert.equal(calls[0]?.url, `${APP_API}/system/app/runtime?app_id=sdkwork-birdcoder2-portal-pc`);
  assert.equal(calls[1]?.url, `${APP_API}/downloads/catalog/birdcoder-portal`);
  for (const call of calls) {
    assert.equal(
      Object.keys(call.headers).some((name) => name.toLowerCase() === 'access-token'),
      false,
      'anonymous app-api routes must not receive a credential header',
    );
  }
});

test('an inline portal document on the application runtime is published as backend source', async () => {
  const inline = {
    schemaVersion: 1,
    release: { version: '3.4.0', channel: 'beta', releasedAt: '2026-12-01', downloadBaseUrl: '' },
    artifacts: [
      {
        id: 'linux-x64-deb',
        os: 'linux',
        arch: 'x64',
        format: '.deb',
        pkgName: 'BirdCoder-3.4.0.deb',
        url: 'https://cdn.example.com/BirdCoder-3.4.0.deb',
      },
    ],
  };
  const { fetchImpl, calls } = fetchRecorder((url) => {
    assert.match(url, /\/system\/app\/runtime\?app_id=/);
    return jsonResponse({ code: 0, data: { downloads: inline } });
  });

  const result = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    applicationKey: 'sdkwork-birdcoder2-portal-pc',
    fetchImpl,
  });

  assert.equal(result?.catalog.source, 'backend');
  assert.equal(result?.catalog.release.version, '3.4.0');
  assert.equal(result?.catalog.release.channel, 'beta');
  assert.equal(result?.catalog.artifacts[0]?.id, 'linux-x64-deb');
  assert.equal(calls.length, 1);
});

test('an inline Deployments catalog on the application runtime is mapped too', async () => {
  const { fetchImpl, calls } = fetchRecorder((url) => {
    assert.match(url, /\/system\/app\/runtime\?app_id=/);
    return jsonResponse({ code: 0, data: { downloads: DEPLOYMENTS_CATALOG } });
  });

  const result = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    applicationKey: 'sdkwork-birdcoder2-portal-pc',
    fetchImpl,
  });

  assert.equal(result?.catalog.source, 'backend');
  assert.equal(result?.catalog.release.version, '0.2.2');
  assert.equal(result?.catalog.artifacts.length, 6);
  assert.equal(calls.length, 1);
});

test('the configured catalog key is the fallback when the runtime settings are unavailable', async () => {
  const { fetchImpl, calls } = fetchRecorder((url) => {
    if (url.includes('/system/app/runtime')) return jsonResponse({}, 400);
    if (url.endsWith('/downloads/catalog/sdkwork-birdcoder2-portal-pc')) {
      return jsonResponse({ code: 0, data: DEPLOYMENTS_CATALOG });
    }
    return jsonResponse({}, 404);
  });

  const result = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    applicationKey: 'sdkwork-birdcoder2-portal-pc',
    catalogKey: 'sdkwork-birdcoder2-portal-pc',
    fetchImpl,
  });

  assert.equal(result?.catalog.source, 'backend');
  assert.equal(result?.catalog.artifacts.length, 6);
  assert.equal(calls.length, 2);
  assert.equal(calls[1]?.url, `${APP_API}/downloads/catalog/sdkwork-birdcoder2-portal-pc`);
});

test('no backend base URL means the backend loader is not engaged', async () => {
  assert.equal(await loadDownloadBackendCatalog({ appApiBaseUrl: '' }), undefined);
  assert.equal(await loadDownloadBackendCatalog({ appApiBaseUrl: '   ' }), undefined);
});

test('loadDownloadCatalog prefers the backend catalog and never fetches the bundled fallback', async () => {
  const { fetchImpl, calls } = fetchRecorder((url) => {
    if (url.endsWith('/downloads/catalog/sdkwork-birdcoder2-portal-pc')) {
      return jsonResponse({ code: 0, data: DEPLOYMENTS_CATALOG });
    }
    if (url.includes('/system/app/runtime')) {
      return jsonResponse({ code: 0, data: { downloads: {} } });
    }
    return jsonResponse({}, 404);
  });

  const catalog: DownloadCatalog = await loadDownloadCatalog({
    backend: {
      appApiBaseUrl: APP_API,
      applicationKey: 'sdkwork-birdcoder2-portal-pc',
      catalogKey: 'sdkwork-birdcoder2-portal-pc',
    },
    fetchImpl,
    timeoutMs: 50,
  });

  assert.equal(catalog.source, 'backend');
  assert.equal(getDownloadCatalog().source, 'backend');
  assert.ok(calls.every((call) => !call.url.includes('/config/downloads.config.json')));
});

test('a failed backend falls through to the bundled downloads document', async () => {
  const bundled = {
    schemaVersion: 1,
    release: { version: '1.0.0', channel: 'stable', releasedAt: '', downloadBaseUrl: '' },
    artifacts: [{ id: 'bundled-linux', os: 'linux', arch: 'x64', pkgName: 'bundled.deb' }],
  };
  const { fetchImpl, calls } = fetchRecorder((url) => {
    if (url.includes('/config/downloads.config.json')) return jsonResponse(bundled);
    if (url.includes('/system/app/runtime')) return jsonResponse({}, 503);
    return jsonResponse({}, 404);
  });

  const catalog = await loadDownloadCatalog({
    backend: { appApiBaseUrl: APP_API, applicationKey: 'app', catalogKey: 'missing' },
    fetchImpl,
    timeoutMs: 50,
  });

  assert.equal(catalog.source, 'config');
  assert.equal(catalog.artifacts[0]?.id, 'bundled-linux');
  assert.ok(calls.some((call) => call.url.includes('/system/app/runtime')));
  assert.ok(calls.some((call) => call.url.includes('/config/downloads.config.json')));
});

test('the runtime environment carries the deploy app-api edge and the application identity', () => {
  const env = buildRuntimeEnvironment({
    lifecycleEnvironment: 'production',
    deploymentProfile: 'cloud',
    deployAppApiBaseUrl: 'https://api.birdcoder.com',
    applicationKey: 'app-key',
    downloadCatalogKey: 'catalog-key',
  });
  assert.equal(env.sdkBaseUrls.deployAppApiBaseUrl, 'https://api.birdcoder.com');
  assert.equal(env.applicationKey, 'app-key');
  assert.equal(env.downloadCatalogKey, 'catalog-key');

  const defaults = buildRuntimeEnvironment();
  assert.equal(defaults.sdkBaseUrls.deployAppApiBaseUrl, '/');
  assert.equal(defaults.applicationKey, 'sdkwork-birdcoder2-portal-pc');
  assert.equal(defaults.downloadCatalogKey, 'sdkwork-birdcoder2-portal-pc');
});
