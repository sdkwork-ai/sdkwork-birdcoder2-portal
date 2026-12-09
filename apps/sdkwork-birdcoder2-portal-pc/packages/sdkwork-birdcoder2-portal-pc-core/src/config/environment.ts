export type LifecycleEnvironment =
  | 'development'
  | 'test'
  | 'staging'
  | 'demo'
  | 'production';

export type DeploymentProfile = 'standalone' | 'cloud';

export type RuntimeTarget =
  | 'browser'
  | 'desktop'
  | 'tablet-ipados'
  | 'tablet-android'
  | 'server'
  | 'container'
  | 'test-runner';

export interface SdkBaseUrls {
  appApiBaseUrl: string;
  iamBaseUrl: string;
  marketplaceApiBaseUrl: string;
}

export interface RuntimeEnvironmentConfig {
  applicationCode: 'birdcoder2-portal';
  lifecycleEnvironment: LifecycleEnvironment;
  deploymentProfile: DeploymentProfile;
  profileId: string;
  runtimeTarget: RuntimeTarget;
  sdkBaseUrls: SdkBaseUrls;
  onlineExperienceUrl: string;
}

export const RUNTIME_PROFILE_STORAGE_KEY = 'birdcoder2_portal_runtime_profile';

/**
 * Default cloud API edge per lifecycle environment.
 *
 * The values mirror the registered SDKWork platform gateway family
 * (`api-dev.sdkwork.com` … `api.sdkwork.com`) and are only a fallback: the
 * deploy-time browser runtime document materialized from
 * `apps/sdkwork-birdcoder2-portal-pc/etc/browser/` is authoritative
 * (ENVIRONMENT_SPEC.md section 5.1).
 */
const CLOUD_API_ORIGIN_BY_ENV: Record<LifecycleEnvironment, string> = {
  development: 'https://api-dev.sdkwork.com',
  test: 'https://api-test.sdkwork.com',
  staging: 'https://api-staging.sdkwork.com',
  demo: 'https://api-demo.sdkwork.com',
  production: 'https://api.sdkwork.com',
};

export function normalizeLifecycleEnvironment(
  raw?: string | null,
): LifecycleEnvironment {
  const val = (raw || '').trim().toLowerCase();
  if (val === 'dev') return 'development';
  if (val === 'prod') return 'production';
  if (
    val === 'development' ||
    val === 'test' ||
    val === 'staging' ||
    val === 'demo' ||
    val === 'production'
  ) {
    return val;
  }
  return 'development';
}

export function normalizeDeploymentProfile(raw?: string | null): DeploymentProfile {
  return (raw || '').trim().toLowerCase() === 'cloud' ? 'cloud' : 'standalone';
}

export function normalizeRuntimeTarget(raw?: string | null): RuntimeTarget {
  const val = (raw || '').trim().toLowerCase();
  if (
    val === 'browser' ||
    val === 'desktop' ||
    val === 'tablet-ipados' ||
    val === 'tablet-android' ||
    val === 'server' ||
    val === 'container' ||
    val === 'test-runner'
  ) {
    return val;
  }
  return 'browser';
}

export function resolveSdkBaseUrls(
  profile: DeploymentProfile,
  env: LifecycleEnvironment,
): SdkBaseUrls {
  const origin = profile === 'standalone' ? '/' : CLOUD_API_ORIGIN_BY_ENV[env];
  return {
    appApiBaseUrl: origin,
    iamBaseUrl: origin,
    marketplaceApiBaseUrl: origin,
  };
}

function preferNonEmpty(value?: string | null): string | undefined {
  const normalized = String(value ?? '').trim();
  return normalized || undefined;
}

export function buildRuntimeEnvironment(params?: {
  lifecycleEnvironment?: string | null;
  deploymentProfile?: string | null;
  runtimeTarget?: string | null;
  onlineExperienceUrl?: string | null;
  /**
   * Base URLs from the deploy-time runtime document (`SDKWORK_RUNTIME_ENV`).
   * When absent, the profile defaults above apply.
   */
  appApiBaseUrl?: string | null;
  iamBaseUrl?: string | null;
  marketplaceApiBaseUrl?: string | null;
}): RuntimeEnvironmentConfig {
  const lifecycleEnvironment = normalizeLifecycleEnvironment(params?.lifecycleEnvironment);
  const deploymentProfile = normalizeDeploymentProfile(params?.deploymentProfile);
  const runtimeTarget = normalizeRuntimeTarget(params?.runtimeTarget);
  const defaults = resolveSdkBaseUrls(deploymentProfile, lifecycleEnvironment);
  return {
    applicationCode: 'birdcoder2-portal',
    lifecycleEnvironment,
    deploymentProfile,
    profileId: `${deploymentProfile}.${lifecycleEnvironment}`,
    runtimeTarget,
    sdkBaseUrls: {
      appApiBaseUrl: preferNonEmpty(params?.appApiBaseUrl) ?? defaults.appApiBaseUrl,
      iamBaseUrl: preferNonEmpty(params?.iamBaseUrl) ?? defaults.iamBaseUrl,
      marketplaceApiBaseUrl:
        preferNonEmpty(params?.marketplaceApiBaseUrl) ?? defaults.marketplaceApiBaseUrl,
    },
    onlineExperienceUrl:
      preferNonEmpty(params?.onlineExperienceUrl) ?? 'https://chat.birdcoder.com',
  };
}

export function scopedStorageKey(
  env: Pick<RuntimeEnvironmentConfig, 'deploymentProfile' | 'lifecycleEnvironment'>,
  key: string,
): string {
  return `bc2p:${env.deploymentProfile}:${env.lifecycleEnvironment}:${key}`;
}

export function validateProductionPreflight(
  config: RuntimeEnvironmentConfig,
): { ok: boolean; violations: string[] } {
  const violations: string[] = [];
  if (config.lifecycleEnvironment === 'production') {
    const urls = Object.values(config.sdkBaseUrls);
    for (const u of urls) {
      if (u.includes('localhost') || u.includes('127.0.0.1')) {
        violations.push(`Localhost URL forbidden in production: ${u}`);
      }
      if (u.includes('CHANGE_ME')) {
        violations.push(`Unresolved placeholder in production URL: ${u}`);
      }
    }
  }
  return { ok: violations.length === 0, violations };
}
