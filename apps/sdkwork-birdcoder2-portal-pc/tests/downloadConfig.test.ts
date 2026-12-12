import { beforeEach, test } from 'vitest';
import assert from 'node:assert/strict';
import {
  createEmptyDownloadCatalog,
  expandDownloadTokens,
  getDownloadCatalog,
  getDownloadConfigIssues,
  loadDownloadCatalog,
  normalizeDownloadConfig,
  publishDownloadCatalog,
  resetDownloadCatalog,
  resolveArtifactDownloadUrl,
  subscribeDownloadCatalog,
  type DownloadCatalog,
} from '@sdkwork/birdcoder2-portal-pc-core';

/**
 * The download catalog is edited by hand between releases, so its normalization contract — not a
 * particular document — is what these tests pin down.
 */

const RELEASE = {
  version: '2.1.0',
  channel: 'stable',
  releasedAt: '2026-01-05',
  downloadBaseUrl: 'https://releases.example.com/',
};

function documentWithArtifacts(artifacts: unknown[]): unknown {
  return { schemaVersion: 1, release: RELEASE, artifacts };
}

beforeEach(() => {
  resetDownloadCatalog();
});

test('{version} tokens and the release base URL expand into package names and asset URLs', () => {
  const { catalog, issues } = normalizeDownloadConfig(
    documentWithArtifacts([
      {
        id: 'macos-arm64',
        os: 'macos',
        arch: 'arm64',
        format: '.dmg',
        pkgName: 'Example-{version}-macOS-arm64.dmg',
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      },
    ]),
  );

  assert.deepEqual(issues, []);
  assert.equal(catalog.source, 'config');
  const [artifact] = catalog.artifacts;
  assert.equal(artifact.pkgName, 'Example-2.1.0-macOS-arm64.dmg');
  assert.equal(artifact.url, 'https://releases.example.com/v2.1.0/Example-2.1.0-macOS-arm64.dmg');
  assert.equal(artifact.deliveryType, 'binary');

  assert.equal(
    expandDownloadTokens('Example-{version}-{version}.dmg', catalog.release),
    'Example-2.1.0-2.1.0.dmg',
  );
});

test('an authored url wins, and release versions tolerate a leading v', () => {
  const { catalog, issues } = normalizeDownloadConfig({
    release: { version: 'v3.0.0', downloadBaseUrl: 'https://cdn.example.com' },
    artifacts: [
      {
        id: 'windows-x64',
        os: 'windows',
        arch: 'x64',
        pkgName: 'Example-{version}-Windows-x64.exe',
        url: '/downloads/Example-windows-latest.exe',
      },
    ],
  });

  assert.deepEqual(issues, []);
  assert.equal(catalog.release.version, '3.0.0');
  const [artifact] = catalog.artifacts;
  assert.equal(artifact.pkgName, 'Example-3.0.0-Windows-x64.exe');
  assert.equal(artifact.url, '/downloads/Example-windows-latest.exe');

  assert.equal(
    resolveArtifactDownloadUrl('', 'Example.zip', {
      ...catalog.release,
      downloadBaseUrl: 'https://cdn.example.com/',
    }),
    'https://cdn.example.com/v3.0.0/Example.zip',
  );
});

test('unknown platforms, duplicate ids, and malformed optional fields are reported, never thrown', () => {
  const { catalog, issues } = normalizeDownloadConfig(
    documentWithArtifacts([
      { id: 'macos-arm64', os: 'macos', arch: 'arm64', format: '.dmg', pkgName: 'A.dmg' },
      { id: 'macos-arm64', os: 'windows', arch: 'x64', pkgName: 'Duplicate.exe' },
      { id: 'solaris-runner', os: 'solaris', arch: 'x64', pkgName: 'S.run' },
      { os: 'linux' },
      {
        id: 'linux-x64-deb',
        os: 'linux',
        arch: 'riscv',
        pkgName: 'Example-{version}.deb',
        sha256: 'not-a-digest',
        qrUrl: 'javascript:alert(1)',
      },
    ]),
  );

  assert.equal(catalog.artifacts.length, 2, 'only the two well-formed entries survive');
  assert.equal(catalog.artifacts[1].arch, 'universal');
  assert.equal(catalog.artifacts[1].format, '');
  assert.equal(catalog.artifacts[1].sha256, 'not-a-digest');
  assert.equal(catalog.artifacts[1].qrUrl, undefined);

  const paths = issues.map((issue) => issue.path);
  assert.ok(paths.includes('artifacts[1].id'), 'duplicate id is reported');
  assert.ok(paths.includes('artifacts[2].os'), 'unknown platform is reported');
  assert.ok(paths.includes('artifacts[3].id'), 'missing id is reported');
  assert.ok(paths.includes('artifacts[4].arch'), 'unknown architecture is reported');
  assert.ok(paths.includes('artifacts[4].sha256'), 'malformed digest is reported');
  assert.ok(paths.includes('artifacts[4].qrUrl'), 'unsafe QR url is reported');
});

test('a document without usable artifacts normalizes to the empty catalog', () => {
  for (const document of [null, 'nope', [], { release: {}, artifacts: 'none' }]) {
    const { catalog, issues } = normalizeDownloadConfig(document);
    assert.equal(catalog.source, 'empty');
    assert.deepEqual(catalog.artifacts, []);
    assert.ok(issues.length > 0);
    assert.deepEqual(createEmptyDownloadCatalog().release, catalog.release);
  }

  const unsupportedSchema = normalizeDownloadConfig({ schemaVersion: 2, artifacts: [] });
  assert.ok(
    unsupportedSchema.issues.some((issue) => issue.path === 'schemaVersion'),
    'an unsupported schemaVersion is reported rather than silently accepted',
  );
});

test('publishing a catalog notifies subscribers and reset restores the empty snapshot', () => {
  let notifications = 0;
  const unsubscribe = subscribeDownloadCatalog(() => {
    notifications += 1;
  });

  assert.equal(getDownloadCatalog().source, 'empty');

  const { catalog } = normalizeDownloadConfig(
    documentWithArtifacts([{ id: 'macos-arm64', os: 'macos', pkgName: 'A.dmg' }]),
  );
  publishDownloadCatalog(catalog, []);
  assert.equal(notifications, 1);
  assert.equal(getDownloadCatalog(), catalog);
  assert.equal(getDownloadCatalog().artifacts.length, 1);

  resetDownloadCatalog();
  assert.equal(notifications, 2);
  assert.equal(getDownloadCatalog().source, 'empty');

  unsubscribe();
  publishDownloadCatalog(catalog, []);
  assert.equal(notifications, 2, 'unsubscribed listeners are not called');
});

test('loadDownloadCatalog publishes the served document and shares one in-flight request', async () => {
  let fetches = 0;
  const servedDocument = documentWithArtifacts([
    { id: 'windows-x64', os: 'windows', arch: 'x64', pkgName: 'Example-{version}.exe' },
  ]);
  const fetchImpl = (async () => {
    fetches += 1;
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => servedDocument,
    };
  }) as unknown as typeof fetch;

  const [first, second] = await Promise.all([
    loadDownloadCatalog({ fetchImpl, timeoutMs: 50 }),
    loadDownloadCatalog({ fetchImpl, timeoutMs: 50 }),
  ]);

  assert.equal(fetches, 1, 'concurrent callers must share the in-flight request');
  assert.equal(first, second);
  assert.equal(first.source, 'config');
  assert.equal(getDownloadCatalog().artifacts.length, 1);
  assert.equal(getDownloadCatalog().artifacts[0].pkgName, 'Example-2.1.0.exe');
});

test('a failed fetch degrades to the empty catalog and a later attempt retries', async () => {
  let attempts = 0;
  const fetchImpl = (async () => {
    attempts += 1;
    if (attempts === 1) {
      return { ok: false, status: 404, statusText: 'Not Found', json: async () => ({}) };
    }
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () =>
        documentWithArtifacts([{ id: 'linux-x64-deb', os: 'linux', pkgName: 'Example.deb' }]),
    };
  }) as unknown as typeof fetch;

  const failed: DownloadCatalog = await loadDownloadCatalog({ fetchImpl, timeoutMs: 50 });
  assert.equal(failed.source, 'empty');
  assert.deepEqual(getDownloadConfigIssues(), []);

  const recovered = await loadDownloadCatalog({ fetchImpl, timeoutMs: 50 });
  assert.equal(attempts, 2);
  assert.equal(recovered.source, 'config');
  assert.equal(recovered.artifacts.length, 1);
});
