import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TRANSLATIONS, TranslationSchema } from '../i18n/translations';
import {
  ACCENT_STORAGE_KEY,
  AccentPalette,
  AccentThemeId,
  CUSTOM_ACCENT_STORAGE_KEY,
  DEFAULT_OEM_CONFIG,
  formatOemText,
  localizeOemTree,
  normalizeAccentThemeId,
  normalizeHexColor,
  normalizeOemConfig,
  OEM_STORAGE_KEY,
  OemConfig,
  parseOemOverridesFromSearch,
  resolveAccentPalette,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  DetectedPlatform,
  detectBrowserPlatformAsync,
  detectBrowserPlatformSync,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  LOCALE_EXPLICIT_MARKER,
  LOCALE_EXPLICIT_STORAGE_KEY,
  LOCALE_STORAGE_KEY,
  normalizeThemePreference,
  ResolvedTheme,
  resolveInitialLocale,
  resolveLocaleCandidates,
  resolveStoredLocaleChoice,
  resolveTheme,
  SupportedLocale,
  THEME_STORAGE_KEY,
  ThemePreference,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface PreferencesContextValue {
  locale: SupportedLocale;
  isLocaleExplicit: boolean;
  setLocale: (locale: SupportedLocale) => void;
  setLocaleAuto: () => void;
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePreference: (theme: ThemePreference) => void;
  accentTheme: AccentThemeId;
  setAccentTheme: (accent: AccentThemeId) => void;
  customAccentHex: string;
  setCustomAccentHex: (hex: string) => void;
  accentPalette: AccentPalette;
  oemConfig: OemConfig;
  setOemConfig: (next: OemConfig | ((prev: OemConfig) => OemConfig)) => void;
  resetOemAndTheme: () => void;
  oemModalOpen: boolean;
  setOemModalOpen: (open: boolean) => void;
  formatBrandText: (text: string) => string;
  localizeBrandData: <T>(data: T) => T;
  t: TranslationSchema;
  detectedPlatform: DetectedPlatform;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Ordered locale hints for auto-detection: `navigator.languages` / `navigator.language` first,
 * then the engine's Intl locale as a fallback for WebViews that report a useless navigator list.
 */
function getEnvironmentLocaleCandidates(): readonly string[] {
  let intlLocale: string | null = null;
  try {
    intlLocale =
      typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function'
        ? Intl.DateTimeFormat().resolvedOptions().locale ?? null
        : null;
  } catch {
    intlLocale = null;
  }
  return resolveLocaleCandidates({
    navigator: typeof navigator !== 'undefined' ? navigator : null,
    intlLocale,
  });
}

function getEnvAndGlobalOem(): {
  accent?: AccentThemeId;
  customAccentHex?: string;
  oem?: Partial<OemConfig>;
} {
  if (typeof window === 'undefined') return {};
  const globalCfg = (window as unknown as { __BIRDCODER_OEM__?: Partial<OemConfig> & { accentTheme?: AccentThemeId; customAccentHex?: string } }).__BIRDCODER_OEM__;
  const urlOverrides = parseOemOverridesFromSearch(window.location.search);
  const envBrand = import.meta.env?.VITE_OEM_BRAND_NAME as string | undefined;
  const envAccent = import.meta.env?.VITE_OEM_ACCENT as string | undefined;

  return {
    accent: urlOverrides.accent ?? globalCfg?.accentTheme ?? (envAccent ? normalizeAccentThemeId(envAccent) : undefined),
    customAccentHex: urlOverrides.customAccentHex ?? globalCfg?.customAccentHex,
    oem: {
      ...(envBrand ? { brandName: envBrand } : {}),
      ...(globalCfg ?? {}),
      ...(urlOverrides.oem ?? {}),
    },
  };
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const initialOverrides = useMemo(() => getEnvAndGlobalOem(), []);

  // A stored locale only outranks the browser/OS language list when the visitor chose it. Older
  // builds persisted the auto-detected value on every visit, so a bare `birdcoder_locale` without
  // the explicit marker is legacy detection state and is ignored here; otherwise those visitors
  // stay frozen on the first language they ever saw.
  const initialLocaleChoice = useMemo(
    () =>
      resolveStoredLocaleChoice(
        typeof window !== 'undefined' ? readStorage(LOCALE_STORAGE_KEY) : null,
        typeof window !== 'undefined' ? readStorage(LOCALE_EXPLICIT_STORAGE_KEY) : null,
        getEnvironmentLocaleCandidates()
      ),
    []
  );

  const [locale, setLocaleState] = useState<SupportedLocale>(initialLocaleChoice.locale);
  const [isLocaleExplicit, setLocaleExplicitState] = useState<boolean>(
    initialLocaleChoice.isExplicit
  );

  // Mirrors `isLocaleExplicit` for the window listener, which is registered once.
  const hasExplicitLocaleRef = useRef(initialLocaleChoice.isExplicit);

  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(() =>
    normalizeThemePreference(typeof window !== 'undefined' ? readStorage(THEME_STORAGE_KEY) : null)
  );

  const [accentTheme, setAccentThemeState] = useState<AccentThemeId>(() => {
    if (initialOverrides.accent) return initialOverrides.accent;
    const saved = typeof window !== 'undefined' ? readStorage(ACCENT_STORAGE_KEY) : null;
    return normalizeAccentThemeId(saved);
  });

  const [customAccentHex, setCustomAccentHexState] = useState<string>(() => {
    if (initialOverrides.customAccentHex) return normalizeHexColor(initialOverrides.customAccentHex);
    const saved = typeof window !== 'undefined' ? readStorage(CUSTOM_ACCENT_STORAGE_KEY) : null;
    return normalizeHexColor(saved, '#2563EB');
  });

  const [oemConfig, setOemConfigState] = useState<OemConfig>(() => {
    if (initialOverrides.oem && Object.keys(initialOverrides.oem).length > 0) {
      return normalizeOemConfig(initialOverrides.oem);
    }
    const raw = typeof window !== 'undefined' ? readStorage(OEM_STORAGE_KEY) : null;
    if (raw) {
      try {
        return normalizeOemConfig(JSON.parse(raw) as Partial<OemConfig>);
      } catch {
        return DEFAULT_OEM_CONFIG;
      }
    }
    return DEFAULT_OEM_CONFIG;
  });

  const [oemModalOpen, setOemModalOpen] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);
  const [detectedPlatform, setDetectedPlatform] = useState<DetectedPlatform>(() =>
    detectBrowserPlatformSync()
  );

  useEffect(() => {
    let cancelled = false;
    detectBrowserPlatformAsync().then((refined) => {
      if (!cancelled) {
        setDetectedPlatform(refined);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    setSystemPrefersDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme = resolveTheme(themePreference, systemPrefersDark);
  const accentPalette = useMemo(
    () => resolveAccentPalette(accentTheme, customAccentHex),
    [accentTheme, customAccentHex]
  );

  const t = useMemo(
    () => localizeOemTree(TRANSLATIONS[locale], oemConfig),
    [locale, oemConfig]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
    writeStorage(THEME_STORAGE_KEY, themePreference);
  }, [themePreference, resolvedTheme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = accentPalette.id;
    const style = root.style;
    style.setProperty('--bc-primary', accentPalette.primary);
    style.setProperty('--bc-primary-hover', accentPalette.primaryHover);
    style.setProperty('--bc-accent-text', accentPalette.accentText);
    style.setProperty('--bc-dark-accent', accentPalette.darkAccent);
    style.setProperty('--bc-dark-accent-soft', accentPalette.darkAccentSoft);
    style.setProperty('--bc-tint-subtle', accentPalette.tintSubtle);
    style.setProperty('--bc-tint-soft', accentPalette.tintSoft);
    style.setProperty('--bc-tint-strong', accentPalette.tintStrong);
    style.setProperty('--bc-soft-text', accentPalette.softText);
    style.setProperty('--bc-dark-bg', accentPalette.darkBg);
    style.setProperty('--bc-dark-surface-1', accentPalette.darkSurface1);
    style.setProperty('--bc-dark-surface-2', accentPalette.darkSurface2);
    style.setProperty('--bc-dark-surface-3', accentPalette.darkSurface3);
    style.setProperty('--bc-light-ink', accentPalette.lightTextInk);
    style.setProperty('--bc-light-muted', accentPalette.lightTextMuted);
    style.setProperty('--bc-dark-ink', accentPalette.darkTextInk);
    style.setProperty('--bc-dark-muted', accentPalette.darkTextMuted);
    style.setProperty('--bc-scrollbar-thumb', accentPalette.scrollbarThumb);
    style.setProperty('--bc-ring', accentPalette.ringColor);
    writeStorage(ACCENT_STORAGE_KEY, accentTheme);
    writeStorage(CUSTOM_ACCENT_STORAGE_KEY, customAccentHex);
  }, [accentPalette, accentTheme, customAccentHex]);

  useEffect(() => {
    writeStorage(OEM_STORAGE_KEY, JSON.stringify(oemConfig));
  }, [oemConfig]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onLanguageChange = () => {
      if (hasExplicitLocaleRef.current) return;
      setLocaleState(
        resolveInitialLocale(
          null,
          getEnvironmentLocaleCandidates()
        )
      );
    };
    window.addEventListener('languagechange', onLanguageChange);
    return () => window.removeEventListener('languagechange', onLanguageChange);
  }, []);

  const setLocale = (nextLocale: SupportedLocale) => {
    hasExplicitLocaleRef.current = true;
    setLocaleExplicitState(true);
    writeStorage(LOCALE_STORAGE_KEY, nextLocale);
    writeStorage(LOCALE_EXPLICIT_STORAGE_KEY, LOCALE_EXPLICIT_MARKER);
    setLocaleState(nextLocale);
  };

  // Returns the runtime to browser/OS auto-detection and clears the persisted pick, so the next
  // visit (and a later `languagechange`) follows the live language list again.
  const setLocaleAuto = () => {
    hasExplicitLocaleRef.current = false;
    setLocaleExplicitState(false);
    removeStorage(LOCALE_STORAGE_KEY);
    removeStorage(LOCALE_EXPLICIT_STORAGE_KEY);
    setLocaleState(
      resolveInitialLocale(
        null,
        getEnvironmentLocaleCandidates()
      )
    );
  };

  const setThemePreference = (nextTheme: ThemePreference) => {
    setThemePreferenceState(nextTheme);
  };

  const setAccentTheme = (nextAccent: AccentThemeId) => {
    setAccentThemeState(nextAccent);
  };

  const setCustomAccentHex = (hex: string) => {
    setCustomAccentHexState(normalizeHexColor(hex, '#2563EB'));
  };

  const setOemConfig = (next: OemConfig | ((prev: OemConfig) => OemConfig)) => {
    setOemConfigState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      return normalizeOemConfig(resolved);
    });
  };

  const resetOemAndTheme = () => {
    setAccentThemeState('tech-blue');
    setCustomAccentHexState('#2563EB');
    setOemConfigState(DEFAULT_OEM_CONFIG);
    removeStorage(ACCENT_STORAGE_KEY);
    removeStorage(CUSTOM_ACCENT_STORAGE_KEY);
    removeStorage(OEM_STORAGE_KEY);
  };

  const formatBrandText = (text: string) => formatOemText(text, oemConfig);
  const localizeBrandData = <T,>(data: T): T => localizeOemTree(data, oemConfig);

  return (
    <PreferencesContext.Provider
      value={{
        locale,
        isLocaleExplicit,
        setLocale,
        setLocaleAuto,
        themePreference,
        resolvedTheme,
        setThemePreference,
        accentTheme,
        setAccentTheme,
        customAccentHex,
        setCustomAccentHex,
        accentPalette,
        oemConfig,
        setOemConfig,
        resetOemAndTheme,
        oemModalOpen,
        setOemModalOpen,
        formatBrandText,
        localizeBrandData,
        t,
        detectedPlatform,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
