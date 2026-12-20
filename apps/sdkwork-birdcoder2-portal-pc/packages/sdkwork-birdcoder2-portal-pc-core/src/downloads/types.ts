import type { CpuArchId, PlatformOsId } from '../utils/platformDetection';

/**
 * Download-domain types.
 *
 * The artifact catalog uses the `config/downloads.config.json` document structure. The backend
 * serves that same structure (the application runtime `downloads` document and the published
 * download-config endpoint); `public/config/downloads.config.json` is only the bundled fallback.
 * `loadDownloadCatalog()` reads it, so every shape below describes *normalized* data rather than
 * the raw document. `normalizeDownloadConfig()` owns the mapping between the two.
 */

export type DeviceFormFactor = 'phone' | 'tablet' | 'all' | 'desktop';

export type MobileInstallChannel =
  | 'store'
  | 'tablet'
  | 'direct'
  | 'beta'
  | 'enterprise'
  | 'qr';

export type DownloadDeliveryType = 'binary' | 'store' | 'qr';

export type DownloadPlatformTab =
  | 'macos'
  | 'windows'
  | 'harmonyos'
  | 'linux'
  | 'mobile'
  | 'cli'
  | 'ide'
  | 'enterprise';

/**
 * Release-level metadata shared by every artifact of one catalog.
 *
 * `downloadBaseUrl` + `version` + `pkgName` form the default asset location, so a routine release
 * only needs `version` bumped once instead of every artifact URL rewritten.
 */
export interface DownloadReleaseInfo {
  version: string;
  channel: string;
  releasedAt: string;
  downloadBaseUrl: string;
}

export interface DownloadArtifact {
  id: string;
  os: PlatformOsId;
  arch: CpuArchId;
  format: string;
  pkgName: string;
  sha256: string;
  /** Absolute or root-relative asset URL, derived from the release unless authored explicitly. */
  url: string;
  deliveryType?: DownloadDeliveryType;
  deviceForm?: DeviceFormFactor;
  installChannel?: MobileInstallChannel;
  qrUrl?: string;
  notes?: string;
}

export interface DownloadCatalog {
  readonly release: DownloadReleaseInfo;
  readonly artifacts: readonly DownloadArtifact[];
  /**
   * `backend` is the application runtime + Deployments catalog, `config` the bundled
   * `public/config/downloads.config.json` fallback, and `empty` means no usable configuration
   * was loaded; consumers must degrade, never crash.
   */
  readonly source: 'backend' | 'config' | 'empty';
}

/** One hand-edit problem, reported instead of thrown so a typo never blanks the page. */
export interface DownloadConfigIssue {
  path: string;
  message: string;
}

export interface DownloadConfigResult {
  catalog: DownloadCatalog;
  issues: readonly DownloadConfigIssue[];
}
