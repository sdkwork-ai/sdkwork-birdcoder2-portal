/**
 * Host entrypoint of the user console surface
 * (`@sdkwork/birdcoder2-portal-pc-console-core/host`).
 *
 * The console is rendered by the same browser host as the app surface and binds
 * the shared `HostAdapter` contract.
 */
import {
  createBrowserHostAdapter,
  type HostAdapter,
} from '@sdkwork/birdcoder2-portal-pc-core';

export function createConsoleSurfaceHost(): HostAdapter {
  return createBrowserHostAdapter();
}
