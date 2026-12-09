export type ThreadStatus = 'running' | 'review_ready' | 'merged';
export type SurfaceId = 'app' | 'cli' | 'ide' | 'cloud' | 'mobile';
export type InstallMethod = 'npm' | 'brew' | 'curl' | 'powershell';
export type ReasoningEffort = 'low' | 'medium' | 'high' | 'xhigh';
export type SandboxProfile = 'read_only' | 'workspace_write' | 'cloud_isolated';
export type AppStoreCategory = 'all' | 'agents' | 'connectors' | 'mobile' | 'security';
export type ScaffoldTemplateId = 'web-fullstack' | 'mobile-native' | 'ai-service' | 'cross-platform';
export type ScaffoldModuleId = 'auth' | 'postgres' | 'i18n' | 'ci' | 'e2e' | 'mobile-sync';

export type MarketCategory = 'all' | 'api' | 'sdk' | 'mcp' | 'plugins' | 'agent' | 'skills';
export type SpecificMarketCategory = Exclude<MarketCategory, 'all'>;
export type InvocationLanguage = 'curl' | 'typescript' | 'python' | 'go';

export interface PlanTier {
  name: string;
  price: string;
  cadence: string;
  badge?: string;
  summary: string;
  includes: string[];
  cta: string;
}

export function shouldShowBackToTop(
  heroBottomViewportPx: number | null,
  scrollY: number,
  headerOffsetPx = 80,
  fallbackThresholdPx = 560,
): boolean {
  if (heroBottomViewportPx !== null && Number.isFinite(heroBottomViewportPx)) {
    return heroBottomViewportPx <= headerOffsetPx;
  }
  return scrollY >= fallbackThresholdPx;
}
