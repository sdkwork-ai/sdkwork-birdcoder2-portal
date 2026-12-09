import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  cycleThemePreference,
  HEADER_LOCALE_OPTIONS,
  normalizeLocale,
  normalizeThemePreference,
  resolveInitialLocale,
  resolveTheme,
  toggleEnglishChineseLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('normalizeLocale maps BCP 47 variants cleanly', () => {
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale('zh-Hans-CN'), 'zh-CN');
  assert.equal(normalizeLocale('zh-CN'), 'zh-CN');
  assert.equal(normalizeLocale('ja-JP'), 'ja');
  assert.equal(normalizeLocale('es-419'), 'es');
  assert.equal(normalizeLocale('fr-FR'), null);
});

test('resolveInitialLocale prioritizes saved preference over browser languages', () => {
  assert.equal(resolveInitialLocale('ja', ['zh-CN', 'en-US']), 'ja');
  assert.equal(resolveInitialLocale(null, ['fr-FR', 'zh-CN', 'en-US']), 'zh-CN');
  assert.equal(resolveInitialLocale('unknown', ['fr-FR']), 'en');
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
