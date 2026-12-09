import {
  AppbaseIamRuntime,
  AppSdkClients,
  GlobalTokenManager,
  HostAdapter,
  registerSearchIndexContributor,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { contributePagesSearch } from '@sdkwork/birdcoder2-portal-pc-capabilities';
import { contributeMarketplaceSearch } from '@sdkwork/birdcoder2-portal-pc-marketplace';
import { contributeWorkbenchSearch } from '@sdkwork/birdcoder2-portal-pc-workbench';
import { resolveHostAdapter, resolveRuntimeEnvironment } from './environment';
import { createIamBootContext } from './iamRuntime';
import { createBootAppSdkClients } from './sdkClients';

export interface BirdcoderRuntimeBundle {
  environment: RuntimeEnvironmentConfig;
  tokenManager: GlobalTokenManager;
  iamRuntime: AppbaseIamRuntime;
  hostAdapter: HostAdapter;
  initialAppSdk: AppSdkClients;
  createAppSdkForEnv: (
    env: RuntimeEnvironmentConfig,
    tm: GlobalTokenManager,
  ) => AppSdkClients;
}

let cachedBundle: BirdcoderRuntimeBundle | null = null;

export function initializeBirdcoderRuntime(): BirdcoderRuntimeBundle {
  if (cachedBundle) return cachedBundle;

  registerSearchIndexContributor('workbench', contributeWorkbenchSearch);
  registerSearchIndexContributor('marketplace', contributeMarketplaceSearch);
  registerSearchIndexContributor('pages', contributePagesSearch);

  const environment = resolveRuntimeEnvironment();
  const hostAdapter = resolveHostAdapter();
  const { tokenManager, iamRuntime } = createIamBootContext(environment);
  const initialAppSdk = createBootAppSdkClients(environment, tokenManager);

  cachedBundle = {
    environment,
    tokenManager,
    iamRuntime,
    hostAdapter,
    initialAppSdk,
    createAppSdkForEnv: createBootAppSdkClients,
  };
  return cachedBundle;
}
