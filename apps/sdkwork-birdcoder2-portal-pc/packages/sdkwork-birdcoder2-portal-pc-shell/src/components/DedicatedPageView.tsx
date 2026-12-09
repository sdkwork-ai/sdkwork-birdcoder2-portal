import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  FileText,
  KeyRound,
  Layers,
  Newspaper,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  DownloadTriggerPopover,
  PAGES_TRANSLATIONS,
  usePreferences,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  API_MODEL_TIERS,
  ApiModelTierId,
  calculateApiEstimatedSpend,
  DEDICATED_PAGES,
  DedicatedPageId,
  DedicatedPageMeta,
  DownloadArtifact,
  DownloadPlatformTab,
  loadQuickstartStepsFromStorage,
  PageId,
  PageModuleKind,
  saveQuickstartStepsToStorage,
  SearchFocusTarget,
  SurfaceId,
} from '@sdkwork/birdcoder2-portal-pc-core';

export interface SearchSelectionFocus extends SearchFocusTarget {
  nonce: number;
}

interface DedicatedPageViewProps {
  pageId: DedicatedPageId;
  activeSurface: SurfaceId;
  searchFocus?: SearchSelectionFocus | null;
  onSelectSurface: (surface: SurfaceId) => void;
  onNavigatePage: (page: PageId) => void;
  onOpenDownload: (tab?: DownloadPlatformTab) => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  renderDomainModule: (moduleKind: PageModuleKind, meta: DedicatedPageMeta) => React.ReactNode;
}

export function DedicatedPageView({
  pageId,
  searchFocus,
  onSelectSurface,
  onNavigatePage,
  onOpenDownload,
  onDownloadArtifact,
  renderDomainModule,
}: DedicatedPageViewProps) {
  const { locale, t, localizeBrandData } = usePreferences();
  const bundle = localizeBrandData(PAGES_TRANSLATIONS[locale]);
  const meta = DEDICATED_PAGES[pageId];
  const page = bundle.pages[pageId];
  const groupLabel =
    t.header.navGroups.find((group) => group.id === meta.group)?.label ?? meta.group;

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() =>
    loadQuickstartStepsFromStorage(),
  );
  const [monthlyTasks, setMonthlyTasks] = useState<number>(250);
  const [cacheHitRate, setCacheHitRate] = useState<number>(70);
  const [modelTierId, setModelTierId] = useState<ApiModelTierId>('deepseek-v4-flash');
  const [activeArchLayerId, setActiveArchLayerId] = useState<string>('surfaces');
  const [newsCategoryFilter, setNewsCategoryFilter] = useState<string>('all');
  const [activeSandboxId, setActiveSandboxId] = useState<string>('workspace-write');
  const [activeReviewRuleId, setActiveReviewRuleId] = useState<string>('race-condition');

  useEffect(() => {
    if (meta.defaultSurface) {
      onSelectSurface(meta.defaultSurface);
    }
  }, [pageId, meta.defaultSurface, onSelectSurface]);

  // Keep searchFocus acknowledged across domain renders
  void searchFocus;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback in headless environments
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const toggleQuickstartStep = (stepId: string) => {
    setCompletedSteps((prev) => {
      const next = {
        ...prev,
        [stepId]: !prev[stepId],
      };
      saveQuickstartStepsToStorage(next);
      return next;
    });
  };

  const resetQuickstartSteps = () => {
    const resetState = { install: true };
    setCompletedSteps(resetState);
    saveQuickstartStepsToStorage(resetState);
  };

  const isMarketRoute =
    meta.module === 'api-reference' ||
    meta.module === 'sdk-reference' ||
    meta.module === 'appstore';

  const marketTabs: { id: PageId; module: PageModuleKind; label: string }[] = [
    {
      id: 'developers/api-reference',
      module: 'api-reference',
      label: bundle.pages['developers/api-reference'].navTitle,
    },
    {
      id: 'developers/sdk-reference',
      module: 'sdk-reference',
      label: bundle.pages['developers/sdk-reference'].navTitle,
    },
    {
      id: 'products/appstore',
      module: 'appstore',
      label: bundle.pages['products/appstore'].navTitle,
    },
  ];

  const completedCount = bundle.quickstartSteps.filter((s) => completedSteps[s.id]).length;
  const quickstartPct =
    bundle.quickstartSteps.length > 0
      ? Math.round((completedCount / bundle.quickstartSteps.length) * 100)
      : 0;

  const apiEstimate = calculateApiEstimatedSpend({
    monthlyTasks,
    cacheHitRate,
    modelTierId,
  });

  const activeArchLayer =
    bundle.architectureLayers.find((layer) => layer.id === activeArchLayerId) ??
    bundle.architectureLayers[0];

  const newsCategories = Array.from(new Set(bundle.newsItems.map((item) => item.category)));
  const visibleNews =
    newsCategoryFilter === 'all'
      ? bundle.newsItems
      : bundle.newsItems.filter((item) => item.category === newsCategoryFilter);

  const activeSandboxProfile =
    bundle.sandboxProfiles.find((p) => p.id === activeSandboxId) ?? bundle.sandboxProfiles[0];

  const activeReviewRule =
    bundle.reviewRules.find((r) => r.id === activeReviewRuleId) ?? bundle.reviewRules[0];

  const legalClauses =
    pageId === 'legal/terms' ? bundle.legalTermsClauses : bundle.legalPrivacyClauses;

  const handleQuickstartAction = (stepId: string) => {
    if (stepId === 'install') {
      onOpenDownload(meta.primaryModalTab);
      return;
    }
    if (stepId === 'auth') {
      onNavigatePage('console/keys');
      return;
    }
    if (stepId === 'worktree') {
      onNavigatePage('console/workspace');
      return;
    }
    onNavigatePage('products/mobile');
  };

  const renderEmbeddedModule = () => {
    switch (meta.module) {
      case 'overview-architecture':
        return (
          <>
            <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05]">
              <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                      {bundle.ui.architectureHeading}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
                    {bundle.architectureLayers.map((layer) => {
                      const active = layer.id === activeArchLayer.id;
                      return (
                        <button
                          key={layer.id}
                          type="button"
                          onClick={() => setActiveArchLayerId(layer.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#2563EB] text-white'
                              : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                          }`}
                        >
                          {layer.layer}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    {bundle.architectureLayers.map((layer) => {
                      const active = layer.id === activeArchLayer.id;
                      return (
                        <button
                          key={layer.id}
                          type="button"
                          onClick={() => setActiveArchLayerId(layer.id)}
                          className={`text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E5EEFE] dark:bg-[#13294F] border-[#2563EB]/45 dark:border-[#38BDF8]/45'
                              : 'bg-white dark:bg-[#0E1C36] border-[#0B1B36]/[0.07] dark:border-white/[0.08] hover:bg-[#EDF3FF] dark:hover:bg-[#132340]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[11px] font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                              {layer.layer}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-[#4B6488] dark:text-[#93ACD3]">
                              {layer.sla}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#0B1B36] dark:text-white">
                            {layer.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                          {activeArchLayer.layer}
                        </span>
                        <span className="text-xs font-mono tabular-nums text-[#4B6488] dark:text-[#93ACD3]">
                          {activeArchLayer.sla}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-[#0B1B36] dark:text-white mb-2">
                        {activeArchLayer.title}
                      </h3>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-5">
                        {activeArchLayer.summary}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeArchLayer.components.map((comp) => (
                          <div
                            key={comp}
                            className="flex items-center gap-2.5 rounded-xl bg-[#F3F7FF] dark:bg-[#0A1428] border border-[#0B1B36]/[0.06] dark:border-white/[0.07] px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-[#0B1B36] dark:text-[#E2ECFF]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                            <span>{comp}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-5 mt-5 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                      <button
                        type="button"
                        onClick={() => onNavigatePage('marketplace/api')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{bundle.ui.apiOpenMarketBtn}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigatePage('console/workspace')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#0B1B36] dark:text-white bg-[#EEF4FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{bundle.ui.quickstartLaunchBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            {renderDomainModule('continuity', meta)}
          </>
        );

      case 'pricing-api':
        return (
          <>
            <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428]">
              <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-6 sm:p-8">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white flex items-center gap-2.5">
                        <Calculator className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                        <span>{bundle.ui.apiEstimatorTitle}</span>
                      </h2>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] mt-1">
                        {bundle.ui.apiEstimatorSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                      <div className="text-left lg:text-right">
                        <span className="block text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                          {bundle.ui.apiTokensVolumeLabel}
                        </span>
                        <span className="text-sm font-semibold font-mono tabular-nums text-[#0B1B36] dark:text-white">
                          {apiEstimate.estimatedMonthlyTokensM.toFixed(1)}M tokens
                        </span>
                      </div>
                      <div className="text-left lg:text-right">
                        <span className="block text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                          {bundle.ui.apiEstimatedCostLabel}
                        </span>
                        <span
                          data-testid="api-estimated-cost"
                          className="text-2xl font-semibold tabular-nums text-[#1D4ED8] dark:text-[#60A5FA]"
                        >
                          ${apiEstimate.netMonthlyUsd} {bundle.ui.apiPerMonthSuffix}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-xs font-medium text-[#0B1B36] dark:text-white mb-2.5">
                      {bundle.ui.apiModelTierLabel}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                      {API_MODEL_TIERS.map((tier) => {
                        const selected = tier.id === modelTierId;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => setModelTierId(tier.id)}
                            className={`text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#E5EEFE] dark:bg-[#13294F] border-[#2563EB]/45 dark:border-[#38BDF8]/45'
                                : 'bg-[#F8FAFF] dark:bg-[#0A1428] border-[#0B1B36]/[0.07] dark:border-white/[0.08] hover:bg-[#EEF4FF] dark:hover:bg-[#122241]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                                {tier.label}
                              </span>
                              <span className="text-[11px] font-mono tabular-nums text-[#2563EB] dark:text-[#38BDF8]">
                                ${tier.baseCostPerTaskUsd.toFixed(2)}/task
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium text-[#0B1B36] dark:text-white">
                        <span>{bundle.ui.apiTasksLabel}</span>
                        <span className="tabular-nums font-mono text-[#2563EB] dark:text-[#38BDF8]">
                          {monthlyTasks}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={2000}
                        step={50}
                        value={monthlyTasks}
                        onChange={(e) => setMonthlyTasks(Number(e.target.value))}
                        className="w-full accent-[#2563EB] cursor-pointer"
                      />
                    </label>

                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium text-[#0B1B36] dark:text-white">
                        <span>{bundle.ui.apiCacheHitLabel}</span>
                        <span className="tabular-nums font-mono text-[#2563EB] dark:text-[#38BDF8]">
                          {cacheHitRate}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={90}
                        step={5}
                        value={cacheHitRate}
                        onChange={(e) => setCacheHitRate(Number(e.target.value))}
                        className="w-full accent-[#2563EB] cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular-nums">
                      <span className="text-[#4B6488] dark:text-[#93ACD3]">
                        {bundle.ui.apiUncachedCostLabel}:{' '}
                        <strong className="text-[#0B1B36] dark:text-white font-mono">
                          ${apiEstimate.uncachedUsd}
                        </strong>
                      </span>
                      <span className="text-[#0284C7] dark:text-[#38BDF8]">
                        {bundle.ui.apiCacheSavingsLabel}:{' '}
                        <strong className="font-mono">-${apiEstimate.cacheSavingsUsd}</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigatePage('developers/api-reference')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>{bundle.ui.apiOpenMarketBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigatePage('console/keys')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-[#0B1B36] dark:text-white bg-[#EEF4FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                        <span>{bundle.ui.apiManageKeysBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            {renderDomainModule('pricing-api', meta)}
          </>
        );

      case 'quickstart':
        return (
          <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428]">
            <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                  {bundle.ui.quickstartTitle}
                </h2>
                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <span
                    data-testid="quickstart-progress"
                    className="text-xs font-mono font-medium tabular-nums text-[#2563EB] dark:text-[#38BDF8]"
                  >
                    {bundle.ui.quickstartProgress
                      .replace('{done}', String(completedCount))
                      .replace('{total}', String(bundle.quickstartSteps.length))}
                  </span>
                  <button
                    type="button"
                    onClick={resetQuickstartSteps}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{bundle.ui.quickstartResetBtn}</span>
                  </button>
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#DCE8FE] dark:bg-[#13264B] overflow-hidden mb-5">
                <div
                  className="h-full bg-[#2563EB] dark:bg-[#38BDF8] transition-all duration-200"
                  style={{ width: `${quickstartPct}%` }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bundle.quickstartSteps.map((step) => {
                  const done = !!completedSteps[step.id];
                  const copyId = `step-${step.id}`;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-2xl p-5 transition-colors border flex flex-col justify-between ${
                        done
                          ? 'bg-[#EEF4FF] dark:bg-[#13264B] border-[#2563EB]/30 dark:border-[#38BDF8]/30'
                          : 'bg-white dark:bg-[#0E1C36] border-[#0B1B36]/[0.07] dark:border-white/[0.08]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-1.5">
                          <button
                            type="button"
                            onClick={() => toggleQuickstartStep(step.id)}
                            aria-pressed={done}
                            className="flex items-start gap-2.5 text-left cursor-pointer group"
                          >
                            <span
                              className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-md transition-colors shrink-0 ${
                                done
                                  ? 'bg-[#2563EB] text-white'
                                  : 'bg-[#EEF4FF] dark:bg-[#142647] text-transparent border border-[#0B1B36]/[0.12] dark:border-white/[0.14]'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-sm font-semibold text-[#0B1B36] dark:text-white group-hover:underline underline-offset-4">
                              {step.title}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickstartAction(step.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline underline-offset-4 shrink-0 cursor-pointer whitespace-nowrap"
                          >
                            <span>{bundle.ui.quickstartLaunchBtn}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-3 pl-7">
                          {step.detail}
                        </p>
                      </div>

                      <div className="ml-7 flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#071226] font-mono text-xs text-[#E2ECFF]">
                        <span className="truncate">{step.command}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(copyId, step.command)}
                          className="inline-flex items-center gap-1 text-[11px] font-sans font-medium text-[#93ACD3] hover:text-white shrink-0 cursor-pointer"
                        >
                          {copiedKey === copyId ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                              <span className="text-[#38BDF8]">{bundle.ui.copiedSnippet}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{bundle.ui.copySnippet}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'compliance':
        return (
          <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428]">
            <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
              <div className="flex items-center gap-2.5 mb-5">
                <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                  {bundle.ui.complianceHeading}
                </h2>
              </div>

              <div className="overflow-x-auto rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                      <th className="py-3.5 px-5">{bundle.ui.complianceControl}</th>
                      <th className="py-3.5 px-5">{bundle.ui.complianceScope}</th>
                      <th className="py-3.5 px-5">{bundle.ui.complianceStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]">
                    {bundle.complianceRows.map((row) => (
                      <tr key={row.control}>
                        <td className="py-3.5 px-5 font-medium text-[#0B1B36] dark:text-white">
                          {row.control}
                        </td>
                        <td className="py-3.5 px-5 text-[#4B6488] dark:text-[#93ACD3]">
                          {row.scope}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{row.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );

      case 'legal':
        return (
          <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428]">
            <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>{bundle.ui.legalTocHeading}</span>
                  </div>
                  <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                    {bundle.ui.legalEffectiveDateLabel}
                  </p>
                  <nav className="space-y-1.5 pt-2 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                    {legalClauses.map((clause) => (
                      <button
                        key={clause.id}
                        type="button"
                        onClick={() => {
                          document
                            .getElementById(`legal-clause-${clause.id}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#EEF4FF] dark:hover:bg-[#142647] transition-colors cursor-pointer"
                      >
                        {clause.title}
                      </button>
                    ))}
                  </nav>
                </aside>

                <div className="lg:col-span-8 space-y-4">
                  {legalClauses.map((clause) => (
                    <article
                      key={clause.id}
                      id={`legal-clause-${clause.id}`}
                      className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-6 scroll-mt-20"
                    >
                      <h3 className="text-base sm:text-lg font-semibold text-[#0B1B36] dark:text-white mb-2">
                        {clause.title}
                      </h3>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-4">
                        {clause.summary}
                      </p>
                      <ul className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                        {clause.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#0B1B36] dark:text-[#E2ECFF] py-2.5"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                  <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                    {bundle.ui.complianceHeading}
                  </h2>
                </div>
                <div className="overflow-x-auto rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                        <th className="py-3.5 px-5">{bundle.ui.complianceControl}</th>
                        <th className="py-3.5 px-5">{bundle.ui.complianceScope}</th>
                        <th className="py-3.5 px-5">{bundle.ui.complianceStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]">
                      {bundle.complianceRows.map((row) => (
                        <tr key={row.control}>
                          <td className="py-3.5 px-5 font-medium text-[#0B1B36] dark:text-white">
                            {row.control}
                          </td>
                          <td className="py-3.5 px-5 text-[#4B6488] dark:text-[#93ACD3]">
                            {row.scope}
                          </td>
                          <td className="py-3.5 px-5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8]">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        );

      case 'news':
        return (
          <>
            <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428]">
              <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-2.5">
                    <Newspaper className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                      {bundle.ui.newsHeading}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setNewsCategoryFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        newsCategoryFilter === 'all'
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      {bundle.ui.newsFilterAll}
                    </button>
                    {newsCategories.map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setNewsCategoryFilter(category)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          newsCategoryFilter === category
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {visibleNews.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#4B6488] dark:text-[#93ACD3] mb-2">
                          <span className="font-mono tabular-nums text-[#2563EB] dark:text-[#38BDF8] font-medium">
                            {item.date}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#0B1B36] dark:text-white">
                            {item.category}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-[#0B1B36] dark:text-white mb-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-4">
                          {item.summary}
                        </p>
                      </div>

                      <ul className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                        {item.highlights.map((hl) => (
                          <li
                            key={hl}
                            className="flex items-start gap-2.5 text-xs text-[#0B1B36] dark:text-[#E2ECFF] py-2"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            </section>
            {renderDomainModule('testimonials', meta)}
          </>
        );

      case 'about':
        return (
          <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428]">
            <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 space-y-8">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-5">
                  {bundle.ui.aboutTimelineTitle}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {bundle.aboutTimeline.map((item) => (
                    <div
                      key={item.year}
                      className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-5"
                    >
                      <p className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8] mb-1.5 tabular-nums">
                        {item.year}
                      </p>
                      <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-4">
                  {bundle.ui.aboutPrinciplesTitle}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {bundle.aboutPrinciples.map((principle) => (
                    <div
                      key={principle.title}
                      className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-5"
                    >
                      <h3 className="text-sm font-semibold text-[#0B1B36] dark:text-white mb-1.5">
                        {principle.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                        {principle.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'capabilities':
        if (pageId === 'safety/sandbox') {
          return (
            <>
              <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05]">
                <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white flex items-center gap-2.5">
                        <Shield className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                        <span>{bundle.ui.sandboxSimulatorTitle}</span>
                      </h2>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] mt-1">
                        {bundle.ui.sandboxSimulatorSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
                      {bundle.sandboxProfiles.map((profile) => {
                        const active = profile.id === activeSandboxProfile.id;
                        return (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() => setActiveSandboxId(profile.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#2563EB] text-white'
                                : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                            }`}
                          >
                            {profile.mode}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                      <h3 className="text-base sm:text-lg font-semibold text-[#0B1B36] dark:text-white">
                        {activeSandboxProfile.name}
                      </h3>
                      <span className="text-xs font-mono font-medium text-[#2563EB] dark:text-[#38BDF8]">
                        --sandbox {activeSandboxProfile.mode}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#F3F7FF] dark:bg-[#0A1428] border border-[#0B1B36]/[0.06] dark:border-white/[0.07] p-4">
                        <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mb-1">
                          Filesystem Policy
                        </p>
                        <p className="text-sm font-medium text-[#0B1B36] dark:text-white">
                          {activeSandboxProfile.fsAccess}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F3F7FF] dark:bg-[#0A1428] border border-[#0B1B36]/[0.06] dark:border-white/[0.07] p-4">
                        <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mb-1">
                          Network Egress Policy
                        </p>
                        <p className="text-sm font-medium text-[#0B1B36] dark:text-white">
                          {activeSandboxProfile.netPolicy}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#071226] font-mono text-xs text-[#E2ECFF]">
                      <span className="truncate">{activeSandboxProfile.shellCommand}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('sandbox-cmd', activeSandboxProfile.shellCommand)}
                        className="inline-flex items-center gap-1 text-[11px] font-sans font-medium text-[#93ACD3] hover:text-white shrink-0 cursor-pointer"
                      >
                        {copiedKey === 'sandbox-cmd' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                            <span className="text-[#38BDF8]">{bundle.ui.copiedSnippet}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{bundle.ui.copySnippet}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                      {activeSandboxProfile.notes.map((note) => (
                        <li
                          key={note}
                          className="flex items-start gap-2 text-xs text-[#4B6488] dark:text-[#93ACD3]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
              {renderDomainModule('capabilities', meta)}
            </>
          );
        }

        if (pageId === 'safety/reviews') {
          return (
            <>
              <section className="py-10 sm:py-12 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05]">
                <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                        <span>{bundle.ui.reviewPlaygroundTitle}</span>
                      </h2>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] mt-1">
                        {bundle.ui.reviewPlaygroundSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
                      {bundle.reviewRules.map((rule) => {
                        const active = rule.id === activeReviewRule.id;
                        return (
                          <button
                            key={rule.id}
                            type="button"
                            onClick={() => setActiveReviewRuleId(rule.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#2563EB] text-white'
                                : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                            }`}
                          >
                            {rule.category}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-1">
                          {activeReviewRule.category} · {activeReviewRule.severity}
                        </p>
                        <h3 className="text-base sm:text-lg font-semibold text-[#0B1B36] dark:text-white">
                          {activeReviewRule.title}
                        </h3>
                      </div>
                      <span className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3]">
                        {activeReviewRule.matchPattern}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#071226] p-4 border border-rose-500/30">
                        <p className="text-[11px] font-mono font-semibold text-rose-300 mb-2">
                          - Before (Detected)
                        </p>
                        <pre className="text-xs font-mono text-[#E2ECFF] whitespace-pre-wrap leading-relaxed">
                          <code>{activeReviewRule.beforeSnippet}</code>
                        </pre>
                      </div>
                      <div className="rounded-xl bg-[#071226] p-4 border border-emerald-500/30">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <p className="text-[11px] font-mono font-semibold text-emerald-300">
                            + Suggested Patch
                          </p>
                          <button
                            type="button"
                            onClick={() => handleCopy('review-patch', activeReviewRule.suggestedPatch)}
                            className="inline-flex items-center gap-1 text-[11px] font-sans text-[#93ACD3] hover:text-white cursor-pointer"
                          >
                            {copiedKey === 'review-patch' ? (
                              <>
                                <Check className="w-3 h-3 text-[#38BDF8]" />
                                <span className="text-[#38BDF8]">{bundle.ui.copiedSnippet}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>{bundle.ui.copySnippet}</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="text-xs font-mono text-[#E2ECFF] whitespace-pre-wrap leading-relaxed">
                          <code>{activeReviewRule.suggestedPatch}</code>
                        </pre>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                      {activeReviewRule.explanation}
                    </p>
                  </div>
                </div>
              </section>
              {renderDomainModule('capabilities', meta)}
            </>
          );
        }
        return renderDomainModule(meta.module, meta);

      default:
        return renderDomainModule(meta.module, meta);
    }
  };

  return (
    <div className="flex flex-col">
      {isMarketRoute ? (
        /* Market-First Entry Header — Immediate Workspace Visibility Above the Fold */
        <section
          id="page-hero"
          className="py-3.5 sm:py-4 bg-[#F3F7FF] dark:bg-[#0A1428] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] transition-colors duration-200"
        >
          <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <nav
                aria-label={bundle.ui.breadcrumbAria}
                className="flex items-center gap-1.5 text-xs text-[#4B6488] dark:text-[#93ACD3]"
              >
                <a
                  href="#overview"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home');
                  }}
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                >
                  {bundle.ui.breadcrumbHome}
                </a>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                <span>{groupLabel}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                <span className="font-medium text-[#0B1B36] dark:text-white">{page.navTitle}</span>
              </nav>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#E4EEFE] dark:bg-[#122241]">
                  {marketTabs.map((tab) => {
                    const active = meta.module === tab.module;
                    return (
                      <a
                        key={tab.id}
                        href={`#/${tab.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigatePage(tab.id);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white dark:bg-[#0A1428] text-[#1D4ED8] dark:text-[#7DD3FC]'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </a>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigatePage('home')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{bundle.ui.backToHome}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] leading-tight text-[#0B1B36] dark:text-white">
                  {page.navTitle}
                </h1>
                <p className="text-xs sm:text-[13px] text-[#4B6488] dark:text-[#93ACD3] mt-1 max-w-3xl leading-relaxed">
                  {page.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B6488] dark:text-[#93ACD3] tabular-nums shrink-0">
                {page.metrics.map((metric, idx) => (
                  <span key={metric.label} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <span aria-hidden="true" className="opacity-40 mr-2">·</span>}
                    <span>{metric.label}:</span>
                    <strong className="font-semibold text-[#0B1B36] dark:text-white">
                      {metric.value}
                    </strong>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Non-Market Dedicated Page Hero Band — Compact Single Elevation */
        <section
          id="page-hero"
          className="pt-6 sm:pt-9 pb-10 sm:pb-12 bg-[#F3F7FF] dark:bg-[#0A1428] border-b border-[#0B1B36]/[0.06] dark:border-white/[0.06] transition-colors duration-200"
        >
          <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <nav
                aria-label={bundle.ui.breadcrumbAria}
                className="flex items-center gap-1.5 text-xs text-[#4B6488] dark:text-[#93ACD3]"
              >
                <a
                  href="#overview"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home');
                  }}
                  className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                >
                  {bundle.ui.breadcrumbHome}
                </a>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                <span>{groupLabel}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                <span className="font-medium text-[#0B1B36] dark:text-white">{page.navTitle}</span>
              </nav>

              <button
                type="button"
                onClick={() => onNavigatePage('home')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                <span>{bundle.ui.backToHome}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 min-w-0">
                <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                  {page.eyebrow}
                </p>
                <h1
                  className="text-[clamp(1.85rem,3.4vw,2.9rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-[#0B1B36] dark:text-white mb-3.5"
                  style={{ textWrap: 'balance' }}
                >
                  {page.title}
                </h1>
                <p className="text-sm sm:text-base text-[#4B6488] dark:text-[#93ACD3] leading-relaxed max-w-2xl mb-6">
                  {page.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  {meta.primaryModalTab === 'macos' || meta.primaryModalTab === 'mobile' ? (
                    <DownloadTriggerPopover
                      triggerTestId="dedicated-download-trigger"
                      label={page.primaryCta}
                      popoverAlign="left"
                      popoverPlacement="bottom"
                      submenuSide="right"
                      buttonClassName="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      onDownloadArtifact={onDownloadArtifact}
                      onOpenAllOptions={() => onOpenDownload(meta.primaryModalTab)}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenDownload(meta.primaryModalTab)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>{page.primaryCta}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigatePage(meta.secondaryRoute ?? 'home')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0B1B36] dark:text-white bg-white hover:bg-[#E1ECFE] dark:bg-[#122241] dark:hover:bg-[#1A315B] border border-[#0B1B36]/[0.08] dark:border-white/[0.1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{page.secondaryCta}</span>
                    <ArrowRight className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                  </button>
                </div>
              </div>

              {/* Page Metrics Strip + Code Card (Single Elevation) */}
              <div className="lg:col-span-5 min-w-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1B36]/[0.08] dark:divide-white/[0.08] border-y border-[#0B1B36]/[0.08] dark:border-white/[0.08] py-3">
                  {page.metrics.map((metric, idx) => (
                    <div
                      key={metric.label}
                      className={idx > 0 ? 'pt-2 sm:pt-0 sm:pl-4' : ''}
                    >
                      <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3] leading-snug">
                        {metric.label}
                      </p>
                      <p className="text-sm font-semibold text-[#0B1B36] dark:text-white mt-0.5 tabular-nums leading-snug">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="min-w-0 rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
                      <Terminal className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                      <span>{page.codeTitle}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('hero-snippet', page.codeSnippet)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      {copiedKey === 'hero-snippet' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                          <span className="text-[#0284C7] dark:text-[#38BDF8]">
                            {bundle.ui.copiedSnippet}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{bundle.ui.copySnippet}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 rounded-xl bg-[#071226] text-xs font-mono text-[#E2ECFF] whitespace-pre-wrap break-words leading-relaxed">
                    <code>{page.codeSnippet}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Architecture & Feature Pillars Band (Only on Non-Market Documentation Pages) */}
      {!isMarketRoute && (
        <section className="py-10 sm:py-12 bg-white dark:bg-[#060D1A]">
          <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-5">
              {bundle.ui.architectureHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {page.sections.map((section) => (
                <div
                  key={section.heading}
                  className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-6"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-[#0B1B36] dark:text-white mb-1.5">
                    {section.heading}
                  </h3>
                  <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-4">
                    {section.body}
                  </p>
                  <ul className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                    {section.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#0B1B36] dark:text-[#E2ECFF] py-2.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Domain Interactive Module (Injected cleanly without downward coupling) */}
      {renderEmbeddedModule()}

      {/* Related Pages Discovery Band */}
      <section className="py-10 sm:py-12 bg-white dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06]">
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#0B1B36] dark:text-white">
              {bundle.ui.relatedHeading}
            </h2>
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('home');
              }}
              className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              {bundle.ui.openHomeSection}
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {meta.related.map((relId) => {
              const relPage = bundle.pages[relId];
              return (
                <a
                  key={relId}
                  href={`#/${relId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage(relId);
                  }}
                  className="group rounded-2xl bg-[#F3F7FF] dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] hover:bg-[#E5EEFE] dark:hover:bg-[#142647] p-5 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div>
                    <p className="text-[11px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-1">
                      {relPage.eyebrow}
                    </p>
                    <h3 className="text-sm font-semibold text-[#0B1B36] dark:text-white group-hover:underline underline-offset-4">
                      {relPage.navTitle}
                    </h3>
                    <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-1 line-clamp-2">
                      {relPage.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                    <span>{relPage.navTitle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
