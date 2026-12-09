import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Download,
  Globe,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_TRANSLATIONS,
  assertOperatorAccess,
  BackendSdkClients,
  createBackendSdkClients,
  loadAdminSnapshot,
} from '@sdkwork/birdcoder2-portal-pc-admin-core';
import { AdminLayout } from '@sdkwork/birdcoder2-portal-pc-admin-shell';
import { usePreferences, useRuntime } from '@sdkwork/birdcoder2-portal-pc-commons';
import type { AdminSubPage } from '@sdkwork/birdcoder2-portal-pc-core';

interface AdminPageProps {
  activeSubPage: AdminSubPage;
  onSelectSubPage: (subPage: AdminSubPage) => void;
  onBackToApp: () => void;
}

export function AdminPage({
  activeSubPage,
  onSelectSubPage,
  onBackToApp,
}: AdminPageProps) {
  const { locale } = usePreferences();
  const { iamSession, exportDiagnostics } = useRuntime();
  const copy = ADMIN_TRANSLATIONS[locale];

  const backendSdk: BackendSdkClients = useMemo(() => createBackendSdkClients(), []);
  const [snapshot, setSnapshot] = useState(() => loadAdminSnapshot(backendSdk));
  const [exportedDone, setExportedDone] = useState(false);

  const [auditFilter, setAuditFilter] = useState<'all' | 'GATEWAY' | 'MODERATION' | 'TENANT'>('all');
  const [auditSearch, setAuditSearch] = useState('');

  const [modFilter, setModFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [modSearch, setModSearch] = useState('');

  const [tenantSearch, setTenantSearch] = useState('');
  const [tenantPlanFilter, setTenantPlanFilter] = useState<string>('all');

  const syncSnapshot = () => {
    setSnapshot(loadAdminSnapshot(backendSdk));
  };

  const handleProbe = () => {
    assertOperatorAccess(iamSession);
    backendSdk.probeHealth();
    syncSnapshot();
  };

  const handleModerationDecision = (id: string, decision: 'approved' | 'rejected') => {
    assertOperatorAccess(iamSession);
    backendSdk.decideModerationItem(id, decision, iamSession.email);
    syncSnapshot();
  };

  const handleToggleTenant = (
    tenantId: string,
    policy: 'samlSsoEnabled' | 'zdrEnforced',
  ) => {
    assertOperatorAccess(iamSession);
    backendSdk.toggleTenantPolicy(tenantId, policy, iamSession.email);
    syncSnapshot();
  };

  const handleAdjustTenantSeats = (tenantId: string, delta: number) => {
    assertOperatorAccess(iamSession);
    backendSdk.updateTenantSeats(tenantId, delta, iamSession.email);
    syncSnapshot();
  };

  const handleExportDiagnostics = () => {
    exportDiagnostics('#/admin/operations', `Operator export (${backendSdk.basePath})`);
    setExportedDone(true);
    window.setTimeout(() => setExportedDone(false), 2600);
  };

  const pendingCount = snapshot.moderationQueue.filter((item) => item.status === 'pending').length;

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return snapshot.auditLog.filter((entry) => {
      if (auditFilter !== 'all' && !entry.action.startsWith(auditFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q)
      );
    });
  }, [auditFilter, auditSearch, snapshot.auditLog]);

  const filteredModeration = useMemo(() => {
    const q = modSearch.trim().toLowerCase();
    return snapshot.moderationQueue.filter((item) => {
      if (modFilter !== 'all' && item.status !== modFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.listingName.toLowerCase().includes(q) ||
        item.publisher.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [modFilter, modSearch, snapshot.moderationQueue]);

  const tenantPlans = useMemo(
    () => Array.from(new Set(snapshot.tenants.map((tenant) => tenant.plan))),
    [snapshot.tenants],
  );

  const filteredTenants = useMemo(() => {
    const q = tenantSearch.trim().toLowerCase();
    return snapshot.tenants.filter((tenant) => {
      if (tenantPlanFilter !== 'all' && tenant.plan !== tenantPlanFilter) {
        return false;
      }
      if (!q) return true;
      return tenant.name.toLowerCase().includes(q) || tenant.plan.toLowerCase().includes(q);
    });
  }, [snapshot.tenants, tenantPlanFilter, tenantSearch]);

  return (
    <AdminLayout
      activeSubPage={activeSubPage}
      onSelectSubPage={onSelectSubPage}
      onBackToApp={onBackToApp}
    >
      {activeSubPage === 'admin/operations' && (
        <div data-testid="admin-view-operations" className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{copy.operations.heading}</span>
                </h1>
                <p className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3] mt-0.5 tabular-nums">
                  {copy.operations.lastCheckedPrefix}: {snapshot.health.lastCheckedIso}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="admin-probe-health"
                  onClick={handleProbe}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#EFF5FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{copy.operations.probeBtn}</span>
                </button>
                <button
                  type="button"
                  data-testid="admin-export-diagnostics"
                  onClick={handleExportDiagnostics}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{copy.operations.exportBtn}</span>
                </button>
              </div>
            </div>

            {exportedDone && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {copy.operations.exportedMsg}
              </p>
            )}

            <div className="rounded-xl border border-[#0B1B36]/[0.07] dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1B36]/[0.07] dark:divide-white/[0.08] tabular-nums">
              <div className="p-4">
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.operations.healthStatusLabel}
                </p>
                <p className="text-sm font-semibold mt-1.5 text-emerald-600 dark:text-emerald-400">
                  {copy.operations.healthyBadge}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.operations.readinessLabel}
                </p>
                <p className="text-2xl font-semibold mt-1">{snapshot.health.readinessPct}%</p>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.operations.latencyLabel}
                </p>
                <p className="text-2xl font-semibold mt-1">{snapshot.health.p95LatencyMs} ms</p>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.operations.nodesLabel}
                </p>
                <p className="text-2xl font-semibold mt-1">{snapshot.health.activeClusterNodes}</p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1B36] dark:text-white">
                <Globe className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                <span>{copy.operations.regionsHeading}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 tabular-nums">
                {snapshot.health.regionClusters.map((cluster) => (
                  <div
                    key={cluster.region}
                    className="rounded-xl bg-[#F3F7FF] dark:bg-[#0A1428] border border-[#0B1B36]/[0.06] dark:border-white/[0.07] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                        {cluster.region}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-mono uppercase text-[10px]">
                        {cluster.status}
                      </span>
                    </div>
                    <p className="text-xs font-mono font-medium text-[#0B1B36] dark:text-white truncate">
                      {cluster.endpoint}
                    </p>
                    <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3]">
                      p95 {cluster.p95Ms} ms · {cluster.pods} pods
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">{copy.operations.auditHeading}</h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F7FF] dark:bg-[#122241]">
                  {(
                    [
                      { id: 'all', label: copy.operations.auditFilterAll },
                      { id: 'GATEWAY', label: copy.operations.auditFilterGateway },
                      { id: 'MODERATION', label: copy.operations.auditFilterModeration },
                      { id: 'TENANT', label: copy.operations.auditFilterTenant },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAuditFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        auditFilter === tab.id
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder={copy.operations.auditSearchPlaceholder}
                    aria-label={copy.operations.auditSearchPlaceholder}
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#F3F7FF] dark:bg-[#122241] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <div
              className="divide-y divide-[#0B1B36]/[0.07] dark:divide-white/[0.08] tabular-nums"
              data-testid="admin-audit-list"
            >
              {filteredAudit.map((entry) => (
                <div
                  key={entry.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[#2563EB] dark:text-[#38BDF8]">
                      {entry.action}
                    </span>
                    <span className="text-[#0B1B36] dark:text-white font-medium truncate">
                      {entry.target}
                    </span>
                  </div>
                  <span className="font-mono text-[#4B6488] dark:text-[#93ACD3]">
                    {entry.actor} · {entry.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSubPage === 'admin/moderation' && (
        <div data-testid="admin-view-moderation" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-semibold">{copy.moderation.heading}</h1>
            <span
              data-testid="admin-moderation-pending-count"
              className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8] dark:text-[#7DD3FC]"
            >
              {copy.moderation.pendingCountLabel}: {pendingCount}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] self-start">
              {(
                [
                  { id: 'all', label: copy.moderation.filterAll },
                  { id: 'pending', label: copy.moderation.statusLabels.pending },
                  { id: 'approved', label: copy.moderation.statusLabels.approved },
                  { id: 'rejected', label: copy.moderation.statusLabels.rejected },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    modFilter === tab.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={modSearch}
                onChange={(e) => setModSearch(e.target.value)}
                placeholder={copy.moderation.searchPlaceholder}
                aria-label={copy.moderation.searchPlaceholder}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </div>
          </div>

          {filteredModeration.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-8 text-center text-xs text-[#4B6488] dark:text-[#93ACD3]">
              {copy.moderation.emptyFiltered}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] divide-y divide-[#0B1B36]/[0.07] dark:divide-white/[0.08]">
              {filteredModeration.map((item) => (
                <div
                  key={item.id}
                  data-testid={`admin-mod-item-${item.id}`}
                  className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{item.listingName}</span>
                      <span className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3]">
                        v{item.version}
                      </span>
                      <span
                        data-testid={`admin-mod-status-${item.id}`}
                        className={`text-xs font-medium ${
                          item.status === 'approved'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.status === 'rejected'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        · {copy.moderation.statusLabels[item.status]}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
                      {item.publisher} · {item.category} · {copy.moderation.riskLabel}: {item.riskScore} · {item.submittedAt}
                    </p>
                    <p className="text-xs text-[#0B1B36] dark:text-[#E2ECFF]">
                      {item.summary}
                    </p>
                    <p className="text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8]">
                      {copy.moderation.scopesLabel}: {item.requestedScopes.join(' · ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={item.status === 'approved'}
                      data-testid={`admin-approve-${item.id}`}
                      onClick={() => handleModerationDecision(item.id, 'approved')}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        item.status === 'approved'
                          ? 'bg-[#EFF5FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] opacity-60 cursor-default'
                          : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{copy.moderation.approveBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={item.status === 'rejected'}
                      data-testid={`admin-reject-${item.id}`}
                      onClick={() => handleModerationDecision(item.id, 'rejected')}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        item.status === 'rejected'
                          ? 'bg-rose-500/10 text-rose-400 opacity-60 cursor-default'
                          : 'bg-rose-500/12 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 cursor-pointer'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{copy.moderation.rejectBtn}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubPage === 'admin/tenants' && (
        <div data-testid="admin-view-tenants" className="space-y-4">
          <h1 className="text-lg font-semibold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8]" />
            <span>{copy.tenants.heading}</span>
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] self-start">
              <button
                type="button"
                onClick={() => setTenantPlanFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  tenantPlanFilter === 'all'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                {copy.tenants.filterAllPlans}
              </button>
              {tenantPlans.map((plan) => (
                <button
                  key={plan}
                  type="button"
                  onClick={() => setTenantPlanFilter(plan)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    tenantPlanFilter === plan
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {plan}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={tenantSearch}
                onChange={(e) => setTenantSearch(e.target.value)}
                placeholder={copy.tenants.searchPlaceholder}
                aria-label={copy.tenants.searchPlaceholder}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </div>
          </div>

          {filteredTenants.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-8 text-center text-xs text-[#4B6488] dark:text-[#93ACD3]">
              {copy.tenants.emptyFiltered}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] divide-y divide-[#0B1B36]/[0.07] dark:divide-white/[0.08]">
              {filteredTenants.map((tenant) => {
                const seatPct =
                  tenant.seatsMax > 0
                    ? Math.min(100, Math.round((tenant.seatsUsed / tenant.seatsMax) * 100))
                    : 0;
                return (
                  <div
                    key={tenant.id}
                    data-testid={`admin-tenant-${tenant.id}`}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-[220px] space-y-1.5">
                      <p className="text-sm font-semibold">{tenant.name}</p>
                      <p className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
                        {tenant.plan} · {copy.tenants.seatsLabel}: {tenant.seatsUsed}/{tenant.seatsMax} ({seatPct}%)
                      </p>
                      <div className="h-1.5 w-48 rounded-full bg-[#DCE8FE] dark:bg-[#13264B] overflow-hidden">
                        <div
                          className="h-full bg-[#2563EB] dark:bg-[#38BDF8]"
                          style={{ width: `${seatPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid={`seats-minus-${tenant.id}`}
                        disabled={tenant.seatsMax - 10 < tenant.seatsUsed}
                        onClick={() => handleAdjustTenantSeats(tenant.id, -10)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-[#EFF5FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white disabled:opacity-45 cursor-pointer whitespace-nowrap"
                      >
                        {copy.tenants.adjustSeatsMinus}
                      </button>
                      <button
                        type="button"
                        data-testid={`seats-plus-${tenant.id}`}
                        onClick={() => handleAdjustTenantSeats(tenant.id, 10)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-[#EFF5FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white cursor-pointer whitespace-nowrap"
                      >
                        {copy.tenants.adjustSeatsPlus}
                      </button>

                      <button
                        type="button"
                        data-testid={`toggle-saml-${tenant.id}`}
                        onClick={() => handleToggleTenant(tenant.id, 'samlSsoEnabled')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          tenant.samlSsoEnabled
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#EFF5FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {copy.tenants.samlLabel}:{' '}
                        {tenant.samlSsoEnabled ? copy.tenants.enabledLabel : copy.tenants.disabledLabel}
                      </button>
                      <button
                        type="button"
                        data-testid={`toggle-zdr-${tenant.id}`}
                        onClick={() => handleToggleTenant(tenant.id, 'zdrEnforced')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          tenant.zdrEnforced
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#EFF5FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {copy.tenants.zdrLabel}:{' '}
                        {tenant.zdrEnforced ? copy.tenants.enabledLabel : copy.tenants.disabledLabel}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
