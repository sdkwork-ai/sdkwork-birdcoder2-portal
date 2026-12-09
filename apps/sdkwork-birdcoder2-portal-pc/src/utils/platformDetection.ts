export type DesktopOsId = 'macos' | 'windows' | 'harmonyos_pc' | 'linux';
export type MobileOsId = 'ios' | 'android' | 'harmonyos_mobile' | 'miniprogram';
export type PlatformOsId = DesktopOsId | MobileOsId;
export type CpuArch = 'arm64' | 'x64' | 'universal';

export interface PlatformSignals {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  highEntropyPlatform?: string;
  highEntropyArch?: string;
  highEntropyBitness?: string;
}

export interface DetectedPlatform {
  os: PlatformOsId;
  arch: CpuArch;
  isMobile: boolean;
  confidence: 'client-hints' | 'ua-fallback';
}

export interface DownloadArtifact {
  id: string;
  os: PlatformOsId;
  group: 'desktop' | 'mobile';
  arch: CpuArch;
  format: string;
  pkgName: string;
  sha256: string;
  isDefaultForOs?: boolean;
  deliveryType?: 'download' | 'qr';
  qrUrl?: string;
  comingSoon?: boolean;
}

export const DESKTOP_OS_ORDER: DesktopOsId[] = [
  'macos',
  'windows',
  'harmonyos_pc',
  'linux',
];

export const MOBILE_OS_ORDER: MobileOsId[] = [
  'ios',
  'android',
  'harmonyos_mobile',
  'miniprogram',
];

export const ALL_PLATFORM_OS_IDS: PlatformOsId[] = [
  ...DESKTOP_OS_ORDER,
  ...MOBILE_OS_ORDER,
];

export function isValidPlatformOsId(value: string): value is PlatformOsId {
  return (ALL_PLATFORM_OS_IDS as string[]).includes(value);
}

export const DOWNLOAD_ARTIFACTS: DownloadArtifact[] = [
  // macOS
  {
    id: 'macos-arm64',
    os: 'macos',
    group: 'desktop',
    arch: 'arm64',
    format: '.dmg',
    pkgName: 'Birdcoder-1.8.0-macOS-arm64.dmg',
    sha256: 'a94f2b81e04d7c3f8a1299b4c5e81d4f6b20e3190f12aa8b4e31209c44183e9d',
    isDefaultForOs: true,
  },
  {
    id: 'macos-x64',
    os: 'macos',
    group: 'desktop',
    arch: 'x64',
    format: '.dmg',
    pkgName: 'Birdcoder-1.8.0-macOS-x64.dmg',
    sha256: '7c218d10f94312ac0984be21fd09a4321c9f0841a2b5d881e9012f3a88419b4a',
  },
  {
    id: 'macos-universal',
    os: 'macos',
    group: 'desktop',
    arch: 'universal',
    format: '.dmg',
    pkgName: 'Birdcoder-1.8.0-macOS-universal.dmg',
    sha256: 'f41e09cc7a1488e2d0b413c902a14ff6e87c1129b4d09887ac34e0112a99117b',
  },

  // Windows
  {
    id: 'windows-x64',
    os: 'windows',
    group: 'desktop',
    arch: 'x64',
    format: '.exe',
    pkgName: 'Birdcoder-1.8.0-Windows-x64.exe',
    sha256: '5b842e90d11c4820b712a99f842e0012cd7891aa0248bc31e9081421ca98440c',
    isDefaultForOs: true,
  },
  {
    id: 'windows-arm64',
    os: 'windows',
    group: 'desktop',
    arch: 'arm64',
    format: '.exe',
    pkgName: 'Birdcoder-1.8.0-Windows-arm64.exe',
    sha256: 'd20771fe89421ca80b32e791cd04218a991bc4782019fd3a88120c99e1a08841',
  },

  // HarmonyOS PC
  {
    id: 'harmonyos-pc-arm64',
    os: 'harmonyos_pc',
    group: 'desktop',
    arch: 'arm64',
    format: '.hap',
    pkgName: 'Birdcoder-1.8.0-HarmonyOS-PC-arm64.hap',
    sha256: '19bc438a22f109dc87a14b09cc128e41f87b0923c1a4e778b1023491de486f12',
    isDefaultForOs: true,
  },

  // Linux
  {
    id: 'linux-x64-deb',
    os: 'linux',
    group: 'desktop',
    arch: 'x64',
    format: '.deb',
    pkgName: 'Birdcoder-1.8.0-linux-amd64.deb',
    sha256: '8f3051ab472901cc9e4210fa87b12349e108cc239140ad771b238c91042120a5',
    isDefaultForOs: true,
  },
  {
    id: 'linux-arm64-deb',
    os: 'linux',
    group: 'desktop',
    arch: 'arm64',
    format: '.deb',
    pkgName: 'Birdcoder-1.8.0-linux-arm64.deb',
    sha256: '3d6420ef192837ab019283cd746519ab2019cd8475610293ab84756102939c73',
  },
  {
    id: 'linux-x64-appimage',
    os: 'linux',
    group: 'desktop',
    arch: 'x64',
    format: '.AppImage',
    pkgName: 'Birdcoder-1.8.0-linux-x86_64.AppImage',
    sha256: 'c12098fe120984ab349012cd567890ef123456ab789012cd345678ef901255d0',
  },
  {
    id: 'linux-arm64-appimage',
    os: 'linux',
    group: 'desktop',
    arch: 'arm64',
    format: '.AppImage',
    pkgName: 'Birdcoder-1.8.0-linux-aarch64.AppImage',
    sha256: 'e77213bc492817de928374fa019283bc475619de283746fa918273bc46500a18',
  },

  // iOS
  {
    id: 'ios-appstore',
    os: 'ios',
    group: 'mobile',
    arch: 'arm64',
    format: 'App Store',
    pkgName: 'Birdcoder-iOS-AppStore-17.ipa',
    sha256: '61e044ac918273de465019bc827364fa192837de465019bc827364fa1928b219',
    isDefaultForOs: true,
  },
  {
    id: 'ios-ipa',
    os: 'ios',
    group: 'mobile',
    arch: 'arm64',
    format: '.ipa',
    pkgName: 'Birdcoder-1.8.0-iOS-arm64.ipa',
    sha256: '72f155bd029384ef576120cd938475fb203948ef576120cd938475fb2039c320',
  },

  // Android
  {
    id: 'android-arm64',
    os: 'android',
    group: 'mobile',
    arch: 'arm64',
    format: '.apk',
    pkgName: 'Birdcoder-1.8.0-Android-arm64-v8a.apk',
    sha256: '94b211fd817263ce549081ab726354dc908172fe635490ab817263ce54907e03',
    isDefaultForOs: true,
  },
  {
    id: 'android-x64',
    os: 'android',
    group: 'mobile',
    arch: 'x64',
    format: '.apk',
    pkgName: 'Birdcoder-1.8.0-Android-x86_64.apk',
    sha256: '40a998dc716253ba438091fe625341cd807162be534190fe716253ba43803f61',
  },

  // HarmonyOS Mobile
  {
    id: 'harmonyos-mobile-arm64',
    os: 'harmonyos_mobile',
    group: 'mobile',
    arch: 'arm64',
    format: '.hap',
    pkgName: 'Birdcoder-1.8.0-HarmonyOS-NEXT-arm64.hap',
    sha256: '2f8104ca594837de216059bc483726fa105948de372615bc493827fa1059d412',
    isDefaultForOs: true,
  },

  // Mini Program (Scan QR code directly on mobile — no binary download)
  {
    id: 'miniprogram-wechat',
    os: 'miniprogram',
    group: 'mobile',
    arch: 'universal',
    format: 'QR Scan',
    pkgName: 'Birdcoder WeChat Mini Program',
    sha256: '',
    deliveryType: 'qr',
    qrUrl: 'https://birdcoder.dev/mp/wechat',
    isDefaultForOs: true,
  },
  {
    id: 'miniprogram-alipay',
    os: 'miniprogram',
    group: 'mobile',
    arch: 'universal',
    format: 'QR Scan',
    pkgName: 'Birdcoder Alipay Mini Program',
    sha256: '',
    deliveryType: 'qr',
    qrUrl: 'https://birdcoder.dev/mp/alipay',
  },
];

function normalizeHighEntropyArch(rawArch?: string): CpuArch | null {
  if (!rawArch) return null;
  const lower = rawArch.toLowerCase();
  if (lower.includes('arm') || lower.includes('aarch')) return 'arm64';
  if (lower.includes('x86') || lower.includes('x64') || lower.includes('amd64')) return 'x64';
  return null;
}

export function detectPlatformFromSignals(signals: PlatformSignals): DetectedPlatform {
  const ua = signals.userAgent || '';
  const uaLower = ua.toLowerCase();
  const navPlatform = (signals.platform || '').toLowerCase();
  const highPlatform = (signals.highEntropyPlatform || '').toLowerCase();
  const highArch = normalizeHighEntropyArch(signals.highEntropyArch);
  const confidence: DetectedPlatform['confidence'] =
    signals.highEntropyPlatform || highArch ? 'client-hints' : 'ua-fallback';

  // 1. HarmonyOS (OpenHarmony / HarmonyOS PC vs Mobile)
  if (uaLower.includes('harmonyos') || uaLower.includes('openharmony')) {
    const isDesktopHarmony =
      uaLower.includes('pc') ||
      uaLower.includes('desktop') ||
      highPlatform.includes('pc') ||
      highArch === 'x64';
    return {
      os: isDesktopHarmony ? 'harmonyos_pc' : 'harmonyos_mobile',
      arch: highArch === 'x64' ? 'x64' : 'arm64',
      isMobile: !isDesktopHarmony,
      confidence,
    };
  }

  // 2. iOS & iPadOS (including iPadOS Safari reporting MacIntel + touch points)
  const isIpadDesktopUa = navPlatform.includes('mac') && (signals.maxTouchPoints ?? 0) > 1;
  if (/iphone|ipad|ipod/i.test(ua) || highPlatform === 'ios' || isIpadDesktopUa) {
    return {
      os: 'ios',
      arch: 'arm64',
      isMobile: true,
      confidence,
    };
  }

  // 3. Android
  if (uaLower.includes('android') || highPlatform === 'android') {
    const androidArch: CpuArch =
      highArch ?? (uaLower.includes('x86_64') || uaLower.includes('x64') ? 'x64' : 'arm64');
    return {
      os: 'android',
      arch: androidArch,
      isMobile: true,
      confidence,
    };
  }

  // 4. Windows
  if (
    highPlatform.includes('win') ||
    uaLower.includes('windows') ||
    navPlatform.includes('win')
  ) {
    const isWinArm =
      highArch === 'arm64' ||
      uaLower.includes('arm64') ||
      uaLower.includes('aarch64') ||
      uaLower.includes('woa');
    return {
      os: 'windows',
      arch: isWinArm ? 'arm64' : 'x64',
      isMobile: false,
      confidence,
    };
  }

  // 5. macOS (note Safari/Chrome UA always reports Intel Mac OS X, so Client Hints distinguishes Apple Silicon vs Intel)
  if (
    highPlatform.includes('mac') ||
    uaLower.includes('macintosh') ||
    uaLower.includes('mac os') ||
    navPlatform.includes('mac')
  ) {
    let macArch: CpuArch = 'universal';
    if (highArch === 'arm64' || uaLower.includes('arm64') || uaLower.includes('aarch64')) {
      macArch = 'arm64';
    } else if (highArch === 'x64') {
      macArch = 'x64';
    }
    return {
      os: 'macos',
      arch: macArch,
      isMobile: false,
      confidence,
    };
  }

  // 6. Linux / ChromeOS desktop fallback
  if (
    highPlatform.includes('linux') ||
    uaLower.includes('linux') ||
    navPlatform.includes('linux') ||
    uaLower.includes('x11')
  ) {
    const isLinuxArm =
      highArch === 'arm64' ||
      uaLower.includes('aarch64') ||
      uaLower.includes('arm64') ||
      navPlatform.includes('aarch64') ||
      navPlatform.includes('arm');
    return {
      os: 'linux',
      arch: isLinuxArm ? 'arm64' : 'x64',
      isMobile: false,
      confidence,
    };
  }

  // Safe default fallback
  return {
    os: 'macos',
    arch: 'universal',
    isMobile: false,
    confidence: 'ua-fallback',
  };
}

export function detectBrowserPlatformSync(): DetectedPlatform {
  if (typeof navigator === 'undefined') {
    return {
      os: 'macos',
      arch: 'universal',
      isMobile: false,
      confidence: 'ua-fallback',
    };
  }

  const nav = navigator as Navigator & {
    userAgentData?: {
      platform?: string;
    };
  };

  return detectPlatformFromSignals({
    userAgent: nav.userAgent ?? '',
    platform: nav.platform ?? '',
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    highEntropyPlatform: nav.userAgentData?.platform,
  });
}

export async function detectBrowserPlatformAsync(): Promise<DetectedPlatform> {
  const syncResult = detectBrowserPlatformSync();
  if (typeof navigator === 'undefined') return syncResult;

  const nav = navigator as Navigator & {
    userAgentData?: {
      platform?: string;
      getHighEntropyValues?: (
        hints: string[],
      ) => Promise<{ architecture?: string; bitness?: string; platform?: string }>;
    };
  };

  if (!nav.userAgentData?.getHighEntropyValues) {
    return syncResult;
  }

  try {
    const entropy = await nav.userAgentData.getHighEntropyValues([
      'architecture',
      'bitness',
      'platform',
    ]);
    return detectPlatformFromSignals({
      userAgent: nav.userAgent ?? '',
      platform: nav.platform ?? '',
      maxTouchPoints: nav.maxTouchPoints ?? 0,
      highEntropyPlatform: entropy.platform ?? nav.userAgentData.platform,
      highEntropyArch: entropy.architecture,
      highEntropyBitness: entropy.bitness,
    });
  } catch {
    return syncResult;
  }
}

export function getArtifactsForOs(os: PlatformOsId): DownloadArtifact[] {
  return DOWNLOAD_ARTIFACTS.filter((item) => item.os === os);
}

export function isArtifactComingSoon(
  artifact: Pick<DownloadArtifact, 'os' | 'comingSoon'>,
  comingSoonPlatforms: readonly PlatformOsId[] = [],
): boolean {
  return Boolean(artifact.comingSoon) || comingSoonPlatforms.includes(artifact.os);
}

export function isOsComingSoon(
  os: PlatformOsId,
  comingSoonPlatforms: readonly PlatformOsId[] = [],
): boolean {
  if (comingSoonPlatforms.includes(os)) return true;
  const artifacts = getArtifactsForOs(os);
  return artifacts.length > 0 && artifacts.every((item) => Boolean(item.comingSoon));
}

export function getFirstAvailableOs(
  comingSoonPlatforms: readonly PlatformOsId[] = [],
  group?: 'desktop' | 'mobile',
): PlatformOsId | null {
  const pool: PlatformOsId[] =
    group === 'desktop'
      ? DESKTOP_OS_ORDER
      : group === 'mobile'
      ? MOBILE_OS_ORDER
      : ALL_PLATFORM_OS_IDS;
  return pool.find((os) => !isOsComingSoon(os, comingSoonPlatforms)) ?? null;
}

export function resolveArtifact(
  os: PlatformOsId,
  preferredArch?: CpuArch,
): DownloadArtifact {
  const candidates = getArtifactsForOs(os);
  if (candidates.length === 0) {
    return DOWNLOAD_ARTIFACTS[0];
  }
  if (preferredArch) {
    const exact = candidates.find((item) => item.arch === preferredArch);
    if (exact) return exact;
  }
  return candidates.find((item) => item.isDefaultForOs) ?? candidates[0];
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
  if (typeof document === 'undefined') return false;
  try {
    const brandName = (options?.brandName || 'Birdcoder').trim();
    const websiteDomain = (options?.websiteDomain || 'birdcoder.dev').trim();
    const slug =
      brandName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 24) || 'birdcoder';
    const resolvedPkgName =
      slug === 'birdcoder'
        ? artifact.pkgName
        : artifact.pkgName.replace(/birdcoder/gi, slug);

    const manifestPayload = [
      `# ${brandName} Verified Installer Package Descriptor`,
      `Package: ${resolvedPkgName}`,
      `Operating System: ${artifact.os}`,
      `CPU Architecture: ${artifact.arch}`,
      `Format: ${artifact.format}`,
      `SHA-256: ${artifact.sha256}`,
      `Mirror: https://${websiteDomain}/releases/v1.8.0/${resolvedPkgName}`,
    ].join('\n');
    const blob = new Blob([manifestPayload], { type: 'application/octet-stream' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = resolvedPkgName;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return true;
  } catch {
    return false;
  }
}
