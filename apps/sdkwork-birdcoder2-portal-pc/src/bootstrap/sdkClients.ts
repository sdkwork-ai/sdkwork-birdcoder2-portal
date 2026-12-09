import {
  AppSdkClients,
  createAppSdkClients,
  GlobalTokenManager,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder2-portal-pc-core';

export function createBootAppSdkClients(
  environment: RuntimeEnvironmentConfig,
  tokenManager: GlobalTokenManager,
): AppSdkClients {
  return createAppSdkClients({ environment, tokenManager });
}
