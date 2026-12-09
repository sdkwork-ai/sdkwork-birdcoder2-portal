import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cloud,
  Code2,
  Copy,
  FileCode2,
  GitBranch,
  Laptop,
  Moon,
  Play,
  Send,
  Smartphone,
  Sun,
  Terminal,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { BirdcoderThread, INITIAL_THREADS, SurfaceId, ThreadStatus } from '../data/codexData';
import { ECOSYSTEM_TRANSLATIONS } from '../i18n/ecosystemTranslations';
import {
  createBirdcoderTask,
  filterThreadsByStatus,
  updateThreadStatus,
} from '../utils/codexState';
import { ONLINE_EXPERIENCE_URL } from '../utils/oem';
import { DownloadArtifact } from '../utils/platformDetection';
import { BirdcoderIdeWorkbench } from './BirdcoderIdeWorkbench';
import { DownloadTriggerPopover } from './DownloadTriggerPopover';
import { HeroModelEcosystemStrip } from './HeroBackdropArtwork';
import { HeroStarfieldCanvas } from './HeroStarfieldCanvas';
import { BirdcoderIcon, BirdcoderMark } from './OpenAILogo';

interface HeroCommandCenterProps {
  onOpenDownload: () => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  onSelectSurface: (surface: SurfaceId) => void;
  onSelectTeam?: (companyId: string) => void;
}

const RAIL_SURFACE_ICONS: Record<string, React.ReactNode> = {
  app: <Laptop className="w-4 h-4" />,
  cli: <Terminal className="w-4 h-4" />,
  ide: <Code2 className="w-4 h-4" />,
  cloud: <Cloud className="w-4 h-4" />,
  mobile: <Smartphone className="w-4 h-4" />,
};

export function HeroCommandCenter({
  onOpenDownload,
  onDownloadArtifact,
  onSelectSurface,
  onSelectTeam,
}: HeroCommandCenterProps) {
  const { locale, resolvedTheme, t, accentPalette, oemConfig, localizeBrandData, formatBrandText } =
    usePreferences();
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const [threads, setThreads] = useState<BirdcoderThread[]>(INITIAL_THREADS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_THREADS[0].id);
  const [statusFilter, setStatusFilter] = useState<'all' | ThreadStatus>('all');
  const [activeTab, setActiveTab] = useState<'diff' | 'timeline'>('diff');
  const [appTheme, setAppTheme] = useState<'dark' | 'light'>('dark');
  const [newPrompt, setNewPrompt] = useState('');
  const [targetSurfaceId, setTargetSurfaceId] = useState<string>('ide');
  const [selectedHeroModel, setSelectedHeroModel] = useState<string | undefined>(undefined);
  const [copiedCli, setCopiedCli] = useState(false);
  const heroSectionRef = useRef<HTMLElement | null>(null);

  const visibleThreads = filterThreadsByStatus(threads, statusFilter);
  const activeThread =
    visibleThreads.find((thread) => thread.id === selectedId) ?? visibleThreads[0] ?? threads[0];

  const getThreadCopy = (thread: BirdcoderThread) => {
    const override = t.hero.threadOverrides[thread.id];
    const initialStatus = INITIAL_THREADS.find((item) => item.id === thread.id)?.status;
    const statusChanged = initialStatus !== undefined && thread.status !== initialStatus;

    let checksPassed = override?.checksPassed ?? thread.checksPassed;
    if (statusChanged && (thread.status === 'review_ready' || thread.status === 'merged')) {
      checksPassed = override?.checksDone ?? thread.checksPassed;
    }

    let updatedAt = override?.updatedAt ?? thread.updatedAt;
    if (statusChanged) {
      if (thread.status === 'merged') {
        updatedAt = override?.mergedUpdatedAt ?? thread.updatedAt;
      } else if (thread.status === 'review_ready') {
        updatedAt = override?.readyUpdatedAt ?? thread.updatedAt;
      }
    }

    return {
      title: override?.title ?? thread.title,
      summary: override?.summary ?? thread.summary,
      checksPassed,
      updatedAt,
      prompt: override?.prompt ?? thread.prompt,
      steps: thread.steps.map((step, idx) => {
        const stepOverride = override?.steps?.[idx];
        const isRunningPlaceholder = ['Running', '运行中', '実行中', 'En curso'].includes(
          step.duration,
        );
        const localizedDuration =
          stepOverride?.duration && !statusChanged
            ? stepOverride.duration
            : isRunningPlaceholder && statusChanged
            ? '2.4s'
            : step.duration;
        return {
          ...step,
          label: stepOverride?.label ?? step.label,
          detail: stepOverride?.detail ?? step.detail,
          duration: localizedDuration,
        };
      }),
    };
  };

  const getLocalizedSurfaceBadge = (rawSurface: string) => {
    const normalized = rawSurface.toLowerCase();
    if (normalized.includes('cloud')) return t.surfaces.items.cloud.label;
    if (normalized.includes('cli')) return t.surfaces.items.cli.label;
    if (normalized.includes('ide')) return t.surfaces.items.ide.label;
    if (normalized.includes('mobile') || normalized.includes('移动') || normalized.includes('モバイル') || normalized.includes('móvil')) {
      return t.surfaces.items.mobile.label;
    }
    if (normalized.includes('app') || normalized.includes('desktop') || normalized.includes('桌面')) {
      return t.surfaces.items.app.label;
    }
    return formatBrandText(rawSurface);
  };

  const activeCopy = getThreadCopy(activeThread);

  const handleFilterChange = (nextFilter: 'all' | ThreadStatus) => {
    setStatusFilter(nextFilter);
    const nextVisible = filterThreadsByStatus(threads, nextFilter);
    if (nextVisible.length > 0 && !nextVisible.some((thread) => thread.id === selectedId)) {
      setSelectedId(nextVisible[0].id);
    }
  };

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(`npm i -g ${oemConfig.cliPackage}`);
    } catch {
      // Clipboard API fallback when restricted
    }
    setCopiedCli(true);
    window.setTimeout(() => setCopiedCli(false), 1800);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim()) return;
    const targetSurface =
      eco.heroTarget.surfaces.find((s) => s.id === targetSurfaceId) ?? eco.heroTarget.surfaces[0];
    const created = createBirdcoderTask(
      threads,
      newPrompt,
      targetSurface.repo,
      targetSurface.label,
      locale
    );
    setThreads((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setStatusFilter('all');
    setActiveTab('diff');
    setNewPrompt('');
  };

  const handleCompleteChecks = (threadId: string) => {
    setThreads((prev) => updateThreadStatus(prev, threadId, 'review_ready', locale));
  };

  const handleApproveThread = (threadId: string) => {
    setThreads((prev) => updateThreadStatus(prev, threadId, 'merged', locale));
  };

  const isWindowDark = appTheme === 'dark';
  const isPageDark = resolvedTheme === 'dark';

  const heroAtmosphericBackground = isPageDark
    ? accentPalette.heroDarkBg
    : accentPalette.heroLightBg;

  return (
    <section
      id="overview"
      ref={heroSectionRef}
      style={{ background: heroAtmosphericBackground }}
      className="relative overflow-hidden scroll-mt-16 pt-10 sm:pt-14 pb-14 sm:pb-20 transition-colors duration-200"
    >
      {/* Interactive AI-Era Twinkling Starfield & Mouse-Reactive Neural Constellations */}
      <HeroStarfieldCanvas
        containerRef={heroSectionRef}
        accentPalette={accentPalette}
        isDark={isPageDark}
      />

      <div className="relative z-10 max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        {/* Centered Hero Header */}
        <div className="max-w-5xl mx-auto text-center">
          {/* App Tile Emblem */}
          {oemConfig.logoVariant === 'bird' ? (
            <div className="w-13 h-13 sm:w-[56px] sm:h-[56px] rounded-[15px] flex items-center justify-center mx-auto mb-4 shadow-[0_10px_28px_-6px_rgba(23,102,255,0.45)]">
              <BirdcoderMark className="w-13 h-13 sm:w-[56px] sm:h-[56px]" />
            </div>
          ) : (
            <div className="w-13 h-13 sm:w-[56px] sm:h-[56px] rounded-[15px] bg-white/95 dark:bg-[#0E1E3A] flex items-center justify-center mx-auto mb-4">
              <BirdcoderMark className="w-7 h-7 sm:w-8 sm:h-8 text-[#0B1B36] dark:text-[#38BDF8]" />
            </div>
          )}

          <p
            data-testid="hero-positioning-eyebrow"
            className="text-[12px] sm:text-[13px] font-medium tracking-[0.04em] text-[#1D4ED8] dark:text-[#7DD3FC] mb-2.5"
          >
            {t.hero.positioningEyebrow}
          </p>

          <h1
            className="text-[clamp(2.1rem,4.1vw,3.65rem)] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white max-w-4xl mx-auto mb-4"
            style={{ textWrap: 'balance' }}
          >
            {t.hero.headline}
          </h1>

          <p className="text-[15.5px] sm:text-[17.5px] leading-[1.58] text-[#112447]/90 dark:text-[#CFE1FF] max-w-3xl mx-auto mb-6">
            {t.hero.subhead}
          </p>

          {/* Primary Hero Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
            <DownloadTriggerPopover
              triggerTestId="hero-download-trigger"
              wrapperClassName="relative inline-flex w-full sm:w-auto justify-center"
              popoverAlign="center"
              popoverPlacement="bottom"
              submenuSide="right"
              buttonClassName="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-[14.5px] font-medium text-white bg-[#0B1B36] hover:bg-[#162C54] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_12px_30px_-10px_rgba(37,99,235,0.55)] rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1B36] dark:focus-visible:ring-[#38BDF8]"
              onDownloadArtifact={onDownloadArtifact}
              onOpenAllOptions={onOpenDownload}
            />

            <a
              data-testid="hero-try-online-link"
              href={ONLINE_EXPERIENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-2.5 text-[14.5px] font-medium text-[#0B1B36] bg-white/75 hover:bg-white/95 dark:text-white dark:bg-[#10203D]/85 dark:hover:bg-[#162C54] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.12] backdrop-blur-sm rounded-full transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1B36] dark:focus-visible:ring-[#38BDF8]"
            >
              <span>{t.hero.secondaryCta}</span>
              <ArrowUpRight className="w-4 h-4 opacity-80" />
            </a>
          </div>

          {/* Subtle one-click CLI install line */}
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/55 dark:bg-[#0E1C36]/85 ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1] backdrop-blur-sm text-xs font-mono text-[#0B1B36] dark:text-[#CFE1FF]">
            <Terminal className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
            <span>$ npm i -g {oemConfig.cliPackage}</span>
            <button
              type="button"
              onClick={handleCopyCli}
              aria-label={t.hero.copyCliAria}
              className="inline-flex items-center gap-1 text-[#0B1B36] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-white font-sans font-medium transition-colors cursor-pointer pl-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 rounded"
            >
              {copiedCli ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                  <span className="text-[#0284C7] dark:text-[#38BDF8]">{t.common.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.common.copy}</span>
                </>
              )}
            </button>
          </div>

          {/* Unboxed Agentic Capability Anchors (Zero Pill Bloat) */}
          <ul
            aria-label={t.hero.positioningEyebrow}
            className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-[11px] sm:text-[12px] font-medium text-[#112447]/75 dark:text-[#9FC0EE]/85 max-w-md sm:max-w-none mx-auto"
          >
            {t.hero.capabilityPillars.map((pillar, idx) => (
              <li key={pillar} className="inline-flex items-center justify-center gap-2.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="hidden sm:inline opacity-40 select-none">
                    ·
                  </span>
                )}
                <span>{pillar}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Global & Domestic Foundation Models + Cloud Providers Strip */}
        <div className="mt-8 sm:mt-10 mb-8 sm:mb-10 text-center">
          <p className="text-[13px] font-medium text-[#0B1B36]/85 dark:text-[#CFE1FF]/90 mb-4">
            {t.hero.trustedBy}
          </p>
          <HeroModelEcosystemStrip locale={locale} onSelectModel={setSelectedHeroModel} />
        </div>

        {/* Floating Interactive Desktop App Window */}
        <div className="max-w-[1460px] min-[1720px]:max-w-[1620px] mx-auto">
          <div
            data-testid="hero-command-center"
            className={`relative rounded-2xl overflow-hidden transition-colors duration-200 ring-1 ${
              isWindowDark
                ? 'bg-[#141518] text-[#E6E8EE] ring-white/[0.11] shadow-[0_32px_90px_-24px_rgba(3,10,28,0.55),0_0_0_1px_rgba(255,255,255,0.03)]'
                : 'bg-white text-[#0B1B36] ring-[#0B1B36]/[0.1] shadow-[0_28px_80px_-24px_rgba(11,27,54,0.22)]'
            }`}
          >
            {/* Window Titlebar */}
            <div
              className={`flex items-center justify-between px-4 py-3 border-b ${
                isWindowDark
                  ? 'bg-[#111214] border-white/[0.06]'
                  : 'bg-[#EFF5FF] border-[#0B1B36]/[0.06]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <div className="flex items-center gap-2 pl-2">
                  <BirdcoderIcon className="w-[18px] h-[18px] text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                  <span className="text-xs font-semibold tracking-tight">{t.hero.kicker}</span>
                  <span
                    className={`hidden sm:inline text-xs ${
                      isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                    }`}
                  >
                    / {targetSurfaceId === 'ide' ? formatBrandText('birdcoder-cloudrouter') : formatBrandText(activeThread.repo)}
                  </span>
                </div>
              </div>

              {/* Preview Window Controls */}
              <div className="flex items-center gap-2.5">
                {selectedHeroModel && (
                  <span
                    data-testid="hero-active-model-badge"
                    className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono ${
                      isWindowDark ? 'text-[#7DD3FC]' : 'text-[#1D4ED8]'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                    <span>{selectedHeroModel}</span>
                  </span>
                )}
                {targetSurfaceId === 'ide' && (
                  <button
                    type="button"
                    onClick={() => setTargetSurfaceId('app')}
                    className={`lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isWindowDark
                        ? 'bg-[#212329] hover:bg-[#2A2D35] text-[#D0D5E0]'
                        : 'bg-white hover:bg-[#E1ECFE] text-[#0B1B36]'
                    }`}
                  >
                    {eco.heroTarget.surfaces[0]?.short ?? 'Desktop'}
                  </button>
                )}

                <span
                  className={`hidden md:inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg ${
                    isWindowDark ? 'bg-[#212329] text-[#D0D5E0]' : 'bg-white text-[#1E3A8A]'
                  }`}
                >
                  <GitBranch className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8]" />
                  {targetSurfaceId === 'ide' ? 'main' : formatBrandText(activeThread.branch)}
                </span>

                <button
                  type="button"
                  onClick={() => setAppTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                  aria-label={isWindowDark ? t.hero.switchThemeToLight : t.hero.switchThemeToDark}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isWindowDark
                      ? 'bg-[#212329] hover:bg-[#2A2D35] text-[#E6E8EE]'
                      : 'bg-white hover:bg-[#E1ECFE] text-[#0B1B36]'
                  }`}
                >
                  {isWindowDark ? (
                    <Sun className="w-3.5 h-3.5 text-[#38BDF8]" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-[#2563EB]" />
                  )}
                  <span className="hidden sm:inline">
                    {isWindowDark ? t.common.light : t.common.dark}
                  </span>
                </button>
              </div>
            </div>

            {/* App Body: Slim Left Rail + Sidebar + Active Workspace (or Full IDE Workbench) */}
            <div className="flex flex-col lg:flex-row min-h-[460px] lg:min-h-[620px] xl:min-h-[720px] 2xl:min-h-[860px]">
              {/* Slim Left Navigation Icon Rail (Desktop lg+) */}
              <div
                aria-label={eco.heroTarget.label}
                className={`hidden lg:flex flex-col items-center py-3 px-2 gap-2 shrink-0 border-r ${
                  isWindowDark
                    ? 'bg-[#111214] border-white/[0.06]'
                    : 'bg-[#E6EFFD] border-[#0B1B36]/[0.06]'
                }`}
              >
                {eco.heroTarget.surfaces.map((surface) => {
                  const active = targetSurfaceId === surface.id;
                  return (
                    <button
                      key={surface.id}
                      type="button"
                      data-testid={`hero-rail-${surface.id}`}
                      onClick={() => {
                        setTargetSurfaceId(surface.id);
                        onSelectSurface(surface.id as SurfaceId);
                      }}
                      aria-label={surface.label}
                      aria-pressed={active}
                      title={surface.label}
                      className={`w-9 h-9 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : isWindowDark
                          ? 'text-[#8C92A0] hover:text-white hover:bg-[#1E2026]'
                          : 'text-[#4B6488] hover:text-[#0B1B36] hover:bg-white'
                      }`}
                    >
                      {RAIL_SURFACE_ICONS[surface.id] ?? <Laptop className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>

              {targetSurfaceId === 'ide' ? (
                <div className="flex-1 min-w-0">
                  <BirdcoderIdeWorkbench
                    variant="hero"
                    isDark={isWindowDark}
                    showActivityRail={false}
                    activeModelLabel={selectedHeroModel}
                    onSelectSurface={(s) => {
                      setTargetSurfaceId(s);
                      onSelectSurface(s);
                    }}
                    testId="hero-ide-workbench"
                  />
                </div>
              ) : (
              /* Main Grid: Worktrees Sidebar + Active Workspace */
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-w-0">
                {/* Worktrees Sidebar */}
                <aside
                  aria-label={t.hero.worktreesTitle}
                  className={`lg:col-span-4 p-3.5 flex flex-col justify-between ${
                    isWindowDark ? 'bg-[#16171B]' : 'bg-[#F4F8FF]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3 px-1">
                      <span
                        className={`text-xs font-semibold ${
                          isWindowDark ? 'text-[#D0D5E0]' : 'text-[#1E3A8A]'
                        }`}
                      >
                        {t.hero.worktreesTitle} ({visibleThreads.length})
                      </span>
                      <div className="flex items-center gap-1">
                        {(['all', 'review_ready', 'running'] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => handleFilterChange(f)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              statusFilter === f
                                ? 'bg-[#2563EB] text-white'
                                : isWindowDark
                                ? 'text-[#9096A4] hover:text-white hover:bg-[#212329]'
                                : 'text-[#4B6488] hover:text-[#0B1B36] hover:bg-[#E6EFFD]'
                            }`}
                          >
                            {f === 'all'
                              ? t.hero.filterAll
                              : f === 'review_ready'
                              ? t.hero.filterReview
                              : t.hero.filterRunning}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5 max-h-[340px] lg:max-h-[420px] xl:max-h-[490px] 2xl:max-h-[600px] overflow-y-auto codex-scroll pr-1">
                      {visibleThreads.map((thread) => {
                        const isSelected = thread.id === activeThread.id;
                        const threadCopy = getThreadCopy(thread);
                        return (
                          <button
                            key={thread.id}
                            type="button"
                            onClick={() => setSelectedId(thread.id)}
                            aria-pressed={isSelected}
                            className={`w-full text-left p-3 rounded-xl transition-colors cursor-pointer ${
                              isSelected
                                ? isWindowDark
                                  ? 'bg-[#24262D]'
                                  : 'bg-white'
                                : isWindowDark
                                ? 'hover:bg-[#1E2026]'
                                : 'hover:bg-[#EBF2FF]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span
                                className={`text-[11px] font-mono ${
                                  isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                                }`}
                              >
                                {thread.worktree} · {getLocalizedSurfaceBadge(thread.surface)}
                              </span>
                              <span
                                className={`text-[11px] font-medium tabular-nums ${
                                  thread.status === 'merged'
                                    ? isWindowDark
                                      ? 'text-[#38BDF8]'
                                      : 'text-[#0284C7]'
                                    : thread.status === 'review_ready'
                                    ? isWindowDark
                                      ? 'text-[#60A5FA]'
                                      : 'text-[#2563EB]'
                                    : isWindowDark
                                    ? 'text-amber-300'
                                    : 'text-amber-700'
                                }`}
                              >
                                {t.hero.statusLabels[thread.status]}
                              </span>
                            </div>
                            <p className="text-[13px] font-medium leading-snug line-clamp-2">
                              {threadCopy.title}
                            </p>
                            <div
                              className={`mt-1.5 flex items-center gap-2 text-[11px] font-mono tabular-nums ${
                                isWindowDark ? 'text-[#8C92A0]' : 'text-[#5D7599]'
                              }`}
                            >
                              <span className={isWindowDark ? 'text-[#38BDF8]' : 'text-[#0284C7]'}>
                                +{thread.additions}
                              </span>
                              <span className="text-rose-400">-{thread.deletions}</span>
                              <span>·</span>
                              <span>{threadCopy.updatedAt}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* New Task Prompt Composer */}
                  <form
                    onSubmit={handleCreateTask}
                    className={`mt-3 pt-3 space-y-2 rounded-xl p-2.5 ${
                      isWindowDark ? 'bg-[#1E2026]' : 'bg-[#EAF1FF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 px-0.5">
                      <span
                        className={`text-[10.5px] font-medium shrink-0 ${
                          isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                        }`}
                      >
                        {eco.heroTarget.label}:
                      </span>
                      <div className="flex items-center gap-1 overflow-x-auto">
                        {eco.heroTarget.surfaces.map((surface) => {
                          const active = targetSurfaceId === surface.id;
                          return (
                            <button
                              key={surface.id}
                              type="button"
                              onClick={() => setTargetSurfaceId(surface.id)}
                              aria-pressed={active}
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                active
                                  ? 'bg-[#2563EB] text-white'
                                  : isWindowDark
                                  ? 'bg-[#2A2D35] text-[#9096A4] hover:text-white'
                                  : 'bg-white text-[#4B6488] hover:text-[#0B1B36]'
                              }`}
                            >
                              {surface.short}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <label htmlFor="hero-task-input" className="sr-only">
                      {t.hero.composerLabel}
                    </label>
                    <div
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 ${
                        isWindowDark
                          ? 'bg-[#23252B] focus-within:ring-2 focus-within:ring-[#3B82F6]/60'
                          : 'bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/45'
                      }`}
                    >
                      <input
                        id="hero-task-input"
                        type="text"
                        value={newPrompt}
                        onChange={(e) => setNewPrompt(e.target.value)}
                        placeholder={t.hero.composerPlaceholder}
                        className={`w-full text-xs bg-transparent focus:outline-none ${
                          isWindowDark ? 'placeholder:text-[#787F8F]' : 'placeholder:text-[#7A91B5]'
                        }`}
                      />
                      <button
                        type="submit"
                        aria-label={t.hero.composerSubmitAria}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-colors cursor-pointer bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </aside>

                {/* Main Workspace Panel */}
                <div
                  className={`lg:col-span-8 flex flex-col justify-between p-4 sm:p-6 ${
                    isWindowDark ? 'bg-[#1B1C20]' : 'bg-white'
                  }`}
                >
                  <div>
                    {/* Thread Header */}
                    <div
                      className={`flex flex-wrap items-start justify-between gap-4 p-4 rounded-xl mb-3 ${
                        isWindowDark ? 'bg-[#212329]' : 'bg-[#F4F8FF]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div
                          className={`flex flex-wrap items-center gap-2 text-xs mb-1.5 ${
                            isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                          }`}
                        >
                          <span className="font-mono">{formatBrandText(activeThread.repo)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{activeCopy.checksPassed}</span>
                        </div>
                        <h2 className="text-base sm:text-lg font-semibold tracking-tight leading-snug">
                          {activeCopy.title}
                        </h2>
                        <p
                          className={`mt-1 text-xs sm:text-[13px] leading-relaxed ${
                            isWindowDark ? 'text-[#B5BBC8]' : 'text-[#4B6488]'
                          }`}
                        >
                          {activeCopy.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {activeThread.status === 'running' ? (
                          <button
                            type="button"
                            onClick={() => handleCompleteChecks(activeThread.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-amber-500 hover:bg-amber-600 text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5" />
                            {t.hero.completeChecks}
                          </button>
                        ) : activeThread.status === 'review_ready' ? (
                          <button
                            type="button"
                            onClick={() => handleApproveThread(activeThread.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.hero.approveMerge}
                          </button>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
                              isWindowDark
                                ? 'bg-[#2A2D35] text-[#38BDF8]'
                                : 'bg-[#E5EFFE] text-[#1D4ED8]'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {t.hero.mergedToMain}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* View Switcher: Diff vs Execution Steps */}
                    <div className="flex items-center justify-between gap-4 py-2 mb-2">
                      <div
                        className={`inline-flex items-center gap-1 p-1 rounded-xl ${
                          isWindowDark ? 'bg-[#212329]' : 'bg-[#EAF1FF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveTab('diff')}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            activeTab === 'diff'
                              ? 'bg-[#2563EB] text-white'
                              : isWindowDark
                              ? 'text-[#9096A4] hover:text-white'
                              : 'text-[#4B6488] hover:text-[#0B1B36]'
                          }`}
                        >
                          {t.hero.changedFiles} ({activeThread.files.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('timeline')}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            activeTab === 'timeline'
                              ? 'bg-[#2563EB] text-white'
                              : isWindowDark
                              ? 'text-[#9096A4] hover:text-white'
                              : 'text-[#4B6488] hover:text-[#0B1B36]'
                          }`}
                        >
                          {t.hero.agentTrace} ({activeThread.steps.length})
                        </button>
                      </div>

                      <span
                        className={`text-xs font-mono tabular-nums ${
                          isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                        }`}
                      >
                        +{activeThread.additions} / -{activeThread.deletions} {t.hero.linesUnit}
                      </span>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'diff' ? (
                      <div className="space-y-3 max-h-[380px] lg:max-h-[480px] xl:max-h-[550px] 2xl:max-h-[670px] overflow-y-auto codex-scroll pr-1">
                        {activeThread.files.map((file) => (
                          <div
                            key={file.path}
                            className={`rounded-xl overflow-hidden ${
                              isWindowDark ? 'bg-[#212329]' : 'bg-[#F4F8FF]'
                            }`}
                          >
                            <div
                              className={`flex items-center justify-between px-3.5 py-2 text-xs font-mono ${
                                isWindowDark ? 'bg-[#262932]' : 'bg-[#E6EFFD]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2 font-medium truncate">
                                <FileCode2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isWindowDark ? 'text-[#38BDF8]' : 'text-[#2563EB]'
                                  }`}
                                />
                                {file.path}
                              </span>
                              <span className="tabular-nums shrink-0">
                                <span
                                  className={isWindowDark ? 'text-[#38BDF8]' : 'text-[#0284C7]'}
                                >
                                  +{file.additions}
                                </span>{' '}
                                <span className="text-rose-400">-{file.deletions}</span>
                              </span>
                            </div>

                            <div className="py-1.5 font-mono text-[11.5px] leading-[1.65] overflow-x-auto">
                              {file.lines.map((line, idx) => (
                                <div
                                  key={idx}
                                  className={`flex px-3 whitespace-pre ${
                                    line.type === 'add'
                                      ? isWindowDark
                                        ? 'bg-[#0EA5E9]/15 text-[#BAE6FD]'
                                        : 'bg-[#DBEAFE] text-[#1E3A8A]'
                                      : line.type === 'remove'
                                      ? isWindowDark
                                        ? 'bg-rose-500/15 text-rose-200'
                                        : 'bg-rose-50 text-rose-900'
                                      : isWindowDark
                                      ? 'text-[#D6DBE5]'
                                      : 'text-[#1E3A5F]'
                                  }`}
                                >
                                  <span
                                    className={`w-8 shrink-0 select-none text-right pr-3 tabular-nums ${
                                      isWindowDark ? 'text-[#6D7485]' : 'text-[#7A91B5]'
                                    }`}
                                  >
                                    {line.lineNew ?? line.lineOld ?? ''}
                                  </span>
                                  <span className="w-4 shrink-0 select-none">
                                    {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                                  </span>
                                  <span>{line.content}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[380px] lg:max-h-[480px] xl:max-h-[550px] 2xl:max-h-[670px] overflow-y-auto codex-scroll pr-1">
                        <div
                          className={`p-3 rounded-xl text-xs ${
                            isWindowDark ? 'bg-[#212329]' : 'bg-[#EFF5FF]'
                          }`}
                        >
                          <span
                            className={`block text-[11px] font-medium mb-1 ${
                              isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                            }`}
                          >
                            {t.hero.promptLabel}
                          </span>
                          <p className="leading-relaxed">{activeCopy.prompt}</p>
                        </div>

                        {activeCopy.steps.map((step) => (
                          <div
                            key={step.id}
                            className={`flex items-start justify-between gap-3 p-3 rounded-xl ${
                              isWindowDark ? 'bg-[#212329]' : 'bg-[#F4F8FF]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-xs font-medium">
                                <Play
                                  className={`w-3 h-3 shrink-0 ${
                                    isWindowDark ? 'text-[#38BDF8]' : 'text-[#2563EB]'
                                  }`}
                                />
                                <span className="font-mono truncate">{step.label}</span>
                              </div>
                              <p
                                className={`mt-1 text-xs leading-relaxed ${
                                  isWindowDark ? 'text-[#9096A4]' : 'text-[#4B6488]'
                                }`}
                              >
                                {step.detail}
                              </p>
                            </div>
                            <span
                              className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                isWindowDark ? 'text-[#8C92A0]' : 'text-[#5D7599]'
                              }`}
                            >
                              {step.duration}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
