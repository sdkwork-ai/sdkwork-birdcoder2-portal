/**
 * Host entrypoint of the internal admin surface
 * (`@sdkwork/birdcoder2-portal-pc-admin-core/host`).
 *
 * The admin surface is rendered by the same browser host as the app surface; it
 * binds the shared `HostAdapter` contract instead of touching a native global.
 */
import {
  createBrowserHostAdapter,
  type HostAdapter,
} from '@sdkwork/birdcoder2-portal-pc-core';

export function createAdminSurfaceHost(): HostAdapter {
  return createBrowserHostAdapter();
}
