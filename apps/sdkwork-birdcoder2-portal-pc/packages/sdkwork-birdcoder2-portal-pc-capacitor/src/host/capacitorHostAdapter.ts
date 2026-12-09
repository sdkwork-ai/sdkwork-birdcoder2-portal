import {
  createBrowserHostAdapter,
  HostAdapter,
  validateSafeDeepLink,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface CapacitorRuntimeShape {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

export function isCapacitorHostAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: CapacitorRuntimeShape }).Capacitor;
  return Boolean(cap?.isNativePlatform && cap.isNativePlatform());
}

export function createCapacitorHostAdapter(): HostAdapter {
  const browserFallback = createBrowserHostAdapter();
  const available = isCapacitorHostAvailable();

  return {
    architecture: 'capacitor',
    capabilities: {
      nativeFileDialogs: false,
      systemTray: false,
      autoUpdater: available,
      localGatewayControl: false,
      tabletMultiWindow: false,
    },
    openExternalUrl(rawUrl) {
      const check = validateSafeDeepLink(rawUrl);
      if (!check.valid) return { opened: false, reason: check.reason };
      return browserFallback.openExternalUrl(check.normalized);
    },
    copyToClipboard: browserFallback.copyToClipboard,
    exportDiagnosticsFile: browserFallback.exportDiagnosticsFile,
    getHostSummary() {
      const cap =
        typeof window !== 'undefined'
          ? (window as unknown as { Capacitor?: CapacitorRuntimeShape }).Capacitor
          : undefined;
      const platform = cap?.getPlatform?.() ?? 'mobile-web';
      return available
        ? `Capacitor Native Mobile Runtime (${platform})`
        : 'Capacitor Host Adapter (Browser Preview Fallback)';
    },
  };
}
