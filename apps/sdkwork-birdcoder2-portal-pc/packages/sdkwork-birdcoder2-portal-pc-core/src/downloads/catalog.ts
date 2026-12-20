import {
  DOWNLOAD_BACKEND_TIMEOUT_MS,
  loadDownloadBackendCatalog,
  type DownloadBackendOptions,
} from './backendCatalog';
import { createEmptyDownloadCatalog, normalizeDownloadConfig } from './normalize';
import type { DownloadCatalog, DownloadConfigIssue } from './types';

/**
 * Single owner of the runtime download catalog.
 *
 * The primary source is the backend-owned download configuration (application runtime settings
 * plus the published Deployments catalog linked from the CloudRouter admin Application Center).
 * The bundled `public/config/downloads.config.json` stays as a last-resort fallback for a
 * deployment that has not migrated yet. Everything below is the one place that knows how the
 * document is obtained; UI components only read the published snapshot through
 * `getDownloadCatalog()` or `useDownloadCatalog()`.
 */

export const DOWNLOAD_CONFIG_URL = '/config/downloads.config.json';
export const DOWNLOAD_CONFIG_TIMEOUT_MS = 5000;

let currentCatalog: DownloadCatalog = createEmptyDownloadCatalog();
let currentIssues: readonly DownloadConfigIssue[] = [];
let pendingLoad: Promise<DownloadCatalog> | null = null;

const listeners = new Set<() => void>();

export function getDownloadCatalog(): DownloadCatalog {
  return currentCatalog;
}

/** Normalization problems of the last loaded document, for diagnostics surfaces and tests. */
export function getDownloadConfigIssues(): readonly DownloadConfigIssue[] {
  return currentIssues;
}

export function subscribeDownloadCatalog(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Publishes a normalized catalog. Used by the loader and by tests; never by UI code. */
export function publishDownloadCatalog(
  catalog: DownloadCatalog,
  issues: readonly DownloadConfigIssue[] = [],
): void {
  currentCatalog = catalog;
  currentIssues = issues;
  for (const listener of [...listeners]) {
    listener();
  }
}

/** Restores the empty catalog; tests use this to isolate cases. */
export function resetDownloadCatalog(): void {
  pendingLoad = null;
  publishDownloadCatalog(createEmptyDownloadCatalog());
}

export interface LoadDownloadCatalogOptions {
  /** Bundled fallback document; defaults to `DOWNLOAD_CONFIG_URL`. */
  url?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  /**
   * Backend source: the application runtime settings document (`app_id` = product application
   * key) and/or the published Deployments catalog. Tried before the bundled document.
   */
  backend?: DownloadBackendOptions;
}

function warnIssues(issues: readonly DownloadConfigIssue[]): void {
  for (const issue of issues) {
    console.warn(`[downloads] ${issue.path}: ${issue.message}`);
  }
}

/**
 * Fetches and publishes the catalog once; concurrent callers share the in-flight request.
 *
 * A failure never throws: the empty catalog is published so the download surface degrades to
 * "unavailable" instead of taking the page down, and a later call may retry.
 */
export function loadDownloadCatalog(options?: LoadDownloadCatalogOptions): Promise<DownloadCatalog> {
  if (pendingLoad) return pendingLoad;

  const run = async (): Promise<DownloadCatalog> => {
    const url = options?.url ?? DOWNLOAD_CONFIG_URL;
    const fetchImpl = options?.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
    if (!fetchImpl) {
      warnIssues([{ path: '/', message: 'no fetch implementation; download catalog stays empty' }]);
      publishDownloadCatalog(createEmptyDownloadCatalog());
      return currentCatalog;
    }

    // Backend first: the application runtime document and its linked Deployments catalog.
    // A deployment that has not migrated (or a transient backend failure) falls through to
    // the bundled document below, so the download surface never goes blank because of it.
    if (options?.backend) {
      const backendResult = await loadDownloadBackendCatalog({
        timeoutMs: DOWNLOAD_BACKEND_TIMEOUT_MS,
        ...options.backend,
        fetchImpl,
      });
      if (backendResult) {
        warnIssues(backendResult.issues);
        if (backendResult.catalog.source !== 'empty') {
          publishDownloadCatalog(backendResult.catalog, backendResult.issues);
          return currentCatalog;
        }
      }
    }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout =
      controller && typeof setTimeout === 'function'
        ? setTimeout(() => controller.abort(), options?.timeoutMs ?? DOWNLOAD_CONFIG_TIMEOUT_MS)
        : null;

    try {
      const response = await fetchImpl(url, {
        cache: 'no-cache',
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
      }
      const document: unknown = await response.json();
      const { catalog, issues } = normalizeDownloadConfig(document);
      warnIssues(issues);
      publishDownloadCatalog(catalog, issues);
      return catalog;
    } catch (error) {
      console.warn(
        `[downloads] could not load ${url}; the download surface stays unavailable until the ` +
          'configuration is reachable.',
        error,
      );
      publishDownloadCatalog(createEmptyDownloadCatalog());
      return currentCatalog;
    } finally {
      if (timeout !== null) clearTimeout(timeout);
    }
  };

  pendingLoad = run().finally(() => {
    pendingLoad = null;
  });
  return pendingLoad;
}
