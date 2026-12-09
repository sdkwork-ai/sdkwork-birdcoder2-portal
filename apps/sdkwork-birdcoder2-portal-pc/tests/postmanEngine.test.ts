import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  API_MARKETPLACE_COLLECTIONS,
  API_REFERENCE_ENDPOINTS,
  SDK_REFERENCE_PACKAGES,
} from '@sdkwork/birdcoder2-portal-pc-marketplace';
import {
  buildApiEndpointSnippet,
  buildPostmanCollectionJson,
  buildResolvedRequestUrl,
  buildSdkInvocationSnippet,
  closeOtherPostmanTabs,
  closePostmanTab,
  closeSdkTab,
  evaluateRequestAssertions,
  extractPathParamNames,
  extractQueryParamsFromUrl,
  formatPrettyJson,
  importPostmanCollectionJson,
  interpolateTemplateVariables,
  makePostmanTabKey,
  makeSdkTabKey,
  openPostmanTab,
  openSdkTab,
  parseCurlCommand,
  resolveAuthArtifact,
  resolveEndpointPath,
  runPostResponseTests,
  runPreRequestScript,
  simulateApiEndpointCall,
  simulateSdkMethodCall,
  syncUrlWithQueryParams,
} from '@sdkwork/birdcoder2-portal-pc-postman';

test('openPostmanTab, closePostmanTab, and closeOtherPostmanTabs manage unique tabs and fallback focus', () => {
  const t1 = openPostmanTab([], 'col-birdcoder', 'create-task', 3);
  assert.equal(t1.length, 1);
  assert.equal(t1[0].key, makePostmanTabKey('col-birdcoder', 'create-task'));

  // Re-opening same tab preserves idempotency
  const t1Dup = openPostmanTab(t1, 'col-birdcoder', 'create-task', 3);
  assert.equal(t1Dup.length, 1);

  const t2 = openPostmanTab(t1Dup, 'col-stripe-payments', 'stripe-create-intent', 3);
  const t3 = openPostmanTab(t2, 'col-openai', 'openai-responses', 3);
  assert.equal(t3.length, 3);

  // Adding a 4th tab with maxTabs=3 evicts oldest tab cleanly
  const t4 = openPostmanTab(t3, 'col-github', 'github-dispatch', 3);
  assert.equal(t4.length, 3);
  assert.equal(t4[0].collectionId, 'col-stripe-payments');

  // Closing inactive tab preserves active tab focus
  const activeKey = makePostmanTabKey('col-openai', 'openai-responses');
  const closeInactive = closePostmanTab(t4, makePostmanTabKey('col-github', 'github-dispatch'), activeKey);
  assert.equal(closeInactive.tabs.length, 2);
  assert.equal(closeInactive.nextActive?.key, activeKey);

  // Closing active tab selects neighbor fallback
  const closeActive = closePostmanTab(t4, activeKey, activeKey);
  assert.equal(closeActive.tabs.length, 2);
  assert.equal(closeActive.nextActive?.key, makePostmanTabKey('col-stripe-payments', 'stripe-create-intent'));

  // Closing the last remaining tab leaves at least one tab open
  const singleTab = [t1[0]];
  const closeLast = closePostmanTab(singleTab, singleTab[0].key, singleTab[0].key);
  assert.equal(closeLast.tabs.length, 1);
  assert.equal(closeLast.nextActive?.key, singleTab[0].key);

  // Close other tabs keeps only target tab
  const keepOnly = closeOtherPostmanTabs(t4, activeKey);
  assert.equal(keepOnly.length, 1);
  assert.equal(keepOnly[0].key, activeKey);
});

test('openSdkTab and closeSdkTab manage unique SDK method tabs deterministically', () => {
  const s1 = openSdkTab([], 'ts', 'tasks-create', 4);
  const s2 = openSdkTab(s1, 'ts', 'reviews-analyze', 4);
  const s3 = openSdkTab(s2, 'python', 'py-runs-create', 4);
  assert.equal(s3.length, 3);

  const activeKey = makeSdkTabKey('ts', 'reviews-analyze');
  const closed = closeSdkTab(s3, activeKey, activeKey);
  assert.equal(closed.tabs.length, 2);
  assert.equal(closed.nextActive?.key, makeSdkTabKey('ts', 'tasks-create'));
});

test('bidirectional URL query sync, path param extraction, and non-GET query parameters work cleanly', () => {
  assert.deepEqual(
    extractPathParamNames('{{base_url}}/v1/accounts/{account_id}/runs/:run_id?status=active'),
    ['account_id', 'run_id'],
  );

  const parsed = extractQueryParamsFromUrl('https://api.example.com/v1/tasks?limit=25&env={{env}}');
  assert.equal(parsed.basePart, 'https://api.example.com/v1/tasks');
  assert.deepEqual(parsed.queryRows, [
    { name: 'limit', value: '25', enabled: true },
    { name: 'env', value: '{{env}}', enabled: true },
  ]);

  const synced = syncUrlWithQueryParams('{{base_url}}/v1/tasks?old=1', [
    { name: 'dry_run', value: 'true', enabled: true, paramIn: 'query' },
    { name: 'disabled_q', value: 'nope', enabled: false, paramIn: 'query' },
    { name: 'task_id', value: 't_1', enabled: true, paramIn: 'path' },
  ]);
  assert.equal(synced, '{{base_url}}/v1/tasks?dry_run=true');

  const postEp = API_REFERENCE_ENDPOINTS.find((ep) => ep.method === 'POST')!;
  const postWithQuery = buildResolvedRequestUrl(
    postEp,
    '{{base_url}}',
    [
      { name: 'dry_run', value: 'true', enabled: true, custom: true, paramIn: 'query' },
      { name: 'repo', value: 'acme/app', enabled: true, paramIn: 'body' },
    ],
    { base_url: 'https://api.birdcoder.dev' },
    {
      methodOverride: 'POST',
      authConfig: {
        scheme: 'API Key',
        token: 'key_123',
        apiKeyName: 'api_key',
        apiKeyPlacement: 'query',
      },
    },
  );
  assert.ok(postWithQuery.includes('dry_run=true'));
  assert.ok(postWithQuery.includes('api_key=key_123'));
  assert.ok(!postWithQuery.includes('repo=acme'));
});

test('resolveAuthArtifact and multi-language codegen respect Basic, API Key, Bearer, and body modes', () => {
  const basic = resolveAuthArtifact(
    { scheme: 'Basic', token: '', username: 'alice', password: 'secret' },
    {},
  );
  assert.equal(basic.headerName, 'Authorization');
  assert.equal(basic.headerValue, 'Basic YWxpY2U6c2VjcmV0');

  const apiKeyHeader = resolveAuthArtifact(
    { scheme: 'API Key', token: '{{k}}', apiKeyName: 'X-Custom-Key', apiKeyPlacement: 'header' },
    { k: 'tok_99' },
  );
  assert.equal(apiKeyHeader.headerName, 'X-Custom-Key');
  assert.equal(apiKeyHeader.headerValue, 'tok_99');

  const col = API_MARKETPLACE_COLLECTIONS[0];
  const ep = API_REFERENCE_ENDPOINTS.find((e) => e.id === col.endpointIds[0])!;

  const pySnippet = buildApiEndpointSnippet(ep, 'python', { repo: 'acme/app' }, {
    baseUrl: col.baseUrl,
    methodOverride: 'PATCH',
    bodyMode: 'urlencoded',
    formRows: [{ key: 'grant_type', value: 'client_credentials', enabled: true }],
    authConfig: { scheme: 'API Key', token: 'secret_abc', apiKeyName: 'X-Custom-Key', apiKeyPlacement: 'header' },
  });
  assert.ok(pySnippet.includes('"PATCH"'));
  assert.ok(pySnippet.includes('"X-Custom-Key": "secret_abc"'));
  assert.ok(pySnippet.includes('data={'));

  const goSnippet = buildApiEndpointSnippet(ep, 'go', {}, {
    baseUrl: col.baseUrl,
    methodOverride: 'DELETE',
    bodyMode: 'none',
    authConfig: { scheme: 'Bearer', token: 'tok_go' },
  });
  assert.ok(goSnippet.includes('"DELETE"'));
  assert.ok(goSnippet.includes('Bearer tok_go'));
});

test('parseCurlCommand and importPostmanCollectionJson parse valid cURL and Collection v2.1 docs', () => {
  const curl = parseCurlCommand(
    `curl -X POST "https://api.birdcoder.dev/v1/tasks?dry_run=1" \\
      -H "Authorization: Bearer my_tok" \\
      -H "X-Trace: abc" \\
      -d '{"repo":"acme/core"}'`,
  );
  assert.ok(curl);
  assert.equal(curl.method, 'POST');
  assert.equal(curl.url, 'https://api.birdcoder.dev/v1/tasks');
  assert.deepEqual(curl.queryParams, [{ name: 'dry_run', value: '1', enabled: true }]);
  assert.equal(curl.auth.scheme, 'Bearer');
  assert.equal(curl.auth.token, 'my_tok');
  assert.equal(curl.bodyMode, 'raw');
  assert.ok(curl.bodyRaw.includes('"repo": "acme/core"'));

  const col = API_MARKETPLACE_COLLECTIONS[0];
  const v21Json = buildPostmanCollectionJson(col, API_REFERENCE_ENDPOINTS, col.baseUrl);
  const imported = importPostmanCollectionJson(v21Json);
  assert.ok(imported);
  assert.equal(imported.endpoints.length, col.endpointIds.length);
  assert.equal(imported.collection.openApiVersion, 'Postman v2.1');
});

test('Pre-request scripts and Post-response pm.test assertions execute deterministically', () => {
  const pre = runPreRequestScript(
    'pm.environment.set("region", "ap-northeast-1");\npm.variables.set("temp", "123");',
    { base_url: 'https://api.birdcoder.dev' },
  );
  assert.equal(pre.nextEnvVars.region, 'ap-northeast-1');
  assert.equal(pre.nextEnvVars.temp, '123');

  const col = API_MARKETPLACE_COLLECTIONS[0];
  const tested = runPostResponseTests({
    collection: col,
    statusCode: 201,
    latencyMs: 95,
    responsePayloadJson: JSON.stringify({ ok: true, trace_id: 'tr_9988' }),
    responseHeaders: { 'content-type': 'application/json' },
    customTestScript: `
      pm.test("Created status", () => { pm.response.to.have.status(201); });
      pm.test("Has trace id", () => { pm.expect(pm.response.json()).to.have.property("trace_id"); });
      pm.test("Latency fails tight cap", () => { pm.expect(pm.response.responseTime).to.be.below(50); });
      pm.environment.set("last_trace", pm.response.json().trace_id);
    `,
    envVars: {},
    locale: 'en',
  });
  assert.equal(tested.summary.total, 3);
  assert.equal(tested.summary.passed, 2);
  assert.equal(tested.summary.results[2].passed, false);
  assert.equal(tested.nextEnvVars.last_trace, 'tr_9988');
});

test('postmanEngine resolves path tokens, template variables, assertions, v2.1 export, and SDK snippets', () => {
  const getEp = API_REFERENCE_ENDPOINTS.find((ep) => ep.path.includes('{')) ?? API_REFERENCE_ENDPOINTS[0];
  const resolvedPath = resolveEndpointPath(getEp, {
    repo: 'org-one/core-api',
    task_id: 'tsk_42',
  });
  assert.ok(!resolvedPath.includes('{task_id}'));

  const varsResolved = interpolateTemplateVariables('{{base_url}}/v1/health?region={{region}}', {
    base_url: 'https://api.example.com',
    region: 'eu-west-1',
  });
  assert.equal(varsResolved, 'https://api.example.com/v1/health?region=eu-west-1');

  const firstGet = API_REFERENCE_ENDPOINTS.find((ep) => ep.method === 'GET')!;
  const builtUrl = buildResolvedRequestUrl(
    firstGet,
    '{{base_url}}',
    [
      { name: 'limit', value: '50', enabled: true },
      { name: 'ignored', value: 'true', enabled: false },
    ],
    { base_url: 'https://api.birdcoder.dev' },
  );
  assert.ok(builtUrl.includes('limit=50'));
  assert.ok(!builtUrl.includes('ignored=true'));

  const pretty = formatPrettyJson('{"a":1,"b":true}');
  assert.equal(pretty.valid, true);
  assert.ok(pretty.formatted.includes('\n  "a": 1'));

  const col = API_MARKETPLACE_COLLECTIONS[0];
  const ep = API_REFERENCE_ENDPOINTS.find((e) => e.id === col.endpointIds[0])!;
  const snippet = buildApiEndpointSnippet(ep, 'curl', { repo: 'acme/app' }, { baseUrl: col.baseUrl });
  assert.ok(snippet.includes('curl -X'));

  const apiCall = simulateApiEndpointCall(ep, { repo: 'acme/app' }, 'en', {
    baseUrl: col.baseUrl,
    envName: 'Production',
    headers: col.defaultHeaders,
  });
  assert.ok(apiCall.timing && apiCall.timing.ttfbMs > 0);

  const assertions = evaluateRequestAssertions(
    col,
    apiCall.statusCode,
    apiCall.latencyMs,
    apiCall.responsePayloadJson,
    'en',
  );
  assert.equal(assertions.passed, assertions.total);

  const exported = JSON.parse(buildPostmanCollectionJson(col, API_REFERENCE_ENDPOINTS, col.baseUrl)) as {
    info: { schema: string };
    item: unknown[];
  };
  assert.equal(exported.info.schema, 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json');
  assert.equal(exported.item.length, col.endpointIds.length);

  const pkg = SDK_REFERENCE_PACKAGES[0];
  const sdkCall = simulateSdkMethodCall(pkg, pkg.methods[0], 'acme/app', 'Audit auth flow', 'en');
  assert.equal(sdkCall.statusCode, 200);
  assert.ok(sdkCall.responsePayloadJson.includes(pkg.packageName));

  const sdkCode = buildSdkInvocationSnippet(pkg, pkg.methods[0], 'custom/repo', 'Run security audit');
  assert.ok(sdkCode.includes('custom/repo'));
  assert.ok(sdkCode.includes('Run security audit'));
});
