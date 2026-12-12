import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Download,
  KeyRound,
  Layers,
  LogOut,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { usePreferences, useRuntime, useViewportClass } from '@sdkwork/birdcoder2-portal-pc-commons';
import { PLATFORM_UI_COPY } from '@sdkwork/birdcoder2-portal-pc-core';

interface WorkspaceSessionModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateSurfaceHash: (hash: string) => void;
}

export function WorkspaceSessionModal({
  open,
  onClose,
  onNavigateSurfaceHash,
}: WorkspaceSessionModalProps) {
  const { locale } = usePreferences();
  const {
    environment,
    tokenManager,
    iamRuntime,
    iamSession,
    hostAdapter,
    isOnline,
    backgroundJobs,
    controlBackgroundJob,
    switchDeploymentProfile,
    exportDiagnostics,
  } = useRuntime();
  const viewport = useViewportClass();
  const copy = PLATFORM_UI_COPY[locale];

  const [emailInput, setEmailInput] = useState('builder@birdcoder.dev');
  const [exportedConfirm, setExportedConfirm] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const roleBadge = !iamSession.authenticated
    ? copy.roleGuest
    : iamSession.role === 'staff-operator'
    ? copy.roleOperator
    : copy.roleCustomer;

  const rawToken = tokenManager.getToken();
  const maskedToken = rawToken ? `${rawToken.slice(0, 12)}••••` : 'anonymous';

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim() || 'builder@birdcoder.dev';
    iamRuntime.signIn({
      email: cleaned,
      role: 'tenant-owner',
      tenantId: 'org-birdcoder-core',
    });
  };

  const handleExportDiagnostics = () => {
    const activeRoute =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}` || '/'
        : '/';
    exportDiagnostics(activeRoute, 'Workspace session manual export');
    setExportedConfirm(true);
    window.setTimeout(() => setExportedConfirm(false), 2600);
  };

  const activeJobs = backgroundJobs.slice(0, 4);

  return (
    <div
      data-testid="workspace-session-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-session-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B18]/65 dark:bg-[#020611]/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0D1A30] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_32px_90px_-20px_rgba(2,6,17,0.58)] dark:shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#F3F7FF] dark:bg-[#122241] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-[#2563EB] text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="workspace-session-title"
                className="text-base font-semibold text-[#0B1B36] dark:text-white truncate"
              >
                {copy.signInTitle}
              </h2>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] truncate">
                {copy.signInSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="workspace-session-close"
            onClick={onClose}
            aria-label={copy.backToApp}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#4B6488] hover:text-[#0B1B36] bg-white hover:bg-[#E4EEFE] dark:bg-[#172B52] dark:text-[#93ACD3] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto codex-scroll">
          {/* 1. IAM Session Card */}
          <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <UserCheck className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0B1B36] dark:text-white truncate">
                    {iamSession.authenticated ? iamSession.displayName : roleBadge}
                  </p>
                  <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate">
                    {iamSession.authenticated
                      ? `${iamSession.email} · ${iamSession.activeWorkspaceName} (${maskedToken})`
                      : `Token: ${maskedToken} · Offline=${String(!isOnline)}`}
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-[#0D1A33] text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                {roleBadge}
              </span>
            </div>

            {iamSession.authenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  <span>{copy.switchTenantLabel}:</span>
                  <select
                    data-testid="session-tenant-select"
                    value={iamSession.activeTenantId}
                    onChange={(e) => iamRuntime.switchTenant(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0D1A33] text-xs font-medium text-[#0B1B36] dark:text-white focus:outline-none cursor-pointer"
                  >
                    {iamSession.tenants.map((t) => (
                      <option key={t.tenantId} value={t.tenantId}>
                        {t.organizationName}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="session-refresh-token"
                    onClick={() => iamRuntime.refreshSession()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#172D56] dark:hover:bg-[#1E3B70] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                    <span>{copy.refreshTokenBtn}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="session-sign-out"
                    onClick={() => iamRuntime.signOut()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-rose-500/12 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{copy.signOutBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSignInSubmit} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    aria-label={copy.emailLabel}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0D1A33] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                  />
                  <button
                    type="submit"
                    data-testid="session-email-signin-btn"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{copy.signInSubmit}</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="session-demo-owner-btn"
                    onClick={() =>
                      iamRuntime.signIn({
                        email: 'owner@acme-engineering.dev',
                        displayName: 'Acme Workspace Owner',
                        role: 'tenant-owner',
                        tenantId: 'org-birdcoder-core',
                      })
                    }
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
                  >
                    {copy.demoCustomerLogin}
                  </button>
                  <button
                    type="button"
                    data-testid="session-demo-operator-btn"
                    onClick={() =>
                      iamRuntime.signIn({
                        email: 'ops@birdcoder.dev',
                        displayName: 'Platform Operations Lead',
                        role: 'staff-operator',
                        tenantId: 'org-cloudrouter-prod',
                      })
                    }
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#2563EB] dark:text-[#38BDF8] transition-colors cursor-pointer"
                  >
                    {copy.demoOperatorLogin}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 2. 3-Surface Separation Switcher */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0B1B36] dark:text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{copy.surfaceNavTitle}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                data-testid="session-nav-app"
                onClick={() => {
                  onClose();
                  onNavigateSurfaceHash('/');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] hover:bg-[#E2ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-xs font-medium text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
              >
                <span>{copy.appSurfaceLink}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              </button>
              <button
                type="button"
                data-testid="session-nav-console"
                onClick={() => {
                  onClose();
                  onNavigateSurfaceHash('/console/workspace');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] hover:bg-[#E2ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-xs font-medium text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
              >
                <span>{copy.consoleSurfaceLink}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              </button>
              <button
                type="button"
                data-testid="session-nav-admin"
                onClick={() => {
                  onClose();
                  onNavigateSurfaceHash('/admin/operations');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] hover:bg-[#E2ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-xs font-medium text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
              >
                <span>{copy.adminSurfaceLink}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              </button>
            </div>
          </div>

          {/* 3. Deployment Profile & Host Runtime Diagnostics */}
          <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0B1B36] dark:text-white flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{copy.diagnosticsTitle}</span>
                </p>
                <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3] mt-0.5">
                  {copy.diagnosticsSubtitle}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1A33]">
                {(['standalone', 'cloud'] as const).map((profile) => {
                  const active = environment.deploymentProfile === profile;
                  return (
                    <button
                      key={profile}
                      type="button"
                      data-testid={`profile-toggle-${profile}`}
                      onClick={() => switchDeploymentProfile(profile)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      {profile === 'standalone' ? copy.standaloneLabel : copy.cloudLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="rounded-xl bg-white dark:bg-[#0D1A33] p-2.5">
                <span className="block text-[#4B6488] dark:text-[#93ACD3]">{copy.hostArchLabel}</span>
                <span className="font-mono font-semibold text-[#0B1B36] dark:text-white">
                  {hostAdapter.architecture} · {viewport.windowClass}
                </span>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0D1A33] p-2.5">
                <span className="block text-[#4B6488] dark:text-[#93ACD3]">Lifecycle</span>
                <span className="font-mono font-semibold text-[#0B1B36] dark:text-white">
                  {environment.lifecycleEnvironment}
                </span>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0D1A33] p-2.5">
                <span className="block text-[#4B6488] dark:text-[#93ACD3]">App SDK Base</span>
                <span className="font-mono font-semibold text-[#0B1B36] dark:text-white truncate block">
                  {environment.sdkBaseUrls.appApiBaseUrl}
                </span>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0D1A33] p-2.5">
                <span className="block text-[#4B6488] dark:text-[#93ACD3]">Network</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {isOnline ? copy.onlineStatus : 'Offline'}
                </span>
              </div>
            </div>

            {/* Background Jobs Queue */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                {copy.jobsHeading}
              </p>
              {activeJobs.length === 0 ? (
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{copy.noJobsText}</p>
              ) : (
                <div className="space-y-1.5">
                  {activeJobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#0D1A33] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#0B1B36] dark:text-white truncate">
                          {job.label}
                        </p>
                        <p className="text-[10.5px] font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
                          {job.status} · {job.progressPct}%
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {job.status === 'running' && (
                          <button
                            type="button"
                            onClick={() => controlBackgroundJob(job.id, 'pause')}
                            aria-label={`${copy.pauseJob} ${job.label}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F3F7FF] dark:bg-[#142647] text-[10.5px] font-medium text-[#0B1B36] dark:text-white cursor-pointer"
                          >
                            <Pause className="w-3 h-3" />
                            <span>{copy.pauseJob}</span>
                          </button>
                        )}
                        {job.status === 'paused' && (
                          <button
                            type="button"
                            onClick={() => controlBackgroundJob(job.id, 'resume')}
                            aria-label={`${copy.resumeJob} ${job.label}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#2563EB] text-[10.5px] font-medium text-white cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>{copy.resumeJob}</span>
                          </button>
                        )}
                        {job.status !== 'cancelled' && job.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => controlBackgroundJob(job.id, 'cancel')}
                            aria-label={`${copy.cancelJob} ${job.label}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/12 text-[10.5px] font-medium text-rose-600 dark:text-rose-400 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>{copy.cancelJob}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                data-testid="export-diagnostics-btn"
                onClick={handleExportDiagnostics}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{copy.exportDiagnosticsBtn}</span>
              </button>
              {exportedConfirm && (
                <span
                  data-testid="diagnostics-exported-badge"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{copy.diagnosticsExported}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
