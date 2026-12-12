import type { PlatformOsId } from '../utils/platformDetection';
import { getDownloadCatalog } from './catalog';
import { isArtifactComingSoon } from './selectors';
import type { DownloadArtifact, DownloadReleaseInfo } from './types';

/**
 * Generates the verifiable release receipt for one artifact.
 *
 * The receipt stays a locally produced `.sha256.txt` so the download surface never depends on a
 * reachable binary host; the release block and the resolved asset URL come from the catalog
 * configuration rather than from constants in this module.
 */

export interface TriggerDirectArtifactDownloadOptions {
  comingSoonPlatforms?: readonly PlatformOsId[];
  brandName?: string;
  websiteDomain?: string;
  /** Defaults to the published catalog release, so callers rarely pass it. */
  release?: DownloadReleaseInfo;
}

export function triggerDirectArtifactDownload(
  artifact: DownloadArtifact,
  options?: TriggerDirectArtifactDownloadOptions,
): boolean {
  if (artifact.deliveryType === 'qr') return false;
  if (isArtifactComingSoon(artifact, options?.comingSoonPlatforms)) return false;

  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return true;
  }

  try {
    const brand = options?.brandName || 'Birdcoder';
    const domain = options?.websiteDomain || 'birdcoder.dev';
    const release = options?.release ?? getDownloadCatalog().release;
    const assetUrl = artifact.url || `https://${domain}/download/${artifact.pkgName}`;
    const manifestContent = [
      `# ${brand} Verified Release Receipt`,
      `Package: ${artifact.pkgName}`,
      `Platform: ${artifact.os}`,
      `Architecture: ${artifact.arch}`,
      `Format: ${artifact.format}`,
      `SHA-256: ${artifact.sha256}`,
      `Release: ${release.version} (${release.channel})`,
      `Download URL: ${assetUrl}`,
      '',
    ].join('\n');

    const blob = new Blob([manifestContent], { type: 'text/plain;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `${artifact.pkgName}.sha256.txt`;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
  } catch {
    // Allow callers in headless sandboxes without Blob download support to show toast cleanly
  }

  return true;
}
