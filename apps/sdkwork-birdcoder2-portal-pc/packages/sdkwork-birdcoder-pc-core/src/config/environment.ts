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
  applicationCode: 'birdcoder';
  lifecycleEnvironment: LifecycleEnvironment;
  deploymentProfile: DeploymentProfile;
  profileId: string;
  runtimeTarget: RuntimeTarget;
  sdkBaseUrls: SdkBaseUrls;
  onlineExperienceUrl: string;
}

export const RUNTIME_PROFILE_STORAGE_KEY = 'birdcoder_runtime_profile';

const CLOUD_API_ORIGIN_BY_ENV: Record<LifecycleEnvironment, string> = {
  development: 'https://api-dev.birdcoder.dev',
  test: 'https://api-test.birdcoder.dev',
  staging: 'https://api-staging.birdcoder.dev',
  demo: 'https://api-demo.birdcoder.dev',
  production: 'https://api.birdcoder.dev',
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

export function buildRuntimeEnvironment(params?: {
  lifecycleEnvironment?: string | null;
  deploymentProfile?: string | null;
  runtimeTarget?: string | null;
  onlineExperienceUrl?: string | null;
}): RuntimeEnvironmentConfig {
  const lifecycleEnvironment = normalizeLifecycleEnvironment(params?.lifecycleEnvironment);
  const deploymentProfile = normalizeDeploymentProfile(params?.deploymentProfile);
  const runtimeTarget = normalizeRuntimeTarget(params?.runtimeTarget);
  return {
    applicationCode: 'birdcoder',
    lifecycleEnvironment,
    deploymentProfile,
    profileId: `${deploymentProfile}.${lifecycleEnvironment}`,
    runtimeTarget,
    sdkBaseUrls: resolveSdkBaseUrls(deploymentProfile, lifecycleEnvironment),
    onlineExperienceUrl:
      params?.onlineExperienceUrl?.trim() || 'https://chat.birdcoder.com',
  };
}

export function scopedStorageKey(
  env: Pick<RuntimeEnvironmentConfig, 'deploymentProfile' | 'lifecycleEnvironment'>,
  key: string,
): string {
  return `bc:${env.deploymentProfile}:${env.lifecycleEnvironment}:${key}`;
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
