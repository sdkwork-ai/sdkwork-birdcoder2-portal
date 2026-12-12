import { isValidPlatformOsId, type CpuArchId } from '../utils/platformDetection';
import type {
  DeviceFormFactor,
  DownloadArtifact,
  DownloadCatalog,
  DownloadConfigIssue,
  DownloadConfigResult,
  DownloadDeliveryType,
  DownloadReleaseInfo,
  MobileInstallChannel,
} from './types';

/**
 * Tolerant normalization for the hand-editable download configuration.
 *
 * The document is edited by release engineers, not by the TypeScript compiler, so every field is
 * narrowed here and a broken entry is reported through `issues` instead of throwing. Normalization
 * is pure: the catalog store owns fetching and publication.
 */

export const DEFAULT_DOWNLOAD_RELEASE: DownloadReleaseInfo = {
  version: '0.0.0',
  channel: 'stable',
  releasedAt: '',
  downloadBaseUrl: '',
};

const CPU_ARCHES: readonly CpuArchId[] = ['arm64', 'x64', 'universal'];
const DELIVERY_TYPES: readonly DownloadDeliveryType[] = ['binary', 'store', 'qr'];
const DEVICE_FORMS: readonly DeviceFormFactor[] = ['phone', 'tablet', 'all', 'desktop'];
const INSTALL_CHANNELS: readonly MobileInstallChannel[] = [
  'store',
  'tablet',
  'direct',
  'beta',
  'enterprise',
  'qr',
];

const SHA256_PATTERN = /^[0-9a-f]{64}$/u;
const VERSION_PREFIX_PATTERN = /^v/iu;
const TRAILING_SLASH_PATTERN = /\/+$/u;

export function createEmptyDownloadCatalog(): DownloadCatalog {
  return {
    release: { ...DEFAULT_DOWNLOAD_RELEASE },
    artifacts: [],
    source: 'empty',
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function pickEnum<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  const clean = asTrimmedString(value);
  return allowed.find((candidate) => candidate === clean);
}

/** Expands the `{version}` token so one release bump renames every package. */
export function expandDownloadTokens(template: string, release: DownloadReleaseInfo): string {
  return template.replace(/\{version\}/gu, release.version);
}

/**
 * Resolves an artifact URL: an authored `url` wins, otherwise the release base URL is combined
 * with `v<version>/<pkgName>`.
 */
export function resolveArtifactDownloadUrl(
  authoredUrl: string,
  pkgName: string,
  release: DownloadReleaseInfo,
): string {
  const explicit = expandDownloadTokens(authoredUrl, release);
  if (explicit) return explicit;

  const base = release.downloadBaseUrl.replace(TRAILING_SLASH_PATTERN, '');
  if (!base || !pkgName) return '';
  return `${base}/v${release.version}/${encodeURIComponent(pkgName)}`;
}

function normalizeRelease(value: unknown, issues: DownloadConfigIssue[]): DownloadReleaseInfo {
  const raw = asRecord(value);
  if (!raw) {
    issues.push({ path: 'release', message: 'missing; falling back to the empty release block' });
    return { ...DEFAULT_DOWNLOAD_RELEASE };
  }

  const rawVersion = asTrimmedString(raw.version).replace(VERSION_PREFIX_PATTERN, '');
  if (!rawVersion) {
    issues.push({
      path: 'release.version',
      message: 'missing; package names that use {version} fall back to 0.0.0',
    });
  }

  return {
    version: rawVersion || DEFAULT_DOWNLOAD_RELEASE.version,
    channel: asTrimmedString(raw.channel) || DEFAULT_DOWNLOAD_RELEASE.channel,
    releasedAt: asTrimmedString(raw.releasedAt),
    downloadBaseUrl: asTrimmedString(raw.downloadBaseUrl),
  };
}

function normalizeQrUrl(value: unknown, path: string, issues: DownloadConfigIssue[]): string | undefined {
  const raw = asTrimmedString(value);
  if (!raw) return undefined;
  if (/^(?:https?:\/\/|\/)/u.test(raw)) return raw;
  issues.push({ path, message: `"${raw}" is not an http(s) or root-relative URL` });
  return undefined;
}

function normalizeArtifact(
  value: unknown,
  path: string,
  release: DownloadReleaseInfo,
  issues: DownloadConfigIssue[],
): DownloadArtifact | null {
  const raw = asRecord(value);
  if (!raw) {
    issues.push({ path, message: 'must be an object; entry skipped' });
    return null;
  }

  const id = asTrimmedString(raw.id);
  if (!id) {
    issues.push({ path: `${path}.id`, message: 'missing; entry skipped' });
    return null;
  }

  const os = asTrimmedString(raw.os);
  if (!isValidPlatformOsId(os)) {
    issues.push({
      path: `${path}.os`,
      message: `"${os}" is not a known platform id; entry skipped`,
    });
    return null;
  }

  const rawArch = asTrimmedString(raw.arch);
  const arch = pickEnum(rawArch, CPU_ARCHES);
  if (rawArch && !arch) {
    issues.push({
      path: `${path}.arch`,
      message: `"${rawArch}" is not one of arm64, x64, universal; using universal`,
    });
  }

  const rawPkgName = asTrimmedString(raw.pkgName);
  if (!rawPkgName) {
    issues.push({ path: `${path}.pkgName`, message: `missing; using "${id}"` });
  }
  const pkgName = expandDownloadTokens(rawPkgName, release) || id;

  const rawSha256 = asTrimmedString(raw.sha256).toLowerCase();
  if (rawSha256 && !SHA256_PATTERN.test(rawSha256)) {
    issues.push({
      path: `${path}.sha256`,
      message: 'is not a 64-character lowercase hex digest; kept as authored',
    });
  }

  const deliveryType = pickEnum(raw.deliveryType, DELIVERY_TYPES) ?? 'binary';
  const deviceForm = pickEnum(raw.deviceForm, DEVICE_FORMS);
  const installChannel = pickEnum(raw.installChannel, INSTALL_CHANNELS);
  const qrUrl = normalizeQrUrl(raw.qrUrl, `${path}.qrUrl`, issues);
  const notes = asTrimmedString(raw.notes);
  const url = resolveArtifactDownloadUrl(asTrimmedString(raw.url), pkgName, release);

  return {
    id,
    os,
    arch: arch ?? 'universal',
    format: asTrimmedString(raw.format),
    pkgName,
    sha256: rawSha256,
    url,
    deliveryType,
    ...(deviceForm ? { deviceForm } : {}),
    ...(installChannel ? { installChannel } : {}),
    ...(qrUrl ? { qrUrl } : {}),
    ...(notes ? { notes } : {}),
  };
}

/**
 * Converts an authored document into a usable catalog.
 *
 * Returns `source: 'empty'` when nothing usable survives, so callers can render a degraded
 * download surface without special-casing a malformed file.
 */
export function normalizeDownloadConfig(document: unknown): DownloadConfigResult {
  const issues: DownloadConfigIssue[] = [];
  const root = asRecord(document);
  if (!root) {
    issues.push({ path: '/', message: 'download configuration must be a JSON object' });
    return { catalog: createEmptyDownloadCatalog(), issues };
  }

  const release = normalizeRelease(root.release, issues);
  const schemaVersion = root.schemaVersion;
  if (schemaVersion !== undefined && schemaVersion !== 1) {
    issues.push({
      path: 'schemaVersion',
      message: `"${String(schemaVersion)}" is not the supported schemaVersion (1)`,
    });
  }

  const rawArtifacts = root.artifacts;
  const artifacts: DownloadArtifact[] = [];

  if (!Array.isArray(rawArtifacts)) {
    issues.push({
      path: 'artifacts',
      message: 'must be an array; no download artifact is available',
    });
  } else {
    const seenIds = new Set<string>();
    rawArtifacts.forEach((entry, index) => {
      const path = `artifacts[${index}]`;
      const artifact = normalizeArtifact(entry, path, release, issues);
      if (!artifact) return;
      if (seenIds.has(artifact.id)) {
        issues.push({
          path: `${path}.id`,
          message: `duplicate id "${artifact.id}"; entry skipped (ids key the UI copy)`,
        });
        return;
      }
      seenIds.add(artifact.id);
      artifacts.push(artifact);
    });
  }

  return {
    catalog: {
      release,
      artifacts,
      source: artifacts.length > 0 ? 'config' : 'empty',
    },
    issues,
  };
}
