import { useSyncExternalStore } from 'react';
import {
  getDownloadCatalog,
  type DownloadCatalog,
  subscribeDownloadCatalog,
} from '@sdkwork/birdcoder2-portal-pc-core';

/**
 * Reads the published download catalog and re-renders when it is replaced.
 *
 * The catalog itself is owned by the core downloads module; this hook is the only React-shaped
 * dependency on it, so UI packages never fetch or parse the configuration document.
 */
export function useDownloadCatalog(): DownloadCatalog {
  return useSyncExternalStore(
    subscribeDownloadCatalog,
    getDownloadCatalog,
    getDownloadCatalog,
  );
}
