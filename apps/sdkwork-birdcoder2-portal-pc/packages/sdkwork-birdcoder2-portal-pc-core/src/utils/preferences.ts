export type SupportedLocale = 'en' | 'zh-CN' | 'ja' | 'es';
export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'birdcoder_theme';
export const LOCALE_STORAGE_KEY = 'birdcoder_locale';
export const LOCALE_EXPLICIT_STORAGE_KEY = 'birdcoder_locale_explicit';
export const LOCALE_EXPLICIT_MARKER = '1';

export const SUPPORTED_LOCALES: readonly SupportedLocale[] = ['en', 'zh-CN', 'ja', 'es'];
export const DEFAULT_LOCALE: SupportedLocale = 'zh-CN';
export const FALLBACK_LOCALE: SupportedLocale = 'zh-CN';

/**
 * Runtime i18n configuration for this browser application (I18N_SPEC section 12).
 *
 * Chinese is the default and fallback display language. A visitor who explicitly picked another
 * language keeps it; everyone else follows browser/OS detection, and any request the detection
 * cannot map to a supported locale lands on `defaultLocale` (zh-CN) instead of English.
 */
export const LOCALE_RUNTIME_CONFIG = {
  defaultLocale: DEFAULT_LOCALE,
  fallbackLocale: FALLBACK_LOCALE,
  supportedLocales: SUPPORTED_LOCALES,
  activeLocales: SUPPORTED_LOCALES,
} as const;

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
  // Some WebViews and native bridges hand back `zh_CN` / `EN_us` instead of a BCP 47 tag.
  const trimmed = input.trim().toLowerCase().replace(/_/g, '-');
  if (trimmed === 'en' || trimmed.startsWith('en-')) return 'en';
  if (trimmed === 'zh' || trimmed === 'zh-cn' || trimmed.startsWith('zh-hans') || trimmed.startsWith('zh-')) {
    return 'zh-CN';
  }
  if (trimmed === 'ja' || trimmed.startsWith('ja-')) return 'ja';
  if (trimmed === 'es' || trimmed.startsWith('es-')) return 'es';
  return null;
}

export interface NavigatorLocaleSource {
  languages?: readonly string[] | null;
  language?: string | null;
}

/**
 * Reads the browser/OS language list from a `navigator`-shaped object.
 *
 * `navigator.languages` is authoritative when it carries entries, but some WebViews expose an empty
 * array; `??` alone would then detect nothing and fall back to the default locale, so the scalar
 * `navigator.language` is used as the last resort.
 */
export function resolveBrowserLocales(
  source?: NavigatorLocaleSource | null
): readonly string[] {
  if (!source) return [];
  const languages = source.languages?.filter((entry) => Boolean(entry)) ?? [];
  if (languages.length > 0) return languages;
  return source.language ? [source.language] : [];
}

export interface LocaleEnvironmentSources {
  navigator?: NavigatorLocaleSource | null;
  /** `Intl.DateTimeFormat().resolvedOptions().locale` — the engine's own locale hint. */
  intlLocale?: string | null;
}

/**
 * Ordered locale candidates for auto-detection: the browser/OS preference list first, then the
 * Intl/ECMA-402 locale as a secondary hint for WebViews whose `navigator.languages` is unreliable.
 */
export function resolveLocaleCandidates(sources: LocaleEnvironmentSources): readonly string[] {
  const browser = resolveBrowserLocales(sources.navigator);
  const intlLocale = sources.intlLocale?.trim();
  if (!intlLocale || browser.includes(intlLocale)) return browser;
  return [...browser, intlLocale];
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

  return DEFAULT_LOCALE;
}

export interface StoredLocaleChoice {
  locale: SupportedLocale;
  isExplicit: boolean;
}

/**
 * Resolves the locale a visit starts with, separating an explicit pick from auto-detection.
 *
 * `LOCALE_STORAGE_KEY` alone cannot prove intent: builds before the auto-detect fix persisted the
 * detected locale on every visit, so a bare value is legacy state and MUST be ignored in favor of
 * the browser/OS language list. Only `setLocale` writes `LOCALE_EXPLICIT_STORAGE_KEY`, and only a
 * tagged value outranks the live language list.
 */
export function resolveStoredLocaleChoice(
  savedLocale?: string | null,
  explicitMarker?: string | null,
  browserLocales: readonly string[] = []
): StoredLocaleChoice {
  const fromSaved = normalizeLocale(savedLocale);
  if (fromSaved && explicitMarker === LOCALE_EXPLICIT_MARKER) {
    return { locale: fromSaved, isExplicit: true };
  }
  return { locale: resolveInitialLocale(null, browserLocales), isExplicit: false };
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
