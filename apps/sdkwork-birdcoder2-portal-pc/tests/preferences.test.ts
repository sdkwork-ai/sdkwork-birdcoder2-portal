import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  cycleThemePreference,
  HEADER_LOCALE_OPTIONS,
  LOCALE_EXPLICIT_MARKER,
  normalizeLocale,
  normalizeThemePreference,
  resolveBrowserLocales,
  resolveInitialLocale,
  resolveStoredLocaleChoice,
  resolveTheme,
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
  assert.equal(resolveInitialLocale('unknown', ['fr-FR']), 'en');
});

test('resolveInitialLocale auto-adapts to the browser/OS language list when nothing is saved', () => {
  // navigator.languages is the ordered OS/browser preference list: the first entry that maps
  // to a supported locale wins, unsupported entries are skipped, and an empty list falls
  // back to English. Nothing saved means the live list is re-read on every visit (and on
  // languagechange), so changing the OS/browser language is picked up without clearing
  // storage — only an explicit pick is persisted by PreferencesProvider.setLocale.
  assert.equal(resolveInitialLocale(null, ['zh-TW', 'en-US']), 'zh-CN');
  assert.equal(resolveInitialLocale(null, ['en-GB']), 'en');
  assert.equal(resolveInitialLocale(null, ['de-DE', 'ja-JP']), 'ja');
  assert.equal(resolveInitialLocale(null, ['es-419', 'zh-CN']), 'es');
  assert.equal(resolveInitialLocale(null, []), 'en');
  assert.equal(normalizeLocale('zh-Hant-TW'), 'zh-CN');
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
