import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Download,
  GitFork,
  Package,
  Play,
  Search,
  Star,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { POSTMAN_STUDIO_UI } from '../i18n/postmanTranslations';
import type {
  PostmanInvocationResult,
  PostmanSdkPackageSpec,
  PostmanSdkTabEntry,
} from '../types/postmanTypes';
import {
  buildSdkInvocationSnippet,
  closeSdkTab,
  makeSdkTabKey,
  openSdkTab,
  simulateSdkMethodCall,
  triggerResponseDownloadJson,
} from '../utils/postmanEngine';
import { PostmanStudioShell } from './PostmanStudioShell';

type SdkExplorerTabId = 'packages' | 'history';
type SdkInspectorTabId = 'output' | 'trace' | 'types' | 'codegen';

interface SdkTabDraft {
  repo: string;
  input: string;
  result: PostmanInvocationResult;
}

interface SdkHistoryEntry {
  id: string;
  pkgId: string;
  methodId: string;
  packageName: string;
  methodTitle: string;
  repo: string;
  input: string;
  statusText: string;
  latencyMs: number;
  timestamp: string;
  result: PostmanInvocationResult;
}

function formatClockTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

export interface PostmanSdkWorkbenchProps {
  packages: PostmanSdkPackageSpec[];
  initialPkgId?: string;
  initialMethodId?: string;
  focusSdkPackageId?: string;
  focusSdkMethodId?: string;
  focusNonce?: number;
  starredSdkIds: string[];
  forkedSdkIds: string[];
  onToggleStarSdk: (pkgId: string) => void;
  onToggleForkSdk: (pkgId: string) => void;
  onBackToMarket: () => void;
  backHref?: string;
  onSwitchToApiStudio?: () => void;
  onOpenHome?: () => void;
  onOpenSearch?: () => void;
  onOpenWorkspaceSession?: () => void;
  onSyncSelection?: (pkgId: string, methodId: string) => void;
}

export function PostmanSdkWorkbench({
  packages,
  initialPkgId,
  initialMethodId,
  focusSdkPackageId,
  focusSdkMethodId,
  focusNonce,
  starredSdkIds,
  forkedSdkIds,
  onToggleStarSdk,
  onToggleForkSdk,
  onBackToMarket,
  backHref = '#/developers/sdk-reference',
  onSwitchToApiStudio,
  onOpenHome,
  onOpenSearch,
  onOpenWorkspaceSession,
  onSyncSelection,
}: PostmanSdkWorkbenchProps) {
  const { locale, t, formatBrandText } = usePreferences();
  const ui = POSTMAN_STUDIO_UI[locale];

  const defaultPkg = packages.find((p) => p.id === initialPkgId) ?? packages[0];
  const defaultMethod =
    defaultPkg.methods.find((m) => m.id === initialMethodId) ?? defaultPkg.methods[0];

  const [sdkQuery, setSdkQuery] = useState('');
  const [selectedSdkId, setSelectedSdkId] = useState(defaultPkg.id);
  const [expandedSdks, setExpandedSdks] = useState<Record<string, boolean>>({
    [defaultPkg.id]: true,
  });
  const [selectedMethodId, setSelectedMethodId] = useState(defaultMethod.id);
  const [openTabs, setOpenTabs] = useState<PostmanSdkTabEntry[]>(() => [
    {
      key: makeSdkTabKey(defaultPkg.id, defaultMethod.id),
      pkgId: defaultPkg.id,
      methodId: defaultMethod.id,
    },
  ]);

  const [sdkExplorerTab, setSdkExplorerTab] = useState<SdkExplorerTabId>('packages');
  const [sdkInspectorTab, setSdkInspectorTab] = useState<SdkInspectorTabId>('output');
  const [sdkOutputViewMode, setSdkOutputViewMode] = useState<'pretty' | 'raw'>('pretty');
  const [sdkHistory, setSdkHistory] = useState<SdkHistoryEntry[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);

  const [tabDrafts, setTabDrafts] = useState<Record<string, SdkTabDraft>>(() => ({
    [makeSdkTabKey(defaultPkg.id, defaultMethod.id)]: {
      repo: defaultMethod.defaultRepo,
      input: defaultMethod.defaultInput,
      result: simulateSdkMethodCall(
        defaultPkg,
        defaultMethod,
        defaultMethod.defaultRepo,
        defaultMethod.defaultInput,
        locale,
      ),
    },
  }));

  const explorerScrollRef = useRef<HTMLDivElement | null>(null);

  const filteredSdks = useMemo(() => {
    const normalized = sdkQuery.trim().toLowerCase();
    if (!normalized) return packages;
    return packages.filter((pkg) => {
      const haystack = [
        pkg.id,
        pkg.label,
        pkg.packageName,
        pkg.registry,
        pkg.publisher,
        pkg.license,
        pkg.installCmd,
        pkg.summary[locale],
        pkg.summary.en,
        ...pkg.methods.map((m) => `${m.title[locale]} ${m.signature}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [packages, sdkQuery, locale]);

  const activeSdkPkg = useMemo(
    () => packages.find((pkg) => pkg.id === selectedSdkId) ?? filteredSdks[0] ?? packages[0],
    [packages, selectedSdkId, filteredSdks],
  );

  const activeSdkMethod = useMemo(
    () => activeSdkPkg.methods.find((m) => m.id === selectedMethodId) ?? activeSdkPkg.methods[0],
    [activeSdkPkg, selectedMethodId],
  );

  const activeTabKey = makeSdkTabKey(activeSdkPkg.id, activeSdkMethod.id);

  const activeDraft: SdkTabDraft = useMemo(() => {
    const existing = tabDrafts[activeTabKey];
    if (existing) return existing;
    return {
      repo: activeSdkMethod.defaultRepo,
      input: activeSdkMethod.defaultInput,
      result: simulateSdkMethodCall(
        activeSdkPkg,
        activeSdkMethod,
        activeSdkMethod.defaultRepo,
        activeSdkMethod.defaultInput,
        locale,
      ),
    };
  }, [tabDrafts, activeTabKey, activeSdkPkg, activeSdkMethod, locale]);

  const ensureTabDraft = (pkgId: string, methodId: string) => {
    const pkg = packages.find((p) => p.id === pkgId) ?? packages[0];
    const method = pkg.methods.find((m) => m.id === methodId) ?? pkg.methods[0];
    const key = makeSdkTabKey(pkg.id, method.id);
    setTabDrafts((prev) => {
      if (prev[key]) return prev;
      return {
        ...prev,
        [key]: {
          repo: method.defaultRepo,
          input: method.defaultInput,
          result: simulateSdkMethodCall(
            pkg,
            method,
            method.defaultRepo,
            method.defaultInput,
            locale,
          ),
        },
      };
    });
  };

  const handleSelectSdkPkg = (
    pkgId: string,
    targetMethodId?: string,
    syncUrl = true,
    collapseOthers = false,
  ) => {
    const pkg = packages.find((p) => p.id === pkgId) ?? packages[0];
    const targetMethod =
      (targetMethodId ? pkg.methods.find((m) => m.id === targetMethodId) : undefined) ??
      pkg.methods[0];
    ensureTabDraft(pkg.id, targetMethod.id);
    setSelectedSdkId(pkg.id);
    setExpandedSdks((prev) =>
      collapseOthers ? { [pkg.id]: true } : { ...prev, [pkg.id]: true },
    );
    setSelectedMethodId(targetMethod.id);
    setOpenTabs((prev) => openSdkTab(prev, pkg.id, targetMethod.id));
    if (syncUrl) {
      onSyncSelection?.(pkg.id, targetMethod.id);
    }
  };

  const handleSelectMethod = (methodId: string) => {
    const found = activeSdkPkg.methods.find((m) => m.id === methodId) ?? activeSdkPkg.methods[0];
    ensureTabDraft(activeSdkPkg.id, found.id);
    setSelectedMethodId(found.id);
    setOpenTabs((prev) => openSdkTab(prev, activeSdkPkg.id, found.id));
    onSyncSelection?.(activeSdkPkg.id, found.id);
  };

  useEffect(() => {
    if (!initialPkgId) return;
    const pkg = packages.find((p) => p.id === initialPkgId);
    if (pkg) {
      handleSelectSdkPkg(pkg.id, initialMethodId, false, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPkgId, initialMethodId]);

  useEffect(() => {
    if (!focusSdkPackageId) return;
    const pkg = packages.find((p) => p.id === focusSdkPackageId);
    if (!pkg) return;
    setSdkQuery('');
    handleSelectSdkPkg(pkg.id, focusSdkMethodId, true, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSdkPackageId, focusSdkMethodId, focusNonce]);

  useEffect(() => {
    if (sdkExplorerTab !== 'packages') return;
    const container = explorerScrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(
      `[data-testid="sdk-pkg-card-${selectedSdkId}"]`,
    );
    if (!activeEl) return;
    const targetTop = Math.max(0, activeEl.offsetTop - container.offsetTop - 48);
    container.scrollTo({ top: targetTop, behavior: 'auto' });
  }, [sdkExplorerTab, selectedSdkId]);

  const handleCloseTab = (e: React.MouseEvent, tabKey: string) => {
    e.stopPropagation();
    const { tabs, nextActive } = closeSdkTab(openTabs, tabKey, activeTabKey);
    setOpenTabs(tabs);
    if (nextActive && nextActive.key !== activeTabKey) {
      if (nextActive.pkgId !== activeSdkPkg.id) {
        handleSelectSdkPkg(nextActive.pkgId, nextActive.methodId);
      } else {
        handleSelectMethod(nextActive.methodId);
      }
    }
  };

  const handleRunSdkMethod = () => {
    const result = simulateSdkMethodCall(
      activeSdkPkg,
      activeSdkMethod,
      activeDraft.repo,
      activeDraft.input,
      locale,
    );
    setTabDrafts((prev) => ({
      ...prev,
      [activeTabKey]: {
        ...activeDraft,
        result,
      },
    }));
    const entry: SdkHistoryEntry = {
      id: `${activeSdkPkg.id}-${activeSdkMethod.id}-${Date.now()}`,
      pkgId: activeSdkPkg.id,
      methodId: activeSdkMethod.id,
      packageName: activeSdkPkg.packageName,
      methodTitle: activeSdkMethod.title[locale],
      repo: activeDraft.repo,
      input: activeDraft.input,
      statusText: result.statusText,
      latencyMs: result.latencyMs,
      timestamp: formatClockTime(),
      result,
    };
    setSdkHistory((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleReplaySdkHistory = (entry: SdkHistoryEntry) => {
    const key = makeSdkTabKey(entry.pkgId, entry.methodId);
    setSelectedSdkId(entry.pkgId);
    setExpandedSdks((prev) => ({ ...prev, [entry.pkgId]: true }));
    setSelectedMethodId(entry.methodId);
    setOpenTabs((prev) => openSdkTab(prev, entry.pkgId, entry.methodId));
    setTabDrafts((prev) => ({
      ...prev,
      [key]: {
        repo: entry.repo,
        input: entry.input,
        result: entry.result,
      },
    }));
    onSyncSelection?.(entry.pkgId, entry.methodId);
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const isSdkStarred = starredSdkIds.includes(activeSdkPkg.id);
  const isSdkForked = forkedSdkIds.includes(activeSdkPkg.id);
  const sdkUsageSnippet = formatBrandText(
    buildSdkInvocationSnippet(activeSdkPkg, activeSdkMethod, activeDraft.repo, activeDraft.input),
  );
  const sdkRawResponse = (() => {
    const formatted = formatBrandText(activeDraft.result.responsePayloadJson);
    try {
      return JSON.stringify(JSON.parse(formatted));
    } catch {
      return formatted;
    }
  })();

  const explorerContent = (
    <div className="flex-1 min-h-0 flex flex-col">
      <div
        role="tablist"
        aria-label={ui.explorerTabs.packages}
        className="grid grid-cols-2 border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] bg-[#F8FAFF] dark:bg-[#0B162D] shrink-0"
      >
        {(['packages', 'history'] as SdkExplorerTabId[]).map((tabId) => {
          const active = sdkExplorerTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              role="tab"
              data-testid={`sdk-explorer-tab-${tabId}`}
              aria-selected={active}
              onClick={() => setSdkExplorerTab(tabId)}
              className={`py-2 px-2 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums border-b-2 ${
                active
                  ? 'border-[#2563EB] text-[#1D4ED8] dark:text-[#7DD3FC] bg-white dark:bg-[#0E1C36]'
                  : 'border-transparent text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
              }`}
            >
              {ui.explorerTabs[tabId]}
              {tabId === 'history' && sdkHistory.length > 0 ? ` (${sdkHistory.length})` : ''}
            </button>
          );
        })}
      </div>

      {sdkExplorerTab === 'packages' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="p-2.5 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                data-testid="sdk-workbench-explorer-search"
                value={sdkQuery}
                onChange={(e) => setSdkQuery(e.target.value)}
                placeholder={ui.sdkSearchPlaceholder}
                aria-label={ui.sdkSearchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
              {sdkQuery && (
                <button
                  type="button"
                  onClick={() => setSdkQuery('')}
                  aria-label={t.common.close}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {filteredSdks.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{ui.emptyPackages}</p>
            </div>
          ) : (
            <div
              ref={explorerScrollRef}
              className="flex-1 min-h-0 overflow-y-auto codex-scroll divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]"
            >
              {filteredSdks.map((pkg) => {
                const isPkgSelected = pkg.id === activeSdkPkg.id;
                const isExpanded = Boolean(expandedSdks[pkg.id]);
                return (
                  <div key={pkg.id}>
                    <button
                      type="button"
                      data-testid={`sdk-pkg-card-${pkg.id}`}
                      aria-expanded={isExpanded}
                      onClick={() => {
                        if (isPkgSelected) {
                          setExpandedSdks((prev) => ({
                            ...prev,
                            [pkg.id]: !isExpanded,
                          }));
                        } else {
                          handleSelectSdkPkg(pkg.id);
                        }
                      }}
                      className={`w-full text-left px-3 py-2 flex items-start gap-2 transition-colors cursor-pointer ${
                        isPkgSelected
                          ? 'bg-[#EAF1FE] dark:bg-[#14294F]'
                          : 'hover:bg-[#F5F9FF] dark:hover:bg-[#132445]'
                      }`}
                    >
                      <span className="mt-0.5 text-[#4B6488] dark:text-[#93ACD3] shrink-0">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#0B1B36] dark:text-[#E2ECFF] truncate">
                            {pkg.verifiedPublisher && (
                              <BadgeCheck className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                            )}
                            <span className="truncate">{pkg.registry}</span>
                          </span>
                          <span className="font-mono shrink-0 tabular-nums">{pkg.version}</span>
                        </div>
                        <p
                          className={`text-xs font-semibold font-mono truncate ${
                            isPkgSelected
                              ? 'text-[#1D4ED8] dark:text-[#7DD3FC]'
                              : 'text-[#0B1B36] dark:text-white'
                          }`}
                        >
                          {formatBrandText(pkg.packageName)}
                        </p>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="bg-[#FAFBFD] dark:bg-[#091326] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.06] divide-y divide-[#0B1B36]/[0.04] dark:divide-white/[0.05]">
                        {pkg.methods.map((method) => {
                          const methodActive = isPkgSelected && method.id === activeSdkMethod.id;
                          return (
                            <button
                              key={method.id}
                              type="button"
                              onClick={() => {
                                if (pkg.id !== activeSdkPkg.id) {
                                  handleSelectSdkPkg(pkg.id, method.id);
                                } else {
                                  handleSelectMethod(method.id);
                                }
                              }}
                              className={`w-full text-left pl-7 pr-3 py-1.5 transition-colors cursor-pointer space-y-0.5 ${
                                methodActive
                                  ? 'bg-[#2563EB] text-white'
                                  : 'hover:bg-[#EEF4FF] dark:hover:bg-[#132445]'
                              }`}
                            >
                              <p
                                className={`font-mono text-xs font-medium truncate ${
                                  methodActive
                                    ? 'text-white'
                                    : 'text-[#0B1B36] dark:text-[#E2ECFF]'
                                }`}
                              >
                                {method.title[locale]}
                              </p>
                              <p
                                className={`font-mono text-[10px] truncate ${
                                  methodActive
                                    ? 'text-white/85'
                                    : 'text-[#5D7599] dark:text-[#8FB0DF]'
                                }`}
                              >
                                {method.returnType}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {sdkExplorerTab === 'history' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="px-3.5 py-2 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] flex items-center justify-between shrink-0">
            <span className="text-xs font-semibold text-[#0B1B36] dark:text-white">
              {ui.explorerTabs.history}
            </span>
            {sdkHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setSdkHistory([])}
                className="text-[11px] font-medium text-[#4B6488] hover:text-[#DC2626] dark:text-[#93ACD3] dark:hover:text-[#F87171] cursor-pointer"
              >
                {ui.clearHistoryBtn}
              </button>
            )}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto codex-scroll">
            {sdkHistory.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <Clock className="w-5 h-5 text-[#7A91B5] mx-auto" />
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{ui.emptyHistory}</p>
              </div>
            ) : (
              <div className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]">
                {sdkHistory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleReplaySdkHistory(item)}
                    className="w-full text-left px-3 py-2 hover:bg-[#F5F9FF] dark:hover:bg-[#132445] transition-colors cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                      <span className="font-semibold text-[#059669] dark:text-[#34D399]">
                        {item.methodTitle}
                      </span>
                      <span className="text-[#5D7599] dark:text-[#8FB0DF]">
                        {item.latencyMs}ms · {item.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-[#0B1B36] dark:text-[#E2ECFF] truncate">
                      {formatBrandText(item.packageName)} · {item.repo}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <PostmanStudioShell
      mode="sdk"
      rootId="sdk-reference-console"
      rootTestId="sdk-reference-console"
      backHref={backHref}
      backLabel={ui.backToSdkMarket}
      backTestId="sdk-back-to-cards"
      publisher={formatBrandText(activeSdkPkg.publisher)}
      verified={activeSdkPkg.verifiedPublisher}
      collectionOrPkgName={formatBrandText(activeSdkPkg.packageName)}
      onBackToMarket={onBackToMarket}
      onSwitchMode={(next) => {
        if (next === 'api') onSwitchToApiStudio?.();
      }}
      onOpenHome={onOpenHome}
      onOpenSearch={onOpenSearch}
      onOpenWorkspaceSession={onOpenWorkspaceSession}
      headerRightControls={
        <>
          <span className="hidden xl:inline text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums mr-1">
            {activeSdkPkg.registry} · {activeSdkPkg.version} · {activeSdkPkg.license}
          </span>

          <button
            type="button"
            data-testid="sdk-star-btn"
            onClick={() => onToggleStarSdk(activeSdkPkg.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              isSdkStarred
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-white border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
            }`}
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span>{isSdkStarred ? ui.starredAction : ui.starAction}</span>
            <span>({(activeSdkPkg.starsCount + (isSdkStarred ? 1 : 0)).toLocaleString()})</span>
          </button>

          <button
            type="button"
            data-testid="sdk-fork-btn"
            onClick={() => onToggleForkSdk(activeSdkPkg.id)}
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              isSdkForked
                ? 'bg-[#1E3A8A] text-white border-[#38BDF8]/40'
                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-white border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
            }`}
          >
            <GitFork className="w-3.5 h-3.5 shrink-0" />
            <span>{isSdkForked ? ui.forkedAction : ui.forkAction}</span>
            <span>({(activeSdkPkg.forksCount + (isSdkForked ? 1 : 0)).toLocaleString()})</span>
          </button>
        </>
      }
      railItems={[
        {
          id: 'packages',
          label: ui.explorerTabs.packages,
          icon: <Package className="w-4 h-4" />,
        },
        {
          id: 'history',
          label: ui.explorerTabs.history,
          icon: <Clock className="w-4 h-4" />,
          badge: sdkHistory.length,
        },
      ]}
      activeRailId={sdkExplorerTab}
      onSelectRail={(id) => setSdkExplorerTab(id as SdkExplorerTabId)}
      explorerContent={explorerContent}
      rightDrawerOpen={showCodeDrawer}
      rightDrawerTitle={ui.sdkInspectorTabs.codegen}
      onCloseRightDrawer={() => setShowCodeDrawer(false)}
      rightDrawerContent={
        <div className="space-y-2.5 text-xs font-mono">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleCopy('sdk-drawer-code', sdkUsageSnippet)}
              className="inline-flex items-center gap-1 text-[11px] text-[#7DD3FC] hover:text-white cursor-pointer"
            >
              {copiedKey === 'sdk-drawer-code' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'sdk-drawer-code' ? ui.copiedBtn : ui.copySnippetBtn}</span>
            </button>
          </div>
          <pre className="rounded-xl bg-[#0B162D] border border-white/[0.07] p-3 whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
            <code>{sdkUsageSnippet}</code>
          </pre>
        </div>
      }
    >
      {/* Open SDK Method Tabs Strip */}
      <div
        role="tablist"
        aria-label={ui.openTabsAria}
        data-testid="sdk-open-tabs"
        className="h-9 shrink-0 bg-[#F8FAFF] dark:bg-[#091428] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] flex items-center overflow-x-auto codex-scroll px-2 gap-1"
      >
        {openTabs.map((tab) => {
          const pkg = packages.find((p) => p.id === tab.pkgId);
          const method = pkg?.methods.find((m) => m.id === tab.methodId);
          if (!pkg || !method) return null;
          const active = tab.key === activeTabKey;
          return (
            <div
              key={tab.key}
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (tab.pkgId !== activeSdkPkg.id) {
                  handleSelectSdkPkg(tab.pkgId, tab.methodId);
                } else {
                  handleSelectMethod(tab.methodId);
                }
              }}
              className={`group h-7 px-2.5 rounded-md flex items-center gap-2 text-[11px] transition-colors cursor-pointer shrink-0 max-w-[240px] border ${
                active
                  ? 'bg-white dark:bg-[#0E1C36] border-[#2563EB]/35 dark:border-[#38BDF8]/35 text-[#0B1B36] dark:text-white shadow-xs'
                  : 'border-transparent text-[#4B6488] dark:text-[#93ACD3] hover:bg-white/70 dark:hover:bg-[#0E1C36]/70'
              }`}
            >
              <span className="font-mono font-semibold text-[10px] text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                SDK
              </span>
              <span className="truncate font-mono">{method.title[locale]}</span>
              {openTabs.length > 1 && (
                <button
                  type="button"
                  aria-label={`${ui.closeTabAria} ${method.title[locale]}`}
                  onClick={(e) => handleCloseTab(e, tab.key)}
                  className="p-0.5 rounded opacity-60 group-hover:opacity-100 hover:bg-[#E5EEFE] dark:hover:bg-[#142647] cursor-pointer shrink-0"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Split SDK Workbench */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-col lg:grid lg:grid-rows-[minmax(220px,auto)_minmax(200px,1fr)] overflow-y-auto lg:overflow-hidden">
        {/* TOP PANE: Install, Init, Method Runner */}
        <div className="min-h-[280px] lg:min-h-0 lg:max-h-[56vh] min-w-0 overflow-y-auto codex-scroll p-3.5 sm:px-4 space-y-2.5 border-b border-[#0B1B36]/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#0D192E]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <h1 className="text-sm font-semibold font-mono text-[#0B1B36] dark:text-white truncate">
                  {formatBrandText(activeSdkPkg.packageName)}
                </h1>
              </div>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-0.5 truncate">
                {formatBrandText(activeSdkPkg.summary[locale])}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums">
                {activeSdkPkg.version} · {activeSdkPkg.typeSafeBadge}
              </span>
              <button
                type="button"
                onClick={() => setShowCodeDrawer((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  showCodeDrawer
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#F5F9FF] dark:bg-[#142647] border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-[#0B1B36] dark:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>{ui.codeDrawerBtn}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-2.5">
            <div className="xl:col-span-5 space-y-1">
              <p className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                {ui.sdkInstallLabel}
              </p>
              <div className="rounded-xl bg-[#071226] px-3 py-2 flex items-center justify-between gap-2 text-xs font-mono text-[#E2ECFF]">
                <span className="truncate">$ {formatBrandText(activeSdkPkg.installCmd)}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('sdk-install', formatBrandText(activeSdkPkg.installCmd))}
                  aria-label={ui.copySnippetBtn}
                  className="text-[#93ACD3] hover:text-white cursor-pointer shrink-0"
                >
                  {copiedKey === 'sdk-install' ? (
                    <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="xl:col-span-7 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {ui.sdkInitLabel}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy('sdk-init', formatBrandText(activeSdkPkg.initSnippet))}
                  className="inline-flex items-center gap-1 text-[11px] text-[#2563EB] dark:text-[#7DD3FC] hover:underline cursor-pointer"
                >
                  {copiedKey === 'sdk-init' ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === 'sdk-init' ? ui.copiedBtn : ui.copySnippetBtn}</span>
                </button>
              </div>
              <pre className="rounded-xl bg-[#071226] px-3 py-2 text-xs font-mono text-[#E2ECFF] whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                <code>{formatBrandText(activeSdkPkg.initSnippet)}</code>
              </pre>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {activeSdkPkg.methods.map((method) => {
              const active = method.id === activeSdkMethod.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => handleSelectMethod(method.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#E4EEFE] dark:hover:bg-[#1A315B]'
                  }`}
                >
                  {method.title[locale]}
                </button>
              );
            })}
          </div>

          <div className="space-y-0.5">
            <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] break-all">
              {activeSdkMethod.signature}
            </p>
            <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
              {activeSdkMethod.summary[locale]}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-2.5 rounded-xl bg-[#F5F9FF] dark:bg-[#081224] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
            <label className="sm:col-span-5 block space-y-1">
              <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                {ui.sdkTargetRepoLabel}
              </span>
              <input
                type="text"
                value={activeDraft.repo}
                onChange={(e) =>
                  setTabDrafts((prev) => ({
                    ...prev,
                    [activeTabKey]: { ...activeDraft, repo: e.target.value },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </label>

            <label className="sm:col-span-5 block space-y-1">
              <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                {ui.sdkInputPayloadLabel}
              </span>
              <input
                type="text"
                value={activeDraft.input}
                onChange={(e) =>
                  setTabDrafts((prev) => ({
                    ...prev,
                    [activeTabKey]: { ...activeDraft, input: e.target.value },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </label>

            <div className="sm:col-span-2 flex sm:justify-end">
              <button
                type="button"
                data-testid="sdk-reference-invoke-btn"
                onClick={handleRunSdkMethod}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{ui.sdkRunMethodBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM PANE: SDK Response Inspector */}
        <div
          data-testid="sdk-reference-response"
          className="min-h-[220px] lg:min-h-0 min-w-0 flex flex-col bg-[#071226] text-xs font-mono text-[#E2ECFF]"
        >
          <div className="px-4 py-1.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['output', 'trace', 'types', 'codegen'] as SdkInspectorTabId[]).map((sTab) => (
                <button
                  key={sTab}
                  type="button"
                  data-testid={`sdk-inspector-tab-${sTab}`}
                  onClick={() => setSdkInspectorTab(sTab)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    sdkInspectorTab === sTab
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#93ACD3] hover:text-white'
                  }`}
                >
                  {ui.sdkInspectorTabs[sTab]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] tabular-nums">
              <span className="text-[#34D399] font-semibold">
                {formatBrandText(activeDraft.result.statusText)}
              </span>
              <span className="text-[#7DD3FC]">{activeDraft.result.latencyMs} ms</span>
              <span className="text-[#93ACD3] hidden xl:inline">{activeDraft.result.traceId}</span>
              <button
                type="button"
                onClick={() =>
                  triggerResponseDownloadJson(
                    activeSdkMethod.id,
                    formatBrandText(activeDraft.result.responsePayloadJson),
                  )
                }
                className="hidden sm:inline-flex items-center gap-1 text-[#93ACD3] hover:text-white cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>{ui.downloadResponseBtn}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopy('sdk-res-body', formatBrandText(activeDraft.result.responsePayloadJson))
                }
                className="inline-flex items-center gap-1 text-[#7DD3FC] hover:text-white cursor-pointer"
              >
                {copiedKey === 'sdk-res-body' ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{copiedKey === 'sdk-res-body' ? ui.copiedBtn : ui.copyResponseBtn}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-3.5 space-y-3">
            {sdkInspectorTab === 'output' && (
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#0E1C36]">
                  {(['pretty', 'raw'] as const).map((vMode) => (
                    <button
                      key={vMode}
                      type="button"
                      onClick={() => setSdkOutputViewMode(vMode)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        sdkOutputViewMode === vMode
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#93ACD3] hover:text-white'
                      }`}
                    >
                      {ui.responseViewModes[vMode]}
                    </button>
                  ))}
                </div>
                <pre className="whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                  <code>
                    {sdkOutputViewMode === 'pretty'
                      ? formatBrandText(activeDraft.result.responsePayloadJson)
                      : sdkRawResponse}
                  </code>
                </pre>
              </div>
            )}

            {sdkInspectorTab === 'trace' && (
              <ul className="space-y-1.5 text-[11px] text-[#CBE2FF]">
                {activeDraft.result.steps.map((step) => (
                  <li key={step} className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                    <span>{formatBrandText(step)}</span>
                  </li>
                ))}
              </ul>
            )}

            {sdkInspectorTab === 'types' && (
              <div className="space-y-3">
                <p className="text-[11px] text-[#7DD3FC]">
                  {ui.sdkReturnTypeLabel}: {activeSdkMethod.returnType}
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeSdkMethod.params.map((p) => (
                    <div key={p.name} className="rounded-lg bg-white/[0.04] p-2.5 space-y-1">
                      <dt className="text-xs font-semibold text-white">
                        {p.name} <span className="font-normal text-[#7DD3FC]">{p.type}</span>
                      </dt>
                      <dd className="text-[11px] text-[#93ACD3]">{p.description[locale]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {sdkInspectorTab === 'codegen' && (
              <div className="space-y-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleCopy('sdk-usage-code', sdkUsageSnippet)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#7DD3FC] hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'sdk-usage-code' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedKey === 'sdk-usage-code' ? ui.copiedBtn : ui.copySnippetBtn}</span>
                  </button>
                </div>
                <pre className="whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                  <code>{sdkUsageSnippet}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </PostmanStudioShell>
  );
}
