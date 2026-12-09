import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';
import type {
  PostmanAssertionResult,
  PostmanAssertionsSummary,
  PostmanAuthConfig,
  PostmanAuthScheme,
  PostmanBodyMode,
  PostmanCallExecutionOptions,
  PostmanCodegenLanguage,
  PostmanCollectionSpec,
  PostmanEndpointSpec,
  PostmanFormFieldRow,
  PostmanHttpMethod,
  PostmanImportedBundle,
  PostmanInvocationResult,
  PostmanKeyValueRow,
  PostmanParsedCurlRequest,
  PostmanRawBodyFormat,
  PostmanResponseCookieSpec,
  PostmanSdkMethodSpec,
  PostmanSdkPackageSpec,
  PostmanSdkTabEntry,
  PostmanTabEntry,
  PostmanTimingBreakdown,
} from '../types/postmanTypes';

function escapeDoubleQuotes(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function escapeSingleQuotes(value: string): string {
  return value.replace(/'/g, "'\\''");
}

function deterministicHash(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function encodeBase64Utf8(raw: string): string {
  try {
    if (typeof btoa === 'function') {
      const bytes = new TextEncoder().encode(raw);
      let bin = '';
      for (const b of bytes) {
        bin += String.fromCharCode(b);
      }
      return btoa(bin);
    }
  } catch {
    // fallback below
  }
  const nodeBuffer = (globalThis as { Buffer?: { from: (s: string, enc: string) => { toString: (enc: string) => string } } }).Buffer;
  if (nodeBuffer) {
    return nodeBuffer.from(raw, 'utf8').toString('base64');
  }
  return raw;
}

function computeTimingBreakdown(totalMs: number): PostmanTimingBreakdown {
  const safeTotal = Math.max(12, Math.round(totalMs));
  const dnsMs = Math.max(2, Math.round(safeTotal * 0.08));
  const tcpMs = Math.max(4, Math.round(safeTotal * 0.14));
  const tlsMs = Math.max(6, Math.round(safeTotal * 0.18));
  const downloadMs = Math.max(3, Math.round(safeTotal * 0.09));
  const ttfbMs = Math.max(4, safeTotal - dnsMs - tcpMs - tlsMs - downloadMs);
  return { dnsMs, tcpMs, tlsMs, ttfbMs, downloadMs };
}

export function extractPathParamNames(pathOrUrl: string): string[] {
  const withoutQuery = pathOrUrl.split('?')[0] ?? pathOrUrl;
  const names: string[] = [];
  const seen = new Set<string>();

  const curlyMatches = withoutQuery.matchAll(/\{([a-zA-Z0-9_]+)\}/g);
  for (const m of curlyMatches) {
    // Ignore {{envVar}} double-curly templates
    const idx = m.index ?? 0;
    const prevChar = withoutQuery[idx - 1];
    const nextChar = withoutQuery[idx + m[0].length];
    if (prevChar === '{' || nextChar === '}') continue;
    const key = m[1];
    if (!seen.has(key)) {
      seen.add(key);
      names.push(key);
    }
  }

  const colonMatches = withoutQuery.matchAll(/(?:^|\/):([a-zA-Z0-9_]+)/g);
  for (const m of colonMatches) {
    const key = m[1];
    if (!seen.has(key)) {
      seen.add(key);
      names.push(key);
    }
  }

  return names;
}

export function extractQueryParamsFromUrl(
  rawUrl: string,
): { basePart: string; queryRows: { name: string; value: string; enabled: boolean }[] } {
  const qIndex = rawUrl.indexOf('?');
  if (qIndex < 0) {
    return { basePart: rawUrl, queryRows: [] };
  }
  const basePart = rawUrl.slice(0, qIndex);
  const queryStr = rawUrl.slice(qIndex + 1).split('#')[0] ?? '';
  if (!queryStr.trim()) {
    return { basePart, queryRows: [] };
  }
  const queryRows = queryStr
    .split('&')
    .filter((segment) => segment.length > 0)
    .map((segment) => {
      const eqIdx = segment.indexOf('=');
      if (eqIdx < 0) {
        return {
          name: safeDecodeURIComponent(segment),
          value: '',
          enabled: true,
        };
      }
      return {
        name: safeDecodeURIComponent(segment.slice(0, eqIdx)),
        value: safeDecodeURIComponent(segment.slice(eqIdx + 1)),
        enabled: true,
      };
    });
  return { basePart, queryRows };
}

function safeDecodeURIComponent(input: string): string {
  try {
    return decodeURIComponent(input.replace(/\+/g, ' '));
  } catch {
    return input;
  }
}

export function syncUrlWithQueryParams(
  rawUrl: string,
  queryRows: { name: string; value: string; enabled: boolean; paramIn?: 'path' | 'query' | 'body' }[],
): string {
  const qIndex = rawUrl.indexOf('?');
  const basePart = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
  const activeQuery = queryRows.filter(
    (row) => row.enabled && row.name.trim().length > 0 && row.paramIn !== 'path' && row.paramIn !== 'body',
  );
  if (activeQuery.length === 0) {
    return basePart;
  }
  const qs = activeQuery
    .map((row) => {
      const encodedName = encodeURIComponent(row.name.trim());
      const trimmedVal = row.value;
      // Preserve readable {{var}} syntax cleanly if present in value while escaping unsafe query chars
      const encodedVal = /\{\{.*?\}\}/.test(trimmedVal)
        ? trimmedVal.replace(/&/g, '%26').replace(/#/g, '%23').replace(/ /g, '%20')
        : encodeURIComponent(trimmedVal);
      return `${encodedName}=${encodedVal}`;
    })
    .join('&');
  return `${basePart}?${qs}`;
}

export function buildInitialParamRows(endpoint: PostmanEndpointSpec): PostmanKeyValueRow[] {
  const pathNames = new Set(extractPathParamNames(endpoint.path));
  const isBodyMethod = endpoint.method === 'POST' || endpoint.method === 'PUT' || endpoint.method === 'PATCH';
  return endpoint.params.map((p) => ({
    name: p.name,
    value: p.defaultValue,
    type: p.type,
    required: p.required,
    enabled: true,
    paramIn: pathNames.has(p.name) ? 'path' : isBodyMethod ? 'body' : 'query',
    description: p.description,
  }));
}

export function resolveEndpointPath(
  endpoint: PostmanEndpointSpec,
  paramValues: Record<string, string>,
): string {
  return resolvePathTokens(endpoint.path, paramValues, endpoint.params);
}

export function resolvePathTokens(
  rawPathOrUrl: string,
  paramValues: Record<string, string>,
  endpointParams: PostmanEndpointSpec['params'] = [],
): string {
  const repoRaw = paramValues.repo || 'acme/web-platform';
  const [ownerPart, repoPart] = repoRaw.includes('/')
    ? repoRaw.split('/', 2)
    : ['acme', repoRaw];

  const paramDefaults: Record<string, string> = {};
  for (const param of endpointParams) {
    paramDefaults[param.name] = param.defaultValue;
  }

  const lookup = (key: string): string => {
    if (key === 'owner') return encodeURIComponent(paramValues.owner || ownerPart || 'acme');
    if (key === 'repo') return encodeURIComponent(repoPart || 'web-platform');
    if (key === 'task_id') {
      return encodeURIComponent(paramValues.task_id || paramDefaults.task_id || 'tsk_bc_9f41a20e');
    }
    if (key === 'account_id') return encodeURIComponent(paramValues.account_id || 'cf_acc_8921a');
    if (key === 'workflow_id') return encodeURIComponent(paramValues.workflow_id || 'ci-gate.yml');
    return encodeURIComponent(paramValues[key] || paramDefaults[key] || key);
  };

  let resolved = rawPathOrUrl.replace(/(?<!\{)\{([a-zA-Z0-9_]+)\}(?!\})/g, (_match, key: string) =>
    lookup(key),
  );
  resolved = resolved.replace(/(^|\/):([a-zA-Z0-9_]+)/g, (_match, prefix: string, key: string) =>
    `${prefix}${lookup(key)}`,
  );
  return resolved;
}

export function interpolateTemplateVariables(
  input: string,
  envVars: Record<string, string>,
): string {
  return input.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(envVars, key) ? envVars[key] : match,
  );
}

export function resolveAuthArtifact(
  auth: PostmanAuthConfig,
  envVars: Record<string, string> = {},
): {
  headerName?: string;
  headerValue?: string;
  queryKey?: string;
  queryValue?: string;
  preview: string;
} {
  const scheme = auth.scheme;
  if (scheme === 'No Auth') {
    return { preview: 'No Authorization header' };
  }
  const token = interpolateTemplateVariables(auth.token ?? '', envVars);

  if (scheme === 'Basic') {
    const user = interpolateTemplateVariables(auth.username ?? 'admin', envVars);
    const pass = interpolateTemplateVariables(auth.password ?? token, envVars);
    const encoded = encodeBase64Utf8(`${user}:${pass}`);
    return {
      headerName: 'Authorization',
      headerValue: `Basic ${encoded}`,
      preview: `Authorization: Basic ${encoded}`,
    };
  }

  if (scheme === 'API Key') {
    const keyName = (auth.apiKeyName || 'X-API-Key').trim() || 'X-API-Key';
    if (auth.apiKeyPlacement === 'query') {
      return {
        queryKey: keyName,
        queryValue: token,
        preview: `?${keyName}=${token}`,
      };
    }
    return {
      headerName: keyName,
      headerValue: token,
      preview: `${keyName}: ${token}`,
    };
  }

  if (scheme === 'HMAC-SHA256') {
    return {
      headerName: 'Authorization',
      headerValue: `WECHATPAY2-SHA256 ${token}`,
      preview: `Authorization: WECHATPAY2-SHA256 ${token}`,
    };
  }

  return {
    headerName: 'Authorization',
    headerValue: `Bearer ${token}`,
    preview: `Authorization: Bearer ${token}`,
  };
}

export function buildResolvedRequestUrl(
  endpoint: PostmanEndpointSpec,
  baseUrl: string,
  paramRows: {
    name: string;
    value: string;
    enabled: boolean;
    custom?: boolean;
    paramIn?: 'path' | 'query' | 'body';
  }[],
  envVars: Record<string, string> = {},
  options?: {
    urlTemplateOverride?: string;
    methodOverride?: PostmanHttpMethod;
    authConfig?: PostmanAuthConfig;
  },
): string {
  const effectiveBase = interpolateTemplateVariables(baseUrl, envVars).replace(/\/+$/, '');
  const activeMap: Record<string, string> = {};
  for (const row of paramRows) {
    if (row.enabled && row.name.trim()) {
      activeMap[row.name.trim()] = interpolateTemplateVariables(row.value, envVars);
    }
  }

  const rawSource = options?.urlTemplateOverride?.trim();
  let urlBase: string;
  if (rawSource) {
    const templateResolved = interpolateTemplateVariables(rawSource, envVars);
    const [withoutQ] = templateResolved.split('?');
    urlBase = resolvePathTokens(withoutQ, activeMap, endpoint.params);
  } else {
    const resolvedPath = resolveEndpointPath(endpoint, activeMap);
    urlBase = `${effectiveBase}${resolvedPath}`;
  }

  const effectiveMethod = options?.methodOverride ?? endpoint.method;
  const pathTokens = new Set(extractPathParamNames(rawSource ?? endpoint.path));

  const queryEntries = paramRows.filter((row) => {
    const trimmedName = row.name.trim();
    if (!row.enabled || !trimmedName) return false;
    if (pathTokens.has(trimmedName) || row.paramIn === 'path') return false;
    if (row.paramIn === 'query' || row.custom) return true;
    // Seeded non-GET/HEAD/OPTIONS/DELETE params default to JSON body unless marked query
    if (row.paramIn === 'body') return false;
    return effectiveMethod === 'GET' || effectiveMethod === 'DELETE' || effectiveMethod === 'HEAD';
  });

  const extraAuthQuery =
    options?.authConfig ? resolveAuthArtifact(options.authConfig, envVars) : undefined;

  const serializedPairs = queryEntries.map(
    (row) =>
      `${encodeURIComponent(row.name.trim())}=${encodeURIComponent(
        interpolateTemplateVariables(row.value, envVars),
      )}`,
  );

  if (extraAuthQuery?.queryKey) {
    serializedPairs.push(
      `${encodeURIComponent(extraAuthQuery.queryKey)}=${encodeURIComponent(
        extraAuthQuery.queryValue ?? '',
      )}`,
    );
  }

  if (serializedPairs.length === 0) {
    return urlBase;
  }

  return `${urlBase}?${serializedPairs.join('&')}`;
}

export function formatPrettyJson(raw: string): {
  valid: boolean;
  formatted: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, formatted: '{}' };
  }
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    return {
      valid: true,
      formatted: JSON.stringify(parsed, null, 2),
    };
  } catch (err) {
    return {
      valid: false,
      formatted: raw,
      error: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }
}

export function buildDefaultEndpointBody(
  endpoint: PostmanEndpointSpec,
  paramValues: Record<string, string>,
): Record<string, string> {
  const payload: Record<string, string> = {};
  const pathTokens = new Set(extractPathParamNames(endpoint.path));
  for (const param of endpoint.params) {
    if (pathTokens.has(param.name)) continue;
    payload[param.name] = paramValues[param.name] ?? param.defaultValue;
  }
  if (Object.keys(payload).length === 0) {
    for (const param of endpoint.params) {
      payload[param.name] = paramValues[param.name] ?? param.defaultValue;
    }
  }
  if (Object.keys(payload).length === 0) {
    payload.repo = paramValues.repo || 'acme/billing-service';
    payload.prompt = paramValues.prompt || 'Verify isolated worktree changes';
  }
  return payload;
}

function buildEffectiveHeaders(
  method: PostmanHttpMethod,
  options?: PostmanCallExecutionOptions,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(options?.headers ?? {})) {
    const key = k.trim();
    if (key) out[key] = v;
  }

  if (options?.authConfig) {
    const authRes = resolveAuthArtifact(options.authConfig);
    if (authRes.headerName && authRes.headerValue) {
      out[authRes.headerName] = authRes.headerValue;
    } else if (options.authConfig.scheme === 'No Auth') {
      delete out.Authorization;
      delete out.authorization;
    }
  } else {
    const scheme = options?.authScheme || 'Bearer';
    if (scheme === 'API Key' && !out['X-API-Key'] && !out['x-api-key']) {
      out['X-API-Key'] = '$API_KEY';
    } else if (scheme === 'HMAC-SHA256' && !out.Authorization && !out.authorization) {
      out.Authorization = 'WECHATPAY2-SHA256-RSA2048 $SIGNATURE';
    } else if (scheme !== 'No Auth' && !out.Authorization && !out.authorization) {
      out.Authorization = 'Bearer $BIRDCODER_API_KEY';
    }
  }

  const allowsBody = method !== 'GET' && method !== 'HEAD';
  const bodyMode = options?.bodyMode ?? 'raw';
  if (allowsBody && bodyMode !== 'none') {
    const hasCt = Object.keys(out).some((k) => k.toLowerCase() === 'content-type');
    if (!hasCt) {
      if (bodyMode === 'urlencoded') {
        out['Content-Type'] = 'application/x-www-form-urlencoded';
      } else if (bodyMode === 'form-data') {
        out['Content-Type'] = 'multipart/form-data';
      } else if (bodyMode === 'raw') {
        const fmt = options?.rawFormat ?? 'json';
        out['Content-Type'] =
          fmt === 'xml'
            ? 'application/xml'
            : fmt === 'html'
            ? 'text/html'
            : fmt === 'text'
            ? 'text/plain'
            : 'application/json';
      } else if (bodyMode === 'binary') {
        out['Content-Type'] = 'application/octet-stream';
      }
    }
  }

  return out;
}

export function buildApiEndpointSnippet(
  endpoint: PostmanEndpointSpec,
  language: PostmanCodegenLanguage,
  paramValues: Record<string, string>,
  options?: PostmanCallExecutionOptions,
): string {
  const effectiveMethod = options?.methodOverride ?? endpoint.method;
  const baseUrl = (options?.baseUrl || 'https://api.birdcoder.dev').replace(/\/+$/, '');
  const resolvedUrl =
    options?.urlOverride ||
    buildResolvedRequestUrl(
      endpoint,
      baseUrl,
      options?.queryParams ??
        endpoint.params.map((p) => ({
          name: p.name,
          value: paramValues[p.name] ?? p.defaultValue,
          enabled: true,
        })),
      {},
      {
        methodOverride: effectiveMethod,
        authConfig: options?.authConfig,
      },
    );

  const headersMap = buildEffectiveHeaders(effectiveMethod, options);
  const bodyMode = options?.bodyMode ?? 'raw';
  const bodyObj = buildDefaultEndpointBody(endpoint, paramValues);
  const bodyJson =
    options?.customBodyJson && options.customBodyJson.trim().length > 0
      ? options.customBodyJson.trim()
      : JSON.stringify(bodyObj, null, 2);

  const activeFormRows = (options?.formRows ?? []).filter((r) => r.enabled && r.key.trim().length > 0);
  const allowsBody = effectiveMethod !== 'GET' && effectiveMethod !== 'HEAD' && bodyMode !== 'none';

  if (language === 'curl') {
    const headerLines = Object.entries(headersMap)
      .filter(([k]) => !(bodyMode === 'form-data' && k.toLowerCase() === 'content-type'))
      .map(([k, v]) => `  -H "${escapeDoubleQuotes(k)}: ${escapeDoubleQuotes(v)}"`);

    const parts = [`curl -X ${effectiveMethod} "${escapeDoubleQuotes(resolvedUrl)}"`, ...headerLines];

    if (allowsBody) {
      if (bodyMode === 'form-data' && activeFormRows.length > 0) {
        for (const r of activeFormRows) {
          const val = r.fieldType === 'file' ? `@${r.value || 'payload.bin'}` : r.value;
          parts.push(`  -F "${escapeDoubleQuotes(r.key)}=${escapeDoubleQuotes(val)}"`);
        }
      } else if (bodyMode === 'urlencoded' && activeFormRows.length > 0) {
        for (const r of activeFormRows) {
          parts.push(`  --data-urlencode "${escapeDoubleQuotes(r.key)}=${escapeDoubleQuotes(r.value)}"`);
        }
      } else {
        parts.push(`  -d '${escapeSingleQuotes(bodyJson)}'`);
      }
    }
    return parts.join(' \\\n');
  }

  if (language === 'python') {
    const headerEntries = Object.entries(headersMap)
      .map(([k, v]) => `    "${escapeDoubleQuotes(k)}": "${escapeDoubleQuotes(v)}"`)
      .join(',\n');

    let payloadLine = '';
    if (allowsBody) {
      if (bodyMode === 'urlencoded' || bodyMode === 'form-data') {
        const dictEntries = activeFormRows
          .map((r) => `        "${escapeDoubleQuotes(r.key)}": "${escapeDoubleQuotes(r.value)}"`)
          .join(',\n');
        payloadLine = `\n    data={\n${dictEntries}\n    },`;
      } else if ((options?.rawFormat ?? 'json') === 'json') {
        payloadLine = `\n    json=${bodyJson.replace(/\n/g, '\n    ')},`;
      } else {
        payloadLine = `\n    data="""${bodyJson}""",`;
      }
    }

    return `import requests

response = requests.request(
    "${effectiveMethod}",
    "${escapeDoubleQuotes(resolvedUrl)}",
    headers={
${headerEntries}
    },${payloadLine}
)
print(response.status_code, response.text)`;
  }

  if (language === 'go') {
    const headerLines = Object.entries(headersMap)
      .map(
        ([k, v]) =>
          `req.Header.Set("${escapeDoubleQuotes(k)}", "${escapeDoubleQuotes(v)}")`,
      )
      .join('\n');

    const bodySetup = allowsBody
      ? `payload := strings.NewReader(\`${bodyJson.replace(/`/g, '')}\`)\nreq, err := http.NewRequestWithContext(ctx, "${effectiveMethod}", "${escapeDoubleQuotes(resolvedUrl)}", payload)`
      : `req, err := http.NewRequestWithContext(ctx, "${effectiveMethod}", "${escapeDoubleQuotes(resolvedUrl)}", nil)`;

    return `${bodySetup}
if err != nil {
    log.Fatal(err)
}
${headerLines}
res, err := http.DefaultClient.Do(req)`;
  }

  // TypeScript / JavaScript fetch
  const headerLines = Object.entries(headersMap)
    .map(([k, v]) => `    "${escapeDoubleQuotes(k)}": "${escapeDoubleQuotes(v)}",`)
    .join('\n');

  let bodyProp = '';
  if (allowsBody) {
    if (bodyMode === 'urlencoded') {
      const urlSearch = activeFormRows
        .map((r) => `"${escapeDoubleQuotes(r.key)}": "${escapeDoubleQuotes(r.value)}"`)
        .join(', ');
      bodyProp = `\n  body: new URLSearchParams({ ${urlSearch} }),`;
    } else if ((options?.rawFormat ?? 'json') === 'json') {
      bodyProp = `\n  body: JSON.stringify(${bodyJson.replace(/\n/g, '\n  ')}),`;
    } else {
      bodyProp = `\n  body: ${JSON.stringify(bodyJson)},`;
    }
  }

  return `const response = await fetch("${escapeDoubleQuotes(resolvedUrl)}", {
  method: "${effectiveMethod}",
  headers: {
${headerLines}
  },${bodyProp}
});
const data = await response.json().catch(() => response.text());`;
}

export function simulateApiEndpointCall(
  endpoint: PostmanEndpointSpec,
  paramValues: Record<string, string>,
  locale: SupportedLocale = 'en',
  options?: PostmanCallExecutionOptions,
): PostmanInvocationResult {
  const effectiveMethod = options?.methodOverride ?? endpoint.method;
  const baseUrl = (options?.baseUrl || 'https://api.birdcoder.dev').replace(/\/+$/, '');
  const resolvedUrl =
    options?.urlOverride ||
    buildResolvedRequestUrl(
      endpoint,
      baseUrl,
      options?.queryParams ??
        endpoint.params.map((p) => ({
          name: p.name,
          value: paramValues[p.name] ?? p.defaultValue,
          enabled: true,
        })),
      {},
      {
        methodOverride: effectiveMethod,
        authConfig: options?.authConfig,
      },
    );

  let resolvedPath = resolveEndpointPath(endpoint, paramValues);
  try {
    resolvedPath = new URL(resolvedUrl).pathname || resolvedPath;
  } catch {
    // keep fallback
  }

  const repo =
    paramValues.repo || paramValues.tenant_id || paramValues.channel || 'acme/billing-service';
  const inputSummary =
    paramValues.prompt ||
    paramValues.input ||
    paramValues.query_digest ||
    paramValues.description ||
    paramValues.task_id ||
    endpoint.path;

  const bodyMode = options?.bodyMode ?? 'raw';
  let bodyJson = '';
  if (effectiveMethod === 'GET' || effectiveMethod === 'HEAD' || bodyMode === 'none') {
    bodyJson = '';
  } else if (bodyMode === 'urlencoded' || bodyMode === 'form-data') {
    const obj: Record<string, string> = {};
    for (const r of options?.formRows ?? []) {
      if (r.enabled && r.key.trim()) obj[r.key.trim()] = r.value;
    }
    bodyJson = JSON.stringify(obj, null, 2);
  } else {
    bodyJson =
      options?.customBodyJson && options.customBodyJson.trim().length > 0
        ? options.customBodyJson.trim()
        : JSON.stringify(buildDefaultEndpointBody(endpoint, paramValues), null, 2);
  }

  const seed = deterministicHash(
    `${endpoint.id}:${effectiveMethod}:${resolvedUrl}:${repo}:${inputSummary}:${bodyJson}`,
  );
  const latencyMs = 64 + (seed % 118);
  const traceId = `api_bc_${seed.toString(16).padStart(8, '0')}`;
  const statusCode =
    effectiveMethod === 'POST' ? 201 : effectiveMethod === 'DELETE' ? 200 : 200;
  const statusText =
    effectiveMethod === 'POST' ? '201 Created' : '200 OK';

  const requestHeaders = buildEffectiveHeaders(effectiveMethod, options);

  const steps =
    locale === 'zh-CN'
      ? [
          `已鉴权作用域 ${endpoint.scope} (${endpoint.rateLimit})`,
          `已派发请求 ${effectiveMethod} ${resolvedUrl} (${options?.envName || 'Production'})`,
          `沙箱校验通过 · trace ${traceId} (${latencyMs}ms)`,
        ]
      : locale === 'ja'
      ? [
          `スコープ認証完了 ${endpoint.scope} (${endpoint.rateLimit})`,
          `リクエスト送信 ${effectiveMethod} ${resolvedUrl} (${options?.envName || 'Production'})`,
          `サンドボックス検証完了 · trace ${traceId} (${latencyMs}ms)`,
        ]
      : locale === 'es'
      ? [
          `Ámbito autenticado ${endpoint.scope} (${endpoint.rateLimit})`,
          `Despachada petición ${effectiveMethod} ${resolvedUrl} (${options?.envName || 'Production'})`,
          `Sandbox verificado · trace ${traceId} (${latencyMs}ms)`,
        ]
      : [
          `Authenticated scope ${endpoint.scope} (${endpoint.rateLimit})`,
          `Dispatched ${effectiveMethod} ${resolvedUrl} (${options?.envName || 'Production'})`,
          `Sandbox verified · trace ${traceId} (${latencyMs}ms)`,
        ];

  const responsePayload = {
    ok: true,
    status: effectiveMethod === 'POST' ? 'queued' : effectiveMethod === 'DELETE' ? 'deleted' : 'review_ready',
    method: effectiveMethod,
    trace_id: traceId,
    task_id: `tsk_bc_${(seed % 999999).toString().padStart(6, '0')}`,
    endpoint: resolvedPath,
    environment: options?.envName || 'Production',
    scope: endpoint.scope,
    repo,
    worktree_branch: `birdcoder/${endpoint.id}-${(seed % 899) + 100}`,
    checks_status: 'passed',
    latency_ms: latencyMs,
  };

  const responsePayloadJson =
    effectiveMethod === 'HEAD' ? '' : JSON.stringify(responsePayload, null, 2);

  const responseHeaders: Record<string, string> = {
    'content-type': 'application/json; charset=utf-8',
    'x-birdcoder-trace-id': traceId,
    'x-ratelimit-policy': endpoint.rateLimit,
    'x-sandbox-region': 'global-edge-v3',
    'cache-control': 'no-store',
  };

  let hostname = 'api.birdcoder.dev';
  try {
    hostname = new URL(resolvedUrl).hostname || hostname;
  } catch {
    hostname = 'api.birdcoder.dev';
  }

  const responseCookies: PostmanResponseCookieSpec[] = [
    {
      name: 'bc_sandbox_session',
      value: `sess_${seed.toString(16).padStart(8, '0')}`,
      domain: hostname,
      path: '/',
      httpOnly: true,
      secure: true,
    },
    {
      name: 'bc_edge_region',
      value: 'global-edge-v3',
      domain: hostname,
      path: '/v1',
      httpOnly: false,
      secure: true,
    },
  ];

  return {
    statusCode,
    statusText,
    latencyMs,
    traceId,
    target: `${effectiveMethod} ${resolvedUrl}`,
    resolvedUrl,
    payloadBytes: new TextEncoder().encode(responsePayloadJson).length,
    executionMode: 'sandbox',
    timing: computeTimingBreakdown(latencyMs),
    requestHeaders,
    responseHeaders,
    responseCookies,
    requestPayloadJson: bodyJson,
    responsePayloadJson,
    steps,
  };
}

export async function executeLiveHttpCall(options: {
  method: PostmanHttpMethod;
  url: string;
  headers: Record<string, string>;
  body?: string;
  bodyMode: PostmanBodyMode;
  rawFormat?: PostmanRawBodyFormat;
  formRows?: PostmanFormFieldRow[];
  authConfig?: PostmanAuthConfig;
  locale?: SupportedLocale;
  signal?: AbortSignal;
}): Promise<PostmanInvocationResult> {
  const locale = options.locale ?? 'en';
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const reqHeaders = buildEffectiveHeaders(options.method, {
    headers: options.headers,
    bodyMode: options.bodyMode,
    rawFormat: options.rawFormat,
    authConfig: options.authConfig,
  });

  const allowsBody = options.method !== 'GET' && options.method !== 'HEAD' && options.bodyMode !== 'none';
  let requestBodyPayload: BodyInit | undefined;
  let requestBodyPreview = '';

  if (allowsBody) {
    if (options.bodyMode === 'urlencoded') {
      const searchParams = new URLSearchParams();
      for (const row of options.formRows ?? []) {
        if (row.enabled && row.key.trim()) {
          searchParams.append(row.key.trim(), row.value);
        }
      }
      requestBodyPayload = searchParams.toString();
      requestBodyPreview = searchParams.toString();
    } else if (options.bodyMode === 'form-data') {
      const form = new FormData();
      const previewObj: Record<string, string> = {};
      for (const row of options.formRows ?? []) {
        if (row.enabled && row.key.trim()) {
          form.append(row.key.trim(), row.value);
          previewObj[row.key.trim()] = row.value;
        }
      }
      delete reqHeaders['Content-Type'];
      requestBodyPayload = form;
      requestBodyPreview = JSON.stringify(previewObj, null, 2);
    } else {
      requestBodyPayload = options.body ?? '';
      requestBodyPreview = options.body ?? '';
    }
  }

  try {
    const response = await fetch(options.url, {
      method: options.method,
      headers: reqHeaders,
      body: requestBodyPayload,
      signal: options.signal,
    });
    const rawText = options.method === 'HEAD' ? '' : await response.text();
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const latencyMs = Math.max(1, Math.round(endedAt - startedAt));
    const prettyCheck = formatPrettyJson(rawText);
    const formattedBody = rawText.trim() && prettyCheck.valid ? prettyCheck.formatted : rawText;

    const respHeaders: Record<string, string> = {};
    response.headers.forEach((v, k) => {
      respHeaders[k] = v;
    });

    const traceId = respHeaders['x-birdcoder-trace-id'] || respHeaders['x-request-id'] || `live_${Date.now().toString(16)}`;
    const statusText = `${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;

    return {
      statusCode: response.status,
      statusText,
      latencyMs,
      traceId,
      target: `${options.method} ${options.url}`,
      resolvedUrl: options.url,
      payloadBytes: new TextEncoder().encode(rawText).length,
      executionMode: 'live',
      timing: computeTimingBreakdown(latencyMs),
      requestHeaders: reqHeaders,
      responseHeaders: respHeaders,
      responseCookies: [],
      requestPayloadJson: requestBodyPreview,
      responsePayloadJson: formattedBody,
      steps: [
        `Live HTTP ${options.method} ${options.url}`,
        `Status ${statusText} · ${latencyMs}ms`,
      ],
    };
  } catch (err) {
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const latencyMs = Math.max(1, Math.round(endedAt - startedAt));
    const message = err instanceof Error ? err.message : String(err);
    const corsHint =
      locale === 'zh-CN'
        ? '浏览器拦截了跨域请求 (CORS) 或目标服务不可达，可切换「Sandbox」模式继续联调或由服务端代理访问。'
        : locale === 'ja'
        ? 'ブラウザの CORS 制約または接続エラーにより失敗しました。Sandbox モードへの切替で継続検証できます。'
        : locale === 'es'
        ? 'Error de red o restricción CORS del navegador. Cambia al modo Sandbox para validar contratos.'
        : 'Network unreachable or blocked by browser CORS policy. Switch to Sandbox mode to test contracts without CORS.';

    return {
      statusCode: 0,
      statusText: 'Network Error',
      latencyMs,
      traceId: `err_${Date.now().toString(16)}`,
      target: `${options.method} ${options.url}`,
      resolvedUrl: options.url,
      payloadBytes: 0,
      executionMode: 'live',
      isNetworkError: true,
      errorMessage: `${message} — ${corsHint}`,
      requestHeaders: reqHeaders,
      responseHeaders: {},
      responseCookies: [],
      requestPayloadJson: requestBodyPreview,
      responsePayloadJson: JSON.stringify(
        { error: message, hint: corsHint, url: options.url, method: options.method },
        null,
        2,
      ),
      steps: [
        `Live HTTP ${options.method} ${options.url} failed (${latencyMs}ms)`,
        corsHint,
      ],
    };
  }
}

export function runPreRequestScript(
  script: string,
  envVars: Record<string, string>,
): { nextEnvVars: Record<string, string>; logs: string[] } {
  const nextEnvVars = { ...envVars };
  const logs: string[] = [];
  if (!script.trim()) {
    return { nextEnvVars, logs };
  }

  // Support pm.environment.set("k", "v") and pm.variables.set("k", "v")
  const setMatches = script.matchAll(
    /pm\.(?:environment|variables)\.set\(\s*(['"`])([a-zA-Z0-9_.-]+)\1\s*,\s*(['"`])([^'"`]*)\3\s*\)/g,
  );
  for (const m of setMatches) {
    const key = m[2];
    const value = m[4];
    nextEnvVars[key] = value;
    logs.push(`env.set(${key}=${value})`);
  }

  // Support pm.environment.unset("k")
  const unsetMatches = script.matchAll(
    /pm\.environment\.unset\(\s*(['"`])([a-zA-Z0-9_.-]+)\1\s*\)/g,
  );
  for (const m of unsetMatches) {
    delete nextEnvVars[m[2]];
    logs.push(`env.unset(${m[2]})`);
  }

  return { nextEnvVars, logs };
}

export function runPostResponseTests(options: {
  collection: PostmanCollectionSpec;
  statusCode: number;
  latencyMs: number;
  responsePayloadJson: string;
  responseHeaders?: Record<string, string>;
  customTestScript?: string;
  envVars?: Record<string, string>;
  locale?: SupportedLocale;
}): {
  summary: PostmanAssertionsSummary;
  nextEnvVars: Record<string, string>;
} {
  const locale = options.locale ?? 'en';
  const nextEnvVars = { ...(options.envVars ?? {}) };
  let parsedJson: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(options.responsePayloadJson) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      parsedJson = parsed as Record<string, unknown>;
    }
  } catch {
    parsedJson = null;
  }

  const results: PostmanAssertionResult[] = [];
  const customScript = options.customTestScript?.trim();

  if (customScript) {
    // Parse pm.test("label", () => { ... }) blocks safely without eval
    const blockRegex = /pm\.test\(\s*(['"`])([\s\S]*?)\1\s*,\s*(?:function\s*\(\)|\(\)\s*=>)\s*\{([\s\S]*?)\}\s*\)/g;
    let idx = 0;
    for (const match of customScript.matchAll(blockRegex)) {
      idx += 1;
      const label = match[2].trim() || `Test #${idx}`;
      const body = match[3];
      let passed = true;
      let errorMessage: string | undefined;

      // Status code assertions
      const exactStatus = body.match(/have\.status\(\s*(\d+)\s*\)|code\s*===?\s*(\d+)/);
      if (exactStatus) {
        const expected = Number(exactStatus[1] || exactStatus[2]);
        if (options.statusCode !== expected) {
          passed = false;
          errorMessage = `Expected status ${expected}, got ${options.statusCode}`;
        }
      } else if (/2xx|success|statusCode\s*>=\s*200|oneOf\(\s*\[200/.test(body)) {
        if (options.statusCode < 200 || options.statusCode >= 300) {
          passed = false;
          errorMessage = `Expected 2xx status, got ${options.statusCode}`;
        }
      }

      // Response time assertions
      const timeMatch = body.match(/responseTime\)\.to\.be\.(?:below|lessThan)\(\s*(\d+)\s*\)/);
      if (passed && timeMatch) {
        const maxMs = Number(timeMatch[1]);
        if (!(options.latencyMs > 0 && options.latencyMs < maxMs)) {
          passed = false;
          errorMessage = `Expected latency < ${maxMs}ms, got ${options.latencyMs}ms`;
        }
      }

      // Property existence check on JSON body
      const propMatch = body.match(/have\.(?:property|jsonProperty)\(\s*(['"`])([a-zA-Z0-9_.-]+)\1\s*\)/);
      if (passed && propMatch) {
        const propName = propMatch[2];
        if (!parsedJson || !(propName in parsedJson) || parsedJson[propName] === undefined || parsedJson[propName] === '') {
          passed = false;
          errorMessage = `Expected JSON property "${propName}"`;
        }
      }

      // Generic JSON validity check
      if (passed && /response\.json\(\)/.test(body) && !propMatch && parsedJson === null) {
        try {
          JSON.parse(options.responsePayloadJson);
        } catch {
          passed = false;
          errorMessage = 'Response body is not valid JSON';
        }
      }

      // Header existence check
      const headerMatch = body.match(/headers\.get\(\s*(['"`])([^'"`]+)\1\s*\)/);
      if (passed && headerMatch) {
        const hName = headerMatch[2].toLowerCase();
        const found = Object.keys(options.responseHeaders ?? {}).some((k) => k.toLowerCase() === hName);
        if (!found) {
          passed = false;
          errorMessage = `Expected response header "${headerMatch[2]}"`;
        }
      }

      results.push({
        id: `custom-test-${idx}`,
        label,
        script: match[0].replace(/\s+/g, ' ').slice(0, 140),
        passed,
        errorMessage,
      });
    }

    // Extract pm.environment.set("var", pm.response.json().field)
    const extractMatches = customScript.matchAll(
      /pm\.environment\.set\(\s*(['"`])([a-zA-Z0-9_.-]+)\1\s*,\s*pm\.response\.json\(\)\.([a-zA-Z0-9_]+)\s*\)/g,
    );
    for (const m of extractMatches) {
      const envKey = m[2];
      const field = m[3];
      if (parsedJson && field in parsedJson) {
        nextEnvVars[envKey] = String(parsedJson[field]);
      }
    }
  }

  if (results.length === 0) {
    const baseline = evaluateRequestAssertions(
      options.collection,
      options.statusCode,
      options.latencyMs,
      options.responsePayloadJson,
      locale,
    );
    return { summary: baseline, nextEnvVars };
  }

  return {
    summary: {
      total: results.length,
      passed: results.filter((r) => r.passed).length,
      results,
    },
    nextEnvVars,
  };
}

export function evaluateRequestAssertions(
  collection: PostmanCollectionSpec,
  statusCode: number,
  latencyMs: number,
  responsePayloadJson: string,
  locale: SupportedLocale = 'en',
): PostmanAssertionsSummary {
  let parsedJson: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(responsePayloadJson) as unknown;
    if (parsed && typeof parsed === 'object') {
      parsedJson = parsed as Record<string, unknown>;
    }
  } catch {
    parsedJson = null;
  }

  const results = collection.sampleAssertions.map((assertion) => {
    let passed = parsedJson !== null;
    if (assertion.id.includes('status') || assertion.script.includes('response.code')) {
      passed = statusCode >= 200 && statusCode < 300;
    } else if (assertion.id.includes('latency') || assertion.script.includes('responseTime')) {
      passed = latencyMs > 0 && latencyMs < 400;
    } else if (parsedJson) {
      passed = typeof parsedJson.trace_id === 'string' && parsedJson.trace_id.length > 0;
    }

    return {
      id: assertion.id,
      label: assertion.label[locale],
      script: assertion.script,
      passed,
    };
  });

  return {
    total: results.length,
    passed: results.filter((r) => r.passed).length,
    results,
  };
}

export function parseCurlCommand(rawCommand: string): PostmanParsedCurlRequest | null {
  const cleaned = rawCommand
    .replace(/\\\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || !/^curl\b/i.test(cleaned)) {
    return null;
  }

  // Tokenize respecting single and double quotes
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < cleaned.length) {
        current += cleaned[i + 1];
        i += 1;
      } else if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current.length > 0) {
    tokens.push(current);
  }

  let method: PostmanHttpMethod | undefined;
  let targetUrl = '';
  const headers: { key: string; value: string; enabled: boolean }[] = [];
  const dataParts: string[] = [];
  const formRows: PostmanFormFieldRow[] = [];
  let hasUrlencoded = false;
  let hasMultipart = false;
  let auth: PostmanAuthConfig = { scheme: 'No Auth', token: '' };

  for (let i = 1; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if ((tok === '-X' || tok === '--request') && i + 1 < tokens.length) {
      const m = tokens[++i].toUpperCase() as PostmanHttpMethod;
      if (['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'].includes(m)) {
        method = m;
      }
    } else if ((tok === '-H' || tok === '--header') && i + 1 < tokens.length) {
      const headerStr = tokens[++i];
      const colonIdx = headerStr.indexOf(':');
      if (colonIdx > 0) {
        const key = headerStr.slice(0, colonIdx).trim();
        const value = headerStr.slice(colonIdx + 1).trim();
        if (key.toLowerCase() === 'authorization') {
          if (/^Bearer\s+/i.test(value)) {
            auth = { scheme: 'Bearer', token: value.replace(/^Bearer\s+/i, '').trim() };
          } else if (/^Basic\s+/i.test(value)) {
            auth = { scheme: 'Basic', token: value.replace(/^Basic\s+/i, '').trim() };
          } else {
            headers.push({ key, value, enabled: true });
          }
        } else if (key.toLowerCase() === 'x-api-key') {
          auth = { scheme: 'API Key', token: value, apiKeyName: key, apiKeyPlacement: 'header' };
        } else {
          headers.push({ key, value, enabled: true });
        }
      }
    } else if (
      (tok === '-d' || tok === '--data' || tok === '--data-raw' || tok === '--data-binary') &&
      i + 1 < tokens.length
    ) {
      dataParts.push(tokens[++i]);
    } else if (tok === '--data-urlencode' && i + 1 < tokens.length) {
      hasUrlencoded = true;
      const kv = tokens[++i];
      const eq = kv.indexOf('=');
      formRows.push({
        key: eq >= 0 ? kv.slice(0, eq) : kv,
        value: eq >= 0 ? kv.slice(eq + 1) : '',
        fieldType: 'text',
        enabled: true,
      });
    } else if ((tok === '-F' || tok === '--form') && i + 1 < tokens.length) {
      hasMultipart = true;
      const kv = tokens[++i];
      const eq = kv.indexOf('=');
      const val = eq >= 0 ? kv.slice(eq + 1) : '';
      formRows.push({
        key: eq >= 0 ? kv.slice(0, eq) : kv,
        value: val.startsWith('@') ? val.slice(1) : val,
        fieldType: val.startsWith('@') ? 'file' : 'text',
        enabled: true,
      });
    } else if ((tok === '-u' || tok === '--user') && i + 1 < tokens.length) {
      const creds = tokens[++i];
      const colon = creds.indexOf(':');
      auth = {
        scheme: 'Basic',
        username: colon >= 0 ? creds.slice(0, colon) : creds,
        password: colon >= 0 ? creds.slice(colon + 1) : '',
        token: '',
      };
    } else if (!tok.startsWith('-') && (/^https?:\/\//i.test(tok) || tok.includes('{{') || tok.startsWith('/'))) {
      targetUrl = tok;
    }
  }

  if (!targetUrl) {
    return null;
  }

  const effectiveMethod: PostmanHttpMethod =
    method ?? (dataParts.length > 0 || formRows.length > 0 ? 'POST' : 'GET');

  const { basePart, queryRows } = extractQueryParamsFromUrl(targetUrl);
  const rawBody = dataParts.join('\n');
  let bodyMode: PostmanBodyMode = 'none';
  let rawFormat: PostmanRawBodyFormat = 'json';

  if (hasMultipart) {
    bodyMode = 'form-data';
  } else if (hasUrlencoded) {
    bodyMode = 'urlencoded';
  } else if (rawBody.length > 0) {
    bodyMode = 'raw';
    const check = formatPrettyJson(rawBody);
    rawFormat = check.valid ? 'json' : rawBody.trim().startsWith('<') ? 'xml' : 'text';
  }

  return {
    method: effectiveMethod,
    url: basePart,
    queryParams: queryRows,
    headers,
    bodyMode,
    rawFormat,
    bodyRaw: rawFormat === 'json' && rawBody.trim() ? formatPrettyJson(rawBody).formatted : rawBody,
    formRows,
    auth,
  };
}

export function importPostmanCollectionJson(rawJson: string): PostmanImportedBundle | null {
  try {
    const parsed = JSON.parse(rawJson) as {
      info?: { name?: string; description?: string; schema?: string };
      variable?: { key?: string; value?: string }[];
      auth?: {
        type?: string;
        bearer?: { key?: string; value?: string }[];
        apikey?: { key?: string; value?: string }[];
      };
      item?: unknown[];
    };

    if (!parsed || typeof parsed !== 'object' || !parsed.info || !Array.isArray(parsed.item)) {
      return null;
    }

    const colId = `col-imported-${Date.now().toString(36)}`;
    const colName = parsed.info.name?.trim() || 'Imported Collection';
    const colDesc = parsed.info.description?.trim() || 'Imported Postman Collection v2.1';

    const envVars: Record<string, string> = {};
    for (const v of parsed.variable ?? []) {
      if (v.key) envVars[v.key] = v.value ?? '';
    }
    const baseUrl = envVars.baseUrl || envVars.base_url || 'https://api.birdcoder.dev';

    const flatItems: { name: string; request: Record<string, unknown>; event?: unknown[] }[] = [];
    const walkItems = (items: unknown[]) => {
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const obj = item as { name?: string; request?: Record<string, unknown>; item?: unknown[]; event?: unknown[] };
        if (obj.request && typeof obj.request === 'object') {
          flatItems.push({ name: obj.name || 'Request', request: obj.request, event: obj.event });
        } else if (Array.isArray(obj.item)) {
          walkItems(obj.item);
        }
      }
    };
    walkItems(parsed.item);

    if (flatItems.length === 0) {
      return null;
    }

    const endpoints: PostmanEndpointSpec[] = flatItems.map((entry, idx) => {
      const req = entry.request;
      const rawMethod = String(req.method || 'GET').toUpperCase();
      const method: PostmanHttpMethod = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'].includes(rawMethod)
        ? (rawMethod as PostmanHttpMethod)
        : 'GET';

      let rawUrl = '';
      if (typeof req.url === 'string') {
        rawUrl = req.url;
      } else if (req.url && typeof req.url === 'object') {
        const urlObj = req.url as { raw?: string; path?: string[] };
        rawUrl = urlObj.raw || `/${(urlObj.path ?? []).join('/')}`;
      }

      // Extract relative path if rawUrl starts with {{baseUrl}} or host
      let normalizedPath = rawUrl.replace(/^\{\{base_?url\}\}/i, '');
      try {
        if (/^https?:\/\//i.test(normalizedPath)) {
          const u = new URL(normalizedPath);
          normalizedPath = `${u.pathname}${u.search}`;
        }
      } catch {
        // keep normalizedPath
      }
      if (!normalizedPath.startsWith('/')) {
        normalizedPath = `/${normalizedPath}`;
      }

      const { basePart, queryRows } = extractQueryParamsFromUrl(normalizedPath);
      const customHeaders: Record<string, string> = {};
      if (Array.isArray(req.header)) {
        for (const h of req.header as { key?: string; value?: string; disabled?: boolean }[]) {
          if (h.key && !h.disabled) {
            customHeaders[h.key] = h.value ?? '';
          }
        }
      }

      const bodyObj = req.body as { mode?: string; raw?: string } | undefined;
      const defaultBodyRaw = bodyObj?.mode === 'raw' ? bodyObj.raw ?? '' : undefined;

      const testEvent = (entry.event as { listen?: string; script?: { exec?: string[] } }[] | undefined)?.find(
        (e) => e.listen === 'test',
      );
      const defaultTestScript = Array.isArray(testEvent?.script?.exec)
        ? testEvent.script.exec.join('\n')
        : undefined;

      const params = queryRows.map((q) => ({
        name: q.name,
        type: 'string',
        required: false,
        defaultValue: q.value,
        description: {
          en: 'Imported query parameter',
          'zh-CN': '导入的查询参数',
          ja: 'インポート済みパラメータ',
          es: 'Parámetro importado',
        },
      }));

      return {
        id: `${colId}-ep-${idx + 1}`,
        collectionId: colId,
        method,
        path: basePart || '/',
        scope: 'imported:collection',
        rateLimit: 'Custom',
        title: {
          en: entry.name,
          'zh-CN': entry.name,
          ja: entry.name,
          es: entry.name,
        },
        summary: {
          en: typeof req.description === 'string' && req.description ? req.description : entry.name,
          'zh-CN': typeof req.description === 'string' && req.description ? req.description : entry.name,
          ja: typeof req.description === 'string' && req.description ? req.description : entry.name,
          es: typeof req.description === 'string' && req.description ? req.description : entry.name,
        },
        params,
        responseFields: [],
        customHeaders,
        defaultBodyRaw,
        defaultTestScript,
        isCustom: true,
      };
    });

    const authScheme: PostmanAuthScheme =
      parsed.auth?.type === 'apikey' ? 'API Key' : 'Bearer';

    const collection: PostmanCollectionSpec = {
      id: colId,
      slug: colId,
      publisher: 'Imported',
      verified: false,
      authScheme,
      openApiVersion: 'Postman v2.1',
      baseUrl,
      forksCount: 0,
      watchersCount: 1,
      latencyMs: 80,
      uptimePct: 99.9,
      updatedAgo: {
        en: 'Just imported',
        'zh-CN': '刚刚导入',
        ja: 'インポート直後',
        es: 'Recién importado',
      },
      tags: ['Postman v2.1', 'Imported'],
      name: {
        en: colName,
        'zh-CN': colName,
        ja: colName,
        es: colName,
      },
      description: {
        en: colDesc,
        'zh-CN': colDesc,
        ja: colDesc,
        es: colDesc,
      },
      environments: [
        {
          id: 'production',
          label: {
            en: 'Production',
            'zh-CN': '生产环境',
            ja: '本番',
            es: 'Producción',
          },
          baseUrl,
        },
        {
          id: 'mock',
          label: {
            en: 'Sandbox Mock',
            'zh-CN': '沙箱 Mock',
            ja: 'サンドボックス',
            es: 'Sandbox Mock',
          },
          baseUrl,
        },
      ],
      defaultHeaders: {
        'Content-Type': 'application/json',
      },
      sampleAssertions: [
        {
          id: 'status-2xx',
          script: 'pm.test("Status code is 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
          label: {
            en: 'HTTP status is 2xx success',
            'zh-CN': '响应状态码为 2xx 成功',
            ja: 'ステータスコードが 2xx であること',
            es: 'El estado HTTP es 2xx exitoso',
          },
        },
      ],
      endpointIds: endpoints.map((e) => e.id),
      isCustom: true,
    };

    return { collection, endpoints, envVars };
  } catch {
    return null;
  }
}

export function buildPostmanCollectionJson(
  collection: PostmanCollectionSpec,
  endpoints: PostmanEndpointSpec[],
  baseUrl?: string,
): string {
  const effectiveBaseUrl = (baseUrl || collection.baseUrl).replace(/\/+$/, '');
  const matchedEndpoints = collection.endpointIds
    .map((id) => endpoints.find((ep) => ep.id === id))
    .filter((ep): ep is PostmanEndpointSpec => Boolean(ep));

  const items = matchedEndpoints.map((ep) => {
    const sampleBody = buildDefaultEndpointBody(ep, {});
    const rawUrl = `{{baseUrl}}${ep.path}`;
    return {
      name: ep.title.en,
      request: {
        method: ep.method,
        header: Object.entries(ep.customHeaders ?? collection.defaultHeaders).map(([key, value]) => ({
          key,
          value,
          type: 'text',
        })),
        url: {
          raw: rawUrl,
          host: ['{{baseUrl}}'],
          path: ep.path.replace(/^\/+/, '').split('/'),
        },
        ...(ep.method === 'GET' || ep.method === 'HEAD'
          ? {}
          : {
              body: {
                mode: 'raw',
                raw: ep.defaultBodyRaw ?? JSON.stringify(sampleBody, null, 2),
                options: {
                  raw: {
                    language: 'json',
                  },
                },
              },
            }),
        description: ep.summary.en,
      },
      event: [
        {
          listen: 'test',
          script: {
            type: 'text/javascript',
            exec: ep.defaultTestScript
              ? ep.defaultTestScript.split('\n')
              : collection.sampleAssertions.map((a) => a.script),
          },
        },
      ],
    };
  });

  const postmanDoc = {
    info: {
      _postman_id: `bc-col-${collection.id}`,
      name: collection.name.en,
      description: collection.description.en,
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    auth:
      collection.authScheme === 'API Key'
        ? {
            type: 'apikey',
            apikey: [
              { key: 'key', value: 'X-API-Key', type: 'string' },
              { key: 'value', value: '{{apiKey}}', type: 'string' },
            ],
          }
        : {
            type: 'bearer',
            bearer: [{ key: 'token', value: '{{apiToken}}', type: 'string' }],
          },
    variable: [
      {
        key: 'baseUrl',
        value: effectiveBaseUrl,
        type: 'string',
      },
    ],
    item: items,
  };

  return JSON.stringify(postmanDoc, null, 2);
}

export function triggerPostmanCollectionExport(
  collection: PostmanCollectionSpec,
  endpoints: PostmanEndpointSpec[],
  baseUrl?: string,
): boolean {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return false;
  }
  try {
    const json = buildPostmanCollectionJson(collection, endpoints, baseUrl);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${collection.id}.postman_collection.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    return true;
  } catch {
    return false;
  }
}

export function triggerResponseDownloadJson(filenamePrefix: string, content: string): boolean {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return false;
  }
  try {
    const isJson = formatPrettyJson(content).valid;
    const blob = new Blob([content], {
      type: isJson ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8',
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${filenamePrefix}.${isJson ? 'json' : 'txt'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    return true;
  } catch {
    return false;
  }
}

export function buildSdkInvocationSnippet(
  pkg: PostmanSdkPackageSpec,
  method: PostmanSdkMethodSpec,
  repoSlug: string,
  inputPayload: string,
): string {
  const repo = escapeDoubleQuotes((repoSlug || method.defaultRepo).trim() || method.defaultRepo);
  const prompt = escapeDoubleQuotes((inputPayload || method.defaultInput).trim() || method.defaultInput);

  if (pkg.registry === 'PyPI') {
    return `${pkg.initSnippet}

result = ${method.id.replace(/[^a-zA-Z0-9_]/g, '_')}(
    repo="${repo}",
    input="${prompt}",
)
print(result)`;
  }

  return `${pkg.initSnippet}

const result = await ${method.signature.replace(/\([\s\S]*\)/, '')}({
  repo: "${repo}",
  input: "${prompt}",
});
console.log(result);`;
}

export function simulateSdkMethodCall(
  pkg: PostmanSdkPackageSpec,
  method: PostmanSdkMethodSpec,
  repoSlug: string,
  inputPayload: string,
  locale: SupportedLocale = 'en',
): PostmanInvocationResult {
  const repo = (repoSlug || method.defaultRepo).trim() || method.defaultRepo;
  const prompt = (inputPayload || method.defaultInput).trim() || method.defaultInput;
  const seed = deterministicHash(`${pkg.id}:${method.id}:${repo}:${prompt}`);
  const latencyMs = 68 + (seed % 95);
  const traceId = `sdk_${pkg.id}_${seed.toString(16).padStart(6, '0')}`;

  const steps =
    locale === 'zh-CN'
      ? [
          `已初始化 ${pkg.packageName} ${pkg.version}`,
          `已调用方法 ${method.signature}`,
          `已返回 ${method.returnType} (${latencyMs}ms)`,
        ]
      : locale === 'ja'
      ? [
          `${pkg.packageName} ${pkg.version} を初期化`,
          `メソッド実行 ${method.signature}`,
          `${method.returnType} を返却 (${latencyMs}ms)`,
        ]
      : locale === 'es'
      ? [
          `Inicializado ${pkg.packageName} ${pkg.version}`,
          `Invocado ${method.signature}`,
          `Devuelto ${method.returnType} en ${latencyMs}ms`,
        ]
      : [
          `Initialized ${pkg.packageName} ${pkg.version}`,
          `Invoked ${method.signature}`,
          `Returned ${method.returnType} in ${latencyMs}ms`,
        ];

  const checksPassed =
    locale === 'zh-CN'
      ? '24 / 24 项检查通过'
      : locale === 'ja'
      ? '24 / 24 検証済み'
      : locale === 'es'
      ? '24 / 24 verificados'
      : '24 / 24 verified';

  const responsePayloadJson = JSON.stringify(
    {
      ok: true,
      sdk: pkg.packageName,
      method: method.id,
      traceId,
      repo,
      branch: `birdcoder/sdk-${(seed % 900) + 100}`,
      checksPassed,
      latencyMs,
    },
    null,
    2,
  );

  return {
    statusCode: 200,
    statusText: `200 OK (${method.returnType})`,
    latencyMs,
    traceId,
    target: `${pkg.packageName} · ${method.signature}`,
    payloadBytes: new TextEncoder().encode(responsePayloadJson).length,
    timing: computeTimingBreakdown(latencyMs),
    requestPayloadJson: JSON.stringify(
      { sdk: pkg.packageName, version: pkg.version, repo, input: prompt },
      null,
      2,
    ),
    responsePayloadJson,
    steps,
  };
}

export function makePostmanTabKey(collectionId: string, endpointId: string): string {
  return `${collectionId}::${endpointId}`;
}

export function openPostmanTab(
  tabs: PostmanTabEntry[],
  collectionId: string,
  endpointId: string,
  maxTabs = 10,
): PostmanTabEntry[] {
  const key = makePostmanTabKey(collectionId, endpointId);
  if (tabs.some((t) => t.key === key)) {
    return tabs;
  }
  const next = [...tabs, { key, collectionId, endpointId }];
  return next.length > maxTabs ? next.slice(next.length - maxTabs) : next;
}

export function closePostmanTab(
  tabs: PostmanTabEntry[],
  targetKey: string,
  activeKey: string,
): { tabs: PostmanTabEntry[]; nextActive: PostmanTabEntry | null } {
  if (tabs.length <= 1) {
    return { tabs, nextActive: tabs[0] ?? null };
  }
  const idx = tabs.findIndex((t) => t.key === targetKey);
  const nextTabs = tabs.filter((t) => t.key !== targetKey);
  if (targetKey !== activeKey) {
    const active = nextTabs.find((t) => t.key === activeKey) ?? nextTabs[0] ?? null;
    return { tabs: nextTabs, nextActive: active };
  }
  const fallbackIdx = Math.min(Math.max(0, idx - 1), nextTabs.length - 1);
  return { tabs: nextTabs, nextActive: nextTabs[fallbackIdx] ?? null };
}

export function closeOtherPostmanTabs(
  tabs: PostmanTabEntry[],
  keepKey: string,
): PostmanTabEntry[] {
  const found = tabs.find((t) => t.key === keepKey);
  return found ? [found] : tabs.slice(0, 1);
}

export function makeSdkTabKey(pkgId: string, methodId: string): string {
  return `${pkgId}::${methodId}`;
}

export function openSdkTab(
  tabs: PostmanSdkTabEntry[],
  pkgId: string,
  methodId: string,
  maxTabs = 10,
): PostmanSdkTabEntry[] {
  const key = makeSdkTabKey(pkgId, methodId);
  if (tabs.some((t) => t.key === key)) {
    return tabs;
  }
  const next = [...tabs, { key, pkgId, methodId }];
  return next.length > maxTabs ? next.slice(next.length - maxTabs) : next;
}

export function closeSdkTab(
  tabs: PostmanSdkTabEntry[],
  targetKey: string,
  activeKey: string,
): { tabs: PostmanSdkTabEntry[]; nextActive: PostmanSdkTabEntry | null } {
  if (tabs.length <= 1) {
    return { tabs, nextActive: tabs[0] ?? null };
  }
  const idx = tabs.findIndex((t) => t.key === targetKey);
  const nextTabs = tabs.filter((t) => t.key !== targetKey);
  if (targetKey !== activeKey) {
    const active = nextTabs.find((t) => t.key === activeKey) ?? nextTabs[0] ?? null;
    return { tabs: nextTabs, nextActive: active };
  }
  const fallbackIdx = Math.min(Math.max(0, idx - 1), nextTabs.length - 1);
  return { tabs: nextTabs, nextActive: nextTabs[fallbackIdx] ?? null };
}

export const POSTMAN_WORKSPACE_STORAGE_KEY = 'birdcoder_postman_studio_v1';

export interface PostmanPersistedWorkspace {
  envVarsByEnv?: Record<string, { key: string; value: string }[]>;
  customCollections?: PostmanCollectionSpec[];
  customEndpoints?: PostmanEndpointSpec[];
}

export function loadPostmanWorkspaceStorage(): PostmanPersistedWorkspace {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(POSTMAN_WORKSPACE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PostmanPersistedWorkspace;
  } catch {
    return {};
  }
}

export function savePostmanWorkspaceStorage(payload: PostmanPersistedWorkspace): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(POSTMAN_WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}
