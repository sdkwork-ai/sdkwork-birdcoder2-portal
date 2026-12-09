import {
  buildRuntimeEnvironment,
  createBrowserHostAdapter,
  DeploymentProfile,
  HostAdapter,
  normalizeDeploymentProfile,
  RUNTIME_PROFILE_STORAGE_KEY,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder-pc-core';
import {
  createCapacitorHostAdapter,
  isCapacitorHostAvailable,
} from '@sdkwork/birdcoder-pc-capacitor';
import {
  createElectronHostAdapter,
  isElectronHostAvailable,
} from '@sdkwork/birdcoder-pc-electron';
import {
  createTauriHostAdapter,
  isTauriHostAvailable,
} from '@sdkwork/birdcoder-pc-tauri';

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

  let queryProfile: string | null = null;
  let queryTarget: string | null = null;
  if (typeof window !== 'undefined') {
    const search = new URLSearchParams(window.location.search);
    queryProfile = search.get('profile');
    queryTarget = search.get('target');
  }

  const deploymentProfile =
    queryProfile ??
    getStoredDeploymentProfile() ??
    metaEnv.VITE_DEPLOYMENT_PROFILE ??
    'standalone';

  const lifecycleEnvironment =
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

  return buildRuntimeEnvironment({
    lifecycleEnvironment,
    deploymentProfile,
    runtimeTarget,
    onlineExperienceUrl: metaEnv.VITE_ONLINE_EXPERIENCE_URL,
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
