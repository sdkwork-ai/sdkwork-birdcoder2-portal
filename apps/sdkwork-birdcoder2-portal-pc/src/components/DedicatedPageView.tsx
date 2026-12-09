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
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SurfaceId } from '../data/codexData';
import { PAGES_TRANSLATIONS } from '../i18n/pagesTranslations';
import type { SearchFocusTarget } from '../utils/globalSearch';
import { DEDICATED_PAGES, DedicatedPageId, PageId } from '../utils/pageRoutes';
import { DownloadArtifact } from '../utils/platformDetection';
import { AppStoreSection } from './AppStoreSection';
import { BenchmarksSection } from './BenchmarksSection';
import { CapabilitiesSection } from './CapabilitiesSection';
import { DeveloperReferenceModule } from './DeveloperReferenceModule';
import { DownloadPlatformTab } from './DownloadModal';
import { DownloadTriggerPopover } from './DownloadTriggerPopover';
import { FaqSection } from './FaqSection';
import { MultiAgentParitySection } from './MultiAgentParitySection';
import { PricingSection } from './PricingSection';
import { ScaffoldingSection } from './ScaffoldingSection';
import { SurfacesSection } from './SurfacesSection';
import { TestimonialsSection } from './TestimonialsSection';
import { WorkflowContinuitySection } from './WorkflowContinuitySection';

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
}

export function DedicatedPageView({
  pageId,
  activeSurface,
  searchFocus,
  onSelectSurface,
  onNavigatePage,
  onOpenDownload,
  onDownloadArtifact,
}: DedicatedPageViewProps) {
  const { locale, t, localizeBrandData } = usePreferences();
  const bundle = localizeBrandData(PAGES_TRANSLATIONS[locale]);
  const meta = DEDICATED_PAGES[pageId];
  const page = bundle.pages[pageId];
  const groupLabel =
    t.header.navGroups.find((group) => group.id === meta.group)?.label ?? meta.group;

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({
    install: true,
  });
  const [monthlyTasks, setMonthlyTasks] = useState<number>(250);
  const [cacheHitRate, setCacheHitRate] = useState<number>(70);

  useEffect(() => {
    if (meta.defaultSurface) {
      onSelectSurface(meta.defaultSurface);
    }
  }, [pageId, meta.defaultSurface, onSelectSurface]);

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
    setCompletedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const completedCount = bundle.quickstartSteps.filter((s) => completedSteps[s.id]).length;
  const effectiveDiscount = 1 - (cacheHitRate / 100) * 0.72;
  const estimatedMonthlyUsd = Math.max(4, Math.round(monthlyTasks * 0.14 * effectiveDiscount));

  const renderEmbeddedModule = () => {
    switch (meta.module) {
      case 'surfaces':
        return (
          <SurfacesSection
            activeSurface={activeSurface}
            onSelectSurface={onSelectSurface}
            onOpenDownload={onOpenDownload}
            onDownloadArtifact={onDownloadArtifact}
          />
        );
      case 'capabilities':
        return <CapabilitiesSection />;
      case 'appstore':
        return (
          <AppStoreSection
            initialCategory={meta.defaultMarketCategory}
            focusListingId={searchFocus?.marketListingId}
            focusNonce={searchFocus?.nonce}
            onNavigatePage={onNavigatePage}
          />
        );
      case 'api-reference':
        return (
          <DeveloperReferenceModule
            mode="api"
            focusEndpointId={searchFocus?.apiEndpointId}
            focusNonce={searchFocus?.nonce}
            onNavigatePage={onNavigatePage}
          />
        );
      case 'sdk-reference':
        return (
          <DeveloperReferenceModule
            mode="sdk"
            focusSdkPackageId={searchFocus?.sdkPackageId}
            focusSdkMethodId={searchFocus?.sdkMethodId}
            focusNonce={searchFocus?.nonce}
            onNavigatePage={onNavigatePage}
          />
        );
      case 'scaffolding':
        return <ScaffoldingSection />;
      case 'multi-agent':
        return <MultiAgentParitySection />;
      case 'continuity':
        return <WorkflowContinuitySection />;
      case 'benchmarks':
        return <BenchmarksSection />;
      case 'testimonials':
        return <TestimonialsSection />;
      case 'pricing-workspace':
        return <PricingSection onOpenDownload={onOpenDownload} />;
      case 'pricing-api':
        return (
          <>
            <section className="py-12 sm:py-16 bg-[#F3F7FF] dark:bg-[#0A1428]">
              <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                <div className="rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-6 sm:p-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white flex items-center gap-2.5">
                        <Calculator className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                        <span>{bundle.ui.apiEstimatorTitle}</span>
                      </h2>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] mt-1">
                        {bundle.ui.apiEstimatorSubtitle}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#EAF1FF] dark:bg-[#142647] px-5 py-3 text-left md:text-right shrink-0">
                      <span className="block text-xs text-[#4B6488] dark:text-[#93ACD3]">
                        {bundle.ui.apiEstimatedCostLabel}
                      </span>
                      <span
                        data-testid="api-estimated-cost"
                        className="text-2xl font-semibold tabular-nums text-[#1D4ED8] dark:text-[#60A5FA]"
                      >
                        ${estimatedMonthlyUsd} {bundle.ui.apiPerMonthSuffix}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                </div>
              </div>
            </section>
            <PricingSection onOpenDownload={onOpenDownload} />
          </>
        );
      case 'faq':
        return <FaqSection />;
      case 'quickstart':
        return (
          <section className="py-12 sm:py-16 bg-[#F3F7FF] dark:bg-[#0A1428]">
            <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                  {bundle.ui.quickstartTitle}
                </h2>
                <span
                  data-testid="quickstart-progress"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#142647] text-[#2563EB] dark:text-[#38BDF8] self-start sm:self-auto"
                >
                  {bundle.ui.quickstartProgress
                    .replace('{done}', String(completedCount))
                    .replace('{total}', String(bundle.quickstartSteps.length))}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bundle.quickstartSteps.map((step) => {
                  const done = !!completedSteps[step.id];
                  const copyId = `step-${step.id}`;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-2xl p-5 transition-colors ${
                        done
                          ? 'bg-[#E5EEFE] dark:bg-[#13264B] ring-1 ring-[#2563EB]/30 dark:ring-[#38BDF8]/30'
                          : 'bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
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
                                : 'bg-[#EEF4FF] dark:bg-[#142647] text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-sm font-semibold text-[#0B1B36] dark:text-white group-hover:underline underline-offset-4">
                            {step.title}
                          </span>
                        </button>
                      </div>
                      <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-3 pl-7">
                        {step.detail}
                      </p>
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
      case 'legal':
        return (
          <section className="py-12 sm:py-16 bg-[#F3F7FF] dark:bg-[#0A1428]">
            <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
              <div className="flex items-center gap-2.5 mb-6">
                <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <h2 className="text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                  {bundle.ui.complianceHeading}
                </h2>
              </div>

              <div className="overflow-x-auto rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-2">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                      <th className="py-3.5 px-5">{bundle.ui.complianceControl}</th>
                      <th className="py-3.5 px-5">{bundle.ui.complianceScope}</th>
                      <th className="py-3.5 px-5">{bundle.ui.complianceStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {bundle.complianceRows.map((row, idx) => (
                      <tr
                        key={row.control}
                        className={
                          idx % 2 === 0
                            ? 'bg-[#F5F9FF] dark:bg-[#122241]'
                            : 'bg-white dark:bg-[#0E1C36]'
                        }
                      >
                        <td className="py-4 px-5 font-medium text-[#0B1B36] dark:text-white rounded-l-xl">
                          {row.control}
                        </td>
                        <td className="py-4 px-5 text-[#4B6488] dark:text-[#93ACD3]">
                          {row.scope}
                        </td>
                        <td className="py-4 px-5 rounded-r-xl">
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
      case 'about':
      case 'news':
        return (
          <>
            <section className="py-12 sm:py-16 bg-[#F3F7FF] dark:bg-[#0A1428]">
              <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
                <h2 className="text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-6">
                  {bundle.ui.aboutTimelineTitle}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {bundle.aboutTimeline.map((item) => (
                    <div
                      key={item.year}
                      className="rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-6"
                    >
                      <p className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8] mb-2">
                        {item.year}
                      </p>
                      <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {meta.module === 'news' && <TestimonialsSection />}
          </>
        );
      case 'overview-architecture':
      default:
        return <WorkflowContinuitySection />;
    }
  };

  return (
    <div className="flex flex-col">
      {/* Dedicated Page Hero Band — Flat Borderless Tech Blue */}
      <section
        id="page-hero"
        className="pt-8 sm:pt-12 pb-12 sm:pb-16 bg-[#F3F7FF] dark:bg-[#0A1428] transition-colors duration-200"
      >
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
          {/* Breadcrumb + Back action */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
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
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#122241] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{bundle.ui.backToHome}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 min-w-0">
              <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
                {page.eyebrow}
              </p>
              <h1
                className="text-[clamp(2rem,3.6vw,3.15rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[#0B1B36] dark:text-white mb-4"
                style={{ textWrap: 'balance' }}
              >
                {page.title}
              </h1>
              <p className="text-base sm:text-lg text-[#4B6488] dark:text-[#93ACD3] leading-relaxed max-w-2xl mb-7">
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
                    buttonClassName="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap cursor-pointer"
                    onDownloadArtifact={onDownloadArtifact}
                    onOpenAllOptions={() => onOpenDownload(meta.primaryModalTab)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenDownload(meta.primaryModalTab)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{page.primaryCta}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigatePage(meta.secondaryRoute ?? 'home')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0B1B36] dark:text-white bg-white hover:bg-[#E1ECFE] dark:bg-[#122241] dark:hover:bg-[#1A315B] rounded-full transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{page.secondaryCta}</span>
                  <ArrowRight className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                </button>
              </div>
            </div>

            {/* Page Metrics & Copyable Command Card (Flat Borderless) */}
            <div className="lg:col-span-5 min-w-0 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {page.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-3.5"
                  >
                    <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3] leading-snug">
                      {metric.label}
                    </p>
                    <p className="text-sm font-semibold text-[#0B1B36] dark:text-white mt-1 tabular-nums leading-snug">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="min-w-0 rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-4">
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
                <pre className="p-3 rounded-xl bg-[#071226] text-xs font-mono text-[#E2ECFF] overflow-x-auto leading-relaxed">
                  <code>{page.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Feature Pillars Band — Flat Borderless */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#060D1A]">
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-6">
            {bundle.ui.architectureHeading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {page.sections.map((section) => (
              <div
                key={section.heading}
                className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] p-6"
              >
                <h3 className="text-lg font-semibold text-[#0B1B36] dark:text-white mb-2">
                  {section.heading}
                </h3>
                <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-4">
                  {section.body}
                </p>
                <ul className="space-y-2">
                  {section.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-[#0B1B36] dark:text-[#E2ECFF] rounded-xl bg-white dark:bg-[#142647] px-3.5 py-2.5"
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

      {/* Domain Interactive Module */}
      {renderEmbeddedModule()}

      {/* Related Pages Discovery Band */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#060D1A]">
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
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
                  className="group rounded-2xl bg-[#F3F7FF] dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] hover:bg-[#E5EEFE] dark:hover:bg-[#142647] p-5 flex flex-col justify-between gap-3 transition-colors"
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
