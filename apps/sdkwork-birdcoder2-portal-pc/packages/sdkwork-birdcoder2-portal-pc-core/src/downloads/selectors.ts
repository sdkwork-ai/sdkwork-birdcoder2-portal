import {
  ALL_PLATFORM_OS_IDS,
  DESKTOP_OS_ORDER,
  MOBILE_OS_ORDER,
  type PlatformOsId,
} from '../utils/platformDetection';
import type { DownloadArtifact, DownloadCatalog, DownloadPlatformTab } from './types';

/**
 * Pure selection helpers over a catalog.
 *
 * Every function takes the catalog explicitly so callers cannot silently depend on a hardcoded
 * artifact list, and so selection stays testable without network or storage.
 */

export function getArtifactsForOs(
  catalog: DownloadCatalog,
  os: PlatformOsId,
): DownloadArtifact[] {
  return catalog.artifacts.filter((artifact) => artifact.os === os);
}

export function hasArtifactsForOs(catalog: DownloadCatalog, os: PlatformOsId): boolean {
  return catalog.artifacts.some((artifact) => artifact.os === os);
}

export function filterArtifactsByDeviceForm(
  artifacts: readonly DownloadArtifact[],
  form: 'all' | 'phone' | 'tablet',
): DownloadArtifact[] {
  if (form === 'all') return [...artifacts];
  return artifacts.filter(
    (item) => !item.deviceForm || item.deviceForm === 'all' || item.deviceForm === form,
  );
}

export function isOsComingSoon(
  os: PlatformOsId,
  comingSoonPlatforms?: readonly PlatformOsId[],
): boolean {
  if (!comingSoonPlatforms || comingSoonPlatforms.length === 0) return false;
  return comingSoonPlatforms.includes(os);
}

export function isArtifactComingSoon(
  artifact: DownloadArtifact,
  comingSoonPlatforms?: readonly PlatformOsId[],
): boolean {
  return isOsComingSoon(artifact.os, comingSoonPlatforms);
}

export function getFirstAvailableOs(
  comingSoonPlatforms?: readonly PlatformOsId[],
  group: 'desktop' | 'mobile' | 'all' = 'desktop',
): PlatformOsId | null {
  const pool =
    group === 'desktop'
      ? DESKTOP_OS_ORDER
      : group === 'mobile'
        ? MOBILE_OS_ORDER
        : ALL_PLATFORM_OS_IDS;
  return pool.find((os) => !isOsComingSoon(os, comingSoonPlatforms)) ?? null;
}

export function mapOsToModalTab(os: PlatformOsId): DownloadPlatformTab {
  switch (os) {
    case 'macos':
      return 'macos';
    case 'windows':
      return 'windows';
    case 'harmonyos_pc':
    case 'harmonyos_mobile':
      return 'harmonyos';
    case 'linux':
      return 'linux';
    case 'ios':
    case 'android':
    case 'miniprogram':
      return 'mobile';
    default:
      return 'macos';
  }
}

/**
 * Picks the artifact a visitor on `os`/`arch` should get by default.
 *
 * Returns `null` when the catalog offers nothing for that platform, so callers can render an
 * unavailable state instead of a placeholder artifact that does not exist.
 */
export function resolveArtifact(
  catalog: DownloadCatalog,
  os: PlatformOsId,
  arch?: DownloadArtifact['arch'],
  preferTablet?: boolean,
): DownloadArtifact | null {
  const candidates = getArtifactsForOs(catalog, os);
  if (candidates.length === 0) return null;

  if (preferTablet) {
    const tabletCandidate = candidates.find((item) => item.deviceForm === 'tablet');
    if (tabletCandidate) return tabletCandidate;
  }
  if (arch) {
    const exact = candidates.find((item) => item.arch === arch);
    if (exact) return exact;
    const universal = candidates.find((item) => item.arch === 'universal');
    if (universal) return universal;
  }
  return candidates[0];
}
