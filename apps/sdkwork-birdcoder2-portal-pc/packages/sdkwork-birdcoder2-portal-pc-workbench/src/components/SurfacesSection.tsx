import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Cloud,
  Code2,
  Copy,
  Download,
  FolderGit2,
  GitPullRequest,
  Laptop,
  Send,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import {
  DOWNLOAD_TRANSLATIONS,
  ECOSYSTEM_TRANSLATIONS,
  usePreferences,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  INSTALL_COMMANDS,
  InstallMethod,
  SURFACES,
  SurfaceId,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { getInstallSnippet } from '@sdkwork/birdcoder2-portal-pc-core';
import { ONLINE_EXPERIENCE_URL } from '@sdkwork/birdcoder2-portal-pc-core';
import { DownloadArtifact } from '@sdkwork/birdcoder2-portal-pc-core';
import type { DownloadPlatformTab } from '@sdkwork/birdcoder2-portal-pc-core';
import { DownloadTriggerPopover } from '@sdkwork/birdcoder2-portal-pc-commons';
import { BirdcoderIdeWorkbench } from './BirdcoderIdeWorkbench';
import { MiniProgramQrCard } from '@sdkwork/birdcoder2-portal-pc-commons';

interface SurfacesSectionProps {
  activeSurface: SurfaceId;
  onSelectSurface: (surface: SurfaceId) => void;
  onOpenDownload: (tab?: DownloadPlatformTab) => void;
  onDownloadArtifact?: (artifact: DownloadArtifact) => void;
}

const SURFACE_ICONS: Record<SurfaceId, React.ReactNode> = {
  app: <Laptop className="w-4 h-4" />,
  cli: <Terminal className="w-4 h-4" />,
  ide: <Code2 className="w-4 h-4" />,
  cloud: <Cloud className="w-4 h-4" />,
  mobile: <Smartphone className="w-4 h-4" />,
};

export function SurfacesSection({
  activeSurface,
  onSelectSurface,
  onOpenDownload,
  onDownloadArtifact,
}: SurfacesSectionProps) {
  const { locale, t, oemConfig, localizeBrandData, formatBrandText } = usePreferences();
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);
  const [installMethod, setInstallMethod] = useState<InstallMethod>('npm');
  const [copiedMethod, setCopiedMethod] = useState(false);
  const [selectedWorktreeIdx, setSelectedWorktreeIdx] = useState<number>(0);

  // Interactive Birdcoder Mobile preview state
  const [mobileOs, setMobileOs] = useState<'ios' | 'android' | 'miniprogram'>('ios');
  const [mobileTab, setMobileTab] = useState<'feed' | 'diff' | 'prompt'>('feed');
  const [mobilePrMerged, setMobilePrMerged] = useState(false);
  const [mobilePromptInput, setMobilePromptInput] = useState('');
  const [mobileQueuedPrompt, setMobileQueuedPrompt] = useState<string | null>(null);

  const surfaceCopy = t.surfaces.items[activeSurface] ?? t.surfaces.items.app;
  const currentCommand = formatBrandText(getInstallSnippet(installMethod));

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(currentCommand);
    } catch {
      // Clipboard fallback
    }
    setCopiedMethod(true);
    window.setTimeout(() => setCopiedMethod(false), 1800);
  };

  const handleSurfaceAction = () => {
    if (activeSurface === 'cli') {
      handleCopyCommand();
    } else if (activeSurface === 'mobile') {
      onOpenDownload('mobile');
    } else if (activeSurface === 'ide') {
      onOpenDownload('ide');
    } else {
      onOpenDownload('macos');
    }
  };

  const handleMobilePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobilePromptInput.trim()) return;
    setMobileQueuedPrompt(mobilePromptInput.trim());
    setMobilePromptInput('');
  };

  return (
    <section
      id="surfaces"
      className="scroll-mt-16 py-12 sm:py-16 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="max-w-2xl mb-7 sm:mb-9">
          <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
            {t.surfaces.kicker}
          </p>
          <h2
            className="text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {t.surfaces.headline}
          </h2>
        </div>

        {/* Surface Segmented Tabs — Flat Borderless */}
        <div
          role="tablist"
          aria-label={t.surfaces.tablistAria}
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#E4EEFE] dark:bg-[#122241] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] mb-7"
        >
          {SURFACES.map((item) => {
            const isActive = item.id === activeSurface;
            const itemLabel = t.surfaces.items[item.id]?.label ?? item.label;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSurface(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                }`}
              >
                {SURFACE_ICONS[item.id]}
                <span>{itemLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Surface Split Panel — Full-width wide layout for IDE so all 4 panes align cleanly */}
        {activeSurface === 'ide' ? (
          <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl">
                <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                  {surfaceCopy.eyebrow}
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.18] text-[#0B1B36] dark:text-white mb-3">
                  {surfaceCopy.headline}
                </h3>
                <p className="text-[15px] sm:text-base leading-[1.6] text-[#4B6488] dark:text-[#93ACD3]">
                  {surfaceCopy.description}
                </p>
              </div>
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={handleSurfaceAction}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {surfaceCopy.ctaLabel}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2.5 border-y border-[#0B1B36]/[0.07] dark:border-white/[0.08] py-3.5">
              {surfaceCopy.highlights.map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0B1B36] dark:text-[#E2ECFF]"
                >
                  <Check className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="max-w-[1040px] xl:max-w-[1100px] mx-auto">
              <BirdcoderIdeWorkbench
                variant="surface"
                isDark={true}
                onSelectSurface={onSelectSurface}
                testId="surfaces-ide-workbench"
              />
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                {surfaceCopy.eyebrow}
              </p>
              <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.18] text-[#0B1B36] dark:text-white mb-4">
                {surfaceCopy.headline}
              </h3>
              <p className="text-[15px] sm:text-base leading-[1.6] text-[#4B6488] dark:text-[#93ACD3] mb-6">
                {surfaceCopy.description}
              </p>

              <ul className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] border-t border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] mb-7">
                {surfaceCopy.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm text-[#0B1B36] dark:text-[#E2ECFF] py-3"
                  >
                    <Check className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              {(activeSurface === 'app' || activeSurface === 'mobile') && onDownloadArtifact ? (
                <DownloadTriggerPopover
                  label={surfaceCopy.ctaLabel}
                  popoverAlign="left"
                  popoverPlacement="bottom"
                  submenuSide="right"
                  buttonClassName="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  onDownloadArtifact={onDownloadArtifact}
                />
              ) : activeSurface === 'cloud' ? (
                <a
                  data-testid="surfaces-cloud-launch-link"
                  href={ONLINE_EXPERIENCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{surfaceCopy.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleSurfaceAction}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activeSurface === 'cli' && copiedMethod
                    ? t.surfaces.copiedCta
                    : surfaceCopy.ctaLabel}
                </button>
              )}
            </div>
          </div>

          {/* Right Interactive Surface Frame (Flat Borderless) */}
          <div className="lg:col-span-7">
            {activeSurface === 'app' && (
              <div className="h-full rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-5 sm:p-7 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#F3F7FF] dark:bg-[#142647]">
                  <div className="flex items-center gap-2.5">
                    <FolderGit2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                    <span className="text-sm font-semibold text-[#0B1B36] dark:text-white">
                      {t.surfaces.appMockup.title}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3]">
                    {t.surfaces.appMockup.platforms}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-5">
                  {t.surfaces.appMockup.cards.map((item, idx) => {
                    const selected = idx === selectedWorktreeIdx;
                    return (
                      <button
                        key={item.wt}
                        type="button"
                        data-testid="surface-worktree-card"
                        onClick={() => setSelectedWorktreeIdx(idx)}
                        aria-pressed={selected}
                        className={`text-left rounded-xl p-4 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#F3F7FF] dark:bg-[#142647] hover:bg-[#E6EFFD] dark:hover:bg-[#193059]'
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between text-[11px] font-mono mb-1.5 ${
                            selected ? 'text-white/80' : 'text-[#4B6488] dark:text-[#93ACD3]'
                          }`}
                        >
                          <span>{item.wt}</span>
                          <span
                            className={`tabular-nums ${
                              selected ? 'text-white' : 'text-[#0284C7] dark:text-[#38BDF8]'
                            }`}
                          >
                            {item.diff}
                          </span>
                        </div>
                        <p
                          className={`text-sm font-medium leading-snug mb-2 ${
                            selected ? 'text-white' : 'text-[#0B1B36] dark:text-white'
                          }`}
                        >
                          {item.task}
                        </p>
                        <p
                          className={`text-xs ${
                            selected ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                          }`}
                        >
                          {item.state}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div
                  data-testid="surface-worktree-summary"
                  className="flex items-center justify-between gap-3 text-xs text-[#4B6488] dark:text-[#93ACD3] px-4 py-3 rounded-xl bg-[#F3F7FF] dark:bg-[#142647]"
                >
                  <span className="truncate">
                    {(t.surfaces.appMockup.cards[selectedWorktreeIdx] ?? t.surfaces.appMockup.cards[0])?.wt} ·{' '}
                    {t.surfaces.appMockup.footerLeft}
                  </span>
                  <span className="font-mono text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                    {t.surfaces.appMockup.footerRight}
                  </span>
                </div>
              </div>
            )}

            {activeSurface === 'cli' && (
              <div className="h-full rounded-2xl bg-[#071226] text-[#EFF6FF] ring-1 ring-white/[0.09] shadow-[0_20px_50px_-20px_rgba(2,6,17,0.65)] p-5 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0D1E3D]">
                      {(['npm', 'brew', 'curl', 'powershell'] as InstallMethod[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={installMethod === m}
                          onClick={() => setInstallMethod(m)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                            installMethod === m
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-transparent text-[#93ACD3] hover:text-white hover:bg-[#152950]'
                          }`}
                        >
                          {INSTALL_COMMANDS[m].label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCommand}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1E3D] hover:bg-[#152950] text-xs font-medium text-[#CFE1FF] hover:text-white cursor-pointer transition-colors"
                    >
                      {copiedMethod ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                          <span className="text-[#38BDF8]">{t.common.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.common.copy}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#0C1933] px-4 py-3 font-mono text-xs sm:text-[13px] text-[#E2ECFF] whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                    <span className="text-[#38BDF8] select-none">$ </span>
                    {currentCommand}
                  </div>
                  <p className="mt-2.5 text-xs text-[#93ACD3]">
                    {t.surfaces.cliMockup.noteOverrides[installMethod]}
                  </p>
                </div>

                <div className="mt-6 rounded-xl bg-[#0C1933] p-4 font-mono text-xs leading-relaxed space-y-2">
                  <div className="text-[#7B97C4]">~/repos/payments-api (main)</div>
                  <div>
                    <span className="text-[#38BDF8]">$</span> {oemConfig.cliCommand}{' '}
                    {t.surfaces.cliMockup.promptLine}
                  </div>
                  <div className="text-[#B6CAEB]">{t.surfaces.cliMockup.step1}</div>
                  <div className="text-[#B6CAEB]">{t.surfaces.cliMockup.step2}</div>
                  <div className="text-[#7DD3FC]">{t.surfaces.cliMockup.step3}</div>
                </div>
              </div>
            )}

            {/* IDE is rendered in full-width block above */}

            {activeSurface === 'cloud' && (
              <div className="h-full rounded-2xl relative overflow-hidden bg-[#071328] text-white ring-1 ring-white/[0.09] shadow-[0_20px_50px_-20px_rgba(2,6,17,0.65)] p-5 sm:p-7 flex flex-col justify-between">
                <img
                  src="/assets/images/tech_blue_cloud_backdrop_1795919158543.jpg"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none select-none"
                />
                <div className="relative z-10 flex items-center justify-between px-4 py-3 rounded-xl bg-[#07142C]/80 backdrop-blur-md">
                  <div>
                    <p className="text-xs font-mono text-[#93ACD3]">{oemConfig.websiteDomain}/cloud</p>
                    <h4 className="text-base font-semibold">{t.surfaces.cloudMockup.title}</h4>
                  </div>
                  <span className="text-xs font-mono text-[#7DD3FC]">
                    {t.surfaces.cloudMockup.activeContainers}
                  </span>
                </div>

                <div className="relative z-10 space-y-3 my-5">
                  {t.surfaces.cloudMockup.vms.map((vm) => (
                    <div
                      key={vm.repo}
                      className="rounded-xl bg-[#07142C]/80 backdrop-blur-md p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-mono text-[#93ACD3]">{vm.env}</p>
                        <p className="text-sm font-medium text-white">{vm.repo}</p>
                        <p className="text-xs text-[#7DD3FC] mt-0.5">{vm.status}</p>
                      </div>
                      <span className="text-xs font-mono text-[#CFE1FF] tabular-nums shrink-0">
                        {vm.time}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="relative z-10 text-xs text-[#CFE1FF]">
                  {t.surfaces.cloudMockup.footer}
                </p>
              </div>
            )}

            {activeSurface === 'mobile' && (
              <div className="h-full rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-5 sm:p-7 flex flex-col justify-between gap-6">
                {/* Mobile OS Switcher Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F3F7FF] dark:bg-[#142647]">
                  <div className="flex items-center gap-2 text-xs text-[#4B6488] dark:text-[#93ACD3]">
                    <ShieldCheck className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                    <span>{eco.mobileSurface.syncStatus}</span>
                  </div>
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E4EEFE] dark:bg-[#0D1A33]">
                    {(['ios', 'android', 'miniprogram'] as const).map((os) => (
                      <button
                        key={os}
                        type="button"
                        data-testid={`mobile-surface-os-${os}`}
                        onClick={() => setMobileOs(os)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          mobileOs === os
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {os === 'ios'
                          ? eco.mobileSurface.iosLabel
                          : os === 'android'
                          ? eco.mobileSurface.androidLabel
                          : eco.mobileSurface.miniProgramLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Device Frame + Mobile Companion Specs */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Interactive Smartphone Mockup (Flat Nested Chassis, Zero Borders, Zero Shadows) */}
                  <div className="md:col-span-7 flex justify-center">
                    <div
                      className={`w-full max-w-[310px] p-2 bg-[#14284B] ${
                        mobileOs === 'ios' ? 'rounded-[32px]' : 'rounded-[24px]'
                      }`}
                    >
                      <div
                        className={`bg-[#071226] text-[#EFF6FF] overflow-hidden flex flex-col ${
                          mobileOs === 'ios' ? 'rounded-[24px]' : 'rounded-[18px]'
                        }`}
                      >
                        {/* Device Top Bar */}
                        <div className="px-4 pt-3 pb-2.5 flex items-center justify-between bg-[#0C1933]">
                          <span className="text-[11px] font-mono tabular-nums text-[#CFE1FF]">
                            9:41
                          </span>
                          <span className="text-[11px] font-medium text-white truncate px-2">
                            {mobileOs === 'ios'
                              ? `${oemConfig.brandName} · iOS`
                              : mobileOs === 'android'
                              ? `${oemConfig.brandName} · Android`
                              : `${oemConfig.brandName} · ${eco.mobileSurface.miniProgramLabel}`}
                          </span>
                          <span className="text-[10px] font-mono text-[#38BDF8]">
                            {mobileOs === 'miniprogram' ? 'QR' : '5G'}
                          </span>
                        </div>

                        {/* Screen Body */}
                        <div className="p-3.5 min-h-[250px] flex flex-col justify-between gap-3">
                          {mobileOs === 'miniprogram' ? (
                            <MiniProgramQrCard
                              variant="device"
                              testId="mobile-surface-qr-card"
                            />
                          ) : (
                            <>
                              {mobileTab === 'feed' && (
                            <div className="space-y-2.5">
                              <p className="text-[11px] font-medium text-[#93ACD3]">
                                {eco.mobileSurface.feedHeading}
                              </p>
                              <div className="rounded-xl bg-[#0E1E3A] p-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-xs font-semibold text-white leading-snug">
                                    {eco.mobileSurface.prTaskTitle}
                                  </p>
                                  <GitPullRequest className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                                </div>
                                <p className="text-[11px] font-mono text-[#93ACD3]">
                                  {eco.mobileSurface.prTaskMeta}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setMobilePrMerged((prev) => !prev)}
                                  className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                                    mobilePrMerged
                                      ? 'bg-[#0EA5E9]/20 text-[#7DD3FC]'
                                      : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                                  }`}
                                >
                                  {mobilePrMerged && <Check className="w-3.5 h-3.5" />}
                                  <span>
                                    {mobilePrMerged
                                      ? eco.mobileSurface.approvedBadge
                                      : eco.mobileSurface.approveBtn}
                                  </span>
                                </button>
                              </div>

                              <div className="space-y-1.5">
                                {eco.mobileSurface.otherRuns.map((run) => (
                                  <div
                                    key={run.repo}
                                    className="rounded-lg bg-[#0C1933] px-3 py-2 flex items-center justify-between gap-2"
                                  >
                                    <div className="min-w-0">
                                      <p className="text-[11px] font-mono text-[#E2ECFF] truncate">
                                        {run.repo}
                                      </p>
                                      <p className="text-[10px] text-[#93ACD3] truncate">
                                        {run.detail}
                                      </p>
                                    </div>
                                    <span className="text-[10px] font-mono text-[#7DD3FC] whitespace-nowrap shrink-0 tabular-nums">
                                      {run.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {mobileTab === 'diff' && (
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-medium text-white">
                                  {eco.mobileSurface.diffTitle}
                                </span>
                                <span className="text-[10px] font-mono text-[#38BDF8]">+14 -3</span>
                              </div>
                              <div className="rounded-xl bg-[#0E1E3A] p-3 font-mono text-[10.5px] leading-[1.65] overflow-x-hidden break-words">
                                <div className="text-[#93ACD3] mb-1.5">
                                  {eco.mobileSurface.diffFile}
                                </div>
                                <div className="bg-rose-500/15 text-rose-200 px-1.5 -mx-1.5">
                                  - if (seen.has(key)) return null;
                                </div>
                                <div className="bg-[#0EA5E9]/15 text-[#BAE6FD] px-1.5 -mx-1.5">
                                  + const tx = await lockKey(key, 86400);
                                </div>
                                <div className="bg-[#0EA5E9]/15 text-[#BAE6FD] px-1.5 -mx-1.5">
                                  + if (!tx.ok) return &#123; deduped: true &#125;;
                                </div>
                                <div className="text-[#D6E4FA]">  return settleOrder(orderId);</div>
                              </div>
                            </div>
                          )}

                          {mobileTab === 'prompt' && (
                            <div className="space-y-2.5">
                              <p className="text-[11px] font-medium text-white">
                                {eco.mobileSurface.promptTitle}
                              </p>
                              <form onSubmit={handleMobilePromptSubmit} className="space-y-2">
                                <input
                                  type="text"
                                  value={mobilePromptInput}
                                  onChange={(e) => setMobilePromptInput(e.target.value)}
                                  placeholder={eco.mobileSurface.promptPlaceholder}
                                  className="w-full rounded-lg bg-[#0E1E3A] px-3 py-2 text-xs text-white placeholder:text-[#7B97C4] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/60"
                                />
                                <button
                                  type="submit"
                                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#2563EB] text-white text-xs font-medium hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>{eco.mobileSurface.promptSendBtn}</span>
                                </button>
                              </form>
                              {mobileQueuedPrompt && (
                                <div className="rounded-lg bg-[#0EA5E9]/20 px-2.5 py-2 text-[11px] text-[#BAE6FD]">
                                  <span className="font-medium">
                                    {eco.mobileSurface.promptQueuedPrefix}
                                  </span>{' '}
                                  {mobileQueuedPrompt}
                                </div>
                              )}
                            </div>
                          )}
                            </>
                          )}
                        </div>

                        {/* Mobile Bottom Tab Bar */}
                        {mobileOs !== 'miniprogram' && (
                          <div className="grid grid-cols-3 bg-[#0C1933]">
                            {eco.mobileSurface.navTabs.map((tab) => {
                              const active = mobileTab === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  type="button"
                                  onClick={() => setMobileTab(tab.id)}
                                  className={`py-2.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                    active
                                      ? 'text-white bg-[#2563EB]'
                                      : 'text-[#93ACD3] hover:text-white'
                                  }`}
                                >
                                  {tab.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Mobile Companion Metadata Summary */}
                  <div className="md:col-span-5 space-y-4">
                    <div>
                      <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] mb-1">
                        {eco.mobileSurface.deviceSubhead}
                      </p>
                      <h4 className="text-base font-semibold text-[#0B1B36] dark:text-white mb-2">
                        {eco.mobileSurface.sideSummaryTitle}
                      </h4>
                      <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
                        {eco.mobileSurface.sideSummaryDesc}
                      </p>
                    </div>

                    <dl className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] border-t border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07]">
                      {eco.mobileSurface.sideHighlights.map((item) => (
                        <div
                          key={item.label}
                          className="py-2.5"
                        >
                          <dt className="text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                            {item.label}
                          </dt>
                          <dd className="text-xs font-medium text-[#0B1B36] dark:text-white tabular-nums mt-0.5">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="pt-1">
                      {onDownloadArtifact ? (
                        <DownloadTriggerPopover
                          label={dl.mobileSubmenuTitle}
                          popoverAlign="left"
                          popoverPlacement="bottom"
                          submenuSide="right"
                          triggerTestId="mobile-surface-download-trigger"
                          buttonClassName="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          onDownloadArtifact={onDownloadArtifact}
                        />
                      ) : (
                        <button
                          type="button"
                          data-testid="mobile-surface-download-btn"
                          onClick={() => onOpenDownload('mobile')}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" />
                          <span>{dl.mobileSubmenuTitle}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
