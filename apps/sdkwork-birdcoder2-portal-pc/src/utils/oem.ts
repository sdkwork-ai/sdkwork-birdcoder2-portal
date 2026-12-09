import { isValidPlatformOsId, PlatformOsId } from './platformDetection';

export type AccentThemeId =
  | 'tech-blue'
  | 'orange'
  | 'green'
  | 'violet'
  | 'rose'
  | 'custom';

export type OemLogoVariant = 'bird' | 'prism' | 'cube' | 'terminal' | 'spark' | 'custom';

export interface AccentPalette {
  id: AccentThemeId;
  primary: string;
  primaryHover: string;
  accentText: string;
  darkAccent: string;
  darkAccentSoft: string;
  tintSubtle: string;
  tintSoft: string;
  tintStrong: string;
  softText: string;
  darkBg: string;
  darkSurface1: string;
  darkSurface2: string;
  darkSurface3: string;
  lightTextInk: string;
  lightTextMuted: string;
  darkTextInk: string;
  darkTextMuted: string;
  heroLightBg: string;
  heroDarkBg: string;
  scrollbarThumb: string;
  ringColor: string;
}

export interface AccentPresetMeta {
  id: Exclude<AccentThemeId, 'custom'>;
  swatchHex: string;
  labels: {
    'zh-CN': string;
    en: string;
    ja: string;
    es: string;
  };
}

export interface OemConfig {
  brandName: string;
  logoVariant: OemLogoVariant;
  customLogoUrl: string;
  cliPackage: string;
  sdkPackage: string;
  cliCommand: string;
  websiteDomain: string;
  supportEmail: string;
  openPlatformUrl: string;
  comingSoonPlatforms: PlatformOsId[];
}

export interface OemPresetItem {
  id: string;
  accentTheme: AccentThemeId;
  customAccentHex?: string;
  labels: {
    'zh-CN': string;
    en: string;
    ja: string;
    es: string;
  };
  config: OemConfig;
}

export const ACCENT_STORAGE_KEY = 'birdcoder_accent_theme';
export const CUSTOM_ACCENT_STORAGE_KEY = 'birdcoder_custom_accent_hex';
export const OEM_STORAGE_KEY = 'birdcoder_oem_config';

export const DEFAULT_OPEN_PLATFORM_URL = '#/marketplace/api';
export const ONLINE_EXPERIENCE_URL = 'https://chat.birdcoder.com';
export const CONSOLE_PLATFORM_URL = 'https://platform.birdcoder.com/console';
export const DEFAULT_COMING_SOON_PLATFORMS: PlatformOsId[] = [
  'harmonyos_pc',
  'harmonyos_mobile',
];

export const DEFAULT_OEM_CONFIG: OemConfig = {
  brandName: 'Birdcoder',
  logoVariant: 'bird',
  customLogoUrl: '',
  cliPackage: '@birdcoder/cli',
  sdkPackage: '@birdcoder/sdk',
  cliCommand: 'birdcoder',
  websiteDomain: 'birdcoder.dev',
  supportEmail: 'enterprise@birdcoder.dev',
  openPlatformUrl: DEFAULT_OPEN_PLATFORM_URL,
  comingSoonPlatforms: DEFAULT_COMING_SOON_PLATFORMS,
};

export const ACCENT_THEME_PRESETS: AccentPresetMeta[] = [
  {
    id: 'tech-blue',
    swatchHex: '#2563EB',
    labels: { 'zh-CN': '科技蓝', en: 'Tech Blue', ja: 'テックブルー', es: 'Azul Tech' },
  },
  {
    id: 'orange',
    swatchHex: '#EA580C',
    labels: { 'zh-CN': '活力橙', en: 'Sunset Orange', ja: 'オレンジ', es: 'Naranja' },
  },
  {
    id: 'green',
    swatchHex: '#059669',
    labels: { 'zh-CN': '翡翠绿', en: 'Emerald Green', ja: 'エメラルド', es: 'Verde' },
  },
  {
    id: 'violet',
    swatchHex: '#7C3AED',
    labels: { 'zh-CN': '极光紫', en: 'Aurora Violet', ja: 'バイオレット', es: 'Violeta' },
  },
  {
    id: 'rose',
    swatchHex: '#E11D48',
    labels: { 'zh-CN': '中国红', en: 'Crimson Rose', ja: 'クリムゾン', es: 'Carmesí' },
  },
];

export const OEM_PRESETS: OemPresetItem[] = [
  {
    id: 'birdcoder',
    accentTheme: 'tech-blue',
    labels: {
      'zh-CN': 'Birdcoder（默认）',
      en: 'Birdcoder (Default)',
      ja: 'Birdcoder（標準）',
      es: 'Birdcoder (Predeterminado)',
    },
    config: DEFAULT_OEM_CONFIG,
  },
  {
    id: 'larkcode',
    accentTheme: 'orange',
    labels: {
      'zh-CN': '云雀智码 OEM',
      en: 'LarkCode OEM',
      ja: 'LarkCode OEM',
      es: 'LarkCode OEM',
    },
    config: {
      brandName: '云雀智码',
      logoVariant: 'spark',
      customLogoUrl: '',
      cliPackage: '@larkcode/cli',
      sdkPackage: '@larkcode/sdk',
      cliCommand: 'larkcode',
      websiteDomain: 'larkcode.cn',
      supportEmail: 'enterprise@larkcode.cn',
      openPlatformUrl: DEFAULT_OPEN_PLATFORM_URL,
      comingSoonPlatforms: DEFAULT_COMING_SOON_PLATFORMS,
    },
  },
  {
    id: 'qinghe',
    accentTheme: 'green',
    labels: {
      'zh-CN': '青禾代码 OEM',
      en: 'QingHe Code OEM',
      ja: 'QingHe Code OEM',
      es: 'QingHe Code OEM',
    },
    config: {
      brandName: '青禾代码',
      logoVariant: 'prism',
      customLogoUrl: '',
      cliPackage: '@qinghe/cli',
      sdkPackage: '@qinghe/sdk',
      cliCommand: 'qinghe',
      websiteDomain: 'qinghecode.cn',
      supportEmail: 'support@qinghecode.cn',
      openPlatformUrl: DEFAULT_OPEN_PLATFORM_URL,
      comingSoonPlatforms: DEFAULT_COMING_SOON_PLATFORMS,
    },
  },
  {
    id: 'xinghe',
    accentTheme: 'violet',
    labels: {
      'zh-CN': '星河研发 OEM',
      en: 'XingHe Dev OEM',
      ja: 'XingHe Dev OEM',
      es: 'XingHe Dev OEM',
    },
    config: {
      brandName: '星河研发',
      logoVariant: 'cube',
      customLogoUrl: '',
      cliPackage: '@xinghe/cli',
      sdkPackage: '@xinghe/sdk',
      cliCommand: 'xinghe',
      websiteDomain: 'xinghe.dev',
      supportEmail: 'oem@xinghe.dev',
      openPlatformUrl: DEFAULT_OPEN_PLATFORM_URL,
      comingSoonPlatforms: DEFAULT_COMING_SOON_PLATFORMS,
    },
  },
];

const STATIC_PALETTES: Record<Exclude<AccentThemeId, 'custom'>, AccentPalette> = {
  'tech-blue': {
    id: 'tech-blue',
    primary: '#2563EB',
    primaryHover: '#1D4ED8',
    accentText: '#1D4ED8',
    darkAccent: '#38BDF8',
    darkAccentSoft: '#60A5FA',
    tintSubtle: '#F3F7FF',
    tintSoft: '#E8F0FE',
    tintStrong: '#DCE8FE',
    softText: '#1E3A8A',
    darkBg: '#060D1A',
    darkSurface1: '#0D1A33',
    darkSurface2: '#132547',
    darkSurface3: '#19305A',
    lightTextInk: '#0B1B36',
    lightTextMuted: '#4B6488',
    darkTextInk: '#EFF6FF',
    darkTextMuted: '#93ACD3',
    heroLightBg: [
      'radial-gradient(58% 48% at 18% 18%, rgba(79, 118, 255, 0.42) 0%, rgba(79, 118, 255, 0) 72%)',
      'radial-gradient(52% 46% at 84% 22%, rgba(219, 234, 254, 0.85) 0%, rgba(219, 234, 254, 0) 72%)',
      'linear-gradient(180deg, #98B2FF 0%, #83A1FF 16%, #A6BEFF 38%, #D6E3FF 64%, #F4F8FF 84%, #FFFFFF 100%)',
    ].join(', '),
    heroDarkBg: [
      'radial-gradient(60% 48% at 18% 18%, rgba(37, 99, 235, 0.34) 0%, rgba(37, 99, 235, 0) 72%)',
      'radial-gradient(50% 45% at 84% 22%, rgba(56, 189, 248, 0.16) 0%, rgba(56, 189, 248, 0) 68%)',
      'linear-gradient(180deg, #07132B 0%, #0E275A 28%, #123374 54%, #09152B 82%, #060D1A 100%)',
    ].join(', '),
    scrollbarThumb: 'rgba(59, 130, 246, 0.36)',
    ringColor: 'rgba(37, 99, 235, 0.45)',
  },
  orange: {
    id: 'orange',
    primary: '#EA580C',
    primaryHover: '#C2410C',
    accentText: '#C2410C',
    darkAccent: '#FB923C',
    darkAccentSoft: '#FDBA74',
    tintSubtle: '#FFF7ED',
    tintSoft: '#FFEDD5',
    tintStrong: '#FED7AA',
    softText: '#9A3412',
    darkBg: '#140B06',
    darkSurface1: '#21120A',
    darkSurface2: '#2D190E',
    darkSurface3: '#3B2214',
    lightTextInk: '#1F1209',
    lightTextMuted: '#6B4F3B',
    darkTextInk: '#FFF7ED',
    darkTextMuted: '#D6B8A3',
    heroLightBg: [
      'radial-gradient(58% 48% at 18% 18%, rgba(249, 115, 22, 0.36) 0%, rgba(249, 115, 22, 0) 72%)',
      'radial-gradient(52% 46% at 84% 22%, rgba(254, 215, 170, 0.85) 0%, rgba(254, 215, 170, 0) 72%)',
      'linear-gradient(180deg, #FDBA74 0%, #FCA85D 16%, #FED7AA 40%, #FFEDD5 66%, #FFF7ED 85%, #FFFFFF 100%)',
    ].join(', '),
    heroDarkBg: [
      'radial-gradient(60% 48% at 18% 18%, rgba(234, 88, 12, 0.34) 0%, rgba(234, 88, 12, 0) 72%)',
      'radial-gradient(50% 45% at 84% 22%, rgba(251, 146, 60, 0.16) 0%, rgba(251, 146, 60, 0) 68%)',
      'linear-gradient(180deg, #210E05 0%, #3F1B0A 28%, #54240D 54%, #221007 82%, #140B06 100%)',
    ].join(', '),
    scrollbarThumb: 'rgba(234, 88, 12, 0.38)',
    ringColor: 'rgba(234, 88, 12, 0.45)',
  },
  green: {
    id: 'green',
    primary: '#059669',
    primaryHover: '#047857',
    accentText: '#047857',
    darkAccent: '#34D399',
    darkAccentSoft: '#6EE7B7',
    tintSubtle: '#ECFDF5',
    tintSoft: '#D1FAE5',
    tintStrong: '#A7F3D0',
    softText: '#065F46',
    darkBg: '#06140E',
    darkSurface1: '#0B2118',
    darkSurface2: '#113024',
    darkSurface3: '#163F2F',
    lightTextInk: '#062016',
    lightTextMuted: '#3E6555',
    darkTextInk: '#ECFDF5',
    darkTextMuted: '#99C9B5',
    heroLightBg: [
      'radial-gradient(58% 48% at 18% 18%, rgba(16, 185, 129, 0.34) 0%, rgba(16, 185, 129, 0) 72%)',
      'radial-gradient(52% 46% at 84% 22%, rgba(167, 243, 208, 0.85) 0%, rgba(167, 243, 208, 0) 72%)',
      'linear-gradient(180deg, #6EE7B7 0%, #52DCA7 16%, #A7F3D0 40%, #D1FAE5 66%, #ECFDF5 85%, #FFFFFF 100%)',
    ].join(', '),
    heroDarkBg: [
      'radial-gradient(60% 48% at 18% 18%, rgba(5, 150, 105, 0.34) 0%, rgba(5, 150, 105, 0) 72%)',
      'radial-gradient(50% 45% at 84% 22%, rgba(52, 211, 153, 0.16) 0%, rgba(52, 211, 153, 0) 68%)',
      'linear-gradient(180deg, #071F15 0%, #0D3C2A 28%, #104E37 54%, #092319 82%, #06140E 100%)',
    ].join(', '),
    scrollbarThumb: 'rgba(5, 150, 105, 0.38)',
    ringColor: 'rgba(5, 150, 105, 0.45)',
  },
  violet: {
    id: 'violet',
    primary: '#7C3AED',
    primaryHover: '#6D28D9',
    accentText: '#6D28D9',
    darkAccent: '#A78BFA',
    darkAccentSoft: '#C4B5FD',
    tintSubtle: '#F5F3FF',
    tintSoft: '#EDE9FE',
    tintStrong: '#DDD6FE',
    softText: '#4C1D95',
    darkBg: '#0E081C',
    darkSurface1: '#180F2E',
    darkSurface2: '#231742',
    darkSurface3: '#2E1E54',
    lightTextInk: '#1A0F36',
    lightTextMuted: '#5B4C7D',
    darkTextInk: '#F5F3FF',
    darkTextMuted: '#B8AED9',
    heroLightBg: [
      'radial-gradient(58% 48% at 18% 18%, rgba(139, 92, 246, 0.36) 0%, rgba(139, 92, 246, 0) 72%)',
      'radial-gradient(52% 46% at 84% 22%, rgba(221, 214, 254, 0.85) 0%, rgba(221, 214, 254, 0) 72%)',
      'linear-gradient(180deg, #C4B5FD 0%, #B29DFC 16%, #DDD6FE 40%, #EDE9FE 66%, #F5F3FF 85%, #FFFFFF 100%)',
    ].join(', '),
    heroDarkBg: [
      'radial-gradient(60% 48% at 18% 18%, rgba(124, 58, 237, 0.36) 0%, rgba(124, 58, 237, 0) 72%)',
      'radial-gradient(50% 45% at 84% 22%, rgba(167, 139, 250, 0.18) 0%, rgba(167, 139, 250, 0) 68%)',
      'linear-gradient(180deg, #130A2B 0%, #271554 28%, #341D6E 54%, #150C2E 82%, #0E081C 100%)',
    ].join(', '),
    scrollbarThumb: 'rgba(124, 58, 237, 0.38)',
    ringColor: 'rgba(124, 58, 237, 0.45)',
  },
  rose: {
    id: 'rose',
    primary: '#E11D48',
    primaryHover: '#BE123C',
    accentText: '#BE123C',
    darkAccent: '#FB7185',
    darkAccentSoft: '#FDA4AF',
    tintSubtle: '#FFF1F2',
    tintSoft: '#FFE4E6',
    tintStrong: '#FECDD3',
    softText: '#881337',
    darkBg: '#17070D',
    darkSurface1: '#260C16',
    darkSurface2: '#361220',
    darkSurface3: '#451829',
    lightTextInk: '#2A0B16',
    lightTextMuted: '#754657',
    darkTextInk: '#FFF1F2',
    darkTextMuted: '#D6A9B5',
    heroLightBg: [
      'radial-gradient(58% 48% at 18% 18%, rgba(244, 63, 94, 0.34) 0%, rgba(244, 63, 94, 0) 72%)',
      'radial-gradient(52% 46% at 84% 22%, rgba(254, 205, 211, 0.85) 0%, rgba(254, 205, 211, 0) 72%)',
      'linear-gradient(180deg, #FDA4AF 0%, #FB8899 16%, #FECDD3 40%, #FFE4E6 66%, #FFF1F2 85%, #FFFFFF 100%)',
    ].join(', '),
    heroDarkBg: [
      'radial-gradient(60% 48% at 18% 18%, rgba(225, 29, 72, 0.34) 0%, rgba(225, 29, 72, 0) 72%)',
      'radial-gradient(50% 45% at 84% 22%, rgba(251, 113, 133, 0.18) 0%, rgba(251, 113, 133, 0) 68%)',
      'linear-gradient(180deg, #240913 0%, #4A1125 28%, #611631 54%, #250B15 82%, #17070D 100%)',
    ].join(', '),
    scrollbarThumb: 'rgba(225, 29, 72, 0.38)',
    ringColor: 'rgba(225, 29, 72, 0.45)',
  },
};

export function normalizeHexColor(input?: string | null, fallback = '#2563EB'): string {
  if (!input) return fallback;
  const trimmed = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed.toUpperCase()}`;
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHexColor(hex).slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(r1 * (1 - w) + r2 * w);
  const g = Math.round(g1 * (1 - w) + g2 * w);
  const b = Math.round(b1 * (1 - w) + b2 * w);
  return (
    '#' +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

export function normalizeAccentThemeId(input?: string | null): AccentThemeId {
  if (
    input === 'tech-blue' ||
    input === 'orange' ||
    input === 'green' ||
    input === 'violet' ||
    input === 'rose' ||
    input === 'custom'
  ) {
    return input;
  }
  return 'tech-blue';
}

export function resolveAccentPalette(
  accentId: AccentThemeId,
  customHex?: string | null,
): AccentPalette {
  if (accentId !== 'custom') {
    return STATIC_PALETTES[accentId];
  }

  const primary = normalizeHexColor(customHex, '#2563EB');
  const [r, g, b] = hexToRgb(primary);
  const primaryHover = mixHex(primary, '#000000', 0.18);
  const accentText = mixHex(primary, '#000000', 0.14);
  const darkAccent = mixHex(primary, '#FFFFFF', 0.42);
  const darkAccentSoft = mixHex(primary, '#FFFFFF', 0.58);
  const tintSubtle = mixHex(primary, '#FFFFFF', 0.92);
  const tintSoft = mixHex(primary, '#FFFFFF', 0.84);
  const tintStrong = mixHex(primary, '#FFFFFF', 0.74);
  const softText = mixHex(primary, '#000000', 0.42);
  const darkBg = mixHex(primary, '#06080D', 0.9);
  const darkSurface1 = mixHex(primary, '#0A0D14', 0.82);
  const darkSurface2 = mixHex(primary, '#10141F', 0.75);
  const darkSurface3 = mixHex(primary, '#161B29', 0.68);
  const heroTop = mixHex(primary, '#FFFFFF', 0.55);
  const heroMid = mixHex(primary, '#FFFFFF', 0.72);

  return {
    id: 'custom',
    primary,
    primaryHover,
    accentText,
    darkAccent,
    darkAccentSoft,
    tintSubtle,
    tintSoft,
    tintStrong,
    softText,
    darkBg,
    darkSurface1,
    darkSurface2,
    darkSurface3,
    lightTextInk: '#0F172A',
    lightTextMuted: '#475569',
    darkTextInk: '#F8FAFC',
    darkTextMuted: '#CBD5E1',
    heroLightBg: [
      `radial-gradient(58% 48% at 18% 18%, rgba(${r}, ${g}, ${b}, 0.34) 0%, rgba(${r}, ${g}, ${b}, 0) 72%)`,
      `radial-gradient(52% 46% at 84% 22%, rgba(${r}, ${g}, ${b}, 0.18) 0%, rgba(${r}, ${g}, ${b}, 0) 72%)`,
      `linear-gradient(180deg, ${heroTop} 0%, ${heroMid} 36%, ${tintSoft} 66%, ${tintSubtle} 85%, #FFFFFF 100%)`,
    ].join(', '),
    heroDarkBg: [
      `radial-gradient(60% 48% at 18% 18%, rgba(${r}, ${g}, ${b}, 0.34) 0%, rgba(${r}, ${g}, ${b}, 0) 72%)`,
      `radial-gradient(50% 45% at 84% 22%, rgba(${r}, ${g}, ${b}, 0.16) 0%, rgba(${r}, ${g}, ${b}, 0) 68%)`,
      `linear-gradient(180deg, ${darkSurface1} 0%, ${darkSurface3} 50%, ${darkBg} 100%)`,
    ].join(', '),
    scrollbarThumb: `rgba(${r}, ${g}, ${b}, 0.38)`,
    ringColor: `rgba(${r}, ${g}, ${b}, 0.45)`,
  };
}

export function deriveBrandSlug(brandName: string): string {
  const ascii = brandName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii || 'oemcode';
}

export function sanitizeCustomLogoUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return '';
}

export function sanitizeOpenPlatformTarget(target?: string | null): string {
  if (!target) return DEFAULT_OPEN_PLATFORM_URL;
  const trimmed = target.trim();
  if (!trimmed) return DEFAULT_OPEN_PLATFORM_URL;
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return DEFAULT_OPEN_PLATFORM_URL;
}

export function isExternalOpenPlatformUrl(target: string): boolean {
  return /^https?:\/\//i.test(target.trim());
}

export function normalizeComingSoonPlatforms(
  input?: readonly string[] | null,
): PlatformOsId[] {
  if (!Array.isArray(input)) {
    return [...DEFAULT_COMING_SOON_PLATFORMS];
  }
  const seen = new Set<PlatformOsId>();
  for (const item of input) {
    const clean = typeof item === 'string' ? item.trim() : '';
    if (isValidPlatformOsId(clean)) {
      seen.add(clean);
    }
  }
  return Array.from(seen);
}

export function normalizeLogoVariant(input?: string | null): OemLogoVariant {
  if (
    input === 'bird' ||
    input === 'prism' ||
    input === 'cube' ||
    input === 'terminal' ||
    input === 'spark' ||
    input === 'custom'
  ) {
    return input;
  }
  return 'bird';
}

export function normalizeOemConfig(raw?: Partial<OemConfig> | null): OemConfig {
  const brandName = raw?.brandName?.trim() || DEFAULT_OEM_CONFIG.brandName;
  const slug = deriveBrandSlug(brandName);
  const logoVariant = normalizeLogoVariant(raw?.logoVariant);
  const customLogoUrl = sanitizeCustomLogoUrl(raw?.customLogoUrl);
  const openPlatformUrl = sanitizeOpenPlatformTarget(raw?.openPlatformUrl);
  const comingSoonPlatforms = normalizeComingSoonPlatforms(raw?.comingSoonPlatforms);

  return {
    brandName,
    logoVariant: logoVariant === 'custom' && !customLogoUrl ? 'bird' : logoVariant,
    customLogoUrl,
    cliPackage: raw?.cliPackage?.trim() || (brandName === 'Birdcoder' ? '@birdcoder/cli' : `@${slug}/cli`),
    sdkPackage: raw?.sdkPackage?.trim() || (brandName === 'Birdcoder' ? '@birdcoder/sdk' : `@${slug}/sdk`),
    cliCommand: raw?.cliCommand?.trim() || (brandName === 'Birdcoder' ? 'birdcoder' : slug),
    websiteDomain: raw?.websiteDomain?.trim() || (brandName === 'Birdcoder' ? 'birdcoder.dev' : `${slug}.dev`),
    supportEmail: raw?.supportEmail?.trim() || (brandName === 'Birdcoder' ? 'enterprise@birdcoder.dev' : `enterprise@${slug}.dev`),
    openPlatformUrl,
    comingSoonPlatforms,
  };
}

export function parseOemOverridesFromSearch(search: string): {
  accent?: AccentThemeId;
  customAccentHex?: string;
  oem?: Partial<OemConfig>;
} {
  if (!search) return {};
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const accentParam = params.get('oem_accent') ?? params.get('accent');
    const hexParam = params.get('oem_color');
    const brandName = params.get('oem_name');
    const logoVariant = params.get('oem_logo');
    const customLogoUrl = params.get('oem_logo_url');
    const cliCommand = params.get('oem_cli');
    const openPlatformUrl = params.get('oem_open_platform');
    const comingSoonParam = params.get('oem_coming_soon');

    const result: {
      accent?: AccentThemeId;
      customAccentHex?: string;
      oem?: Partial<OemConfig>;
    } = {};

    if (accentParam) {
      result.accent = normalizeAccentThemeId(accentParam);
    }
    if (hexParam) {
      result.customAccentHex = normalizeHexColor(hexParam);
      if (!result.accent) result.accent = 'custom';
    }
    if (
      brandName ||
      logoVariant ||
      customLogoUrl ||
      cliCommand ||
      openPlatformUrl !== null ||
      comingSoonParam !== null
    ) {
      result.oem = {
        ...(brandName ? { brandName } : {}),
        ...(logoVariant ? { logoVariant: normalizeLogoVariant(logoVariant) } : {}),
        ...(customLogoUrl ? { customLogoUrl } : {}),
        ...(cliCommand ? { cliCommand } : {}),
        ...(openPlatformUrl !== null
          ? { openPlatformUrl: sanitizeOpenPlatformTarget(openPlatformUrl) }
          : {}),
        ...(comingSoonParam !== null
          ? {
              comingSoonPlatforms:
                comingSoonParam.trim() === '' || comingSoonParam.trim().toLowerCase() === 'none'
                  ? []
                  : normalizeComingSoonPlatforms(comingSoonParam.split(',')),
            }
          : {}),
      };
    }
    return result;
  } catch {
    return {};
  }
}

export function isDefaultOemConfig(oem: OemConfig): boolean {
  return (
    oem.brandName === DEFAULT_OEM_CONFIG.brandName &&
    oem.cliPackage === DEFAULT_OEM_CONFIG.cliPackage &&
    oem.sdkPackage === DEFAULT_OEM_CONFIG.sdkPackage &&
    oem.cliCommand === DEFAULT_OEM_CONFIG.cliCommand &&
    oem.websiteDomain === DEFAULT_OEM_CONFIG.websiteDomain
  );
}

export function formatOemText(text: string, oem: OemConfig): string {
  if (!text || isDefaultOemConfig(oem)) return text;

  const slug = oem.cliCommand || deriveBrandSlug(oem.brandName);
  return text
    .replaceAll('@birdcoder/cli', oem.cliPackage)
    .replaceAll('@birdcoder/sdk', oem.sdkPackage)
    .replaceAll('@birdcoder/', `@${slug}/`)
    .replaceAll('birdcoder.dev', oem.websiteDomain)
    .replaceAll('enterprise@birdcoder.dev', oem.supportEmail)
    .replaceAll('create-birdcoder', `create-${slug}`)
    .replace(/\bBird[Cc]oder\b/g, oem.brandName)
    .replace(/\bbirdcoder\b/g, slug)
    .replace(/\bBIRDCODER_API_KEY\b/g, `${slug.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_API_KEY`);
}

export function localizeOemTree<T>(input: T, oem: OemConfig): T {
  if (isDefaultOemConfig(oem)) return input;
  if (typeof input === 'string') {
    return formatOemText(input, oem) as unknown as T;
  }
  if (Array.isArray(input)) {
    return input.map((item) => localizeOemTree(item, oem)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      out[k] = localizeOemTree(v, oem);
    }
    return out as T;
  }
  return input;
}
