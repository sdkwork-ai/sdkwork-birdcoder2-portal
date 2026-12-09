import {
  AppSdkClients,
  createAppSdkClients,
  GlobalTokenManager,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder-pc-core';

export function createBootAppSdkClients(
  environment: RuntimeEnvironmentConfig,
  tokenManager: GlobalTokenManager,
): AppSdkClients {
  return createAppSdkClients({ environment, tokenManager });
}
