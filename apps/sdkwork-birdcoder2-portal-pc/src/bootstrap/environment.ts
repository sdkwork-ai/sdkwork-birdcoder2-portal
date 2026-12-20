import { resolveBaseUrlWithAlignProtocol } from '@sdkwork/sdk-common';
import {
  buildRuntimeEnvironment,
  createBrowserHostAdapter,
  DeploymentProfile,
  HostAdapter,
  normalizeDeploymentProfile,
  RUNTIME_PROFILE_STORAGE_KEY,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  createCapacitorHostAdapter,
  isCapacitorHostAvailable,
} from '@sdkwork/birdcoder2-portal-pc-capacitor';
import {
  createElectronHostAdapter,
  isElectronHostAvailable,
} from '@sdkwork/birdcoder2-portal-pc-electron';
import {
  createTauriHostAdapter,
  isTauriHostAvailable,
} from '@sdkwork/birdcoder2-portal-pc-tauri';

/**
 * The browser runtime document published by `/runtime-env.js`
 * (BROWSER_RUNTIME_ENV_SPEC.md section 4). `vite.config.ts` serves it in dev and
 * emits the deploy-time body into the hosted artifact.
 */
interface RuntimeEnvBridge {
  appApiBaseUrl?: string;
  backendApiBaseUrl?: string;
  openApiBaseUrl?: string;
  sdkBaseUrl?: string;
  deployAppApiBaseUrl?: string;
  applicationKey?: string;
  downloadCatalogKey?: string;
  onlineExperienceUrl?: string;
  deploymentProfile?: string;
  environment?: string;
  SDKWORK_DEPLOYMENT_PROFILE?: string;
}

function readRuntimeEnvBridge(): RuntimeEnvBridge {
  const bridge = (globalThis as { SDKWORK_RUNTIME_ENV?: RuntimeEnvBridge }).SDKWORK_RUNTIME_ENV;
  return bridge && typeof bridge === 'object' ? bridge : {};
}

export function getStoredDeploymentProfile(): DeploymentProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RUNTIME_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return normalizeDeploymentProfile(raw);
  } catch {
    return null;
  }
}

export function setStoredDeploymentProfile(profile: DeploymentProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RUNTIME_PROFILE_STORAGE_KEY, profile);
  } catch {
    // Ignore storage constraints
  }
}

export function resolveRuntimeEnvironment(): RuntimeEnvironmentConfig {
  const metaEnv = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env ?? {};
  const bridge = readRuntimeEnvBridge();

  let queryProfile: string | null = null;
  let queryTarget: string | null = null;
  if (typeof window !== 'undefined') {
    const search = new URLSearchParams(window.location.search);
    queryProfile = search.get('profile');
    queryTarget = search.get('target');
  }

  const deploymentProfile =
    queryProfile ??
    bridge.SDKWORK_DEPLOYMENT_PROFILE ??
    bridge.deploymentProfile ??
    getStoredDeploymentProfile() ??
    metaEnv.VITE_DEPLOYMENT_PROFILE ??
    'standalone';

  const lifecycleEnvironment =
    bridge.environment ??
    metaEnv.VITE_LIFECYCLE_ENV ??
    metaEnv.MODE ??
    'development';

  const runtimeTarget =
    queryTarget ??
    metaEnv.VITE_RUNTIME_TARGET ??
    (isTauriHostAvailable()
      ? 'desktop'
      : isElectronHostAvailable()
      ? 'desktop'
      : 'browser');

  // The cloud production document declares a multi-domain candidate list
  // (`https://api.birdcoder.com;https://api.birdcoder.cn`): resolve it through
  // the shared sdk-common resolver so a www.birdcoder.cn page selects the .cn
  // API edge and the scheme aligns with the page protocol (HTTP stays HTTP).
  const configuredBaseUrl = bridge.appApiBaseUrl ?? bridge.sdkBaseUrl;
  const applicationBaseUrl = configuredBaseUrl
    ? resolveBaseUrlWithAlignProtocol({
        baseUrls: configuredBaseUrl,
        mode: deploymentProfile,
      }).url
    : undefined;

  const configuredDeployBaseUrl = bridge.deployAppApiBaseUrl ?? bridge.appApiBaseUrl ?? bridge.sdkBaseUrl;
  const deployApplicationBaseUrl = configuredDeployBaseUrl
    ? resolveBaseUrlWithAlignProtocol({
        baseUrls: configuredDeployBaseUrl,
        mode: deploymentProfile,
      }).url
    : undefined;

  return buildRuntimeEnvironment({
    lifecycleEnvironment,
    deploymentProfile,
    runtimeTarget,
    onlineExperienceUrl: bridge.onlineExperienceUrl ?? metaEnv.VITE_ONLINE_EXPERIENCE_URL,
    appApiBaseUrl: applicationBaseUrl,
    iamBaseUrl: applicationBaseUrl,
    marketplaceApiBaseUrl: applicationBaseUrl,
    deployAppApiBaseUrl: deployApplicationBaseUrl,
    applicationKey: bridge.applicationKey ?? metaEnv.VITE_SDKWORK_APPLICATION_KEY,
    downloadCatalogKey: bridge.downloadCatalogKey ?? metaEnv.VITE_SDKWORK_DOWNLOAD_CATALOG_KEY,
  });
}

export function resolveHostAdapter(): HostAdapter {
  if (isTauriHostAvailable()) {
    return createTauriHostAdapter();
  }
  if (isElectronHostAvailable()) {
    return createElectronHostAdapter();
  }
  if (isCapacitorHostAvailable()) {
    return createCapacitorHostAdapter();
  }
  return createBrowserHostAdapter();
}
