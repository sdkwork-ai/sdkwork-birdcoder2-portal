import {
  createBrowserHostAdapter,
  HostAdapter,
  validateSafeDeepLink,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface ElectronBridgeShape {
  openExternal?: (url: string) => Promise<void>;
  exportDiagnostics?: (filename: string, jsonPayload: string) => Promise<boolean>;
}

export function isElectronHostAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as unknown as { electron?: ElectronBridgeShape }).electron !== 'undefined'
  );
}

export function createElectronHostAdapter(): HostAdapter {
  const browserFallback = createBrowserHostAdapter();
  const available = isElectronHostAvailable();

  return {
    architecture: 'electron',
    capabilities: {
      nativeFileDialogs: available,
      systemTray: available,
      autoUpdater: available,
      localGatewayControl: available,
      tabletMultiWindow: false,
    },
    openExternalUrl(rawUrl) {
      const check = validateSafeDeepLink(rawUrl);
      if (!check.valid) return { opened: false, reason: check.reason };
      const bridge = (window as unknown as { electron?: ElectronBridgeShape }).electron;
      if (bridge?.openExternal) {
        void bridge.openExternal(check.normalized).catch(() => {});
        return { opened: true };
      }
      return browserFallback.openExternalUrl(check.normalized);
    },
    copyToClipboard: browserFallback.copyToClipboard,
    exportDiagnosticsFile(filename, bundle) {
      const bridge = (window as unknown as { electron?: ElectronBridgeShape }).electron;
      if (bridge?.exportDiagnostics) {
        void bridge.exportDiagnostics(filename, JSON.stringify(bundle, null, 2)).catch(() => {});
        return true;
      }
      return browserFallback.exportDiagnosticsFile(filename, bundle);
    },
    getHostSummary() {
      return available
        ? 'Electron Native Desktop Runtime'
        : 'Electron Host Adapter (Browser Preview Fallback)';
    },
  };
}
