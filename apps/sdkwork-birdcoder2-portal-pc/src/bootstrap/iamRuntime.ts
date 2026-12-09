import {
  AppbaseIamRuntime,
  GlobalTokenManager,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder2-portal-pc-core';

export function createIamBootContext(environment: RuntimeEnvironmentConfig): {
  tokenManager: GlobalTokenManager;
  iamRuntime: AppbaseIamRuntime;
} {
  const tokenManager = new GlobalTokenManager(
    environment.deploymentProfile,
    environment.lifecycleEnvironment,
  );
  const iamRuntime = new AppbaseIamRuntime(
    tokenManager,
    environment.deploymentProfile,
    environment.lifecycleEnvironment,
  );
  return { tokenManager, iamRuntime };
}
