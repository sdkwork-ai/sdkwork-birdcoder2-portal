import { beforeEach, test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildRuntimeEnvironment,
  getDownloadCatalog,
  loadDownloadBackendCatalog,
  loadDownloadCatalog,
  normalizeRuntimeDownloadsDocument,
  readDownloadCatalogPointer,
  resetDownloadCatalog,
  resolveDownloadAppApiOrigin,
  type DownloadCatalog,
} from '@sdkwork/birdcoder2-portal-pc-core';

/**
 * The backend-owned download configuration: the application runtime `downloads` document
 * (`release` + `artifacts`, the same structure as `config/downloads.config.json`) and the
 * linked published catalog projection at `/app/v3/api/downloads/config/{catalogKey}`.
 */

const APP_API = 'https://api.birdcoder.com/app/v3/api';

const DOWNLOAD_CONFIG_DOCUMENT = {
  schemaVersion: 1,
  release: {
    version: '0.2.2',
    channel: 'stable',
    releasedAt: '2026-12-20T00:00:00Z',
    downloadBaseUrl: '',
  },
  artifacts: [
    {
      id: 'win-x64',
      os: 'windows',
      arch: 'x64',
      format: '.exe',
      pkgName: 'BirdCoder-0.2.2-win-x64.exe',
      sha256: 'ab'.repeat(32),
      url: 'https://cdn.example.com/BirdCoder-0.2.2-win-x64.exe',
      deliveryType: 'binary',
    },
    {
      id: 'mac-arm64',
      os: 'macos',
      arch: 'arm64',
      format: '.dmg',
      pkgName: 'BirdCoder-0.2.2-mac-arm64.dmg',
      sha256: '',
      url: 'https://cdn.example.com/BirdCoder-0.2.2-mac-arm64.dmg',
      deliveryType: 'binary',
    },
    {
      id: 'wechat-mp',
      os: 'miniprogram',
      arch: 'universal',
      format: '',
      pkgName: 'wechat-mp',
      sha256: '',
      url: 'https://birdcoder.dev/mp/wechat',
      deliveryType: 'qr',
      installChannel: 'qr',
      qrUrl: 'https://birdcoder.dev/mp/wechat',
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

test('only the downloads.config.json document shape (or a catalog pointer) is accepted', () => {
  const inline = normalizeRuntimeDownloadsDocument(DOWNLOAD_CONFIG_DOCUMENT);
  assert.equal(inline.result?.catalog.source, 'backend');
  assert.equal(inline.result?.catalog.artifacts.length, 3);

  assert.equal(normalizeRuntimeDownloadsDocument({ catalogKey: 'linked' }).pointer, 'linked');

  // The old Deployments catalog structure is no longer a second portal document format.
  const legacy = normalizeRuntimeDownloadsDocument({
    product: { id: 'app.demo', name: 'Demo', version: '1.0.0' },
    cards: [],
  });
  assert.deepEqual(legacy, {});
  assert.deepEqual(normalizeRuntimeDownloadsDocument('nope'), {});
});

test('the application runtime pointer resolves the linked portal download config (anonymous)', async () => {
  const { calls, fetchImpl } = fetchRecorder((url) => {
    if (url.includes('/system/app/runtime')) {
      return jsonResponse({
        code: 0,
        data: { downloads: { catalogKey: 'birdcoder-portal' } },
      });
    }
    if (url.endsWith('/downloads/config/birdcoder-portal')) {
      return jsonResponse({ code: 0, data: { item: DOWNLOAD_CONFIG_DOCUMENT } });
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
  assert.equal(result.catalog.release.version, '0.2.2');
  assert.equal(result.catalog.release.releasedAt, '2026-12-20T00:00:00Z');
  assert.equal(result.catalog.artifacts.length, 3);
  const win = result.catalog.artifacts.find((item) => item.id === 'win-x64');
  assert.equal(win?.pkgName, 'BirdCoder-0.2.2-win-x64.exe');
  assert.equal(win?.url, 'https://cdn.example.com/BirdCoder-0.2.2-win-x64.exe');
  assert.equal(win?.sha256, 'ab'.repeat(32));
  assert.equal(win?.deliveryType, 'binary');
  const mini = result.catalog.artifacts.find((item) => item.id === 'wechat-mp');
  assert.equal(mini?.deliveryType, 'qr');
  assert.equal(mini?.qrUrl, 'https://birdcoder.dev/mp/wechat');

  assert.equal(calls.length, 2);
  assert.equal(calls[0]?.url, `${APP_API}/system/app/runtime?app_id=sdkwork-birdcoder2-portal-pc`);
  assert.equal(calls[1]?.url, `${APP_API}/downloads/config/birdcoder-portal`);
  for (const call of calls) {
    assert.equal(
      Object.keys(call.headers).some((name) => name.toLowerCase() === 'access-token'),
      false,
      'anonymous app-api routes must not receive a credential header',
    );
  }
});

test('an inline downloads.config.json document on the application runtime is published as backend source', async () => {
  const { fetchImpl, calls } = fetchRecorder((url) => {
    assert.match(url, /\/system\/app\/runtime\?app_id=/);
    return jsonResponse({ code: 0, data: { downloads: DOWNLOAD_CONFIG_DOCUMENT } });
  });

  const result = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    applicationKey: 'sdkwork-birdcoder2-portal-pc',
    fetchImpl,
  });

  assert.equal(result?.catalog.source, 'backend');
  assert.equal(result?.catalog.release.version, '0.2.2');
  assert.equal(result?.catalog.artifacts.length, 3);
  assert.equal(calls.length, 1);
});

test('the configured catalog key is the fallback when the runtime settings are unavailable', async () => {
  const { fetchImpl, calls } = fetchRecorder((url) => {
    if (url.includes('/system/app/runtime')) return jsonResponse({}, 400);
    if (url.endsWith('/downloads/config/sdkwork-birdcoder2-portal-pc')) {
      return jsonResponse({ code: 0, data: { item: DOWNLOAD_CONFIG_DOCUMENT } });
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
  assert.equal(result?.catalog.artifacts.length, 3);
  assert.equal(calls.length, 2);
  assert.equal(calls[1]?.url, `${APP_API}/downloads/config/sdkwork-birdcoder2-portal-pc`);
});

test('the published config is read from data.item, never from a flattened data payload', async () => {
  // API_SPEC.md section 15.1.2: a single-resource payload MUST live under `data.item`.
  const flattened = fetchRecorder(() =>
    jsonResponse({ code: 0, data: DOWNLOAD_CONFIG_DOCUMENT }),
  );
  const rejected = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    catalogKey: 'birdcoder-portal',
    fetchImpl: flattened.fetchImpl,
  });
  assert.equal(rejected?.catalog.source, 'empty');
  assert.ok(
    rejected?.issues.some((issue) => issue.message.includes('data.item')),
    'a flattened data payload is reported instead of silently accepted',
  );

  const enveloped = fetchRecorder(() =>
    jsonResponse({ code: 0, traceId: '0195f2a0-7c44-7b2e-9f3a-2a6f5d8e91ab', data: { item: DOWNLOAD_CONFIG_DOCUMENT } }),
  );
  const accepted = await loadDownloadBackendCatalog({
    appApiBaseUrl: APP_API,
    catalogKey: 'birdcoder-portal',
    fetchImpl: enveloped.fetchImpl,
  });
  assert.equal(accepted?.catalog.source, 'backend');
  assert.equal(accepted?.catalog.artifacts.length, 3);
});

test('the backend document keys match the bundled downloads.config.json structure', async () => {
  const bundledUrl = new URL(
    '../../../apps/sdkwork-birdcoder2-portal-pc/public/config/downloads.config.json',
    import.meta.url,
  );
  const bundled = JSON.parse(readFileSync(bundledUrl, 'utf8')) as Record<string, unknown>;
  const bundledArtifacts = bundled.artifacts as Array<Record<string, unknown>>;

  const artifactKeys = new Set(bundledArtifacts.flatMap((artifact) => Object.keys(artifact)));
  const releaseKeys = new Set(Object.keys(bundled.release as Record<string, unknown>));

  assert.deepEqual(new Set(Object.keys(bundled)), new Set(['schemaVersion', 'release', 'artifacts']));
  assert.deepEqual(releaseKeys, new Set(['version', 'channel', 'releasedAt', 'downloadBaseUrl']));

  // The bundled document authors no `url`: an installer address is derived from
  // `release.downloadBaseUrl` plus `pkgName`. `url` is therefore the only optional artifact field,
  // and the backend document must use exactly the bundled keys plus that one.
  assert.equal(
    bundledArtifacts.some((artifact) => 'url' in artifact),
    false,
    'the bundled document derives installer addresses; it authors no url',
  );
  assert.deepEqual(
    artifactKeys,
    new Set([
      'id',
      'os',
      'arch',
      'format',
      'pkgName',
      'sha256',
      'deliveryType',
      'deviceForm',
      'installChannel',
      'qrUrl',
    ]),
  );

  const acceptedArtifactKeys = new Set([...artifactKeys, 'url']);
  // The backend cannot introduce a field the portal normalizer does not know.
  for (const artifact of DOWNLOAD_CONFIG_DOCUMENT.artifacts) {
    for (const key of Object.keys(artifact)) {
      assert.ok(
        acceptedArtifactKeys.has(key),
        `backend artifact field "${key}" is not in downloads.config.json`,
      );
    }
  }
  for (const key of Object.keys(DOWNLOAD_CONFIG_DOCUMENT.release)) {
    assert.ok(releaseKeys.has(key), `backend release field "${key}" is not in downloads.config.json`);
  }
});

test('no backend base URL means the backend loader is not engaged', async () => {
  assert.equal(await loadDownloadBackendCatalog({ appApiBaseUrl: '' }), undefined);
  assert.equal(await loadDownloadBackendCatalog({ appApiBaseUrl: '   ' }), undefined);
});

test('loadDownloadCatalog prefers the backend config and never fetches the bundled fallback', async () => {
  const { fetchImpl, calls } = fetchRecorder((url) => {
    if (url.endsWith('/downloads/config/sdkwork-birdcoder2-portal-pc')) {
      return jsonResponse({ code: 0, data: { item: DOWNLOAD_CONFIG_DOCUMENT } });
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
