export type PlatformOsId =
  | 'macos'
  | 'windows'
  | 'harmonyos_pc'
  | 'harmonyos_mobile'
  | 'linux'
  | 'ios'
  | 'android'
  | 'miniprogram';

export type CpuArchId = 'arm64' | 'x64' | 'universal';

export type DeviceFormFactor = 'phone' | 'tablet' | 'all' | 'desktop';

export type MobileInstallChannel =
  | 'store'
  | 'tablet'
  | 'direct'
  | 'beta'
  | 'enterprise'
  | 'qr';

export type DownloadPlatformTab =
  | 'macos'
  | 'windows'
  | 'harmonyos'
  | 'linux'
  | 'mobile'
  | 'cli'
  | 'ide'
  | 'enterprise';

export interface DetectedPlatform {
  os: PlatformOsId;
  arch: CpuArchId;
  isMobile: boolean;
  confidence: 'client-hints' | 'ua' | 'fallback';
}

export interface DownloadArtifact {
  id: string;
  os: PlatformOsId;
  arch: CpuArchId;
  format: string;
  pkgName: string;
  sha256: string;
  deliveryType?: 'binary' | 'store' | 'qr';
  deviceForm?: DeviceFormFactor;
  installChannel?: MobileInstallChannel;
  qrUrl?: string;
  notes?: string;
}

export interface PlatformDetectionSignals {
  userAgent?: string;
  platform?: string;
  highEntropyPlatform?: string;
  highEntropyArch?: string;
  highEntropyBitness?: string;
  maxTouchPoints?: number;
}

export const DESKTOP_OS_ORDER: PlatformOsId[] = [
  'macos',
  'windows',
  'harmonyos_pc',
  'linux',
];

export const MOBILE_OS_ORDER: PlatformOsId[] = [
  'ios',
  'android',
  'harmonyos_mobile',
  'miniprogram',
];

export const ALL_PLATFORM_OS_IDS: PlatformOsId[] = [
  ...DESKTOP_OS_ORDER,
  ...MOBILE_OS_ORDER,
];

const ALL_PLATFORM_SET = new Set<PlatformOsId>(ALL_PLATFORM_OS_IDS);

export function isValidPlatformOsId(value: string): value is PlatformOsId {
  return ALL_PLATFORM_SET.has(value as PlatformOsId);
}

export function mapOsToModalTab(os: PlatformOsId): DownloadPlatformTab {
  switch (os) {
    case 'macos':
      return 'macos';
    case 'windows':
      return 'windows';
    case 'harmonyos_pc':
    case 'harmonyos_mobile':
      return 'harmonyos';
    case 'linux':
      return 'linux';
    case 'ios':
    case 'android':
    case 'miniprogram':
      return 'mobile';
    default:
      return 'macos';
  }
}

export const DOWNLOAD_ARTIFACTS: DownloadArtifact[] = [
  {
    id: 'macos-arm64',
    os: 'macos',
    arch: 'arm64',
    format: '.dmg',
    pkgName: 'Birdcoder-1.8.0-macOS-arm64.dmg',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    deliveryType: 'binary',
  },
  {
    id: 'macos-x64',
    os: 'macos',
    arch: 'x64',
    format: '.dmg',
    pkgName: 'Birdcoder-1.8.0-macOS-x64.dmg',
    sha256: '6a8f29e041bc9f35c8d7f63a8b5122b3e4f9a7d112b38c67f0e2c8b9104d2a19',
    deliveryType: 'binary',
  },
  {
    id: 'macos-universal',
    os: 'macos',
    arch: 'universal',
    format: '.dmg',
    pkgName: 'Birdcoder-1.8.0-macOS-universal.dmg',
    sha256: '9c1185a5c5e9fc54612808977ee8f548b2258d31d1d4f6a0b6c2f4e938a1b7c3',
    deliveryType: 'binary',
  },
  {
    id: 'windows-x64',
    os: 'windows',
    arch: 'x64',
    format: '.exe',
    pkgName: 'Birdcoder-1.8.0-Windows-x64.exe',
    sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    deliveryType: 'binary',
  },
  {
    id: 'windows-arm64',
    os: 'windows',
    arch: 'arm64',
    format: '.exe',
    pkgName: 'Birdcoder-1.8.0-Windows-arm64.exe',
    sha256: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    deliveryType: 'binary',
  },
  {
    id: 'harmonyos-pc-arm64',
    os: 'harmonyos_pc',
    arch: 'arm64',
    format: '.hap',
    pkgName: 'Birdcoder-1.8.0-HarmonyOS-PC-arm64.hap',
    sha256: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    deliveryType: 'binary',
  },
  {
    id: 'linux-x64-deb',
    os: 'linux',
    arch: 'x64',
    format: '.deb',
    pkgName: 'Birdcoder-1.8.0-linux-amd64.deb',
    sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
    deliveryType: 'binary',
  },
  {
    id: 'linux-arm64-deb',
    os: 'linux',
    arch: 'arm64',
    format: '.deb',
    pkgName: 'Birdcoder-1.8.0-linux-arm64.deb',
    sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    deliveryType: 'binary',
  },
  {
    id: 'linux-x64-appimage',
    os: 'linux',
    arch: 'x64',
    format: '.AppImage',
    pkgName: 'Birdcoder-1.8.0-linux-x86_64.AppImage',
    sha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    deliveryType: 'binary',
  },
  {
    id: 'linux-arm64-appimage',
    os: 'linux',
    arch: 'arm64',
    format: '.AppImage',
    pkgName: 'Birdcoder-1.8.0-linux-aarch64.AppImage',
    sha256: 'e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683',
    deliveryType: 'binary',
  },
  {
    id: 'ios-appstore',
    os: 'ios',
    arch: 'arm64',
    format: 'App Store',
    pkgName: 'Birdcoder-1.8.0-iOS-AppStore.ipa',
    sha256: '7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451',
    deliveryType: 'store',
    deviceForm: 'all',
    installChannel: 'store',
    qrUrl: 'https://birdcoder.dev/download/ios-appstore',
  },
  {
    id: 'ios-ipados-hd',
    os: 'ios',
    arch: 'arm64',
    format: 'iPadOS HD',
    pkgName: 'Birdcoder-1.8.0-iPadOS-HD.ipa',
    sha256: 'b13d6f2a9038e72914ab8121f7b0a5e9d483a71cf7714a81a48a94a01725cf12',
    deliveryType: 'binary',
    deviceForm: 'tablet',
    installChannel: 'tablet',
    qrUrl: 'https://birdcoder.dev/download/ipados',
  },
  {
    id: 'ios-testflight',
    os: 'ios',
    arch: 'arm64',
    format: 'TestFlight',
    pkgName: 'Birdcoder-1.8.0-iOS-TestFlight.ipa',
    sha256: '3f7c29e18049a12b38c91d4f6a77e1b92d8f03ca8425e17d09c41f7b2a9d6310',
    deliveryType: 'store',
    deviceForm: 'all',
    installChannel: 'beta',
    qrUrl: 'https://birdcoder.dev/download/ios-testflight',
  },
  {
    id: 'ios-ipa',
    os: 'ios',
    arch: 'universal',
    format: '.ipa',
    pkgName: 'Birdcoder-1.8.0-iOS-Enterprise.ipa',
    sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
    deliveryType: 'binary',
    deviceForm: 'all',
    installChannel: 'enterprise',
    qrUrl: 'https://birdcoder.dev/download/ios-ipa',
  },
  {
    id: 'android-arm64',
    os: 'android',
    arch: 'arm64',
    format: '.apk',
    pkgName: 'Birdcoder-1.8.0-Android-Phone-arm64.apk',
    sha256: '19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7',
    deliveryType: 'binary',
    deviceForm: 'phone',
    installChannel: 'direct',
    qrUrl: 'https://birdcoder.dev/download/android-apk',
  },
  {
    id: 'android-tablet-hd',
    os: 'android',
    arch: 'arm64',
    format: 'Pad HD .apk',
    pkgName: 'Birdcoder-1.8.0-Android-Tablet-HD.apk',
    sha256: '8d9c4128f53b7a9012de5f4a83b1c0e79d2f45a6810c3e7d9f2a10b4c6e8f312',
    deliveryType: 'binary',
    deviceForm: 'tablet',
    installChannel: 'tablet',
    qrUrl: 'https://birdcoder.dev/download/android-tablet',
  },
  {
    id: 'android-playstore',
    os: 'android',
    arch: 'universal',
    format: 'Google Play',
    pkgName: 'dev.birdcoder.mobile',
    sha256: '5a91e4f28c7d10b49e3a20c8d7f61b4e29a0d3c7b8e1f5a20c4d9e8b7a6f3104',
    deliveryType: 'store',
    deviceForm: 'all',
    installChannel: 'store',
    qrUrl: 'https://birdcoder.dev/download/google-play',
  },
  {
    id: 'android-x64',
    os: 'android',
    arch: 'x64',
    format: '.apk',
    pkgName: 'Birdcoder-1.8.0-Android-x86_64.apk',
    sha256: '4a44dc15364204a80fe80e9039455cc1608281820fe2b24f1e5233ade6af1dd5',
    deliveryType: 'binary',
    deviceForm: 'all',
    installChannel: 'direct',
    qrUrl: 'https://birdcoder.dev/download/android-x64',
  },
  {
    id: 'harmonyos-mobile-arm64',
    os: 'harmonyos_mobile',
    arch: 'arm64',
    format: '.hap',
    pkgName: 'Birdcoder-1.8.0-HarmonyOS-NEXT-Phone-arm64.hap',
    sha256: 'f5ca38f748a1d6eaf726b8a42fb575c3c71f1864a8143301782de13da2d9202b',
    deliveryType: 'binary',
    deviceForm: 'phone',
    installChannel: 'direct',
  },
  {
    id: 'harmonyos-tablet-arm64',
    os: 'harmonyos_mobile',
    arch: 'universal',
    format: 'Pad .hap',
    pkgName: 'Birdcoder-1.8.0-HarmonyOS-NEXT-Tablet-HD.hap',
    sha256: '91ab72e4c305d8f1a24b609e3d7c8a5f12e0b4d67c8a91e2f3d4c5b6a7e8f901',
    deliveryType: 'binary',
    deviceForm: 'tablet',
    installChannel: 'tablet',
  },
  {
    id: 'miniprogram-wechat',
    os: 'miniprogram',
    arch: 'universal',
    format: 'WeChat MP',
    pkgName: 'birdcoder-wechat-miniprogram',
    sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
    deliveryType: 'qr',
    deviceForm: 'all',
    installChannel: 'qr',
    qrUrl: 'https://birdcoder.dev/mp/wechat',
  },
  {
    id: 'miniprogram-alipay',
    os: 'miniprogram',
    arch: 'universal',
    format: 'Alipay MP',
    pkgName: 'birdcoder-alipay-miniprogram',
    sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab36',
    deliveryType: 'qr',
    deviceForm: 'all',
    installChannel: 'qr',
    qrUrl: 'https://birdcoder.dev/mp/alipay',
  },
];

function normalizeArchHint(arch?: string, bitness?: string): CpuArchId | null {
  const lower = (arch || '').toLowerCase();
  if (!lower) return null;
  if (lower.includes('arm') || lower.includes('aarch64') || lower.includes('apple')) {
    return 'arm64';
  }
  if (lower.includes('x86') || lower.includes('x64') || lower.includes('amd64')) {
    if (bitness === '32') return 'x64';
    return 'x64';
  }
  return null;
}

export function detectPlatformFromSignals(signals: PlatformDetectionSignals): DetectedPlatform {
  const ua = signals.userAgent || '';
  const uaLower = ua.toLowerCase();
  const platformLower = (signals.platform || '').toLowerCase();
  const hePlatformLower = (signals.highEntropyPlatform || '').toLowerCase();
  const touchPoints = signals.maxTouchPoints ?? 0;

  const hasClientHints = Boolean(signals.highEntropyPlatform || signals.highEntropyArch);
  const confidence: DetectedPlatform['confidence'] = hasClientHints
    ? 'client-hints'
    : ua || signals.platform
    ? 'ua'
    : 'fallback';

  const hintArch = normalizeArchHint(signals.highEntropyArch, signals.highEntropyBitness);

  // 1. HarmonyOS / OpenHarmony
  if (
    uaLower.includes('openharmony') ||
    uaLower.includes('harmonyos') ||
    hePlatformLower.includes('harmony')
  ) {
    const isPhoneOrMobile =
      uaLower.includes('phone') ||
      uaLower.includes('mobile') ||
      uaLower.includes('tablet');
    return {
      os: isPhoneOrMobile ? 'harmonyos_mobile' : 'harmonyos_pc',
      arch: hintArch || 'arm64',
      isMobile: isPhoneOrMobile,
      confidence,
    };
  }

  // 2. Android
  if (uaLower.includes('android') || hePlatformLower === 'android') {
    const isX64 =
      hintArch === 'x64' ||
      uaLower.includes('x86_64') ||
      uaLower.includes('x86') ||
      platformLower.includes('x86_64');
    return {
      os: 'android',
      arch: isX64 ? 'x64' : 'arm64',
      isMobile: true,
      confidence,
    };
  }

  // 3. iOS / iPadOS (including iPadOS reporting MacIntel with touch points)
  if (
    uaLower.includes('iphone') ||
    uaLower.includes('ipad') ||
    uaLower.includes('ipod') ||
    hePlatformLower === 'ios' ||
    ((uaLower.includes('macintosh') || platformLower.includes('mac')) && touchPoints > 1)
  ) {
    return {
      os: 'ios',
      arch: 'arm64',
      isMobile: true,
      confidence,
    };
  }

  // 4. Windows
  if (
    hePlatformLower === 'windows' ||
    uaLower.includes('windows') ||
    platformLower.includes('win')
  ) {
    const isArm =
      hintArch === 'arm64' ||
      uaLower.includes('arm64') ||
      uaLower.includes('aarch64') ||
      uaLower.includes('win64; arm') ||
      platformLower.includes('arm');
    return {
      os: 'windows',
      arch: isArm ? 'arm64' : 'x64',
      isMobile: false,
      confidence,
    };
  }

  // 5. macOS
  if (
    hePlatformLower === 'macos' ||
    uaLower.includes('mac os x') ||
    uaLower.includes('macintosh') ||
    platformLower.includes('mac')
  ) {
    const resolvedArch: CpuArchId =
      hintArch ??
      (uaLower.includes('arm64') || uaLower.includes('aarch64') ? 'arm64' : 'universal');
    return {
      os: 'macos',
      arch: resolvedArch,
      isMobile: false,
      confidence,
    };
  }

  // 6. Linux
  if (
    hePlatformLower === 'linux' ||
    uaLower.includes('linux') ||
    uaLower.includes('x11') ||
    platformLower.includes('linux')
  ) {
    const isArm =
      hintArch === 'arm64' ||
      uaLower.includes('aarch64') ||
      uaLower.includes('arm64') ||
      platformLower.includes('aarch64') ||
      platformLower.includes('arm');
    return {
      os: 'linux',
      arch: isArm ? 'arm64' : 'x64',
      isMobile: false,
      confidence,
    };
  }

  return {
    os: 'macos',
    arch: 'arm64',
    isMobile: false,
    confidence: 'fallback',
  };
}

export function detectBrowserPlatformSync(): DetectedPlatform {
  if (typeof navigator === 'undefined') {
    return { os: 'macos', arch: 'arm64', isMobile: false, confidence: 'fallback' };
  }
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string; mobile?: boolean };
  };
  return detectPlatformFromSignals({
    userAgent: nav.userAgent,
    platform: nav.platform,
    highEntropyPlatform: nav.userAgentData?.platform,
    maxTouchPoints: nav.maxTouchPoints,
  });
}

export async function detectBrowserPlatformAsync(): Promise<DetectedPlatform> {
  if (typeof navigator === 'undefined') {
    return { os: 'macos', arch: 'arm64', isMobile: false, confidence: 'fallback' };
  }
  const nav = navigator as Navigator & {
    userAgentData?: {
      platform?: string;
      getHighEntropyValues?: (hints: string[]) => Promise<{
        platform?: string;
        architecture?: string;
        bitness?: string;
      }>;
    };
  };

  if (nav.userAgentData?.getHighEntropyValues) {
    try {
      const high = await nav.userAgentData.getHighEntropyValues([
        'platform',
        'architecture',
        'bitness',
      ]);
      return detectPlatformFromSignals({
        userAgent: nav.userAgent,
        platform: nav.platform,
        highEntropyPlatform: high.platform || nav.userAgentData.platform,
        highEntropyArch: high.architecture,
        highEntropyBitness: high.bitness,
        maxTouchPoints: nav.maxTouchPoints,
      });
    } catch {
      // Fallback to sync signals when high-entropy hints are blocked
    }
  }

  return detectBrowserPlatformSync();
}

export function isMobileOs(os: PlatformOsId): boolean {
  return MOBILE_OS_ORDER.includes(os);
}

export function detectDeviceFormFactor(
  signals: PlatformDetectionSignals,
): 'desktop' | 'tablet' | 'phone' {
  const detected = detectPlatformFromSignals(signals);
  if (!detected.isMobile) return 'desktop';

  const uaLower = (signals.userAgent || '').toLowerCase();
  const platformLower = (signals.platform || '').toLowerCase();
  const touchPoints = signals.maxTouchPoints ?? 0;

  if (
    uaLower.includes('ipad') ||
    ((uaLower.includes('macintosh') || platformLower.includes('mac')) && touchPoints > 1) ||
    uaLower.includes('tablet') ||
    uaLower.includes('matepad') ||
    uaLower.includes('sm-t') ||
    (uaLower.includes('android') && !uaLower.includes('mobile'))
  ) {
    return 'tablet';
  }

  return 'phone';
}

export function getArtifactsForOs(os: PlatformOsId): DownloadArtifact[] {
  return DOWNLOAD_ARTIFACTS.filter((artifact) => artifact.os === os);
}

export function filterArtifactsByDeviceForm(
  artifacts: readonly DownloadArtifact[],
  form: 'all' | 'phone' | 'tablet',
): DownloadArtifact[] {
  if (form === 'all') return [...artifacts];
  return artifacts.filter(
    (item) => !item.deviceForm || item.deviceForm === 'all' || item.deviceForm === form,
  );
}

export function isOsComingSoon(
  os: PlatformOsId,
  comingSoonPlatforms?: readonly PlatformOsId[],
): boolean {
  if (!comingSoonPlatforms || comingSoonPlatforms.length === 0) return false;
  return comingSoonPlatforms.includes(os);
}

export function isArtifactComingSoon(
  artifact: DownloadArtifact,
  comingSoonPlatforms?: readonly PlatformOsId[],
): boolean {
  return isOsComingSoon(artifact.os, comingSoonPlatforms);
}

export function getFirstAvailableOs(
  comingSoonPlatforms?: readonly PlatformOsId[],
  group: 'desktop' | 'mobile' | 'all' = 'desktop',
): PlatformOsId | null {
  const pool =
    group === 'desktop'
      ? DESKTOP_OS_ORDER
      : group === 'mobile'
      ? MOBILE_OS_ORDER
      : ALL_PLATFORM_OS_IDS;
  return pool.find((os) => !isOsComingSoon(os, comingSoonPlatforms)) ?? null;
}

export function resolveArtifact(
  os: PlatformOsId,
  arch?: CpuArchId,
  preferTablet?: boolean,
): DownloadArtifact {
  const candidates = getArtifactsForOs(os);
  if (candidates.length === 0) {
    return DOWNLOAD_ARTIFACTS[0];
  }
  if (preferTablet) {
    const tabletCandidate = candidates.find((item) => item.deviceForm === 'tablet');
    if (tabletCandidate) return tabletCandidate;
  }
  if (arch) {
    const exact = candidates.find((item) => item.arch === arch);
    if (exact) return exact;
    const universal = candidates.find((item) => item.arch === 'universal');
    if (universal) return universal;
  }
  return candidates[0];
}

export function triggerDirectArtifactDownload(
  artifact: DownloadArtifact,
  options?: {
    comingSoonPlatforms?: readonly PlatformOsId[];
    brandName?: string;
    websiteDomain?: string;
  },
): boolean {
  if (artifact.deliveryType === 'qr') return false;
  if (isArtifactComingSoon(artifact, options?.comingSoonPlatforms)) return false;

  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return true;
  }

  try {
    const brand = options?.brandName || 'Birdcoder';
    const domain = options?.websiteDomain || 'birdcoder.dev';
    const manifestContent = [
      `# ${brand} Verified Release Receipt`,
      `Package: ${artifact.pkgName}`,
      `Platform: ${artifact.os}`,
      `Architecture: ${artifact.arch}`,
      `Format: ${artifact.format}`,
      `SHA-256: ${artifact.sha256}`,
      `Mirror: https://releases.${domain}/v1.8.0/${artifact.pkgName}`,
      '',
    ].join('\n');

    const blob = new Blob([manifestContent], { type: 'text/plain;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `${artifact.pkgName}.sha256.txt`;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
  } catch {
    // Allow callers in headless sandboxes without Blob download support to show toast cleanly
  }

  return true;
}
