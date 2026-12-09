import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  API_MARKET_CATEGORIES,
  API_MARKETPLACE_COLLECTIONS,
  API_REFERENCE_ENDPOINTS,
  buildApiEndpointSnippet,
  buildMarketplaceCodeSnippet,
  buildPostmanCollectionJson,
  buildResolvedRequestUrl,
  evaluateRequestAssertions,
  filterApiCollections,
  filterMarketplaceListings,
  filterSdkMarketplacePackages,
  formatPrettyJson,
  getApiCategoryCounts,
  getSdkCategoryCounts,
  interpolateTemplateVariables,
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_LISTINGS,
  MARKETPLACE_UI,
  SDK_MARKET_CATEGORIES,
  SDK_REFERENCE_PACKAGES,
  simulateApiEndpointCall,
  simulateMarketplaceInvocation,
  simulateSdkMethodCall,
  toggleSocialId,
} from '@sdkwork/birdcoder2-portal-pc-marketplace';

test('marketplace catalog covers all 6 requested market pillars across all 4 locales', () => {
  const requiredPillars = ['api', 'sdk', 'mcp', 'plugins', 'agent', 'skills'] as const;
  for (const pillar of requiredPillars) {
    assert.ok(MARKETPLACE_CATEGORIES.includes(pillar));
    const matches = filterMarketplaceListings(MARKETPLACE_LISTINGS, pillar, '');
    assert.ok(matches.length >= 3, `Expected at least 3 listings in ${pillar} market`);
  }

  for (const locale of ['en', 'zh-CN', 'ja', 'es'] as const) {
    assert.ok(MARKETPLACE_UI[locale].categories.api.length > 0);
    assert.ok(MARKETPLACE_UI[locale].categories.sdk.length > 0);
    assert.ok(MARKETPLACE_UI[locale].categories.mcp.length > 0);
    assert.ok(MARKETPLACE_UI[locale].categories.plugins.length > 0);
    assert.ok(MARKETPLACE_UI[locale].categories.agent.length > 0);
    assert.ok(MARKETPLACE_UI[locale].categories.skills.length > 0);
  }
});

test('filterMarketplaceListings narrows by market category and localized search query', () => {
  const allApis = filterMarketplaceListings(MARKETPLACE_LISTINGS, 'api', '', 'en');
  assert.equal(allApis.length, 3);
  assert.ok(allApis.every((item) => item.category === 'api'));

  const figmaMcp = filterMarketplaceListings(MARKETPLACE_LISTINGS, 'mcp', 'figma', 'en');
  assert.equal(figmaMcp.length, 1);
  assert.equal(figmaMcp[0].id, 'mcp-figma-tokens');

  const chineseSkill = filterMarketplaceListings(MARKETPLACE_LISTINGS, 'skills', '零停机', 'zh-CN');
  assert.equal(chineseSkill.length, 1);
  assert.equal(chineseSkill[0].id, 'skill-zero-downtime-db');
});

test('buildMarketplaceCodeSnippet reflects custom repo and prompt across languages', () => {
  const apiItem = MARKETPLACE_LISTINGS.find((item) => item.id === 'api-agent-tasks')!;
  const curlSnippet = buildMarketplaceCodeSnippet(
    apiItem,
    'curl',
    'org/custom-repo',
    'Migrate webhook locks',
  );
  assert.ok(curlSnippet.includes('https://api.birdcoder.dev/v1/tasks'));
  assert.ok(curlSnippet.includes('org/custom-repo'));
  assert.ok(curlSnippet.includes('Migrate webhook locks'));

  const tsSdk = MARKETPLACE_LISTINGS.find((item) => item.id === 'sdk-typescript')!;
  const tsSnippet = buildMarketplaceCodeSnippet(tsSdk, 'typescript', 'org/app', 'Audit OAuth PKCE');
  assert.ok(tsSnippet.includes("from '@birdcoder/sdk'"));
  assert.ok(tsSnippet.includes('org/app'));
  assert.ok(tsSnippet.includes('Audit OAuth PKCE'));
});

test('simulateMarketplaceInvocation, API Market, and SDK Market produce deterministic JSON outputs', () => {
  const sdkItem = MARKETPLACE_LISTINGS.find((item) => item.id === 'sdk-python')!;
  const sim = simulateMarketplaceInvocation(sdkItem, 'acme/ml-api', 'Verify FastAPI types', 'zh-CN');
  assert.equal(sim.statusCode, 200);
  assert.ok(sim.traceId.startsWith('tr_bc_'));
  assert.ok(sim.responsePayloadJson.includes('acme/ml-api'));
  assert.ok(sim.latencyMs >= 84);

  const endpoint = API_REFERENCE_ENDPOINTS[0];
  const endpointSnippet = buildApiEndpointSnippet(endpoint, 'curl', {
    repo: 'acme/orders',
    prompt: 'Fix retry race',
  });
  assert.ok(endpointSnippet.includes('/v1/tasks'));
  assert.ok(endpointSnippet.includes('acme/orders'));

  const apiResult = simulateApiEndpointCall(endpoint, { repo: 'acme/orders', prompt: 'Fix retry race' });
  assert.equal(apiResult.statusCode, 201);
  assert.ok(apiResult.responsePayloadJson.includes('acme/orders'));

  const sdkPkg = SDK_REFERENCE_PACKAGES[0];
  const sdkResult = simulateSdkMethodCall(sdkPkg, sdkPkg.methods[0], 'acme/ui', 'Run unit checks');
  assert.equal(sdkResult.statusCode, 200);
  assert.ok(sdkResult.responsePayloadJson.includes('@birdcoder/sdk'));

  for (const locale of ['en', 'zh-CN', 'ja', 'es'] as const) {
    const localizedSim = simulateMarketplaceInvocation(sdkItem, 'acme/ml-api', 'Verify FastAPI types', locale);
    const localizedApi = simulateApiEndpointCall(endpoint, { repo: 'acme/orders', prompt: 'Fix retry race' }, locale);
    const localizedSdk = simulateSdkMethodCall(sdkPkg, sdkPkg.methods[0], 'acme/ui', 'Run unit checks', locale);
    assert.equal(localizedSim.steps.length, 3);
    assert.equal(localizedApi.steps.length, 3);
    assert.equal(localizedSdk.steps.length, 3);
    assert.ok(localizedSim.responsePayloadJson.includes(sdkItem.localized[locale].permissions));
    assert.ok(localizedSim.steps[0].includes(sdkItem.localized[locale].permissions));
    assert.ok(!localizedSdk.responsePayloadJson.includes('undefined'));
  }

  const zhSdk = simulateSdkMethodCall(sdkPkg, sdkPkg.methods[0], 'acme/ui', 'Run unit checks', 'zh-CN');
  assert.ok(zhSdk.responsePayloadJson.includes('24 / 24 项检查通过'));
});

test('Postman-grade API Market collections filter, count, assert, and export v2.1 JSON cleanly', () => {
  assert.equal(API_MARKET_CATEGORIES.length, 8);
  const counts = getApiCategoryCounts(API_MARKETPLACE_COLLECTIONS);
  assert.equal(counts.all, API_MARKETPLACE_COLLECTIONS.length);
  assert.ok(counts['ai-agents'] >= 2);
  assert.ok(counts['payments-fintech'] >= 2);

  const fintech = filterApiCollections(
    API_MARKETPLACE_COLLECTIONS,
    { category: 'payments-fintech', query: 'stripe', verifiedOnly: true, sort: 'popular' },
    'en',
  );
  assert.equal(fintech.length, 1);
  assert.equal(fintech[0].id, 'col-stripe-payments');

  const latencySorted = filterApiCollections(
    API_MARKETPLACE_COLLECTIONS,
    { category: 'all', query: '', verifiedOnly: false, sort: 'latency' },
    'en',
  );
  assert.ok(latencySorted[0].latencyMs <= latencySorted[1].latencyMs);

  const col = API_MARKETPLACE_COLLECTIONS[0];
  const ep = API_REFERENCE_ENDPOINTS.find((e) => e.id === col.endpointIds[0])!;
  const res = simulateApiEndpointCall(ep, { repo: 'acme/core', prompt: 'Audit tests' }, 'en', {
    baseUrl: col.baseUrl,
    envName: 'Production',
    headers: col.defaultHeaders,
  });
  const assertionSummary = evaluateRequestAssertions(
    col,
    res.statusCode,
    res.latencyMs,
    res.responsePayloadJson,
    'en',
  );
  assert.equal(assertionSummary.total, col.sampleAssertions.length);
  assert.equal(assertionSummary.passed, assertionSummary.total);

  const exportedJson = buildPostmanCollectionJson(col, API_REFERENCE_ENDPOINTS, col.baseUrl);
  const parsed = JSON.parse(exportedJson) as {
    info: { schema: string; name: string };
    item: { name: string }[];
  };
  assert.equal(
    parsed.info.schema,
    'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  );
  assert.equal(parsed.item.length, col.endpointIds.length);

  assert.equal(API_MARKETPLACE_COLLECTIONS.length, 12);
  for (const vendorCol of API_MARKETPLACE_COLLECTIONS) {
    assert.ok(
      vendorCol.endpointIds.length >= 2,
      `Expected vendor collection ${vendorCol.id} to include at least 2 endpoints`,
    );
    for (const epId of vendorCol.endpointIds) {
      const resolved = API_REFERENCE_ENDPOINTS.find((item) => item.id === epId);
      assert.ok(resolved, `Missing endpoint ${epId} for vendor ${vendorCol.id}`);
    }
    const vendorExport = JSON.parse(
      buildPostmanCollectionJson(vendorCol, API_REFERENCE_ENDPOINTS, vendorCol.baseUrl),
    ) as { item: unknown[] };
    assert.equal(vendorExport.item.length, vendorCol.endpointIds.length);
  }
});

test('SDK Marketplace category filtering, counts, verified toggle, sorting, and social helpers work deterministically', () => {
  assert.ok(SDK_MARKET_CATEGORIES.length >= 5);
  assert.equal(SDK_REFERENCE_PACKAGES.length, 12);

  const counts = getSdkCategoryCounts(SDK_REFERENCE_PACKAGES);
  assert.equal(counts.all, 12);
  assert.equal(counts['official-core'], 3);
  assert.equal(counts['agent-bridges'], 3);
  assert.equal(counts['ide-cli'], 3);
  assert.equal(counts.frameworks, 3);

  for (const pkg of SDK_REFERENCE_PACKAGES) {
    assert.ok(
      pkg.methods.length >= 2,
      `Expected SDK package ${pkg.id} to expose at least 2 methods`,
    );
    const sim = simulateSdkMethodCall(pkg, pkg.methods[0], pkg.methods[0].defaultRepo, pkg.methods[0].defaultInput, 'en');
    assert.equal(sim.statusCode, 200);
    assert.ok(sim.responsePayloadJson.includes(pkg.packageName));
  }

  const cliSdks = filterSdkMarketplacePackages(
    SDK_REFERENCE_PACKAGES,
    { category: 'ide-cli', query: 'cli' },
    'en',
  );
  assert.ok(cliSdks.some((pkg) => pkg.id === 'cli'));

  const verifiedOnlySdks = filterSdkMarketplacePackages(
    SDK_REFERENCE_PACKAGES,
    { category: 'all', query: '', verifiedOnly: true, sort: 'popular' },
    'en',
  );
  assert.ok(verifiedOnlySdks.length < SDK_REFERENCE_PACKAGES.length);
  assert.ok(verifiedOnlySdks.every((pkg) => pkg.verifiedPublisher));

  const sortedByName = filterSdkMarketplacePackages(
    SDK_REFERENCE_PACKAGES,
    { category: 'all', query: '', sort: 'name' },
    'en',
  );
  assert.ok(sortedByName[0].packageName.localeCompare(sortedByName[1].packageName) <= 0);

  const added = toggleSocialId(['a'], 'b');
  assert.deepEqual(added, ['a', 'b']);
  const removed = toggleSocialId(added, 'a');
  assert.deepEqual(removed, ['b']);
});

test('Postman workbench helpers resolve variables, query params, JSON beautify, and response cookies', () => {
  const interpolated = interpolateTemplateVariables('{{base_url}}/v1/{{region}}', {
    base_url: 'https://api.stripe.com',
    region: 'us-east',
  });
  assert.equal(interpolated, 'https://api.stripe.com/v1/us-east');

  const getEndpoint = API_REFERENCE_ENDPOINTS.find((ep) => ep.method === 'GET')!;
  const resolvedGet = buildResolvedRequestUrl(
    getEndpoint,
    '{{base_url}}',
    [
      { name: getEndpoint.params[0]?.name ?? 'limit', value: '25', enabled: true },
      { name: 'disabled_param', value: 'skip', enabled: false },
    ],
    { base_url: 'https://api.birdcoder.dev' },
  );
  assert.ok(resolvedGet.startsWith('https://api.birdcoder.dev/'));
  assert.ok(!resolvedGet.includes('disabled_param'));

  const prettyOk = formatPrettyJson('{"amount":2000,"currency":"usd"}');
  assert.equal(prettyOk.valid, true);
  assert.ok(prettyOk.formatted.includes('\n  "amount": 2000'));

  const prettyBad = formatPrettyJson('{broken_json:');
  assert.equal(prettyBad.valid, false);
  assert.ok(typeof prettyBad.error === 'string' && prettyBad.error.length > 0);

  const sim = simulateApiEndpointCall(API_REFERENCE_ENDPOINTS[0], { repo: 'acme/core' }, 'en', {
    baseUrl: 'https://api.stripe.com',
  });
  assert.ok(Array.isArray(sim.responseCookies) && sim.responseCookies.length >= 2);
  assert.equal(sim.responseCookies![0].domain, 'api.stripe.com');
});

