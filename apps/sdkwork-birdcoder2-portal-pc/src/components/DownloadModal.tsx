import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Cpu,
  Download,
  FileCheck2,
  Laptop,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { INSTALL_COMMANDS, InstallMethod } from '../data/codexData';
import { DOWNLOAD_TRANSLATIONS } from '../i18n/downloadTranslations';
import { ECOSYSTEM_TRANSLATIONS } from '../i18n/ecosystemTranslations';
import { validateEnterpriseInquiry } from '../utils/codexState';
import {
  createEnterpriseInquiryRecord,
  EnterpriseInquiryRecord,
  loadEnterpriseInquiryFromStorage,
  loadWaitlistFromStorage,
  removeWaitlistEntry,
  saveEnterpriseInquiryToStorage,
  saveWaitlistToStorage,
  upsertWaitlistEntry,
  WaitlistRegistry,
} from '../utils/commercialState';
import {
  DESKTOP_OS_ORDER,
  DOWNLOAD_ARTIFACTS,
  DownloadArtifact,
  getArtifactsForOs,
  isArtifactComingSoon,
  isOsComingSoon,
  PlatformOsId,
  resolveArtifact,
  triggerDirectArtifactDownload,
} from '../utils/platformDetection';
import { MiniProgramChannelId, MiniProgramQrCard } from './MiniProgramQrCard';

export type DownloadPlatformTab =
  | 'macos'
  | 'windows'
  | 'harmonyos'
  | 'linux'
  | 'mobile'
  | 'cli'
  | 'ide'
  | 'enterprise';

export function mapOsToModalTab(os: PlatformOsId): DownloadPlatformTab {
  switch (os) {
    case 'macos':
      return 'macos';
    case 'windows':
      return 'windows';
    case 'harmonyos_pc':
    case 'harmonyos_mobile':
      return 'harmonyos';
    case 'linux':
      return 'linux';
    case 'ios':
    case 'android':
    case 'miniprogram':
      return 'mobile';
  }
}

interface DownloadModalProps {
  open: boolean;
  initialTab?: DownloadPlatformTab;
  selectedArtifact?: DownloadArtifact | null;
  autoStartDownload?: boolean;
  onClose: () => void;
}

export function DownloadModal({
  open,
  initialTab = 'macos',
  selectedArtifact = null,
  autoStartDownload = false,
  onClose,
}: DownloadModalProps) {
  const { locale, t, detectedPlatform, oemConfig, localizeBrandData, formatBrandText } =
    usePreferences();
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);

  const [platform, setPlatform] = useState<DownloadPlatformTab>(initialTab);
  const [activeArtifact, setActiveArtifact] = useState<DownloadArtifact>(() =>
    selectedArtifact ?? resolveArtifact(detectedPlatform.os, detectedPlatform.arch),
  );
  const [cliMethod, setCliMethod] = useState<InstallMethod>('npm');
  const [copied, setCopied] = useState(false);
  const [copiedIdeName, setCopiedIdeName] = useState<string | null>(null);
  const [startedArtifact, setStartedArtifact] = useState<DownloadArtifact | null>(null);
  const [manifestSaved, setManifestSaved] = useState(false);
  const [enterpriseEmail, setEnterpriseEmail] = useState('');
  const [enterpriseTeamSize, setEnterpriseTeamSize] = useState(eco.enterpriseModal.teamSizes[1]);
  const [enterpriseNotes, setEnterpriseNotes] = useState('');
  const [enterpriseError, setEnterpriseError] = useState<string | null>(null);
  const [enterpriseRecord, setEnterpriseRecord] = useState<EnterpriseInquiryRecord | null>(() =>
    loadEnterpriseInquiryFromStorage(),
  );
  const [copiedTicket, setCopiedTicket] = useState(false);

  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [waitlistSubscribedByOs, setWaitlistSubscribedByOs] = useState<WaitlistRegistry>(() =>
    loadWaitlistFromStorage(),
  );

  const comingSoonPlatforms = oemConfig.comingSoonPlatforms;

  const defaultArtifactForTab = (tab: DownloadPlatformTab): DownloadArtifact => {
    switch (tab) {
      case 'macos':
        return resolveArtifact('macos', detectedPlatform.os === 'macos' ? detectedPlatform.arch : undefined);
      case 'windows':
        return resolveArtifact('windows', detectedPlatform.os === 'windows' ? detectedPlatform.arch : undefined);
      case 'harmonyos':
        return resolveArtifact(
          detectedPlatform.os === 'harmonyos_mobile' ? 'harmonyos_mobile' : 'harmonyos_pc',
        );
      case 'linux':
        return resolveArtifact('linux', detectedPlatform.os === 'linux' ? detectedPlatform.arch : undefined);
      case 'mobile':
        if (detectedPlatform.os === 'android' || detectedPlatform.os === 'ios' || detectedPlatform.os === 'miniprogram') {
          return resolveArtifact(detectedPlatform.os, detectedPlatform.arch);
        }
        return resolveArtifact('ios');
      default:
        return resolveArtifact(detectedPlatform.os, detectedPlatform.arch);
    }
  };

  useEffect(() => {
    setEnterpriseTeamSize(eco.enterpriseModal.teamSizes[1]);
  }, [eco.enterpriseModal.teamSizes]);

  useEffect(() => {
    if (!open) return;

    if (selectedArtifact) {
      setPlatform(mapOsToModalTab(selectedArtifact.os));
      setActiveArtifact(selectedArtifact);
      setStartedArtifact(
        autoStartDownload && !isArtifactComingSoon(selectedArtifact, comingSoonPlatforms)
          ? selectedArtifact
          : null,
      );
    } else {
      setPlatform(initialTab);
      setActiveArtifact(defaultArtifactForTab(initialTab));
      setStartedArtifact(null);
    }
    setManifestSaved(false);
    setEnterpriseError(null);
    setWaitlistError(null);
    setCopiedTicket(false);
  }, [open, initialTab, selectedArtifact, autoStartDownload, comingSoonPlatforms]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const tabArtifacts = useMemo<DownloadArtifact[]>(() => {
    switch (platform) {
      case 'macos':
        return getArtifactsForOs('macos');
      case 'windows':
        return getArtifactsForOs('windows');
      case 'harmonyos':
        return [...getArtifactsForOs('harmonyos_pc'), ...getArtifactsForOs('harmonyos_mobile')];
      case 'linux':
        return getArtifactsForOs('linux');
      case 'mobile':
        return DOWNLOAD_ARTIFACTS.filter((a) => a.group === 'mobile' && a.os !== 'harmonyos_mobile');
      default:
        return [];
    }
  }, [platform]);

  if (!open) return null;

  const handleSelectTab = (nextTab: DownloadPlatformTab) => {
    setPlatform(nextTab);
    setStartedArtifact(null);
    setManifestSaved(false);
    if (nextTab === 'macos' || nextTab === 'windows' || nextTab === 'harmonyos' || nextTab === 'linux' || nextTab === 'mobile') {
      setActiveArtifact(defaultArtifactForTab(nextTab));
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveManifest = (artifact: DownloadArtifact) => {
    try {
      const content = [
        `# ${oemConfig.brandName} Verified Release Manifest`,
        `Package: ${formatBrandText(artifact.pkgName)}`,
        `OS: ${artifact.os}`,
        `Architecture: ${artifact.arch}`,
        `Format: ${artifact.format}`,
        `SHA-256: ${artifact.sha256}`,
      ].join('\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${artifact.pkgName}.sha256.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setManifestSaved(true);
      window.setTimeout(() => setManifestSaved(false), 2000);
    } catch {
      // Ignore in restricted sandbox
    }
  };

  const handleEnterpriseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateEnterpriseInquiry({
      email: enterpriseEmail,
      teamSize: enterpriseTeamSize,
      notes: enterpriseNotes,
    });
    if (result === 'empty_email') {
      setEnterpriseError(eco.enterpriseModal.emptyEmailError);
      return;
    }
    if (result === 'invalid_email') {
      setEnterpriseError(eco.enterpriseModal.invalidEmailError);
      return;
    }
    setEnterpriseError(null);
    const created = createEnterpriseInquiryRecord({
      email: enterpriseEmail,
      teamSize: enterpriseTeamSize,
      notes: enterpriseNotes,
    });
    saveEnterpriseInquiryToStorage(created);
    setEnterpriseRecord(created);
  };

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateEnterpriseInquiry({
      email: waitlistEmail,
      teamSize: '1',
      notes: '',
    });
    if (result === 'empty_email') {
      setWaitlistError(dl.comingSoon.emptyEmailError);
      return;
    }
    if (result === 'invalid_email') {
      setWaitlistError(dl.comingSoon.invalidEmailError);
      return;
    }
    setWaitlistError(null);
    setWaitlistSubscribedByOs((prev) => {
      const next = upsertWaitlistEntry(prev, activeArtifact.os, waitlistEmail);
      saveWaitlistToStorage(next);
      return next;
    });
  };

  const tabIcons: Record<DownloadPlatformTab, React.ReactNode> = {
    macos: <Laptop className="w-3.5 h-3.5 shrink-0" />,
    windows: <Laptop className="w-3.5 h-3.5 shrink-0" />,
    harmonyos: <Cpu className="w-3.5 h-3.5 shrink-0" />,
    linux: <Terminal className="w-3.5 h-3.5 shrink-0" />,
    mobile: <Smartphone className="w-3.5 h-3.5 shrink-0" />,
    cli: <Terminal className="w-3.5 h-3.5 shrink-0" />,
    ide: <Code2 className="w-3.5 h-3.5 shrink-0" />,
    enterprise: <Building2 className="w-3.5 h-3.5 shrink-0" />,
  };

  const modalTabs: { id: DownloadPlatformTab; label: string }[] = [
    t.modal.tabs[0], // macos
    t.modal.tabs[1], // windows
    { id: 'harmonyos', label: dl.modalOsTabs.harmonyos },
    { id: 'linux', label: dl.modalOsTabs.linux },
    { id: 'mobile', label: eco.mobileModal.tabLabel },
    t.modal.tabs[2], // cli
    t.modal.tabs[3], // ide
    { id: 'enterprise', label: eco.enterpriseModal.tabLabel },
  ];

  const isOsTab =
    platform === 'macos' ||
    platform === 'windows' ||
    platform === 'harmonyos' ||
    platform === 'linux' ||
    platform === 'mobile';

  const currentTabSummary = (() => {
    switch (platform) {
      case 'macos':
        return {
          title: t.modal.macos.title,
          desc: t.modal.macos.desc,
          copyCmd: `brew install --cask ${oemConfig.cliCommand}`,
          copyLabel: `brew install --cask ${oemConfig.cliCommand}`,
        };
      case 'windows':
        return {
          title: t.modal.windows.title,
          desc: t.modal.windows.desc,
          copyCmd: formatBrandText(INSTALL_COMMANDS.powershell.command),
          copyLabel: t.modal.windows.copyBtn,
        };
      case 'harmonyos':
        return {
          title: dl.modalHarmony.title,
          desc: dl.modalHarmony.desc,
          copyCmd: `ohpm install @${oemConfig.cliCommand}/companion`,
          copyLabel: `ohpm install @${oemConfig.cliCommand}/companion`,
        };
      case 'linux':
        return {
          title: dl.modalLinux.title,
          desc: dl.modalLinux.desc,
          copyCmd: `curl -fsSL https://${oemConfig.websiteDomain}/install.sh | sh`,
          copyLabel: `curl -fsSL ${oemConfig.websiteDomain}/install.sh`,
        };
      case 'mobile':
      default:
        return {
          title: eco.mobileModal.title,
          desc: eco.mobileModal.desc,
          copyCmd: `https://${oemConfig.websiteDomain}/mobile`,
          copyLabel: copied ? eco.mobileModal.copiedPair : eco.mobileModal.copyPairBtn,
        };
    }
  })();

  const activeCopy = dl.artifactLabels[activeArtifact.id];
  const isActiveComingSoon = isArtifactComingSoon(activeArtifact, comingSoonPlatforms);
  const subscribedEmailForOs = waitlistSubscribedByOs[activeArtifact.os];
  const availableDesktopAlternatives = DESKTOP_OS_ORDER.filter(
    (os) => os !== activeArtifact.os && !isOsComingSoon(os, comingSoonPlatforms),
  );

  const isTabFullyComingSoon = (tabId: DownloadPlatformTab): boolean => {
    switch (tabId) {
      case 'macos':
        return isOsComingSoon('macos', comingSoonPlatforms);
      case 'windows':
        return isOsComingSoon('windows', comingSoonPlatforms);
      case 'harmonyos':
        return (
          isOsComingSoon('harmonyos_pc', comingSoonPlatforms) &&
          isOsComingSoon('harmonyos_mobile', comingSoonPlatforms)
        );
      case 'linux':
        return isOsComingSoon('linux', comingSoonPlatforms);
      case 'mobile':
        return (
          isOsComingSoon('ios', comingSoonPlatforms) &&
          isOsComingSoon('android', comingSoonPlatforms) &&
          isOsComingSoon('miniprogram', comingSoonPlatforms)
        );
      default:
        return false;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B18]/65 dark:bg-[#020611]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0D1A30] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_32px_90px_-20px_rgba(2,6,17,0.58)] dark:shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-[#F3F7FF] dark:bg-[#122241] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0">
          <div>
            <h2
              id="download-modal-title"
              className="text-base font-semibold text-[#0B1B36] dark:text-white"
            >
              {t.modal.title}
            </h2>
            <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
              {t.modal.subtitle} · {dl.detectedPrefix}: {dl.osRows[detectedPlatform.os].shortName} (
              {detectedPlatform.arch.toUpperCase()})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.closeAria}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#4B6488] hover:text-[#0B1B36] bg-white hover:bg-[#E4EEFE] dark:bg-[#172B52] dark:text-[#93ACD3] dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto codex-scroll">
          {/* Platform Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-xl bg-[#EEF4FF] dark:bg-[#142647]">
            {modalTabs.map((tab) => {
              const isDetectedTab = mapOsToModalTab(detectedPlatform.os) === tab.id;
              const tabComingSoon = isTabFullyComingSoon(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`modal-tab-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    platform === tab.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                  }`}
                >
                  {tabIcons[tab.id]}
                  <span>{tab.label}</span>
                  {tabComingSoon ? (
                    <Clock
                      className={`w-3 h-3 shrink-0 ${
                        platform === tab.id
                          ? 'text-[#BAE6FD]'
                          : 'text-[#B45309] dark:text-[#FBBF24]'
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    isDetectedTab &&
                    platform !== tab.id && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#2563EB] dark:bg-[#38BDF8] shrink-0"
                        aria-hidden="true"
                      />
                    )
                  )}
                </button>
              );
            })}
          </div>

          {isOsTab && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F3F7FF] dark:bg-[#122241] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-semibold text-[#0B1B36] dark:text-white">
                    {currentTabSummary.title}
                  </p>
                  {isActiveComingSoon && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{dl.comingSoon.badgeLabel}</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                  {currentTabSummary.desc}
                </p>
                {platform === 'linux' && (
                  <p className="mt-2 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8]">
                    {dl.modalLinux.storeNotice}
                  </p>
                )}
              </div>

              {/* CPU Architecture & Format Selector */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                  {dl.archSelectLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {tabArtifacts.map((artifact) => {
                    const isSelected = activeArtifact.id === artifact.id;
                    const artifactComingSoon = isArtifactComingSoon(artifact, comingSoonPlatforms);
                    const isMatchedDevice =
                      !artifactComingSoon &&
                      detectedPlatform.os === artifact.os &&
                      detectedPlatform.arch === artifact.arch;
                    const artifactText = dl.artifactLabels[artifact.id];
                    return (
                      <button
                        key={artifact.id}
                        type="button"
                        data-testid={`modal-artifact-${artifact.id}`}
                        onClick={() => {
                          setActiveArtifact(artifact);
                          setStartedArtifact(null);
                          setWaitlistError(null);
                        }}
                        aria-pressed={isSelected}
                        className={`text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#EEF4FF] hover:bg-[#DFEAFE] text-[#0B1B36] dark:bg-[#142647] dark:hover:bg-[#1B335E] dark:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold truncate">
                            {artifactText?.label ?? formatBrandText(artifact.pkgName)}
                          </span>
                          {artifactComingSoon ? (
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-medium shrink-0 ${
                                isSelected
                                  ? 'text-[#FDE68A]'
                                  : 'text-[#B45309] dark:text-[#FBBF24]'
                              }`}
                            >
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{dl.comingSoon.shortTag}</span>
                            </span>
                          ) : (
                            isMatchedDevice && (
                              <span
                                className={`text-[10px] font-medium shrink-0 ${
                                  isSelected ? 'text-[#BAE6FD]' : 'text-[#2563EB] dark:text-[#38BDF8]'
                                }`}
                              >
                                {dl.currentDeviceTag}
                              </span>
                            )
                          )}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center justify-between gap-2 text-[11px] ${
                            isSelected ? 'text-white/80' : 'text-[#4B6488] dark:text-[#93ACD3]'
                          }`}
                        >
                          <span>{artifactText?.sublabel ?? artifact.format}</span>
                          {artifact.deliveryType === 'qr' && !artifactComingSoon && (
                            <span className="font-mono shrink-0">
                              {dl.miniProgramQr.instantBadge}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {isActiveComingSoon ? (
                <div
                  data-testid="modal-coming-soon-panel"
                  className="rounded-xl bg-[#FFFBEB] dark:bg-[#161F33] border border-[#F59E0B]/25 dark:border-[#FBBF24]/20 p-4 space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1B36] dark:text-white">
                      <Clock className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                      <span>
                        {dl.comingSoon.panelTitleTemplate.replace(
                          '{os}',
                          dl.osRows[activeArtifact.os].shortName,
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                      {dl.comingSoon.panelDescTemplate.replace(
                        '{pkg}',
                        formatBrandText(activeArtifact.pkgName),
                      )}
                    </p>
                    <p className="text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                      {dl.comingSoon.roadmapNote}
                    </p>
                  </div>

                  {subscribedEmailForOs ? (
                    <div
                      data-testid="waitlist-success-card"
                      className="rounded-xl bg-white dark:bg-[#101C33] p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1B36] dark:text-white">
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                        <span>
                          {dl.comingSoon.waitlistSuccessTitleTemplate
                            .replace('{email}', subscribedEmailForOs)
                            .replace('{os}', dl.osRows[activeArtifact.os].shortName)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                        {dl.comingSoon.waitlistSuccessDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setWaitlistSubscribedByOs((prev) => {
                            const next = removeWaitlistEntry(prev, activeArtifact.os);
                            saveWaitlistToStorage(next);
                            return next;
                          });
                        }}
                        className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-[#EEF4FF] hover:bg-[#DCE8FE] dark:bg-[#19305A] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
                      >
                        {dl.comingSoon.waitlistAnotherBtn}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleWaitlistSubmit} noValidate className="space-y-2">
                      <label
                        htmlFor="waitlist-email-input"
                        className="block text-xs font-medium text-[#0B1B36] dark:text-[#CFE1FF]"
                      >
                        {dl.comingSoon.waitlistLabel}
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id="waitlist-email-input"
                          data-testid="waitlist-email-input"
                          type="email"
                          value={waitlistEmail}
                          onChange={(e) => {
                            setWaitlistEmail(e.target.value);
                            if (waitlistError) setWaitlistError(null);
                          }}
                          placeholder={dl.comingSoon.waitlistPlaceholder}
                          className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0D1A30] border border-[#0B1B36]/10 dark:border-white/10 text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                        />
                        <button
                          type="submit"
                          data-testid="waitlist-submit-btn"
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Bell className="w-3.5 h-3.5 shrink-0" />
                          <span>{dl.comingSoon.waitlistSubmitBtn}</span>
                        </button>
                      </div>
                      {waitlistError && (
                        <p
                          role="alert"
                          data-testid="waitlist-error-alert"
                          className="text-xs text-rose-600 dark:text-rose-400 font-medium"
                        >
                          {waitlistError}
                        </p>
                      )}
                    </form>
                  )}

                  {/* Quick Switch to Available Alternatives */}
                  <div className="pt-2 border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] space-y-2">
                    <p className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                      {dl.comingSoon.availableAltHeading}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {availableDesktopAlternatives.map((altOs) => (
                        <button
                          key={altOs}
                          type="button"
                          onClick={() => handleSelectTab(mapOsToModalTab(altOs))}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
                        >
                          <span>{dl.osRows[altOs].shortName}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleSelectTab('cli')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium bg-[#E1ECFE] hover:bg-[#D3E3FD] dark:bg-[#1A3361] dark:hover:bg-[#23437D] text-[#1D4ED8] dark:text-[#BAE6FD] transition-colors cursor-pointer"
                      >
                        <Terminal className="w-3 h-3 shrink-0" />
                        <span>{dl.comingSoon.switchToCliBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : activeArtifact.deliveryType === 'qr' ? (
                <MiniProgramQrCard
                  variant="full"
                  activeId={activeArtifact.id as MiniProgramChannelId}
                  onSelectId={(nextId) => {
                    const matched = tabArtifacts.find((item) => item.id === nextId);
                    if (matched) setActiveArtifact(matched);
                  }}
                  showChannelTabs={false}
                  testId="modal-miniprogram-qr"
                />
              ) : (
                <>
                  {/* Primary Download + CLI Copy + Checksum Action */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      data-testid="modal-download-primary-btn"
                      onClick={() => {
                        const started = triggerDirectArtifactDownload(activeArtifact, {
                          comingSoonPlatforms,
                          brandName: oemConfig.brandName,
                          websiteDomain: oemConfig.websiteDomain,
                        });
                        if (started) {
                          setStartedArtifact(activeArtifact);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>
                        {activeCopy?.label ?? formatBrandText(activeArtifact.pkgName)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(currentTabSummary.copyCmd)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-mono bg-[#EEF4FF] hover:bg-[#DCE8FE] text-[#0B1B36] dark:bg-[#142647] dark:hover:bg-[#1B335E] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate max-w-[220px]">{currentTabSummary.copyLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveManifest(activeArtifact)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium bg-[#EEF4FF] hover:bg-[#DCE8FE] text-[#0B1B36] dark:bg-[#142647] dark:hover:bg-[#1B335E] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileCheck2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                      <span>{manifestSaved ? t.common.copied : dl.saveReceiptBtn}</span>
                    </button>
                  </div>

                  {/* SHA-256 Digest Strip */}
                  <div className="rounded-xl bg-[#F3F7FF] dark:bg-[#122241] px-3.5 py-2.5 flex items-center justify-between gap-3 text-[11px]">
                    <span className="font-semibold text-[#4B6488] dark:text-[#93ACD3] shrink-0">
                      {dl.shaLabel}
                    </span>
                    <span className="font-mono text-[#0B1B36] dark:text-[#CFE1FF] truncate">
                      {activeArtifact.sha256}
                    </span>
                  </div>

                  {startedArtifact && (
                    <div
                      data-testid="modal-download-ready"
                      className="rounded-xl bg-[#E1ECFE] dark:bg-[#142A52] px-4 py-3 flex items-center gap-2.5 text-xs text-[#1E3A8A] dark:text-[#BAE6FD] font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                      <span>
                        {dl.packageReadyText.replace('{pkg}', formatBrandText(startedArtifact.pkgName))}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {platform === 'cli' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['npm', 'brew', 'curl', 'powershell'] as InstallMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCliMethod(m)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      cliMethod === m
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#EEF4FF] text-[#4B6488] hover:text-[#0B1B36] dark:bg-[#142647] dark:text-[#93ACD3] dark:hover:text-white'
                    }`}
                  >
                    {INSTALL_COMMANDS[m].label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#071226] text-[#EFF6FF] px-4 py-3 font-mono text-xs overflow-x-auto">
                <span className="truncate">$ {formatBrandText(INSTALL_COMMANDS[cliMethod].command)}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(formatBrandText(INSTALL_COMMANDS[cliMethod].command))}
                  aria-label={t.modal.cli.copyAria}
                  className="shrink-0 inline-flex items-center gap-1 text-[#93ACD3] hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span className="font-sans">{copied ? t.common.copied : t.common.copy}</span>
                </button>
              </div>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                {t.surfaces.cliMockup.noteOverrides[cliMethod]}
              </p>
            </div>
          )}

          {platform === 'ide' && (
            <div className="space-y-2.5">
              {[
                { name: 'Visual Studio Code', cmd: `code --install-extension ${oemConfig.cliCommand}.${oemConfig.cliCommand}` },
                { name: 'Cursor', cmd: `cursor --install-extension ${oemConfig.cliCommand}.${oemConfig.cliCommand}` },
                { name: t.modal.ide.jetbrainsName, cmd: t.modal.ide.jetbrainsCmd },
              ].map((ide) => {
                const isRowCopied = copiedIdeName === ide.name;
                return (
                  <div
                    key={ide.name}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F3F7FF] dark:bg-[#122241]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                        {ide.name}
                      </p>
                      <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate">
                        {ide.cmd}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleCopy(ide.cmd);
                        setCopiedIdeName(ide.name);
                        window.setTimeout(
                          () => setCopiedIdeName((prev) => (prev === ide.name ? null : prev)),
                          1800,
                        );
                      }}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
                    >
                      {isRowCopied ? (
                        <Check className="w-3.5 h-3.5 text-[#BAE6FD]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{isRowCopied ? t.common.copied : t.common.copy}</span>
                    </button>
                  </div>
                );
              })}
              {copied && (
                <p className="text-xs text-[#2563EB] dark:text-[#38BDF8] font-medium">
                  {t.modal.ide.copiedToast}
                </p>
              )}
            </div>
          )}

          {platform === 'enterprise' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F3F7FF] dark:bg-[#122241] p-4">
                <p className="text-sm font-semibold text-[#0B1B36] dark:text-white mb-1">
                  {eco.enterpriseModal.title}
                </p>
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                  {eco.enterpriseModal.desc}
                </p>
              </div>

              {enterpriseRecord ? (
                <div
                  data-testid="enterprise-inquiry-success"
                  className="rounded-xl bg-[#EAF1FF] dark:bg-[#142647] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1B36] dark:text-white">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                      <span>
                        {eco.enterpriseModal.successTitle.replace('{email}', enterpriseRecord.email)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(enterpriseRecord.ticketId);
                        } catch {
                          // Clipboard fallback
                        }
                        setCopiedTicket(true);
                        window.setTimeout(() => setCopiedTicket(false), 1600);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0D1A33] text-[11px] font-mono text-[#1D4ED8] dark:text-[#7DD3FC] cursor-pointer"
                    >
                      <span>{enterpriseRecord.ticketId}</span>
                      {copiedTicket ? (
                        <Check className="w-3 h-3 shrink-0" />
                      ) : (
                        <Copy className="w-3 h-3 shrink-0" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                    {eco.enterpriseModal.successDesc.replace('{teamSize}', enterpriseRecord.teamSize)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      saveEnterpriseInquiryToStorage(null);
                      setEnterpriseRecord(null);
                      setEnterpriseEmail('');
                      setEnterpriseNotes('');
                    }}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#1B335E] text-[#0B1B36] dark:text-white hover:bg-[#DCE8FE] transition-colors cursor-pointer"
                  >
                    {eco.enterpriseModal.sendAnotherBtn}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnterpriseSubmit} noValidate className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="enterprise-email-input"
                        className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-1.5"
                      >
                        {eco.enterpriseModal.emailLabel}
                      </label>
                      <input
                        id="enterprise-email-input"
                        type="email"
                        value={enterpriseEmail}
                        onChange={(e) => {
                          setEnterpriseEmail(e.target.value);
                          if (enterpriseError) setEnterpriseError(null);
                        }}
                        placeholder={eco.enterpriseModal.emailPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enterprise-team-select"
                        className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-1.5"
                      >
                        {eco.enterpriseModal.teamSizeLabel}
                      </label>
                      <select
                        id="enterprise-team-select"
                        value={enterpriseTeamSize}
                        onChange={(e) => setEnterpriseTeamSize(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                      >
                        {eco.enterpriseModal.teamSizes.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enterprise-notes-input"
                      className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-1.5"
                    >
                      {eco.enterpriseModal.notesLabel}
                    </label>
                    <input
                      id="enterprise-notes-input"
                      type="text"
                      value={enterpriseNotes}
                      onChange={(e) => setEnterpriseNotes(e.target.value)}
                      placeholder={eco.enterpriseModal.notesPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                    />
                  </div>

                  {enterpriseError && (
                    <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                      {enterpriseError}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {eco.enterpriseModal.submitBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
