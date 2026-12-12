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

export interface DetectedPlatform {
  os: PlatformOsId;
  arch: CpuArchId;
  isMobile: boolean;
  confidence: 'client-hints' | 'ua' | 'fallback';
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
