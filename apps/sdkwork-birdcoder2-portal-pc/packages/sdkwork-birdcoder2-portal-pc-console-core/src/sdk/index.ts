/**
 * Console SDK entrypoint (`@sdkwork/birdcoder2-portal-pc-console-core/sdk`).
 *
 * The user console is an `app-api` self-service surface: it consumes the same
 * `/app/v3/api` port as the app surface and owns no HTTP boundary of its own
 * (`APP_PC_ARCHITECTURE_SPEC.md` section 6, `SDK_SPEC.md`).
 */
import type { AppSdkClients } from '@sdkwork/birdcoder2-portal-pc-core';

export type ConsoleSdkPort = AppSdkClients;

export interface ConsoleSdkPortFactory {
  (appSdk: AppSdkClients): ConsoleSdkPort;
}

/** Bind the console surface to the app-api port supplied by the bootstrap. */
export const createConsoleSdkPort: ConsoleSdkPortFactory = (appSdk) => appSdk;
