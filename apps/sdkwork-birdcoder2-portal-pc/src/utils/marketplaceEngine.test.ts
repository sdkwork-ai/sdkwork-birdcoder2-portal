import test from 'node:test';
import assert from 'node:assert/strict';
import {
  API_REFERENCE_ENDPOINTS,
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_LISTINGS,
  MARKETPLACE_UI,
  SDK_REFERENCE_PACKAGES,
} from '../data/marketplaceData';
import {
  buildApiEndpointSnippet,
  buildMarketplaceCodeSnippet,
  filterMarketplaceListings,
  simulateApiEndpointCall,
  simulateMarketplaceInvocation,
  simulateSdkMethodCall,
} from './marketplaceEngine';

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

test('simulateMarketplaceInvocation, API reference, and SDK reference produce deterministic JSON outputs', () => {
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


