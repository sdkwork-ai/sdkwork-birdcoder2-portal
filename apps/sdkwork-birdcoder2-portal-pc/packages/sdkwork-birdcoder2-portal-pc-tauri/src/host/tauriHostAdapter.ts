import {
  createBrowserHostAdapter,
  HostAdapter,
  validateSafeDeepLink,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface TauriBridgeShape {
  core?: {
    invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
  };
}

export function isTauriHostAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as unknown as { __TAURI__?: TauriBridgeShape }).__TAURI__ !== 'undefined'
  );
}

export function createTauriHostAdapter(): HostAdapter {
  const browserFallback = createBrowserHostAdapter();
  const available = isTauriHostAvailable();

  return {
    architecture: 'tauri',
    capabilities: {
      nativeFileDialogs: available,
      systemTray: available,
      autoUpdater: available,
      localGatewayControl: available,
      tabletMultiWindow: available,
    },
    openExternalUrl(rawUrl) {
      const check = validateSafeDeepLink(rawUrl);
      if (!check.valid) return { opened: false, reason: check.reason };
      const tauri = (window as unknown as { __TAURI__?: TauriBridgeShape }).__TAURI__;
      if (tauri?.core?.invoke) {
        void tauri.core.invoke('open_external_url', { url: check.normalized }).catch(() => {});
        return { opened: true };
      }
      return browserFallback.openExternalUrl(check.normalized);
    },
    copyToClipboard: browserFallback.copyToClipboard,
    exportDiagnosticsFile(filename, bundle) {
      const tauri = (window as unknown as { __TAURI__?: TauriBridgeShape }).__TAURI__;
      if (tauri?.core?.invoke) {
        void tauri.core
          .invoke('write_diagnostics_bundle', { filename, payload: JSON.stringify(bundle) })
          .catch(() => {});
        return true;
      }
      return browserFallback.exportDiagnosticsFile(filename, bundle);
    },
    getHostSummary() {
      return available
        ? 'Tauri v2 Native Desktop/Tablet Runtime'
        : 'Tauri v2 Host Adapter (Browser Preview Fallback)';
    },
  };
}
