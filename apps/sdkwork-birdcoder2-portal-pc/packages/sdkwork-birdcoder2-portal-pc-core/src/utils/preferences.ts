export type SupportedLocale = 'en' | 'zh-CN' | 'ja' | 'es';
export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'birdcoder_theme';
export const LOCALE_STORAGE_KEY = 'birdcoder_locale';

export interface LocaleOption {
  code: SupportedLocale;
  nativeLabel: string;
  shortLabel: string;
  englishName: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', englishName: 'English' },
  { code: 'zh-CN', nativeLabel: '简体中文', shortLabel: '中文', englishName: 'Chinese (Simplified)' },
  { code: 'ja', nativeLabel: '日本語', shortLabel: '日本語', englishName: 'Japanese' },
  { code: 'es', nativeLabel: 'Español', shortLabel: 'ES', englishName: 'Spanish' },
];

export const HEADER_LOCALE_OPTIONS: LocaleOption[] = LOCALE_OPTIONS.filter(
  (option) => option.code === 'en' || option.code === 'zh-CN',
);

export const THEME_OPTIONS: ThemePreference[] = ['light', 'dark', 'system'];

export function normalizeLocale(input?: string | null): SupportedLocale | null {
  if (!input) return null;
  const trimmed = input.trim().toLowerCase();
  if (trimmed === 'en' || trimmed.startsWith('en-')) return 'en';
  if (trimmed === 'zh' || trimmed === 'zh-cn' || trimmed.startsWith('zh-hans') || trimmed.startsWith('zh-')) {
    return 'zh-CN';
  }
  if (trimmed === 'ja' || trimmed.startsWith('ja-')) return 'ja';
  if (trimmed === 'es' || trimmed.startsWith('es-')) return 'es';
  return null;
}

export function resolveInitialLocale(
  savedLocale?: string | null,
  browserLocales: readonly string[] = []
): SupportedLocale {
  const fromSaved = normalizeLocale(savedLocale);
  if (fromSaved) return fromSaved;

  for (const lang of browserLocales) {
    const matched = normalizeLocale(lang);
    if (matched) return matched;
  }

  return 'en';
}

export function normalizeThemePreference(input?: string | null): ThemePreference {
  if (input === 'light' || input === 'dark' || input === 'system') {
    return input;
  }
  return 'dark';
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean
): ResolvedTheme {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

export function cycleThemePreference(current: ThemePreference): ThemePreference {
  const index = THEME_OPTIONS.indexOf(current);
  return THEME_OPTIONS[(index + 1) % THEME_OPTIONS.length];
}

export function toggleEnglishChineseLocale(current: SupportedLocale): SupportedLocale {
  return current === 'zh-CN' ? 'en' : 'zh-CN';
}
