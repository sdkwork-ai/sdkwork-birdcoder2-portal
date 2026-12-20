import {
  getDownloadCatalog,
  loadDownloadCatalog,
  type DownloadBackendOptions,
  type DownloadCatalog,
  type RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder2-portal-pc-core';

export interface BootstrapDownloadCatalogOptions {
  /** Test seam; production uses the platform `fetch`. */
  fetchImpl?: typeof fetch;
}

/**
 * Loads the download catalog before the renderer mounts.
 *
 * The catalog is owned by the backend: the application runtime document
 * (`/app/v3/api/system/app/runtime?app_id=<product application key>`) carries the `downloads`
 * document an operator published from the CloudRouter admin Application Center, either inline or
 * as a `{ catalogKey }` pointer into the published Deployments catalog. The API origin comes from
 * the selected deployment profile + OEM binding (`deployAppApiBaseUrl`), so an OEM build reads its
 * own backend and application identity.
 *
 * `public/config/downloads.config.json` remains only as the last-resort bundled fallback for a
 * deployment whose backend has not been configured yet. Loading never rejects: a missing or
 * malformed document publishes the empty catalog and the download surfaces degrade to
 * "unavailable" while the rest of the portal renders normally.
 */
export async function bootstrapDownloadCatalog(
  environment?: RuntimeEnvironmentConfig,
  options?: BootstrapDownloadCatalogOptions,
): Promise<DownloadCatalog> {
  try {
    const backend: DownloadBackendOptions | undefined = environment
      ? {
          appApiBaseUrl: environment.sdkBaseUrls.deployAppApiBaseUrl,
          applicationKey: environment.applicationKey,
          catalogKey: environment.downloadCatalogKey,
        }
      : undefined;
    return await loadDownloadCatalog({
      ...(options?.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
      ...(backend ? { backend } : {}),
    });
  } catch (error) {
    // The loader already degrades; this guard only keeps an unexpected failure from blocking mount.
    console.warn('[downloads] catalog bootstrap failed; using the empty catalog.', error);
    return getDownloadCatalog();
  }
}
