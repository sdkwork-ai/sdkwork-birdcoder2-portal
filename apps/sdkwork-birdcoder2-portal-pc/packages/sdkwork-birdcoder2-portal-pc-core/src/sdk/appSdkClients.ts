import { RuntimeEnvironmentConfig } from '../config/environment';
import { GlobalTokenManager } from '../session/tokenManager';

export interface WorkspaceWorktreeRecord {
  id: string;
  repo: string;
  branch: string;
  runtime: 'birdcoder' | 'codex' | 'claude-code' | 'opencode';
  sandboxStatus: 'active' | 'paused';
  lastSync: string;
}

export interface ApiKeyTokenRecord {
  id: string;
  name: string;
  prefix: string;
  scope: 'tasks:write' | 'reviews:read' | 'models:route';
  createdAt: string;
  active: boolean;
}

export interface ConsoleDailyRunPoint {
  day: string;
  runs: number;
  cacheSavedPct: number;
}

export interface ConsoleRuntimeBreakdownRow {
  runtime: WorkspaceWorktreeRecord['runtime'];
  runs: number;
  avgLatencySec: number;
  cacheHitPct: number;
}

export interface ConsoleUsageMetrics {
  monthlyRunsUsed: number;
  monthlyRunsQuota: number;
  promptCacheHitPct: number;
  activeSandboxes: number;
  estimatedSavedUsd: number;
  dailyRuns: ConsoleDailyRunPoint[];
  runtimeBreakdown: ConsoleRuntimeBreakdownRow[];
}

export interface GeneratedApiKeyResult extends ApiKeyTokenRecord {
  revealedSecret: string;
}

export interface AppSdkClients {
  surface: 'app';
  baseUrl: string;
  listWorktrees: () => WorkspaceWorktreeRecord[];
  createWorktree: (repo: string, runtime: WorkspaceWorktreeRecord['runtime']) => WorkspaceWorktreeRecord;
  toggleSandbox: (id: string) => WorkspaceWorktreeRecord[];
  removeWorktree: (id: string) => WorkspaceWorktreeRecord[];
  listApiKeys: () => ApiKeyTokenRecord[];
  createApiKey: (name: string, scope: ApiKeyTokenRecord['scope']) => GeneratedApiKeyResult;
  revokeApiKey: (id: string) => ApiKeyTokenRecord[];
  getUsageMetrics: () => ConsoleUsageMetrics;
}

const WORKTREES_KEY = 'birdcoder_console_worktrees_v1';
const API_KEYS_KEY = 'birdcoder_console_apikeys_v1';

const DEFAULT_WORKTREES: WorkspaceWorktreeRecord[] = [
  {
    id: 'wt-cloudrouter-01',
    repo: 'birdcoder-cloudrouter',
    branch: 'feat/multi-tenant-context',
    runtime: 'birdcoder',
    sandboxStatus: 'active',
    lastSync: '2m ago',
  },
  {
    id: 'wt-gateway-02',
    repo: 'birdcoder-api-cloud-gateway',
    branch: 'fix/upstream-cors-policy',
    runtime: 'codex',
    sandboxStatus: 'active',
    lastSync: '14m ago',
  },
  {
    id: 'wt-agents-03',
    repo: 'birdcoder-agents',
    branch: 'perf/lsp-diagnostic-loop',
    runtime: 'opencode',
    sandboxStatus: 'paused',
    lastSync: '1h ago',
  },
];

const DEFAULT_API_KEYS: ApiKeyTokenRecord[] = [
  {
    id: 'key-ci-runner',
    name: 'GitHub Actions PR Review Runner',
    prefix: 'bc_live_pr_94a2••••7f1c',
    scope: 'reviews:read',
    createdAt: '2026-11-18',
    active: true,
  },
  {
    id: 'key-local-cli',
    name: 'Developer Workstation CLI Bridge',
    prefix: 'bc_live_cli_31e8••••0c4b',
    scope: 'tasks:write',
    createdAt: '2026-12-01',
    active: true,
  },
];

export function createAppSdkClients(params: {
  environment: RuntimeEnvironmentConfig;
  tokenManager: GlobalTokenManager;
}): AppSdkClients {
  const { environment, tokenManager } = params;

  const readList = <T>(key: string, fallback: T[]): T[] => {
    if (typeof window === 'undefined') return [...fallback];
    try {
      const raw = window.localStorage.getItem(`${key}:${environment.deploymentProfile}`);
      if (!raw) return [...fallback];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as T[]) : [...fallback];
    } catch {
      return [...fallback];
    }
  };

  const writeList = <T>(key: string, items: T[]): void => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        `${key}:${environment.deploymentProfile}`,
        JSON.stringify(items),
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  let worktrees = readList<WorkspaceWorktreeRecord>(WORKTREES_KEY, DEFAULT_WORKTREES);
  let apiKeys = readList<ApiKeyTokenRecord>(API_KEYS_KEY, DEFAULT_API_KEYS);

  return {
    surface: 'app',
    baseUrl: environment.sdkBaseUrls.appApiBaseUrl,
    listWorktrees() {
      return [...worktrees];
    },
    createWorktree(repo, runtime) {
      void tokenManager.getToken();
      const slug = repo.trim().toLowerCase().replace(/[^a-z0-9-/]+/g, '-') || 'workspace-repo';
      const item: WorkspaceWorktreeRecord = {
        id: `wt-${Date.now().toString(36)}`,
        repo: slug,
        branch: `agent/${runtime}/${Date.now().toString(36).slice(-4)}`,
        runtime,
        sandboxStatus: 'active',
        lastSync: 'Just now',
      };
      worktrees = [item, ...worktrees];
      writeList(WORKTREES_KEY, worktrees);
      return item;
    },
    toggleSandbox(id) {
      worktrees = worktrees.map((w) =>
        w.id === id
          ? {
              ...w,
              sandboxStatus: w.sandboxStatus === 'active' ? 'paused' : 'active',
              lastSync: 'Just now',
            }
          : w,
      );
      writeList(WORKTREES_KEY, worktrees);
      return [...worktrees];
    },
    removeWorktree(id) {
      worktrees = worktrees.filter((w) => w.id !== id);
      writeList(WORKTREES_KEY, worktrees);
      return [...worktrees];
    },
    listApiKeys() {
      return [...apiKeys];
    },
    createApiKey(name, scope) {
      const rand = Math.random().toString(16).slice(2, 6);
      const mid = Math.random().toString(16).slice(2, 10);
      const tail = Math.random().toString(16).slice(2, 6);
      const record: ApiKeyTokenRecord = {
        id: `key-${Date.now().toString(36)}`,
        name: name.trim() || 'Scoped SDK Token',
        prefix: `bc_live_${rand}••••${tail}`,
        scope,
        createdAt: new Date().toISOString().slice(0, 10),
        active: true,
      };
      apiKeys = [record, ...apiKeys];
      writeList(API_KEYS_KEY, apiKeys);
      return {
        ...record,
        revealedSecret: `bc_live_${rand}_${mid}_${tail}`,
      };
    },
    revokeApiKey(id) {
      apiKeys = apiKeys.map((k) => (k.id === id ? { ...k, active: false } : k));
      writeList(API_KEYS_KEY, apiKeys);
      return [...apiKeys];
    },
    getUsageMetrics() {
      const activeCount = worktrees.filter((w) => w.sandboxStatus === 'active').length;
      const baseRuns = 184 + worktrees.length * 12;
      const runtimeCounts: Record<WorkspaceWorktreeRecord['runtime'], number> = {
        birdcoder: 76,
        codex: 58,
        'claude-code': 44,
        opencode: 34,
      };
      for (const wt of worktrees) {
        runtimeCounts[wt.runtime] = (runtimeCounts[wt.runtime] ?? 0) + 12;
      }
      return {
        monthlyRunsUsed: baseRuns,
        monthlyRunsQuota: 1000,
        promptCacheHitPct: 91.4,
        activeSandboxes: activeCount,
        estimatedSavedUsd: 428 + activeCount * 16,
        dailyRuns: [
          { day: 'Mon', runs: 22, cacheSavedPct: 89 },
          { day: 'Tue', runs: 31, cacheSavedPct: 92 },
          { day: 'Wed', runs: 27, cacheSavedPct: 90 },
          { day: 'Thu', runs: 38, cacheSavedPct: 94 },
          { day: 'Fri', runs: 34, cacheSavedPct: 91 },
          { day: 'Sat', runs: 19, cacheSavedPct: 88 },
          { day: 'Sun', runs: 25 + worktrees.length * 3, cacheSavedPct: 93 },
        ],
        runtimeBreakdown: [
          { runtime: 'birdcoder', runs: runtimeCounts.birdcoder, avgLatencySec: 18.4, cacheHitPct: 93.2 },
          { runtime: 'codex', runs: runtimeCounts.codex, avgLatencySec: 21.1, cacheHitPct: 90.8 },
          { runtime: 'claude-code', runs: runtimeCounts['claude-code'], avgLatencySec: 22.6, cacheHitPct: 91.5 },
          { runtime: 'opencode', runs: runtimeCounts.opencode, avgLatencySec: 16.9, cacheHitPct: 88.9 },
        ],
      };
    },
  };
}
