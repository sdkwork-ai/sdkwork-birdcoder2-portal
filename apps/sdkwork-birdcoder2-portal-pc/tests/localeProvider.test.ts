import assert from 'node:assert/strict';
import { afterAll, test } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { PreferencesProvider, usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';

/**
 * `PreferencesProvider` wiring test.
 *
 * The pure `resolveInitialLocale` / `resolveStoredLocaleChoice` helpers are covered in
 * preferences.test.ts; this file pins the wiring that made auto-detection look broken: a
 * `birdcoder_locale` value persisted by an older build must not be mistaken for an explicit pick.
 * The provider only resolves preferences during render, so a server render is enough to assert the
 * resolved locale without a DOM.
 */

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');

function Probe() {
  const { locale, isLocaleExplicit, t } = usePreferences();
  return React.createElement('span', null, `${locale}|${String(isLocaleExplicit)}|${t.header.tryCta}`);
}

function renderProviderWith(
  storage: Record<string, string>,
  browserLocales: string[],
  browserLanguage: string = browserLocales[0] ?? 'en',
): { locale: string; isExplicit: string; cta: string } {
  const store: Record<string, string> = { ...storage };
  const browserWindow = {
    localStorage: {
      getItem: (key: string) => (key in store ? store[key] : null),
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
    },
    matchMedia: () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
    location: { search: '', pathname: '/', href: 'http://127.0.0.1/' },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };
  const browserNavigator = {
    language: browserLanguage,
    languages: browserLocales,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0 Safari/537.36',
    platform: 'Win32',
    maxTouchPoints: 0,
  };

  (globalThis as unknown as Record<string, unknown>).window = browserWindow;
  Object.defineProperty(globalThis, 'navigator', {
    value: browserNavigator,
    configurable: true,
    writable: true,
  });
  (globalThis as unknown as Record<string, unknown>).document = {
    documentElement: {
      lang: '',
      classList: { toggle: () => undefined },
      style: { setProperty: () => undefined },
      dataset: {},
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };

  const html = renderToString(
    React.createElement(PreferencesProvider, null, React.createElement(Probe)),
  );
  const content = html.replace(/^<span>/, '').replace(/<\/span>$/, '');
  const [locale, isExplicit, ...ctaParts] = content.split('|');
  return { locale, isExplicit, cta: ctaParts.join('|') };
}

afterAll(() => {
  for (const [key, descriptor] of [
    ['window', originalWindow],
    ['navigator', originalNavigator],
    ['document', originalDocument],
  ] as const) {
    if (descriptor) {
      Object.defineProperty(globalThis, key, descriptor);
    } else {
      delete (globalThis as unknown as Record<string, unknown>)[key];
    }
  }
});

test('a locale persisted by an older build does not freeze auto-detection', () => {
  const resolved = renderProviderWith({ birdcoder_locale: 'en' }, ['zh-CN', 'zh']);
  assert.equal(resolved.locale, 'zh-CN');
  assert.equal(resolved.isExplicit, 'false');
  assert.equal(resolved.cta, '试用 Birdcoder');
});

test('an explicitly tagged locale keeps winning over the browser language list', () => {
  const resolved = renderProviderWith(
    { birdcoder_locale: 'en', birdcoder_locale_explicit: '1' },
    ['zh-CN', 'zh'],
  );
  assert.equal(resolved.locale, 'en');
  assert.equal(resolved.isExplicit, 'true');
  assert.equal(resolved.cta, 'Try Birdcoder');
});

test('a first visit follows the ordered browser/OS language list', () => {
  const resolved = renderProviderWith({}, ['de-DE', 'ja-JP', 'en-US']);
  assert.equal(resolved.locale, 'ja');
  assert.equal(resolved.isExplicit, 'false');
});

test('an untagged import of a Japanese locale follows the browser too', () => {
  const resolved = renderProviderWith({ birdcoder_locale: 'ja' }, ['es-419', 'en-US']);
  assert.equal(resolved.locale, 'es');
  assert.equal(resolved.isExplicit, 'false');
});

test('an empty navigator.languages list still detects from navigator.language', () => {
  const resolved = renderProviderWith({}, [], 'zh-CN');
  assert.equal(resolved.locale, 'zh-CN');
  assert.equal(resolved.isExplicit, 'false');
});
