import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildQrSvgData, DOWNLOAD_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  DESKTOP_OS_ORDER,
  detectDeviceFormFactor,
  detectPlatformFromSignals,
  type DownloadCatalog,
  filterArtifactsByDeviceForm,
  getArtifactsForOs,
  getFirstAvailableOs,
  isArtifactComingSoon,
  isMobileOs,
  isOsComingSoon,
  MOBILE_OS_ORDER,
  normalizeDownloadConfig,
  resolveArtifact,
  triggerDirectArtifactDownload,
} from '@sdkwork/birdcoder2-portal-pc-core';

/**
 * The download catalog is authored data, so the contract test loads the same document the browser
 * fetches instead of importing a hardcoded array.
 */
const DOWNLOAD_CONFIG_PATH = new URL('../public/config/downloads.config.json', import.meta.url);

function readDownloadConfigDocument(): unknown {
  return JSON.parse(readFileSync(DOWNLOAD_CONFIG_PATH, 'utf8'));
}

const publishedConfig = normalizeDownloadConfig(readDownloadConfigDocument());
const catalog: DownloadCatalog = publishedConfig.catalog;

test('the published download configuration normalizes without reporting a single issue', () => {
  assert.deepEqual(publishedConfig.issues, []);
  assert.equal(catalog.source, 'config');
  assert.ok(catalog.artifacts.length >= 20, 'every platform family must ship at least one build');
  assert.match(catalog.release.version, /^\d+\.\d+\.\d+$/u);
  assert.ok(catalog.release.downloadBaseUrl.startsWith('https://'));

  const ids = catalog.artifacts.map((artifact) => artifact.id);
  assert.equal(new Set(ids).size, ids.length, 'artifact ids must stay unique');

  for (const os of [...DESKTOP_OS_ORDER, ...MOBILE_OS_ORDER]) {
    assert.ok(getArtifactsForOs(catalog, os).length >= 1, `Expected artifacts for ${os}`);
  }
});

test('detectPlatformFromSignals detects macOS Apple Silicon and Intel via Client Hints', () => {
  const appleSilicon = detectPlatformFromSignals({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'MacIntel',
    highEntropyPlatform: 'macOS',
    highEntropyArch: 'arm',
  });
  assert.deepEqual(appleSilicon, {
    os: 'macos',
    arch: 'arm64',
    isMobile: false,
    confidence: 'client-hints',
  });

  const intelMac = detectPlatformFromSignals({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'MacIntel',
    highEntropyPlatform: 'macOS',
    highEntropyArch: 'x86',
  });
  assert.deepEqual(intelMac, {
    os: 'macos',
    arch: 'x64',
    isMobile: false,
    confidence: 'client-hints',
  });

  const safariMac = detectPlatformFromSignals({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
    platform: 'MacIntel',
  });
  assert.equal(safariMac.os, 'macos');
  assert.equal(safariMac.arch, 'universal');
});

test('detectPlatformFromSignals detects Windows x64 and Windows ARM64', () => {
  const winX64 = detectPlatformFromSignals({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'Win32',
    highEntropyPlatform: 'Windows',
    highEntropyArch: 'x86',
  });
  assert.equal(winX64.os, 'windows');
  assert.equal(winX64.arch, 'x64');

  const winArm64 = detectPlatformFromSignals({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'Win32',
    highEntropyPlatform: 'Windows',
    highEntropyArch: 'arm',
  });
  assert.equal(winArm64.os, 'windows');
  assert.equal(winArm64.arch, 'arm64');
});

test('detectPlatformFromSignals detects Linux x64 and Linux ARM64', () => {
  const linuxX64 = detectPlatformFromSignals({
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'Linux x86_64',
  });
  assert.equal(linuxX64.os, 'linux');
  assert.equal(linuxX64.arch, 'x64');

  const linuxArm = detectPlatformFromSignals({
    userAgent: 'Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    platform: 'Linux aarch64',
  });
  assert.equal(linuxArm.os, 'linux');
  assert.equal(linuxArm.arch, 'arm64');
});

test('detectPlatformFromSignals detects HarmonyOS PC/Mobile, iPadOS Touch, iOS, and Android', () => {
  const harmonyMobile = detectPlatformFromSignals({
    userAgent: 'Mozilla/5.0 (Phone; OpenHarmony 5.0) AppleWebKit/537.36 ArkWeb/4.1.6',
  });
  assert.equal(harmonyMobile.os, 'harmonyos_mobile');
  assert.equal(harmonyMobile.isMobile, true);

  const harmonyPc = detectPlatformFromSignals({
    userAgent: 'Mozilla/5.0 (PC; HarmonyOS 5.0) AppleWebKit/537.36',
  });
  assert.equal(harmonyPc.os, 'harmonyos_pc');
  assert.equal(harmonyPc.isMobile, false);

  const ipadTouch = detectPlatformFromSignals({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 5,
  });
  assert.equal(ipadTouch.os, 'ios');
  assert.equal(ipadTouch.isMobile, true);

  const android = detectPlatformFromSignals({
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/134.0.0.0 Mobile Safari/537.36',
    platform: 'Linux armv8l',
  });
  assert.equal(android.os, 'android');
  assert.equal(android.arch, 'arm64');
  assert.equal(android.isMobile, true);
});

test('resolveArtifact returns the matching OS and CPU architecture build from the catalog', () => {
  for (const os of [...DESKTOP_OS_ORDER, ...MOBILE_OS_ORDER]) {
    const items = getArtifactsForOs(catalog, os);
    const resolved = resolveArtifact(catalog, os, items[0].arch);
    assert.ok(resolved, `Expected a resolved artifact for ${os}`);
    assert.equal(resolved.os, os);
  }

  assert.equal(
    resolveArtifact(catalog, 'linux', 'arm64')?.pkgName,
    'Birdcoder-1.8.0-linux-arm64.deb',
  );
  assert.equal(
    resolveArtifact(catalog, 'linux', 'x64')?.pkgName,
    'Birdcoder-1.8.0-linux-amd64.deb',
  );
  assert.equal(
    resolveArtifact(catalog, 'windows', 'arm64')?.pkgName,
    'Birdcoder-1.8.0-Windows-arm64.exe',
  );
  assert.equal(
    resolveArtifact(catalog, 'macos', 'arm64')?.pkgName,
    'Birdcoder-1.8.0-macOS-arm64.dmg',
  );

  // A platform the catalog does not describe resolves to null instead of a placeholder artifact.
  const empty = normalizeDownloadConfig({ release: { version: '9.9.9' }, artifacts: [] }).catalog;
  assert.equal(resolveArtifact(empty, 'macos', 'arm64'), null);
});

test('mini-program artifacts use direct QR scanning and never trigger binary download', () => {
  const miniApps = getArtifactsForOs(catalog, 'miniprogram');
  assert.equal(miniApps.length, 2);

  for (const app of miniApps) {
    assert.equal(app.deliveryType, 'qr');
    assert.ok(app.qrUrl?.startsWith('https://birdcoder.dev/mp/'));
    assert.equal(triggerDirectArtifactDownload(app), false);

    const qr = buildQrSvgData(app.qrUrl!);
    assert.ok(qr.size >= 21, 'QR version matrix must be at least 21x21');
    assert.ok(qr.darkModuleCount > 100, 'QR matrix must encode real finder and data modules');
    assert.ok(qr.pathData.startsWith('M'), 'QR SVG path data must start with move command');
  }
});

test('comingSoon configuration blocks binary download and computes available fallback OS cleanly', () => {
  const comingSoon = ['harmonyos_pc', 'harmonyos_mobile', 'linux'] as const;
  assert.equal(isOsComingSoon('harmonyos_pc', comingSoon), true);
  assert.equal(isOsComingSoon('linux', comingSoon), true);
  assert.equal(isOsComingSoon('macos', comingSoon), false);

  const linuxDeb = resolveArtifact(catalog, 'linux', 'x64');
  assert.ok(linuxDeb);
  assert.equal(isArtifactComingSoon(linuxDeb, comingSoon), true);
  assert.equal(triggerDirectArtifactDownload(linuxDeb, { comingSoonPlatforms: comingSoon }), false);

  assert.equal(getFirstAvailableOs(['macos', 'windows', 'harmonyos_pc'], 'desktop'), 'linux');
  assert.equal(getFirstAvailableOs([...DESKTOP_OS_ORDER], 'desktop'), null);
});

test('download artifacts omit redundant file size labels across desktop and mobile builds', () => {
  for (const os of [...DESKTOP_OS_ORDER, ...MOBILE_OS_ORDER]) {
    for (const artifact of getArtifactsForOs(catalog, os)) {
      assert.equal('sizeLabel' in artifact, false);
    }
  }
});

test('mobile downloads distinguish phone, tablet HD, and multi-channel delivery cleanly across 4 locales', () => {
  assert.equal(isMobileOs('ios'), true);
  assert.equal(isMobileOs('android'), true);
  assert.equal(isMobileOs('windows'), false);

  assert.equal(
    detectDeviceFormFactor({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    }),
    'tablet',
  );
  assert.equal(
    detectDeviceFormFactor({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Xiaomi Pad 6) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36',
    }),
    'tablet',
  );
  assert.equal(
    detectDeviceFormFactor({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/134.0.0.0 Mobile Safari/537.36',
    }),
    'phone',
  );

  const iosTabletBuilds = filterArtifactsByDeviceForm(getArtifactsForOs(catalog, 'ios'), 'tablet');
  assert.ok(iosTabletBuilds.some((a) => a.id === 'ios-ipados-hd'));
  assert.equal(resolveArtifact(catalog, 'ios', 'arm64', true)?.id, 'ios-ipados-hd');
  assert.equal(resolveArtifact(catalog, 'android', 'arm64', true)?.id, 'android-tablet-hd');

  const androidPhoneBuilds = filterArtifactsByDeviceForm(
    getArtifactsForOs(catalog, 'android'),
    'phone',
  );
  assert.equal(androidPhoneBuilds.some((a) => a.id === 'android-tablet-hd'), false);
  assert.ok(androidPhoneBuilds.some((a) => a.id === 'android-arm64'));
  assert.ok(androidPhoneBuilds.some((a) => a.id === 'android-playstore'));

  for (const loc of ['en', 'zh-CN', 'ja', 'es'] as const) {
    for (const artifact of catalog.artifacts) {
      assert.ok(
        DOWNLOAD_TRANSLATIONS[loc].artifactLabels[artifact.id],
        `Missing translation for ${artifact.id} in locale ${loc}`,
      );
    }
  }
});
