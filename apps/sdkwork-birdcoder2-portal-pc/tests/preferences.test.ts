import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  cycleThemePreference,
  DEFAULT_LOCALE,
  FALLBACK_LOCALE,
  HEADER_LOCALE_OPTIONS,
  LOCALE_EXPLICIT_MARKER,
  LOCALE_RUNTIME_CONFIG,
  normalizeLocale,
  normalizeThemePreference,
  resolveBrowserLocales,
  resolveInitialLocale,
  resolveLocaleCandidates,
  resolveStoredLocaleChoice,
  resolveTheme,
  SUPPORTED_LOCALES,
  toggleEnglishChineseLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('normalizeLocale maps BCP 47 variants cleanly', () => {
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale('zh-Hans-CN'), 'zh-CN');
  assert.equal(normalizeLocale('zh-CN'), 'zh-CN');
  assert.equal(normalizeLocale('ja-JP'), 'ja');
  assert.equal(normalizeLocale('es-419'), 'es');
  assert.equal(normalizeLocale('zh_CN'), 'zh-CN');
  assert.equal(normalizeLocale('EN_us'), 'en');
  assert.equal(normalizeLocale('fr-FR'), null);
});

test('resolveBrowserLocales falls back to navigator.language when the list is empty', () => {
  assert.deepEqual(resolveBrowserLocales({ languages: ['ja-JP', 'ja'], language: 'ja-JP' }), [
    'ja-JP',
    'ja',
  ]);
  // WebViews can expose an empty languages array; `??` alone would detect nothing and show English.
  assert.deepEqual(resolveBrowserLocales({ languages: [], language: 'zh-CN' }), ['zh-CN']);
  assert.deepEqual(resolveBrowserLocales({ languages: null, language: 'es-ES' }), ['es-ES']);
  assert.deepEqual(resolveBrowserLocales({}), []);
  assert.deepEqual(resolveBrowserLocales(null), []);
});

test('resolveInitialLocale prioritizes saved preference over browser languages', () => {
  assert.equal(resolveInitialLocale('ja', ['zh-CN', 'en-US']), 'ja');
  assert.equal(resolveInitialLocale(null, ['fr-FR', 'zh-CN', 'en-US']), 'zh-CN');
  assert.equal(resolveInitialLocale('unknown', ['fr-FR']), 'zh-CN');
});

test('resolveInitialLocale auto-adapts to the browser/OS language list when nothing is saved', () => {
  // navigator.languages is the ordered OS/browser preference list: the first entry that maps
  // to a supported locale wins, unsupported entries are skipped, and an empty list falls
  // back to the default locale, which is Chinese. Nothing saved means the live list is re-read on every visit (and on
  // languagechange), so changing the OS/browser language is picked up without clearing
  // storage — only an explicit pick is persisted by PreferencesProvider.setLocale.
  assert.equal(resolveInitialLocale(null, ['zh-TW', 'en-US']), 'zh-CN');
  assert.equal(resolveInitialLocale(null, ['en-GB']), 'en');
  assert.equal(resolveInitialLocale(null, ['de-DE', 'ja-JP']), 'ja');
  assert.equal(resolveInitialLocale(null, ['es-419', 'zh-CN']), 'es');
  assert.equal(resolveInitialLocale(null, []), 'zh-CN');
  assert.equal(resolveInitialLocale(null, ['fr-FR', 'de-DE']), 'zh-CN');
  assert.equal(resolveInitialLocale(null, ['ru-RU']), 'zh-CN');
  assert.equal(normalizeLocale('zh-Hant-TW'), 'zh-CN');
});

test('the runtime i18n configuration declares Chinese as the default and fallback locale', () => {
  assert.equal(DEFAULT_LOCALE, 'zh-CN');
  assert.equal(FALLBACK_LOCALE, 'zh-CN');
  assert.equal(LOCALE_RUNTIME_CONFIG.defaultLocale, 'zh-CN');
  assert.equal(LOCALE_RUNTIME_CONFIG.fallbackLocale, 'zh-CN');
  assert.deepEqual([...SUPPORTED_LOCALES], ['en', 'zh-CN', 'ja', 'es']);
  assert.deepEqual([...LOCALE_RUNTIME_CONFIG.activeLocales], [...SUPPORTED_LOCALES]);
  assert.ok(LOCALE_RUNTIME_CONFIG.supportedLocales.includes(LOCALE_RUNTIME_CONFIG.defaultLocale));
});

test('resolveLocaleCandidates appends the Intl locale as a secondary detection hint', () => {
  assert.deepEqual(
    resolveLocaleCandidates({
      navigator: { languages: ['fr-FR', 'zh-CN'], language: 'fr-FR' },
      intlLocale: 'ja-JP',
    }),
    ['fr-FR', 'zh-CN', 'ja-JP'],
  );
  // Empty navigator list still yields the scalar language before the Intl hint.
  assert.deepEqual(
    resolveLocaleCandidates({
      navigator: { languages: [], language: 'es-ES' },
      intlLocale: 'en-US',
    }),
    ['es-ES', 'en-US'],
  );
  assert.deepEqual(
    resolveLocaleCandidates({ navigator: { languages: ['zh-CN', 'zh'] }, intlLocale: 'zh-CN' }),
    ['zh-CN', 'zh'],
  );
  assert.deepEqual(resolveLocaleCandidates({ navigator: null, intlLocale: 'ja-JP' }), ['ja-JP']);
  assert.deepEqual(resolveLocaleCandidates({ navigator: null, intlLocale: null }), []);
});
test('resolveStoredLocaleChoice only lets an explicitly tagged pick outrank the browser list', () => {
  // A bare `birdcoder_locale` is legacy auto-detection state: builds before the fix persisted the
  // detected locale on every visit, which froze returning visitors on their first language.
  assert.deepEqual(resolveStoredLocaleChoice('en', null, ['zh-CN']), {
    locale: 'zh-CN',
    isExplicit: false,
  });
  assert.deepEqual(resolveStoredLocaleChoice('ja', '', ['zh-CN']), {
    locale: 'zh-CN',
    isExplicit: false,
  });

  // Only setLocale writes the marker, and the tagged choice wins over the live language list.
  assert.deepEqual(resolveStoredLocaleChoice('en', LOCALE_EXPLICIT_MARKER, ['zh-CN']), {
    locale: 'en',
    isExplicit: true,
  });
  assert.deepEqual(resolveStoredLocaleChoice('fr-FR', LOCALE_EXPLICIT_MARKER, ['ja-JP']), {
    locale: 'ja',
    isExplicit: false,
  });
  assert.deepEqual(resolveStoredLocaleChoice(null, LOCALE_EXPLICIT_MARKER, ['es-419']), {
    locale: 'es',
    isExplicit: false,
  });
});

test('resolveTheme respects explicit light/dark and falls back to dark mode by default', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.equal(normalizeThemePreference(null), 'dark');
  assert.equal(normalizeThemePreference(undefined), 'dark');
  assert.equal(normalizeThemePreference('invalid'), 'dark');
});

test('cycleThemePreference rotates deterministically light -> dark -> system -> light', () => {
  assert.equal(cycleThemePreference('light'), 'dark');
  assert.equal(cycleThemePreference('dark'), 'system');
  assert.equal(cycleThemePreference('system'), 'light');
});

test('toggleEnglishChineseLocale toggles cleanly between en and zh-CN', () => {
  assert.deepEqual(
    HEADER_LOCALE_OPTIONS.map((opt) => opt.code),
    ['en', 'zh-CN'],
  );
  assert.equal(toggleEnglishChineseLocale('en'), 'zh-CN');
  assert.equal(toggleEnglishChineseLocale('zh-CN'), 'en');
  assert.equal(toggleEnglishChineseLocale('ja'), 'zh-CN');
  assert.equal(toggleEnglishChineseLocale('es'), 'zh-CN');
});
