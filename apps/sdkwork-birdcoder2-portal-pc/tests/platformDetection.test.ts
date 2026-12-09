import { test } from 'vitest';
import assert from 'node:assert/strict';
import { buildQrSvgData, DOWNLOAD_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  DESKTOP_OS_ORDER,
  detectDeviceFormFactor,
  detectPlatformFromSignals,
  DOWNLOAD_ARTIFACTS,
  filterArtifactsByDeviceForm,
  getArtifactsForOs,
  getFirstAvailableOs,
  isArtifactComingSoon,
  isMobileOs,
  isOsComingSoon,
  MOBILE_OS_ORDER,
  resolveArtifact,
  triggerDirectArtifactDownload,
} from '@sdkwork/birdcoder2-portal-pc-core';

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

test('resolveArtifact returns valid matching OS and CPU architecture artifacts across all platforms', () => {
  for (const os of [...DESKTOP_OS_ORDER, ...MOBILE_OS_ORDER]) {
    const items = getArtifactsForOs(os);
    assert.ok(items.length >= 1, `Expected artifacts for ${os}`);
    const resolved = resolveArtifact(os, items[0].arch);
    assert.equal(resolved.os, os);
  }

  assert.equal(resolveArtifact('linux', 'arm64').pkgName, 'Birdcoder-1.8.0-linux-arm64.deb');
  assert.equal(resolveArtifact('linux', 'x64').pkgName, 'Birdcoder-1.8.0-linux-amd64.deb');
  assert.equal(resolveArtifact('windows', 'arm64').pkgName, 'Birdcoder-1.8.0-Windows-arm64.exe');
  assert.equal(resolveArtifact('macos', 'arm64').pkgName, 'Birdcoder-1.8.0-macOS-arm64.dmg');
});

test('mini-program artifacts use direct QR scanning and never trigger binary download', () => {
  const miniApps = getArtifactsForOs('miniprogram');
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

  const linuxDeb = resolveArtifact('linux', 'x64');
  assert.equal(isArtifactComingSoon(linuxDeb, comingSoon), true);
  assert.equal(triggerDirectArtifactDownload(linuxDeb, { comingSoonPlatforms: comingSoon }), false);

  assert.equal(getFirstAvailableOs(['macos', 'windows', 'harmonyos_pc'], 'desktop'), 'linux');
  assert.equal(getFirstAvailableOs([...DESKTOP_OS_ORDER], 'desktop'), null);
});

test('download artifacts omit redundant file size labels across desktop and mobile builds', () => {
  for (const os of [...DESKTOP_OS_ORDER, ...MOBILE_OS_ORDER]) {
    for (const artifact of getArtifactsForOs(os)) {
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

  const iosTabletBuilds = filterArtifactsByDeviceForm(getArtifactsForOs('ios'), 'tablet');
  assert.ok(iosTabletBuilds.some((a) => a.id === 'ios-ipados-hd'));
  assert.equal(resolveArtifact('ios', 'arm64', true).id, 'ios-ipados-hd');
  assert.equal(resolveArtifact('android', 'arm64', true).id, 'android-tablet-hd');

  const androidPhoneBuilds = filterArtifactsByDeviceForm(getArtifactsForOs('android'), 'phone');
  assert.equal(androidPhoneBuilds.some((a) => a.id === 'android-tablet-hd'), false);
  assert.ok(androidPhoneBuilds.some((a) => a.id === 'android-arm64'));
  assert.ok(androidPhoneBuilds.some((a) => a.id === 'android-playstore'));

  for (const loc of ['en', 'zh-CN', 'ja', 'es'] as const) {
    for (const artifact of DOWNLOAD_ARTIFACTS) {
      assert.ok(
        DOWNLOAD_TRANSLATIONS[loc].artifactLabels[artifact.id],
        `Missing translation for ${artifact.id} in locale ${loc}`,
      );
    }
  }
});
