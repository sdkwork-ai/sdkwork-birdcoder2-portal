import type {
  ApiMarketCategoryId,
  ApiMarketSortOption,
  ApiMarketplaceCollection,
  InvocationLanguage,
  MarketCategory,
  MarketplaceListing,
  SdkLanguageSpec,
  SdkMarketCategoryId,
  SdkMarketSortOption,
} from '../data/marketplaceData';
import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';
import type { PostmanInvocationResult } from '@sdkwork/birdcoder2-portal-pc-postman';

export {
  buildApiEndpointSnippet,
  buildDefaultEndpointBody,
  buildPostmanCollectionJson,
  buildResolvedRequestUrl,
  evaluateRequestAssertions,
  formatPrettyJson,
  interpolateTemplateVariables,
  simulateApiEndpointCall,
  simulateSdkMethodCall,
  triggerPostmanCollectionExport,
} from '@sdkwork/birdcoder2-portal-pc-postman';

export type {
  PostmanCallExecutionOptions as ApiCallExecutionOptions,
  PostmanAssertionResult as RequestAssertionResult,
  PostmanAssertionsSummary as RequestAssertionsSummary,
  PostmanResponseCookieSpec as ResponseCookieSpec,
  PostmanInvocationResult as MarketplaceInvocationResult,
} from '@sdkwork/birdcoder2-portal-pc-postman';

export const MARKETPLACE_SOCIAL_STORAGE_KEY = 'birdcoder_marketplace_social_v1';

export interface MarketplaceSocialState {
  forkedCollections: string[];
  watchedCollections: string[];
  starredSdks: string[];
  forkedSdks: string[];
}

export interface ApiCollectionFilterOptions {
  category: ApiMarketCategoryId;
  query: string;
  verifiedOnly: boolean;
  sort: ApiMarketSortOption;
}

export interface SdkPackageFilterOptions {
  category: SdkMarketCategoryId;
  query: string;
  verifiedOnly?: boolean;
  sort?: SdkMarketSortOption;
}

const DEFAULT_SOCIAL_STATE: MarketplaceSocialState = {
  forkedCollections: [],
  watchedCollections: [],
  starredSdks: [],
  forkedSdks: [],
};

export function loadMarketplaceSocialState(): MarketplaceSocialState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_SOCIAL_STATE };
  }
  try {
    const raw = window.localStorage.getItem(MARKETPLACE_SOCIAL_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SOCIAL_STATE };
    const parsed = JSON.parse(raw) as Partial<MarketplaceSocialState>;
    return {
      forkedCollections: Array.isArray(parsed.forkedCollections)
        ? parsed.forkedCollections.filter((x): x is string => typeof x === 'string')
        : [],
      watchedCollections: Array.isArray(parsed.watchedCollections)
        ? parsed.watchedCollections.filter((x): x is string => typeof x === 'string')
        : [],
      starredSdks: Array.isArray(parsed.starredSdks)
        ? parsed.starredSdks.filter((x): x is string => typeof x === 'string')
        : [],
      forkedSdks: Array.isArray(parsed.forkedSdks)
        ? parsed.forkedSdks.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { ...DEFAULT_SOCIAL_STATE };
  }
}

export function saveMarketplaceSocialState(state: MarketplaceSocialState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(MARKETPLACE_SOCIAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function toggleSocialId(ids: string[], targetId: string): string[] {
  return ids.includes(targetId) ? ids.filter((id) => id !== targetId) : [...ids, targetId];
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

export function filterApiCollections(
  collections: ApiMarketplaceCollection[],
  options: ApiCollectionFilterOptions,
  locale: SupportedLocale = 'en',
): ApiMarketplaceCollection[] {
  const normalized = options.query.trim().toLowerCase();
  const filtered = collections.filter((col) => {
    if (options.category !== 'all' && col.category !== options.category) {
      return false;
    }
    if (options.verifiedOnly && !col.verified) {
      return false;
    }
    if (!normalized) return true;

    const haystack = [
      col.slug,
      col.publisher,
      col.category,
      col.authScheme,
      col.name[locale],
      col.name.en,
      col.description[locale],
      ...col.tags,
      ...col.endpointIds,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  return [...filtered].sort((a, b) => {
    if (options.sort === 'latency') {
      return a.latencyMs - b.latencyMs;
    }
    if (options.sort === 'updated') {
      return a.updatedOrder - b.updatedOrder;
    }
    return b.forksCount - a.forksCount;
  });
}

export function getApiCategoryCounts(
  collections: ApiMarketplaceCollection[],
): Record<ApiMarketCategoryId, number> {
  const counts: Record<ApiMarketCategoryId, number> = {
    all: collections.length,
    'ai-agents': 0,
    'devtools-ci': 0,
    'payments-fintech': 0,
    'data-db': 0,
    'auth-security': 0,
    'cloud-infra': 0,
    communication: 0,
  };
  for (const col of collections) {
    counts[col.category] = (counts[col.category] ?? 0) + 1;
  }
  return counts;
}

export function filterSdkMarketplacePackages(
  packages: SdkLanguageSpec[],
  options: SdkPackageFilterOptions,
  locale: SupportedLocale = 'en',
): SdkLanguageSpec[] {
  const normalized = options.query.trim().toLowerCase();
  const filtered = packages.filter((pkg) => {
    if (options.category !== 'all' && pkg.category !== options.category) {
      return false;
    }
    if (options.verifiedOnly && !pkg.verifiedPublisher) {
      return false;
    }
    if (!normalized) return true;

    const haystack = [
      pkg.id,
      pkg.label,
      pkg.packageName,
      pkg.registry,
      pkg.publisher,
      pkg.license,
      pkg.installCmd,
      pkg.summary[locale],
      pkg.summary.en,
      ...pkg.methods.map((m) => `${m.title[locale]} ${m.signature}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  const sortMode = options.sort ?? 'popular';
  return [...filtered].sort((a, b) => {
    if (sortMode === 'forks') {
      return b.forksCount - a.forksCount;
    }
    if (sortMode === 'name') {
      return a.packageName.localeCompare(b.packageName);
    }
    return b.starsCount - a.starsCount;
  });
}

export function getSdkCategoryCounts(
  packages: SdkLanguageSpec[],
): Record<SdkMarketCategoryId, number> {
  const counts: Record<SdkMarketCategoryId, number> = {
    all: packages.length,
    'official-core': 0,
    'agent-bridges': 0,
    'ide-cli': 0,
    frameworks: 0,
  };
  for (const pkg of packages) {
    counts[pkg.category] = (counts[pkg.category] ?? 0) + 1;
  }
  return counts;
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
): PostmanInvocationResult {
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
