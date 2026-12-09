import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  CONSOLE_PLATFORM_URL,
  DEFAULT_COMING_SOON_PLATFORMS,
  DEFAULT_OEM_CONFIG,
  DEFAULT_OPEN_PLATFORM_URL,
  deriveBrandSlug,
  formatOemText,
  isExternalOpenPlatformUrl,
  localizeOemTree,
  normalizeAccentThemeId,
  normalizeOemConfig,
  ONLINE_EXPERIENCE_URL,
  parseOemOverridesFromSearch,
  resolveAccentPalette,
  sanitizeCustomLogoUrl,
  sanitizeOpenPlatformTarget,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('resolveAccentPalette returns tech-blue as default and distinct palettes for orange/green', () => {
  const blue = resolveAccentPalette('tech-blue');
  const orange = resolveAccentPalette('orange');
  const green = resolveAccentPalette('green');

  assert.equal(blue.primary, '#2563EB');
  assert.equal(orange.primary, '#EA580C');
  assert.equal(green.primary, '#059669');
  assert.notEqual(blue.heroLightBg, orange.heroLightBg);
  assert.notEqual(orange.heroDarkBg, green.heroDarkBg);
});

test('resolveAccentPalette computes deterministic custom hex palette', () => {
  const custom = resolveAccentPalette('custom', '#0EA5E9');
  assert.equal(custom.id, 'custom');
  assert.equal(custom.primary, '#0EA5E9');
  assert.match(custom.primaryHover, /^#[0-9A-F]{6}$/);
  assert.match(custom.tintSoft, /^#[0-9A-F]{6}$/);
  assert.match(custom.darkBg, /^#[0-9A-F]{6}$/);
});

test('normalizeOemConfig derives packages and sanitizes unsafe logo URLs', () => {
  const normalized = normalizeOemConfig({
    brandName: 'Acme Studio',
    logoVariant: 'custom',
    customLogoUrl: 'javascript:alert(1)',
  });
  assert.equal(normalized.brandName, 'Acme Studio');
  assert.equal(normalized.cliPackage, '@acme-studio/cli');
  assert.equal(normalized.cliCommand, 'acme-studio');
  assert.equal(normalized.logoVariant, 'bird');
  assert.equal(normalized.customLogoUrl, '');

  assert.equal(sanitizeCustomLogoUrl('https://cdn.example.com/logo.svg'), 'https://cdn.example.com/logo.svg');
  assert.equal(sanitizeCustomLogoUrl('data:image/svg+xml;utf8,<svg/>'), 'data:image/svg+xml;utf8,<svg/>');
  assert.equal(deriveBrandSlug('云雀智码'), 'oemcode');
});

test('formatOemText and localizeOemTree replace brand tokens cleanly without mutating defaults', () => {
  const oem = normalizeOemConfig({
    brandName: '星火智码',
    cliPackage: '@spark/cli',
    sdkPackage: '@spark/sdk',
    cliCommand: 'spark',
    websiteDomain: 'spark.dev',
  });

  const sample = {
    title: 'Use Birdcoder CLI & @birdcoder/cli',
    nested: ['npx create-birdcoder app', 'https://birdcoder.dev/install.sh'],
  };

  const localized = localizeOemTree(sample, oem);
  assert.equal(localized.title, 'Use 星火智码 CLI & @spark/cli');
  assert.deepEqual(localized.nested, ['npx create-spark app', 'https://spark.dev/install.sh']);
  assert.equal(formatOemText('Birdcoder CLI', DEFAULT_OEM_CONFIG), 'Birdcoder CLI');
});

test('parseOemOverridesFromSearch extracts query overrides cleanly', () => {
  const parsed = parseOemOverridesFromSearch(
    '?oem_name=NovaCode&oem_accent=orange&oem_logo=prism&oem_coming_soon=linux,ios&oem_open_platform=https://open.novacode.dev',
  );
  assert.equal(parsed.accent, 'orange');
  assert.equal(parsed.oem?.brandName, 'NovaCode');
  assert.equal(parsed.oem?.logoVariant, 'prism');
  assert.deepEqual(parsed.oem?.comingSoonPlatforms, ['linux', 'ios']);
  assert.equal(parsed.oem?.openPlatformUrl, 'https://open.novacode.dev');
  assert.equal(normalizeAccentThemeId('invalid'), 'tech-blue');
});

test('openPlatformUrl sanitization and comingSoonPlatforms normalization handle defaults and unsafe inputs', () => {
  const defaults = normalizeOemConfig({});
  assert.equal(defaults.openPlatformUrl, DEFAULT_OPEN_PLATFORM_URL);
  assert.deepEqual(defaults.comingSoonPlatforms, DEFAULT_COMING_SOON_PLATFORMS);

  const cleared = normalizeOemConfig({
    comingSoonPlatforms: [],
    openPlatformUrl: 'javascript:alert(1)',
  });
  assert.deepEqual(cleared.comingSoonPlatforms, []);
  assert.equal(cleared.openPlatformUrl, DEFAULT_OPEN_PLATFORM_URL);

  assert.equal(sanitizeOpenPlatformTarget('https://open.birdcoder.dev'), 'https://open.birdcoder.dev');
  assert.equal(isExternalOpenPlatformUrl('https://open.birdcoder.dev'), true);
  assert.equal(isExternalOpenPlatformUrl('#/marketplace/api'), false);

  const noneOverride = parseOemOverridesFromSearch('?oem_coming_soon=none');
  assert.deepEqual(noneOverride.oem?.comingSoonPlatforms, []);
  assert.equal(ONLINE_EXPERIENCE_URL, 'https://chat.birdcoder.com');
  assert.equal(CONSOLE_PLATFORM_URL, 'https://platform.birdcoder.com/console');
});
