/// <reference types="vite/client" />

/**
 * The runtime-env bridge published by `/runtime-env.js`
 * (BROWSER_RUNTIME_ENV_SPEC.md section 4). The document is authored in
 * `etc/browser/runtime-env.<profileId>.json` and bridged by the Vite plugin in
 * `vite.config.ts`; the renderer reads it synchronously during bootstrap.
 */
interface SdkworkRuntimeEnvBridge {
  readonly environment?: string;
  readonly deploymentProfile?: string;
  readonly profileId?: string;
  readonly runtimeTarget?: string;
  readonly browserOriginMode?: string;
  readonly appApiBaseUrl?: string;
  readonly backendApiBaseUrl?: string;
  readonly driveAppApiBaseUrl?: string;
  readonly appbaseAppApiBaseUrl?: string;
  readonly deployAppApiBaseUrl?: string;
  readonly openApiBaseUrl?: string;
  readonly sdkBaseUrl?: string;
  readonly onlineExperienceUrl?: string;
  readonly SDKWORK_DEPLOYMENT_PROFILE?: string;
  readonly SDKWORK_DEPLOY_MODE?: string;
  readonly [key: string]: unknown;
}

declare global {
  // eslint-disable-next-line no-var
  var SDKWORK_RUNTIME_ENV: SdkworkRuntimeEnvBridge | undefined;
}

export {};
