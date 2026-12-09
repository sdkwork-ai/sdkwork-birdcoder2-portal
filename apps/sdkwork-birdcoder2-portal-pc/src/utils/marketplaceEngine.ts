import type {
  ApiReferenceEndpoint,
  InvocationLanguage,
  MarketCategory,
  MarketplaceListing,
  SdkLanguageSpec,
  SdkMethodSpec,
} from '../data/marketplaceData';
import type { SupportedLocale } from './preferences';

export interface MarketplaceInvocationResult {
  statusCode: number;
  statusText: string;
  latencyMs: number;
  traceId: string;
  target: string;
  requestPayloadJson: string;
  responsePayloadJson: string;
  steps: string[];
}

export function filterMarketplaceListings(
  listings: MarketplaceListing[],
  category: MarketCategory,
  query: string,
  locale: SupportedLocale = 'en',
): MarketplaceListing[] {
  const normalized = query.trim().toLowerCase();
  return listings.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;

    const localized = item.localized[locale];
    return (
      item.slug.toLowerCase().includes(normalized) ||
      item.endpointOrPackage.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized) ||
      localized.name.toLowerCase().includes(normalized) ||
      localized.publisher.toLowerCase().includes(normalized) ||
      localized.description.toLowerCase().includes(normalized)
    );
  });
}

function escapeDoubleQuotes(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function deterministicHash(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function buildMarketplaceCodeSnippet(
  listing: MarketplaceListing,
  language: InvocationLanguage,
  repoSlug: string,
  inputPayload: string,
): string {
  const repo = (repoSlug || listing.defaultRepo).trim() || listing.defaultRepo;
  const prompt = escapeDoubleQuotes((inputPayload || listing.defaultPrompt).trim() || listing.defaultPrompt);

  if (language === 'curl') {
    const targetUrl =
      listing.category === 'api'
        ? listing.endpointOrPackage.replace(/^(POST|GET)\s+/, '')
        : `https://api.birdcoder.dev/v1/marketplace/invoke`;
    return `curl -X POST "${targetUrl}" \\
  -H "Authorization: Bearer $BIRDCODER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "capability": "${listing.slug}",
    "category": "${listing.category}",
    "repo": "${escapeDoubleQuotes(repo)}",
    "input": "${prompt}"
  }'`;
  }

  if (language === 'python') {
    if (listing.id === 'sdk-python' || listing.category === 'api') {
      return `from birdcoder import Birdcoder

client = Birdcoder(api_key=os.environ["BIRDCODER_API_KEY"])
result = client.reviews.analyze(
    repo="${escapeDoubleQuotes(repo)}",
    prompt="${prompt}",
)
print(result.model_dump_json(indent=2))`;
    }
    return `from birdcoder import Birdcoder

client = Birdcoder(api_key=os.environ["BIRDCODER_API_KEY"])
result = client.marketplace.invoke(
    slug="${listing.slug}",
    repo="${escapeDoubleQuotes(repo)}",
    input="${prompt}",
)
print(result.trace_id, result.status)`;
  }

  if (language === 'go') {
    return `res, err := client.Marketplace.Invoke(ctx, &birdcoder.InvokeRequest{
    Capability: "${listing.slug}",
    Repo:       "${escapeDoubleQuotes(repo)}",
    Input:      "${prompt}",
})
if err != nil {
    log.Fatal(err)
}
fmt.Printf("trace=%s status=%s\\n", res.TraceID, res.Status)`;
  }

  // TypeScript default
  if (listing.id === 'sdk-typescript') {
    return `import { BirdcoderClient } from '@birdcoder/sdk';

const client = new BirdcoderClient({ apiKey: process.env.BIRDCODER_API_KEY });
const run = await client.tasks.create({
  repo: "${escapeDoubleQuotes(repo)}",
  prompt: "${prompt}",
  effort: "high",
});

console.log(run.taskId, run.checksStatus);`;
  }

  return `import { BirdcoderClient } from '@birdcoder/sdk';

const client = new BirdcoderClient({ apiKey: process.env.BIRDCODER_API_KEY });
const result = await client.marketplace.invoke({
  capability: "${listing.slug}",
  category: "${listing.category}",
  repo: "${escapeDoubleQuotes(repo)}",
  input: "${prompt}",
});

console.log(result.traceId, result.output);`;
}

export function simulateMarketplaceInvocation(
  listing: MarketplaceListing,
  repoSlug: string,
  inputPayload: string,
  locale: SupportedLocale = 'en',
): MarketplaceInvocationResult {
  const repo = (repoSlug || listing.defaultRepo).trim() || listing.defaultRepo;
  const prompt = (inputPayload || listing.defaultPrompt).trim() || listing.defaultPrompt;
  const seed = deterministicHash(`${listing.id}:${repo}:${prompt}`);
  const latencyMs = 84 + (seed % 145);
  const traceId = `tr_bc_${seed.toString(16).padStart(8, '0')}`;
  const outcome = listing.localized[locale].sampleOutcome;

  const localizedPermissions = listing.localized[locale].permissions;

  const requestBody = {
    capability: listing.slug,
    category: listing.category,
    version: listing.version,
    repo,
    input: prompt,
    sandbox: 'cloud_isolated',
  };

  const responseBody = {
    ok: true,
    trace_id: traceId,
    capability: listing.slug,
    category: listing.category,
    repo,
    status: listing.category === 'api' ? 'completed' : 'verified',
    latency_ms: latencyMs,
    outcome,
    checks: {
      sandbox_policy: localizedPermissions,
      assertions_passed: 18 + (seed % 14),
      zero_outbound_network: true,
    },
  };

  const steps =
    locale === 'zh-CN'
      ? [
          `已校验能力权限 (${localizedPermissions})`,
          `已绑定隔离工作树仓库: ${repo}`,
          `已完成 ${listing.category.toUpperCase()} 调用 · ${outcome} (${latencyMs}ms)`,
        ]
      : locale === 'ja'
      ? [
          `権限スコープを検証済み (${localizedPermissions})`,
          `隔離 Worktree リポジトリを接続: ${repo}`,
          `${listing.category.toUpperCase()} 呼び出し完了 · ${outcome} (${latencyMs}ms)`,
        ]
      : locale === 'es'
      ? [
          `Ámbito de capacidad validado (${localizedPermissions})`,
          `Worktree del repositorio enlazado: ${repo}`,
          `Llamada ${listing.category.toUpperCase()} completada · ${outcome} (${latencyMs}ms)`,
        ]
      : [
          `Validated capability scope (${localizedPermissions})`,
          `Bound repository worktree: ${repo}`,
          `Executed ${listing.category.toUpperCase()} call · ${outcome} (${latencyMs}ms)`,
        ];

  return {
    statusCode: listing.category === 'api' && listing.httpMethod === 'POST' ? 201 : 200,
    statusText: listing.category === 'api' && listing.httpMethod === 'POST' ? '201 Created' : '200 OK',
    latencyMs,
    traceId,
    target: listing.endpointOrPackage,
    requestPayloadJson: JSON.stringify(requestBody, null, 2),
    responsePayloadJson: JSON.stringify(responseBody, null, 2),
    steps,
  };
}

export function buildApiEndpointSnippet(
  endpoint: ApiReferenceEndpoint,
  language: InvocationLanguage,
  paramValues: Record<string, string>,
): string {
  const repo = escapeDoubleQuotes(paramValues.repo || 'acme/billing-service');
  const prompt = escapeDoubleQuotes(
    paramValues.prompt || paramValues.task_id || 'Verify isolated worktree changes',
  );
  const effort = escapeDoubleQuotes(paramValues.effort || 'high');
  const resolvedPath = endpoint.path.replace('{task_id}', escapeDoubleQuotes(paramValues.task_id || 'tsk_bc_9f41a20e'));

  if (language === 'curl') {
    if (endpoint.method === 'GET') {
      return `curl -X GET "https://api.birdcoder.dev${resolvedPath}?include_diff=${paramValues.include_diff || 'true'}" \\
  -H "Authorization: Bearer $BIRDCODER_API_KEY"`;
    }
    return `curl -X POST "https://api.birdcoder.dev${resolvedPath}" \\
  -H "Authorization: Bearer $BIRDCODER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "repo": "${repo}",
    "prompt": "${prompt}",
    "effort": "${effort}"
  }'`;
  }

  if (language === 'python') {
    return `from birdcoder import Birdcoder

client = Birdcoder(api_key=os.environ["BIRDCODER_API_KEY"])
res = client.request("${endpoint.method}", "${resolvedPath}", json={
    "repo": "${repo}",
    "prompt": "${prompt}",
})`;
  }

  if (language === 'go') {
    return `res, err := client.Do(ctx, "${endpoint.method}", "${resolvedPath}", map[string]any{
    "repo":   "${repo}",
    "prompt": "${prompt}",
})`;
  }

  return `import { BirdcoderClient } from '@birdcoder/sdk';

const client = new BirdcoderClient({ apiKey: process.env.BIRDCODER_API_KEY });
const response = await client.raw("${endpoint.method}", "${resolvedPath}", {
  repo: "${repo}",
  prompt: "${prompt}",
  effort: "${effort}",
});`;
}

export function simulateApiEndpointCall(
  endpoint: ApiReferenceEndpoint,
  paramValues: Record<string, string>,
  locale: SupportedLocale = 'en',
): MarketplaceInvocationResult {
  const repo = paramValues.repo || 'acme/billing-service';
  const inputSummary = paramValues.prompt || paramValues.task_id || endpoint.path;
  const seed = deterministicHash(`${endpoint.id}:${repo}:${inputSummary}`);
  const latencyMs = 72 + (seed % 110);
  const traceId = `api_bc_${seed.toString(16).padStart(8, '0')}`;

  const steps =
    locale === 'zh-CN'
      ? [
          `已鉴权作用域 ${endpoint.scope} (${endpoint.rateLimit})`,
          `已派发请求 ${endpoint.method} ${endpoint.path} 至 ${repo}`,
          `沙箱校验通过 · trace ${traceId} (${latencyMs}ms)`,
        ]
      : locale === 'ja'
      ? [
          `スコープ認証完了 ${endpoint.scope} (${endpoint.rateLimit})`,
          `リクエスト送信 ${endpoint.method} ${endpoint.path} (${repo})`,
          `サンドボックス検証完了 · trace ${traceId} (${latencyMs}ms)`,
        ]
      : locale === 'es'
      ? [
          `Ámbito autenticado ${endpoint.scope} (${endpoint.rateLimit})`,
          `Despachada petición ${endpoint.method} ${endpoint.path} en ${repo}`,
          `Sandbox verificado · trace ${traceId} (${latencyMs}ms)`,
        ]
      : [
          `Authenticated scope ${endpoint.scope} (${endpoint.rateLimit})`,
          `Dispatched ${endpoint.method} ${endpoint.path} on ${repo}`,
          `Sandbox verified · trace ${traceId} (${latencyMs}ms)`,
        ];

  return {
    statusCode: endpoint.method === 'POST' ? 201 : 200,
    statusText: endpoint.method === 'POST' ? '201 Created' : '200 OK',
    latencyMs,
    traceId,
    target: `${endpoint.method} https://api.birdcoder.dev${endpoint.path}`,
    requestPayloadJson: JSON.stringify(paramValues, null, 2),
    responsePayloadJson: JSON.stringify(
      {
        status: endpoint.method === 'POST' ? 'queued' : 'review_ready',
        trace_id: traceId,
        task_id: `tsk_bc_${(seed % 999999).toString().padStart(6, '0')}`,
        endpoint: endpoint.path,
        scope: endpoint.scope,
        repo,
        worktree_branch: `birdcoder/${endpoint.id}-${(seed % 899 + 100)}`,
        checks_status: 'passed',
        latency_ms: latencyMs,
      },
      null,
      2,
    ),
    steps,
  };
}

export function simulateSdkMethodCall(
  pkg: SdkLanguageSpec,
  method: SdkMethodSpec,
  repoSlug: string,
  inputPayload: string,
  locale: SupportedLocale = 'en',
): MarketplaceInvocationResult {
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

  return {
    statusCode: 200,
    statusText: `200 OK (${method.returnType})`,
    latencyMs,
    traceId,
    target: `${pkg.packageName} · ${method.signature}`,
    requestPayloadJson: JSON.stringify({ sdk: pkg.packageName, version: pkg.version, repo, input: prompt }, null, 2),
    responsePayloadJson: JSON.stringify(
      {
        ok: true,
        sdk: pkg.packageName,
        method: method.id,
        traceId,
        repo,
        branch: `birdcoder/sdk-${(seed % 900 + 100)}`,
        checksPassed,
        latencyMs,
      },
      null,
      2,
    ),
    steps,
  };
}
