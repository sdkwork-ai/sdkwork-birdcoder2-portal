export type ApiModelTierId =
  | 'deepseek-v4-flash'
  | 'gpt-5-3-codex'
  | 'claude-4-5-sonnet'
  | 'gemini-2-5-pro';

export interface ApiModelTierSpec {
  id: ApiModelTierId;
  label: string;
  baseCostPerTaskUsd: number;
  maxCacheDiscountRate: number;
  avgTokensPerTaskK: number;
}

export const API_MODEL_TIERS: ApiModelTierSpec[] = [
  {
    id: 'deepseek-v4-flash',
    label: 'DeepSeek V4.1 Flash',
    baseCostPerTaskUsd: 0.08,
    maxCacheDiscountRate: 0.78,
    avgTokensPerTaskK: 42,
  },
  {
    id: 'gpt-5-3-codex',
    label: 'GPT-5.3 Codex',
    baseCostPerTaskUsd: 0.14,
    maxCacheDiscountRate: 0.72,
    avgTokensPerTaskK: 58,
  },
  {
    id: 'claude-4-5-sonnet',
    label: 'Claude 4.5 Sonnet',
    baseCostPerTaskUsd: 0.16,
    maxCacheDiscountRate: 0.74,
    avgTokensPerTaskK: 62,
  },
  {
    id: 'gemini-2-5-pro',
    label: 'Gemini 2.5 Pro',
    baseCostPerTaskUsd: 0.12,
    maxCacheDiscountRate: 0.75,
    avgTokensPerTaskK: 68,
  },
];

export interface ApiSpendEstimate {
  uncachedUsd: number;
  cacheSavingsUsd: number;
  netMonthlyUsd: number;
  estimatedMonthlyTokensM: number;
}

export function calculateApiEstimatedSpend(params: {
  monthlyTasks: number;
  cacheHitRate: number;
  modelTierId: ApiModelTierId;
}): ApiSpendEstimate {
  const tier =
    API_MODEL_TIERS.find((item) => item.id === params.modelTierId) ?? API_MODEL_TIERS[1];
  const clampedTasks = Math.max(10, Math.min(20000, params.monthlyTasks));
  const clampedHitRate = Math.max(0, Math.min(95, params.cacheHitRate));

  const uncachedUsd = Math.round(clampedTasks * tier.baseCostPerTaskUsd);
  const effectiveMultiplier = 1 - (clampedHitRate / 100) * tier.maxCacheDiscountRate;
  const netMonthlyUsd = Math.max(4, Math.round(clampedTasks * tier.baseCostPerTaskUsd * effectiveMultiplier));
  const cacheSavingsUsd = Math.max(0, uncachedUsd - netMonthlyUsd);
  const estimatedMonthlyTokensM = Number(
    ((clampedTasks * tier.avgTokensPerTaskK) / 1000).toFixed(1),
  );

  return {
    uncachedUsd,
    cacheSavingsUsd,
    netMonthlyUsd,
    estimatedMonthlyTokensM,
  };
}

export const QUICKSTART_STORAGE_KEY = 'birdcoder_quickstart_steps_v1';

export function loadQuickstartStepsFromStorage(): Record<string, boolean> {
  if (typeof window === 'undefined') return { install: true };
  try {
    const raw = window.localStorage.getItem(QUICKSTART_STORAGE_KEY);
    if (!raw) return { install: true };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return { install: true };
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'boolean') out[k] = v;
    }
    return out;
  } catch {
    return { install: true };
  }
}

export function saveQuickstartStepsToStorage(steps: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUICKSTART_STORAGE_KEY, JSON.stringify(steps));
  } catch {
    // Ignore storage failures
  }
}
