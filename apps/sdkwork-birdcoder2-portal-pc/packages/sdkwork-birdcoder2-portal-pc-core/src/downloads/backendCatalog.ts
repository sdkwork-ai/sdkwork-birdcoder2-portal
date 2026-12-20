import type { PlatformOsId } from '../utils/platformDetection';
import { DEFAULT_DOWNLOAD_RELEASE, createEmptyDownloadCatalog, normalizeDownloadConfig } from './normalize';
import type {
  DownloadArtifact,
  DownloadCatalog,
  DownloadConfigIssue,
  DownloadConfigResult,
  DownloadDeliveryType,
  DownloadReleaseInfo,
} from './types';

/**
 * Backend-owned download catalog.
 *
 * The download surface no longer depends on a hand-edited document checked into `public/`.
 * Two app-api surfaces can supply it, both anonymous:
 *
 * 1. The per-application runtime document
 *    `GET {appApiBase}/app/v3/api/system/app/runtime?app_id=<application-key>`.
 *    Its `downloads` field is the operator-authored download configuration
 *    (`sdkwork-cloudrouter` admin → 应用中心 → 应用 → 运行时配置/下载). It is one of:
 *    - the portal document (`release` + `artifacts`),
 *    - a Deployments catalog document (`product` + `cards`), or
 *    - a pointer `{ "catalogKey": "..." }` to a published Deployments catalog.
 * 2. The published Deployments catalog
 *    `GET {appApiBase}/app/v3/api/downloads/catalog/{catalogKey}` — the catalog an operator
 *    links to the application from the CloudRouter admin Application Center downloads section.
 *
 * Both surfaces are anonymous (`security: []`): the gateway rejects credential headers on an
 * anonymous route, so this module never attaches the application access token. The public
 * isolation token is still embedded in the built artifact by the credential-entry Vite plugin
 * for the protected app-api calls, and its `app_id` is the registered application anchor.
 */

export const DOWNLOAD_APP_API_PREFIX = '/app/v3/api';
export const DOWNLOAD_APP_RUNTIME_PATH = '/system/app/runtime';
export const DOWNLOAD_CATALOG_PATH = '/downloads/catalog/';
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

function isMiniProgramCard(kind: string): boolean {
  return /^mini[-_ ]?program$/iu.test(kind);
}

function formatFromFileName(fileName: string): string {
  const match = /(\.[A-Za-z0-9]+)$/u.exec(fileName.trim());
  return match ? match[1].slice(0, 16) : '';
}

function asArchitecture(value: unknown): DownloadArtifact['arch'] {
  const raw = asTrimmedString(value);
  return raw === 'arm64' || raw === 'x64' || raw === 'universal' ? raw : 'universal';
}

/**
 * Converts a published Deployments catalog document (`product` + `cards`) into the portal
 * catalog (`release` + `artifacts`).
 *
 * Only platforms the portal can present survive: container surfaces and unknown platform ids
 * are reported and skipped. A mini-program card's `generic` action becomes the portal's
 * `miniprogram` QR entry. Every installer keeps the exact backend `href` — the portal never
 * derives a download URL for a backend-owned artifact.
 */
export function normalizeDeploymentsDownloadCatalog(document: unknown): DownloadConfigResult {
  const issues: DownloadConfigIssue[] = [];
  if (!isRecord(document)) {
    issues.push({ path: '/', message: 'download catalog must be a JSON object' });
    return { catalog: createEmptyDownloadCatalog(), issues };
  }

  const product = isRecord(document.product) ? document.product : null;
  if (!product) {
    issues.push({ path: 'product', message: 'missing; no download artifact is available' });
  }

  const release: DownloadReleaseInfo = {
    version:
      asTrimmedString(product?.version).replace(/^v/iu, '') || DEFAULT_DOWNLOAD_RELEASE.version,
    channel: asTrimmedString(product?.channel) || DEFAULT_DOWNLOAD_RELEASE.channel,
    releasedAt: asTrimmedString(document.generatedAt),
    downloadBaseUrl: '',
  };

  const artifacts: DownloadArtifact[] = [];
  const seenIds = new Set<string>();
  const rawCards = Array.isArray(document.cards) ? document.cards : [];
  if (!Array.isArray(document.cards)) {
    issues.push({ path: 'cards', message: 'must be an array; no download artifact is available' });
  }

  rawCards.forEach((rawCard, cardIndex) => {
    if (!isRecord(rawCard)) {
      issues.push({
        path: `cards[${cardIndex}]`,
        message: 'must be an object; card skipped',
      });
      return;
    }
    if (rawCard.hidden === true) return;

    const kind = asTrimmedString(rawCard.kind);
    const actions = Array.isArray(rawCard.actions) ? rawCard.actions : [];
    actions.forEach((rawAction, actionIndex) => {
      const path = `cards[${cardIndex}].actions[${actionIndex}]`;
      if (!isRecord(rawAction)) {
        issues.push({ path, message: 'must be an object; entry skipped' });
        return;
      }

      const id = asTrimmedString(rawAction.id);
      if (!id) {
        issues.push({ path: `${path}.id`, message: 'missing; entry skipped' });
        return;
      }
      if (seenIds.has(id)) {
        issues.push({
          path: `${path}.id`,
          message: `duplicate id "${id}"; entry skipped (ids key the UI copy)`,
        });
        return;
      }

      const platform = asTrimmedString(rawAction.platform).toLowerCase();
      let os: PlatformOsId | null = null;
      switch (platform) {
        case 'windows':
          os = 'windows';
          break;
        case 'macos':
          os = 'macos';
          break;
        case 'linux':
          os = 'linux';
          break;
        case 'android':
          os = 'android';
          break;
        case 'ios':
          os = 'ios';
          break;
        case 'harmonyos':
          os = kind === 'mobile' ? 'harmonyos_mobile' : 'harmonyos_pc';
          break;
        case 'generic':
        case '':
          os = isMiniProgramCard(kind) ? 'miniprogram' : null;
          break;
        default:
          os = null;
          break;
      }
      if (!os) {
        issues.push({
          path: `${path}.platform`,
          message: `"${platform || 'unknown'}" is not a portal download platform; entry skipped`,
        });
        return;
      }

      const fileName = asTrimmedString(rawAction.fileName);
      const href = asTrimmedString(rawAction.href);
      const deliveryType: DownloadDeliveryType = os === 'miniprogram' ? 'qr' : 'binary';
      const sha256 = asTrimmedString(rawAction.sha256).toLowerCase();

      artifacts.push({
        id,
        os,
        arch: asArchitecture(rawAction.architecture),
        format: formatFromFileName(fileName),
        pkgName: fileName || id,
        sha256,
        url: href,
        deliveryType,
        ...(os === 'miniprogram' && href ? { qrUrl: href } : {}),
        ...(os === 'miniprogram' ? { installChannel: 'qr' as const } : {}),
        ...(asTrimmedString(rawAction.label)
          ? { notes: asTrimmedString(rawAction.label) }
          : {}),
      });
      seenIds.add(id);
    });
  });

  return {
    catalog: {
      release,
      artifacts,
      source: artifacts.length > 0 ? 'backend' : 'empty',
    },
    issues,
  };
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
 * Three document shapes are accepted: a pointer to a published Deployments catalog, a
 * Deployments catalog document itself, or the portal's own `release` + `artifacts` document
 * (the shape a previous deployment kept in `public/config/downloads.config.json`).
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
  if (isRecord(document.product) || Array.isArray(document.cards)) {
    return { result: normalizeDeploymentsDownloadCatalog(document) };
  }
  return {};
}

function readEnvelopeData(payload: unknown): unknown {
  if (isRecord(payload) && 'data' in payload) return payload.data;
  return payload;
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

/** Fetches one published Deployments catalog document. */
export async function fetchPublishedDownloadCatalog(
  options: DownloadBackendOptions & { catalogKey: string },
): Promise<unknown> {
  const catalogKey = asTrimmedString(options.catalogKey);
  if (!catalogKey) throw new Error('download catalog key is required');
  const fetchImpl = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) throw new Error('no fetch implementation available');

  const origin = resolveDownloadAppApiOrigin(String(options.appApiBaseUrl ?? ''));
  const payload = await fetchJson(
    fetchImpl,
    `${origin}${DOWNLOAD_APP_API_PREFIX}${DOWNLOAD_CATALOG_PATH}${encodeURIComponent(catalogKey)}`,
    options.timeoutMs ?? DOWNLOAD_BACKEND_TIMEOUT_MS,
  );
  return readEnvelopeData(payload);
}

/**
 * Loads the backend-owned download catalog.
 *
 * Order: application runtime `downloads` (pointer, inline portal document, or inline Deployments
 * catalog), then the configured catalog key when the runtime document is unavailable or has no
 * download configuration. Returns an empty catalog with issues when nothing usable was found so
 * the caller can fall back to the bundled document.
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
        const document = await fetchPublishedDownloadCatalog({
          ...options,
          catalogKey: normalized.pointer,
          fetchImpl,
        });
        const result = normalizeDeploymentsDownloadCatalog(document);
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
          message: 'application runtime downloads document has no recognized shape',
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
      const document = await fetchPublishedDownloadCatalog({ ...options, catalogKey, fetchImpl });
      const result = normalizeDeploymentsDownloadCatalog(document);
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
