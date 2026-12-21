import { createEmptyDownloadCatalog, normalizeDownloadConfig } from './normalize';
import type { DownloadCatalog, DownloadConfigIssue, DownloadConfigResult } from './types';

/**
 * Backend-owned download configuration.
 *
 * The backend returns exactly the portal's `config/downloads.config.json` structure
 * (`schemaVersion: 1`, `release`, `artifacts`). Two anonymous app-api surfaces can supply it:
 *
 * 1. The per-application runtime document
 *    `GET {appApiBase}/app/v3/api/system/app/runtime?app_id=<application-key>`.
 *    Its `downloads` field is either the configuration document itself or a
 *    `{ "catalogKey": "..." }` pointer to a published Deployments catalog.
 * 2. The published download configuration for a linked catalog
 *    `GET {appApiBase}/app/v3/api/downloads/config/{catalogKey}` — the Deployments app-api
 *    projects the catalog into the same `release` + `artifacts` structure, so the portal has
 *    one document shape and one normalizer (`normalizeDownloadConfig`).
 *
 * Both surfaces are anonymous (`security: []`): the gateway rejects credential headers on an
 * anonymous route, so this module never attaches the application access token. The public
 * isolation token is still embedded in the built artifact by the credential-entry Vite plugin
 * for the protected app-api calls, and its `app_id` is the registered application anchor.
 */

export const DOWNLOAD_APP_API_PREFIX = '/app/v3/api';
export const DOWNLOAD_APP_RUNTIME_PATH = '/system/app/runtime';
export const DOWNLOAD_CONFIG_PATH = '/downloads/config/';
export const DOWNLOAD_BACKEND_TIMEOUT_MS = 5000;

export interface DownloadBackendOptions {
  /** App-api origin (or an origin that already ends with `/app/v3/api`). */
  appApiBaseUrl: string;
  /** Product application key sent as `app_id` to read the application runtime document. */
  applicationKey?: string;
  /** Catalog key used when the runtime document has no usable download configuration. */
  catalogKey?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Reduces a configured app-api value to the root every request path is appended to.
 *
 * The browser runtime document carries either an origin (`https://api.birdcoder.com`), the
 * same-origin root `/` for standalone builds, or the canonical dependency-surface URL that
 * already ends with `/app/v3/api`. The shared SDK prefix is added once, so a surface suffix is
 * stripped here. An empty value means "not configured".
 */
export function resolveDownloadAppApiOrigin(baseUrl: string): string {
  const trimmed = String(baseUrl ?? '').trim();
  if (!trimmed) return '';
  if (trimmed === '/') return '';
  const withoutTrailingSlash = trimmed.replace(/\/+$/u, '');
  if (withoutTrailingSlash.endsWith(DOWNLOAD_APP_API_PREFIX)) {
    return withoutTrailingSlash.slice(0, -DOWNLOAD_APP_API_PREFIX.length).replace(/\/+$/u, '');
  }
  return withoutTrailingSlash;
}

/** `true` when the value is a Deployments pointer to a published catalog. */
export function readDownloadCatalogPointer(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined;
  const key = asTrimmedString(value.catalogKey);
  return key || undefined;
}

function markBackendSource(result: DownloadConfigResult): DownloadConfigResult {
  if (result.catalog.source === 'empty') return result;
  return {
    catalog: { ...result.catalog, source: 'backend' },
    issues: result.issues,
  };
}

/**
 * Normalizes the `downloads` document stored on the application runtime settings.
 *
 * Only two shapes exist: a pointer to a linked published catalog, or the portal download
 * configuration document (`release` + `artifacts`) shared with `config/downloads.config.json`.
 */
export function normalizeRuntimeDownloadsDocument(
  document: unknown,
): { pointer?: string; result?: DownloadConfigResult } {
  const pointer = readDownloadCatalogPointer(document);
  if (pointer) return { pointer };

  if (!isRecord(document)) return {};
  if (Array.isArray(document.artifacts) || isRecord(document.release)) {
    return { result: markBackendSource(normalizeDownloadConfig(document)) };
  }
  return {};
}

function readEnvelopeData(payload: unknown): unknown {
  if (isRecord(payload) && 'data' in payload) return payload.data;
  return payload;
}

/**
 * Reads a single-resource envelope payload.
 *
 * `API_SPEC.md` §15.1.2 makes `data.item` the mandatory location of a single-resource payload;
 * the published download config is such a payload, so a flattened `data` is not accepted. The
 * document inside `data.item` is the portal's `downloads.config.json` structure.
 */
function readEnvelopeItem(payload: unknown): unknown {
  const data = readEnvelopeData(payload);
  if (!isRecord(data)) return undefined;
  return 'item' in data ? data.item : undefined;
}

async function fetchJson(
  fetchImpl: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<unknown> {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeout =
    controller && typeof setTimeout === 'function'
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;
  try {
    const response = await fetchImpl(url, {
      cache: 'no-cache',
      headers: { accept: 'application/json' },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
    }
    return await response.json();
  } finally {
    if (timeout !== null) clearTimeout(timeout);
  }
}

/** Reads the application runtime document's `downloads` field. */
export async function fetchApplicationRuntimeDownloads(
  options: DownloadBackendOptions,
): Promise<unknown> {
  const applicationKey = asTrimmedString(options.applicationKey);
  if (!applicationKey) return undefined;
  const fetchImpl = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) throw new Error('no fetch implementation available');
  const original = String(options.appApiBaseUrl ?? '').trim();
  if (!original) return undefined;

  const origin = resolveDownloadAppApiOrigin(original);
  const query = new URLSearchParams({ app_id: applicationKey }).toString();
  const payload = await fetchJson(
    fetchImpl,
    `${origin}${DOWNLOAD_APP_API_PREFIX}${DOWNLOAD_APP_RUNTIME_PATH}?${query}`,
    options.timeoutMs ?? DOWNLOAD_BACKEND_TIMEOUT_MS,
  );
  const data = readEnvelopeData(payload);
  return isRecord(data) ? data.downloads : undefined;
}

/**
 * Fetches the portal-shaped download configuration of one published catalog.
 *
 * The response is a `SdkWorkApiResponse` (`{ code, data: { item }, traceId }`) whose `data.item`
 * is the same `downloads.config.json` structure the portal normalizes locally
 * (`release` + `artifacts`); the backend owns the mapping from the Deployments catalog model.
 */
export async function fetchPublishedDownloadConfig(
  options: DownloadBackendOptions & { catalogKey: string },
): Promise<unknown> {
  const catalogKey = asTrimmedString(options.catalogKey);
  if (!catalogKey) throw new Error('download catalog key is required');
  const fetchImpl = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) throw new Error('no fetch implementation available');

  const origin = resolveDownloadAppApiOrigin(String(options.appApiBaseUrl ?? ''));
  const payload = await fetchJson(
    fetchImpl,
    `${origin}${DOWNLOAD_APP_API_PREFIX}${DOWNLOAD_CONFIG_PATH}${encodeURIComponent(catalogKey)}`,
    options.timeoutMs ?? DOWNLOAD_BACKEND_TIMEOUT_MS,
  );
  const item = readEnvelopeItem(payload);
  if (item === undefined) {
    throw new Error(
      'download config response carries no data.item (API_SPEC section 15.1.2 single-resource envelope)',
    );
  }
  return item;
}

/**
 * Loads the backend-owned download configuration.
 *
 * Order: application runtime `downloads` (pointer or inline portal document), then the
 * configured catalog key when the runtime document is unavailable or has no download
 * configuration. Returns an empty catalog with issues when nothing usable was found so the
 * caller can fall back to the bundled document.
 */
export async function loadDownloadBackendCatalog(
  options: DownloadBackendOptions,
): Promise<DownloadConfigResult | undefined> {
  if (!String(options.appApiBaseUrl ?? '').trim()) return undefined;
  const fetchImpl = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) {
    return {
      catalog: createEmptyDownloadCatalog(),
      issues: [{ path: '/', message: 'no fetch implementation; backend download catalog unavailable' }],
    };
  }

  const issues: DownloadConfigIssue[] = [];

  try {
    const runtimeDownloads = await fetchApplicationRuntimeDownloads({ ...options, fetchImpl });
    if (runtimeDownloads !== undefined) {
      const normalized = normalizeRuntimeDownloadsDocument(runtimeDownloads);
      if (normalized.pointer) {
        const document = await fetchPublishedDownloadConfig({
          ...options,
          catalogKey: normalized.pointer,
          fetchImpl,
        });
        const result = markBackendSource(normalizeDownloadConfig(document));
        if (result.catalog.source !== 'empty') return result;
        issues.push({
          path: 'downloads',
          message: `linked download catalog "${normalized.pointer}" has no usable artifact`,
        });
      } else if (normalized.result && normalized.result.catalog.source !== 'empty') {
        return normalized.result;
      } else if (normalized.result) {
        issues.push({
          path: 'downloads',
          message: 'application runtime downloads document has no usable artifact',
        });
      } else if (isRecord(runtimeDownloads) && Object.keys(runtimeDownloads).length > 0) {
        issues.push({
          path: 'downloads',
          message: 'application runtime downloads document is not a downloads.config.json document',
        });
      }
    }
  } catch (error) {
    issues.push({
      path: 'runtime',
      message: `application runtime settings unavailable: ${
        error instanceof Error ? error.message : String(error)
      }`,
    });
  }

  const catalogKey = asTrimmedString(options.catalogKey);
  if (catalogKey) {
    try {
      const document = await fetchPublishedDownloadConfig({ ...options, catalogKey, fetchImpl });
      const result = markBackendSource(normalizeDownloadConfig(document));
      if (result.catalog.source !== 'empty') return result;
      issues.push({
        path: 'downloads',
        message: `download catalog "${catalogKey}" has no usable artifact`,
      });
    } catch (error) {
      issues.push({
        path: 'downloads',
        message: `download catalog "${catalogKey}" unavailable: ${
          error instanceof Error ? error.message : String(error)
        }`,
      });
    }
  }

  return { catalog: createEmptyDownloadCatalog(), issues };
}

export type BackendDownloadCatalog = DownloadCatalog;
