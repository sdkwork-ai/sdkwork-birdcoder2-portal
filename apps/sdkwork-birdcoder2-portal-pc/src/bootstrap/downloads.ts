import {
  getDownloadCatalog,
  loadDownloadCatalog,
  type DownloadCatalog,
} from '@sdkwork/birdcoder2-portal-pc-core';

/**
 * Loads the runtime download catalog before the renderer mounts.
 *
 * The catalog is authored as `public/config/downloads.config.json` and copied verbatim into the
 * build output, so a published release can be corrected by editing that JSON document in place —
 * no rebuild, no bundle change. Loading it during bootstrap keeps every download trigger
 * (`header`, hero, footer, surfaces) rendering real artifact labels on first paint instead of
 * flashing the unavailable state.
 *
 * Loading never rejects: a missing or malformed document publishes the empty catalog and the
 * download surfaces degrade to "unavailable" while the rest of the portal renders normally.
 */
export async function bootstrapDownloadCatalog(): Promise<DownloadCatalog> {
  try {
    return await loadDownloadCatalog();
  } catch (error) {
    // The loader already degrades; this guard only keeps an unexpected failure from blocking mount.
    console.warn('[downloads] catalog bootstrap failed; using the empty catalog.', error);
    return getDownloadCatalog();
  }
}
