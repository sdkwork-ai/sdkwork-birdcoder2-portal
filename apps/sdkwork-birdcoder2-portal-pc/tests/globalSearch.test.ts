import { test } from 'vitest';
import assert from 'node:assert/strict';
import { contributePagesSearch } from '@sdkwork/birdcoder2-portal-pc-capabilities';
import {
  collectRegisteredSearchEntries,
  formatOemText,
  getCategoryCounts,
  GLOBAL_SEARCH_UI,
  GlobalSearchEntry,
  localizeOemTree,
  normalizeOemConfig,
  registerSearchIndexContributor,
  searchGlobalIndex,
  SupportedLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { contributeMarketplaceSearch } from '@sdkwork/birdcoder2-portal-pc-marketplace';
import { contributeWorkbenchSearch } from '@sdkwork/birdcoder2-portal-pc-workbench';

registerSearchIndexContributor('workbench', contributeWorkbenchSearch);
registerSearchIndexContributor('marketplace', contributeMarketplaceSearch);
registerSearchIndexContributor('pages', contributePagesSearch);

function buildGlobalSearchIndex(
  locale: SupportedLocale,
  formatBrandText: (text: string) => string = (t) => t,
  localizeBrandData: <T>(data: T) => T = (d) => d,
): GlobalSearchEntry[] {
  return collectRegisteredSearchEntries({
    locale,
    formatBrandText,
    localizeBrandData,
  });
}

test('global search index covers documentation, SDK modules, and market plugins across locales', () => {
  for (const locale of ['en', 'zh-CN', 'ja', 'es'] as const) {
    assert.ok(GLOBAL_SEARCH_UI[locale].inputPlaceholder.length > 0);
    const entries = buildGlobalSearchIndex(locale);
    assert.ok(entries.some((e) => e.category === 'docs'));
    assert.ok(entries.some((e) => e.category === 'sdk'));
    assert.ok(entries.some((e) => e.category === 'market'));
  }
});

test('global search resolves API docs, SDK modules, and market plugins with deep-link focus targets', () => {
  const entries = buildGlobalSearchIndex('en');

  const postgresHits = searchGlobalIndex(entries, 'all', 'postgres mcp');
  assert.ok(postgresHits.length > 0);
  assert.equal(postgresHits[0].category, 'market');
  assert.equal(postgresHits[0].targetPage, 'marketplace/mcp');
  assert.equal(postgresHits[0].focusTarget?.marketListingId, 'mcp-postgres-explain');

  const pluginHits = searchGlobalIndex(entries, 'market', 'VS Code');
  assert.ok(pluginHits.length > 0);
  assert.equal(pluginHits[0].targetPage, 'marketplace/plugins');
  assert.equal(pluginHits[0].focusTarget?.marketListingId, 'plugin-vscode-ide');

  const sdkHits = searchGlobalIndex(entries, 'sdk', 'analyzeDiff');
  assert.ok(sdkHits.length > 0);
  assert.equal(sdkHits[0].targetPage, 'developers/sdk-reference');
  assert.equal(sdkHits[0].focusTarget?.sdkPackageId, 'typescript');
  assert.equal(sdkHits[0].focusTarget?.sdkMethodId, 'ts-reviews-run');

  const apiDocHits = searchGlobalIndex(entries, 'docs', '/v1/reviews/diff');
  assert.ok(apiDocHits.length > 0);
  assert.equal(apiDocHits[0].targetPage, 'developers/api-reference');
  assert.equal(apiDocHits[0].focusTarget?.apiEndpointId, 'review-diff');
});

test('global search supports Chinese queries, category counts, and OEM brand localization', () => {
  const customOem = normalizeOemConfig({
    brandName: 'CodeSpark',
    cliPackage: '@codespark/cli',
    sdkPackage: '@codespark/sdk',
    cliCommand: 'codespark',
    websiteDomain: 'codespark.dev',
    supportEmail: 'hello@codespark.dev',
    logoVariant: 'prism' as const,
    customLogoUrl: '',
  });

  const zhEntries = buildGlobalSearchIndex(
    'zh-CN',
    (text) => formatOemText(text, customOem),
    (tree) => localizeOemTree(tree, customOem),
  );

  const oemSdkHits = searchGlobalIndex(zhEntries, 'sdk', '@codespark/sdk');
  assert.ok(oemSdkHits.length > 0);
  assert.ok(oemSdkHits[0].title.includes('@codespark/sdk'));

  const pluginZhHits = searchGlobalIndex(zhEntries, 'market', '插件');
  assert.ok(pluginZhHits.length >= 2);

  const counts = getCategoryCounts(zhEntries, 'sandbox');
  assert.equal(counts.all, counts.docs + counts.sdk + counts.market);
  assert.ok(counts.all > 0);

  for (const runtimeQuery of ['Codex', 'Claude Code', 'OpenCode']) {
    const runtimeHits = searchGlobalIndex(zhEntries, 'all', runtimeQuery);
    assert.ok(
      runtimeHits.some((hit) => hit.targetPage === 'products/multi-agent'),
      `Expected Global Search to match products/multi-agent for ${runtimeQuery}`,
    );
  }
});

test('global search prioritizes canonical API Market and SDK Market docs across locales', () => {
  for (const locale of ['en', 'zh-CN', 'ja', 'es'] as const) {
    const entries = buildGlobalSearchIndex(locale);
    const apiHits = searchGlobalIndex(entries, 'all', 'API Market');
    assert.ok(apiHits.length > 0);
    assert.equal(apiHits[0].targetPage, 'developers/api-reference');

    const sdkHits = searchGlobalIndex(entries, 'all', 'SDK Market');
    assert.ok(sdkHits.length > 0);
    assert.equal(sdkHits[0].targetPage, 'developers/sdk-reference');
  }

  const enEntries = buildGlobalSearchIndex('en');
  const stripeCollectionHits = searchGlobalIndex(enEntries, 'market', 'Stripe Payments');
  assert.ok(stripeCollectionHits.length > 0);
  assert.equal(stripeCollectionHits[0].targetPage, 'developers/api-reference');
});
