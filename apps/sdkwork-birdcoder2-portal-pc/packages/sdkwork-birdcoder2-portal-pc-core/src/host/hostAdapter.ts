export type HostArchitecture = 'browser' | 'tauri' | 'electron' | 'capacitor';

export type BackgroundJobStatus = 'queued' | 'running' | 'paused' | 'completed' | 'cancelled';

export interface BackgroundJobItem {
  id: string;
  label: string;
  category: 'download' | 'sync' | 'worktree';
  status: BackgroundJobStatus;
  progressPct: number;
  createdAt: string;
}

export interface DiagnosticsBundle {
  generatedAt: string;
  applicationCode: 'birdcoder';
  hostArchitecture: HostArchitecture;
  deploymentProfile: string;
  lifecycleEnvironment: string;
  runtimeTarget: string;
  online: boolean;
  authenticated: boolean;
  activeTenantId: string;
  activeRoute: string;
  tabletSpecVersion: string;
  backgroundJobCount: number;
  note: string;
}

export interface HostCapabilities {
  nativeFileDialogs: boolean;
  systemTray: boolean;
  autoUpdater: boolean;
  localGatewayControl: boolean;
  tabletMultiWindow: boolean;
}

export interface HostAdapter {
  architecture: HostArchitecture;
  capabilities: HostCapabilities;
  openExternalUrl: (rawUrl: string) => { opened: boolean; reason?: string };
  copyToClipboard: (text: string) => Promise<boolean>;
  exportDiagnosticsFile: (filename: string, bundle: DiagnosticsBundle) => boolean;
  getHostSummary: () => string;
}

const ALLOWED_DEEP_LINK_PROTOCOLS = new Set(['https:', 'http:', 'birdcoder:']);

export function validateSafeDeepLink(rawUrl: string): {
  valid: boolean;
  normalized: string;
  reason?: string;
} {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { valid: false, normalized: '', reason: 'empty_url' };
  }
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { valid: false, normalized: '', reason: 'protocol_relative_disallowed' };
    }
    return { valid: true, normalized: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_DEEP_LINK_PROTOCOLS.has(parsed.protocol)) {
      return { valid: false, normalized: '', reason: `blocked_protocol:${parsed.protocol}` };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '', reason: 'malformed_url' };
  }
}

export function createBrowserHostAdapter(): HostAdapter {
  return {
    architecture: 'browser',
    capabilities: {
      nativeFileDialogs: false,
      systemTray: false,
      autoUpdater: false,
      localGatewayControl: false,
      tabletMultiWindow: false,
    },
    openExternalUrl(rawUrl: string) {
      const check = validateSafeDeepLink(rawUrl);
      if (!check.valid) {
        return { opened: false, reason: check.reason };
      }
      if (typeof document !== 'undefined') {
        const anchor = document.createElement('a');
        anchor.href = check.normalized;
        if (/^https?:/i.test(check.normalized)) {
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
        }
        anchor.click();
        return { opened: true };
      }
      return { opened: false, reason: 'no_dom' };
    },
    async copyToClipboard(text: string) {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    },
    exportDiagnosticsFile(filename: string, bundle: DiagnosticsBundle) {
      if (typeof document === 'undefined') return false;
      try {
        const safeJson = JSON.stringify(bundle, null, 2);
        const blob = new Blob([safeJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename.replace(/[^a-zA-Z0-9._-]/g, '-');
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        return true;
      } catch {
        return false;
      }
    },
    getHostSummary() {
      return 'Browser Web Host (Graceful Native Fallback)';
    },
  };
}

export function advanceBackgroundJob(
  jobs: BackgroundJobItem[],
  jobId: string,
  action: 'pause' | 'resume' | 'cancel' | 'complete',
): BackgroundJobItem[] {
  return jobs.map((job) => {
    if (job.id !== jobId) return job;
    if (action === 'pause' && job.status === 'running') {
      return { ...job, status: 'paused' };
    }
    if (action === 'resume' && (job.status === 'paused' || job.status === 'queued')) {
      return { ...job, status: 'running' };
    }
    if (action === 'cancel' && job.status !== 'completed') {
      return { ...job, status: 'cancelled' };
    }
    if (action === 'complete') {
      return { ...job, status: 'completed', progressPct: 100 };
    }
    return job;
  });
}
