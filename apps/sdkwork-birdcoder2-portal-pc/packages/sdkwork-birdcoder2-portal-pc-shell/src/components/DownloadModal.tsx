import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Laptop,
  Monitor,
  QrCode,
  Smartphone,
  Tablet,
  Terminal,
  X,
} from 'lucide-react';
import {
  buildQrSvgData,
  DOWNLOAD_TRANSLATIONS,
  ECOSYSTEM_TRANSLATIONS,
  MiniProgramQrCard,
  useDownloadCatalog,
  usePreferences,
  useRuntime,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  createEnterpriseInquiryRecord,
  DESKTOP_OS_ORDER,
  DownloadArtifact,
  DownloadPlatformTab,
  EnterpriseInquiryRecord,
  filterArtifactsByDeviceForm,
  getArtifactsForOs,
  getFirstAvailableOs,
  INSTALL_COMMANDS,
  InstallMethod,
  isArtifactComingSoon,
  isOsComingSoon,
  loadEnterpriseInquiryFromStorage,
  loadWaitlistFromStorage,
  PlatformOsId,
  resolveArtifact,
  saveEnterpriseInquiryToStorage,
  saveWaitlistToStorage,
  triggerDirectArtifactDownload,
  upsertWaitlistEntry,
  WaitlistRegistry,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface DownloadModalProps {
  open: boolean;
  initialTab: DownloadPlatformTab;
  selectedArtifact?: DownloadArtifact | null;
  onClose: () => void;
}

export function DownloadModal({
  open,
  initialTab,
  selectedArtifact,
  onClose,
}: DownloadModalProps) {
  const { locale, oemConfig, detectedPlatform, localizeBrandData, formatBrandText, t } =
    usePreferences();
  const { enqueueBackgroundJob } = useRuntime();
  const catalog = useDownloadCatalog();

  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);

  const [activeTab, setActiveTab] = useState<DownloadPlatformTab>(initialTab);
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null);
  const [cliMethod, setCliMethod] = useState<InstallMethod>('npm');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [preparedPkg, setPreparedPkg] = useState<string | null>(null);
  const [harmonyVariant, setHarmonyVariant] = useState<'harmonyos_pc' | 'harmonyos_mobile'>(
    detectedPlatform.os === 'harmonyos_mobile' ? 'harmonyos_mobile' : 'harmonyos_pc',
  );
  const [mobileChannel, setMobileChannel] = useState<
    'ios' | 'android' | 'harmonyos_mobile' | 'miniprogram'
  >('ios');
  const [mobileDeviceFilter, setMobileDeviceFilter] = useState<'all' | 'phone' | 'tablet'>('all');

  const [waitlistRegistry, setWaitlistRegistry] = useState<WaitlistRegistry>(() =>
    loadWaitlistFromStorage(),
  );
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const [enterpriseEmail, setEnterpriseEmail] = useState('');
  const [enterpriseTeamSize, setEnterpriseTeamSize] = useState(
    eco.enterpriseModal.teamSizes[1] ?? eco.enterpriseModal.teamSizes[0],
  );
  const [enterpriseNotes, setEnterpriseNotes] = useState('');
  const [enterpriseError, setEnterpriseError] = useState<string | null>(null);
  const [enterpriseReceipt, setEnterpriseReceipt] = useState<EnterpriseInquiryRecord | null>(() =>
    loadEnterpriseInquiryFromStorage(),
  );

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setPreparedPkg(null);
    setMobileDeviceFilter('all');
    if (selectedArtifact) {
      setSelectedArtifactId(selectedArtifact.id);
      if (selectedArtifact.os === 'harmonyos_mobile') {
        setHarmonyVariant('harmonyos_mobile');
        setMobileChannel('harmonyos_mobile');
      } else if (selectedArtifact.os === 'harmonyos_pc') {
        setHarmonyVariant('harmonyos_pc');
      } else if (
        selectedArtifact.os === 'ios' ||
        selectedArtifact.os === 'android' ||
        selectedArtifact.os === 'miniprogram'
      ) {
        setMobileChannel(selectedArtifact.os);
      }
    } else {
      setSelectedArtifactId(null);
      if (detectedPlatform.os === 'android' || detectedPlatform.os === 'ios' || detectedPlatform.os === 'harmonyos_mobile') {
        setMobileChannel(detectedPlatform.os);
      }
    }
  }, [open, initialTab, selectedArtifact, detectedPlatform.os]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const comingSoonPlatforms = oemConfig.comingSoonPlatforms;

  const activeOsForTab: PlatformOsId | null = (() => {
    switch (activeTab) {
      case 'macos':
        return 'macos';
      case 'windows':
        return 'windows';
      case 'harmonyos':
        return harmonyVariant;
      case 'linux':
        return 'linux';
      case 'mobile':
        return mobileChannel;
      default:
        return null;
    }
  })();

  const rawTabArtifacts = activeOsForTab ? getArtifactsForOs(catalog, activeOsForTab) : [];
  const visibleTabArtifacts =
    activeTab === 'mobile' && (activeOsForTab === 'ios' || activeOsForTab === 'android')
      ? filterArtifactsByDeviceForm(rawTabArtifacts, mobileDeviceFilter)
      : rawTabArtifacts;

  const resolvedTabArtifact: DownloadArtifact | null = activeOsForTab
    ? visibleTabArtifacts.find((item) => item.id === selectedArtifactId) ??
      rawTabArtifacts.find((item) => item.id === selectedArtifactId) ??
      (visibleTabArtifacts[0] ??
        resolveArtifact(catalog, activeOsForTab, detectedPlatform.arch))
    : null;

  const activeQrUrl = useMemo(() => {
    if (!resolvedTabArtifact?.qrUrl) return null;
    return resolvedTabArtifact.qrUrl.replace('birdcoder.dev', oemConfig.websiteDomain);
  }, [resolvedTabArtifact?.qrUrl, oemConfig.websiteDomain]);

  const qrMatrix = useMemo(
    () => (activeQrUrl ? buildQrSvgData(activeQrUrl, 2) : null),
    [activeQrUrl],
  );

  if (!open) return null;

  const isCurrentOsComingSoon = activeOsForTab
    ? isOsComingSoon(activeOsForTab, comingSoonPlatforms)
    : false;

  const fallbackAvailableDesktopOs = getFirstAvailableOs(comingSoonPlatforms, 'desktop');

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleDirectDownload = (artifact: DownloadArtifact) => {
    if (isArtifactComingSoon(artifact, comingSoonPlatforms)) return;
    const started = triggerDirectArtifactDownload(artifact, {
      comingSoonPlatforms,
      brandName: oemConfig.brandName,
      websiteDomain: oemConfig.websiteDomain,
    });
    if (!started) return;
    enqueueBackgroundJob(formatBrandText(artifact.pkgName), 'download');
    setPreparedPkg(formatBrandText(artifact.pkgName));
  };

  const handleWaitlistSubmit = (e: React.FormEvent, os: PlatformOsId) => {
    e.preventDefault();
    const cleaned = waitlistEmail.trim();
    if (!cleaned) {
      setWaitlistError(dl.comingSoon.emptyEmailError);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setWaitlistError(dl.comingSoon.invalidEmailError);
      return;
    }
    setWaitlistError(null);
    const updated = upsertWaitlistEntry(waitlistRegistry, os, cleaned);
    setWaitlistRegistry(updated);
    saveWaitlistToStorage(updated);
  };

  const handleEnterpriseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = enterpriseEmail.trim();
    if (!cleaned) {
      setEnterpriseError(eco.enterpriseModal.emptyEmailError);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEnterpriseError(eco.enterpriseModal.invalidEmailError);
      return;
    }
    setEnterpriseError(null);
    const record = createEnterpriseInquiryRecord({
      email: cleaned,
      teamSize: enterpriseTeamSize,
      notes: enterpriseNotes,
    });
    setEnterpriseReceipt(record);
    saveEnterpriseInquiryToStorage(record);
  };

  const tabs: { id: DownloadPlatformTab; label: string; icon: React.ReactNode }[] = [
    { id: 'macos', label: 'macOS', icon: <Laptop className="w-3.5 h-3.5" /> },
    { id: 'windows', label: 'Windows', icon: <Monitor className="w-3.5 h-3.5" /> },
    { id: 'harmonyos', label: dl.modalOsTabs.harmonyos, icon: <Smartphone className="w-3.5 h-3.5" /> },
    { id: 'linux', label: dl.modalOsTabs.linux, icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'mobile', label: eco.mobileModal.tabLabel, icon: <Smartphone className="w-3.5 h-3.5" /> },
    { id: 'cli', label: 'CLI', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'ide', label: 'IDE', icon: <Laptop className="w-3.5 h-3.5" /> },
    { id: 'enterprise', label: eco.enterpriseModal.tabLabel, icon: <Building2 className="w-3.5 h-3.5" /> },
  ];

  const getDeviceFormBadge = (artifact: DownloadArtifact): string => {
    if (artifact.deviceForm === 'tablet') return dl.deviceFormBadges.tablet;
    if (artifact.deviceForm === 'phone') return dl.deviceFormBadges.phone;
    return dl.deviceFormBadges.all;
  };

  const renderComingSoonWaitlist = (os: PlatformOsId, pkgName: string) => {
    const subscribedEmail = waitlistRegistry[os];
    const osShort = dl.osRows[os].shortName;
    const plannedArtifacts = getArtifactsForOs(catalog, os);

    return (
      <div
        data-testid={`coming-soon-panel-${os}`}
        className="rounded-2xl bg-[#FFFBEB] dark:bg-[#191E33] ring-1 ring-[#F59E0B]/30 p-5 space-y-4"
      >
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#2E2514] text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
            <Clock className="w-3 h-3" />
            <span>{dl.comingSoon.badgeLabel}</span>
          </span>
          <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white">
            {dl.comingSoon.panelTitleTemplate.replace('{os}', osShort)}
          </h3>
          <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
            {dl.comingSoon.panelDescTemplate.replace('{pkg}', formatBrandText(pkgName))}
          </p>
        </div>

        {plannedArtifacts.length > 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {plannedArtifacts.map((item) => {
              const copy = dl.artifactLabels[item.id];
              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-white/80 dark:bg-[#0E1B34] px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#0B1B36] dark:text-white truncate">
                      {copy?.label ?? item.pkgName}
                    </p>
                    <p className="text-[10.5px] text-[#4B6488] dark:text-[#93ACD3] truncate">
                      {copy?.sublabel ?? item.format}
                    </p>
                  </div>
                  <span className="text-[10px] font-medium text-[#B45309] dark:text-[#FBBF24] shrink-0">
                    {getDeviceFormBadge(item)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {subscribedEmail ? (
          <div className="rounded-xl bg-white dark:bg-[#0E1B34] p-4 space-y-2">
            <p className="text-xs font-semibold text-[#059669] dark:text-[#34D399] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {dl.comingSoon.waitlistSuccessTitleTemplate
                  .replace('{email}', subscribedEmail)
                  .replace('{os}', osShort)}
              </span>
            </p>
            <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
              {dl.comingSoon.waitlistSuccessDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                const next = { ...waitlistRegistry };
                delete next[os];
                setWaitlistRegistry(next);
                saveWaitlistToStorage(next);
              }}
              className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              {dl.comingSoon.waitlistAnotherBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => handleWaitlistSubmit(e, os)} className="space-y-2">
            <label className="block text-[11px] font-medium text-[#0B1B36] dark:text-[#CFE1FF]">
              {dl.comingSoon.waitlistLabel}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                placeholder={dl.comingSoon.waitlistPlaceholder}
                className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#0D1A33] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                {dl.comingSoon.waitlistSubmitBtn}
              </button>
            </div>
            {waitlistError && (
              <p className="text-[11px] text-[#DC2626] dark:text-[#F87171]">{waitlistError}</p>
            )}
          </form>
        )}

        <div className="pt-2 border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
            {dl.comingSoon.availableAltHeading}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {fallbackAvailableDesktopOs && (
              <button
                type="button"
                onClick={() =>
                  setActiveTab(
                    fallbackAvailableDesktopOs === 'linux'
                      ? 'linux'
                      : fallbackAvailableDesktopOs === 'windows'
                      ? 'windows'
                      : 'macos',
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#142647] text-[11px] font-medium text-[#0B1B36] dark:text-white cursor-pointer"
              >
                {dl.osRows[fallbackAvailableDesktopOs].shortName}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('cli')}
              className="px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-[11px] font-medium cursor-pointer"
            >
              {dl.comingSoon.switchToCliBtn}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      data-testid="download-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B18]/65 dark:bg-[#020611]/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#0D1A30] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_32px_90px_-20px_rgba(2,6,17,0.58)] dark:shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#F3F7FF] dark:bg-[#122241] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0">
          <div className="min-w-0">
            <h2
              id="download-modal-title"
              className="text-base font-semibold text-[#0B1B36] dark:text-white truncate"
            >
              {t.modal.title}
            </h2>
            <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] truncate">
              {t.modal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.closeAria}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#4B6488] hover:text-[#0B1B36] bg-white hover:bg-[#E4EEFE] dark:bg-[#172B52] dark:text-[#93ACD3] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Platform Tabs */}
        <div className="px-6 pt-4 flex items-center gap-1.5 overflow-x-auto codex-scroll shrink-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`download-tab-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setPreparedPkg(null);
                  setSelectedArtifactId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F3F7FF] hover:bg-[#E4EEFE] dark:bg-[#132547] dark:hover:bg-[#1A315D] text-[#314A70] dark:text-[#B6CAEB]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto codex-scroll space-y-5">
          {activeTab === 'harmonyos' && (
            <div className="flex flex-wrap items-center gap-2">
              {(['harmonyos_pc', 'harmonyos_mobile'] as const).map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => {
                    setHarmonyVariant(variant);
                    setSelectedArtifactId(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    harmonyVariant === variant
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F3F7FF] dark:bg-[#132547] text-[#314A70] dark:text-[#B6CAEB]'
                  }`}
                >
                  {variant === 'harmonyos_pc' ? dl.modalHarmony.pcBtn : dl.modalHarmony.mobileBtn}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'mobile' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ios', 'android', 'harmonyos_mobile', 'miniprogram'] as const).map((channel) => (
                  <button
                    key={channel}
                    type="button"
                    data-testid={`mobile-channel-${channel}`}
                    onClick={() => {
                      setMobileChannel(channel);
                      setSelectedArtifactId(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      mobileChannel === channel
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F3F7FF] dark:bg-[#132547] text-[#314A70] dark:text-[#B6CAEB]'
                    }`}
                  >
                    {dl.osRows[channel].shortName}
                  </button>
                ))}
              </div>

              {(mobileChannel === 'ios' || mobileChannel === 'android') && (
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F7FF] dark:bg-[#132547]">
                  {(['all', 'phone', 'tablet'] as const).map((formKey) => (
                    <button
                      key={formKey}
                      type="button"
                      data-testid={`modal-device-filter-${formKey}`}
                      onClick={() => setMobileDeviceFilter(formKey)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        mobileDeviceFilter === formKey
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#314A70] dark:text-[#B6CAEB]'
                      }`}
                    >
                      {formKey === 'phone' && <Smartphone className="w-3 h-3 shrink-0" />}
                      {formKey === 'tablet' && <Tablet className="w-3 h-3 shrink-0" />}
                      <span>{dl.deviceFormFilter[formKey]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Binary / Store / QR Tabs */}
          {activeOsForTab && resolvedTabArtifact && (
            <>
              {isCurrentOsComingSoon ? (
                renderComingSoonWaitlist(activeOsForTab, resolvedTabArtifact.pkgName)
              ) : activeOsForTab === 'miniprogram' ? (
                <MiniProgramQrCard variant="full" testId="modal-miniprogram-qr" />
              ) : (
                <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-5 space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white">
                      {activeTab === 'macos'
                        ? t.modal.macos.title
                        : activeTab === 'windows'
                        ? t.modal.windows.title
                        : activeTab === 'linux'
                        ? dl.modalLinux.title
                        : activeTab === 'harmonyos'
                        ? dl.modalHarmony.title
                        : eco.mobileModal.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
                      {activeTab === 'macos'
                        ? t.modal.macos.desc
                        : activeTab === 'windows'
                        ? t.modal.windows.desc
                        : activeTab === 'linux'
                        ? dl.modalLinux.desc
                        : activeTab === 'harmonyos'
                        ? dl.modalHarmony.desc
                        : eco.mobileModal.desc}
                    </p>
                  </div>

                  {/* Architecture OR Mobile Channel & Device Form Selector */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                      {activeTab === 'mobile' ? dl.channelSelectLabel : dl.archSelectLabel}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {visibleTabArtifacts.map((artifact) => {
                        const copy = dl.artifactLabels[artifact.id];
                        const isSelected = resolvedTabArtifact.id === artifact.id;
                        return (
                          <button
                            key={artifact.id}
                            type="button"
                            onClick={() => setSelectedArtifactId(artifact.id)}
                            className={`text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-white dark:bg-[#0D1A33] text-[#0B1B36] dark:text-white hover:bg-[#E4EEFE] dark:hover:bg-[#19305A]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold truncate">
                                {copy?.label ?? formatBrandText(artifact.pkgName)}
                              </p>
                              {activeTab === 'mobile' && (
                                <span
                                  className={`text-[10px] font-medium shrink-0 ${
                                    isSelected
                                      ? 'text-[#BAE6FD]'
                                      : 'text-[#2563EB] dark:text-[#38BDF8]'
                                  }`}
                                >
                                  {getDeviceFormBadge(artifact)}
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-[10.5px] mt-0.5 ${
                                isSelected ? 'text-white/80' : 'text-[#4B6488] dark:text-[#93ACD3]'
                              }`}
                            >
                              {copy?.sublabel ?? artifact.format}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile / Tablet Scan QR + Direct Package Download Row */}
                  {activeTab === 'mobile' && qrMatrix && activeQrUrl ? (
                    <div
                      data-testid="modal-mobile-qr"
                      className="rounded-xl bg-white dark:bg-[#0D1A33] p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="bg-white rounded-xl p-1.5 ring-1 ring-[#0B1B36]/[0.08] shrink-0">
                          <svg
                            viewBox={`0 0 ${qrMatrix.viewBoxSize} ${qrMatrix.viewBoxSize}`}
                            className="w-[88px] h-[88px]"
                            shapeRendering="crispEdges"
                            role="img"
                            aria-label={dl.scanToMobileTitle}
                          >
                            <rect width={qrMatrix.viewBoxSize} height={qrMatrix.viewBoxSize} fill="#FFFFFF" />
                            <path d={qrMatrix.pathData} fill="#0B1B36" />
                          </svg>
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="text-xs font-semibold text-[#0B1B36] dark:text-white flex items-center gap-1.5">
                            <QrCode className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                            <span>{dl.scanToMobileTitle}</span>
                          </p>
                          <p className="text-[11px] leading-snug text-[#4B6488] dark:text-[#93ACD3]">
                            {dl.scanToMobileHint}
                          </p>
                          <p className="text-[10.5px] font-mono text-[#5D7599] dark:text-[#8FB0DF] break-all">
                            {formatBrandText(resolvedTabArtifact.pkgName)} · {dl.shaLabel}:{' '}
                            {resolvedTabArtifact.sha256.slice(0, 12)}…
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-stretch gap-2 shrink-0 w-full sm:w-auto">
                        <button
                          type="button"
                          data-testid="modal-direct-download-btn"
                          onClick={() => handleDirectDownload(resolvedTabArtifact)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {resolvedTabArtifact.deliveryType === 'store'
                              ? dl.storeOpenBtn
                              : dl.apkDirectBtn}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy('mobile-qr-link', activeQrUrl)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3F7FF] hover:bg-[#E4EEFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#1D4ED8] dark:text-[#7DD3FC] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {copiedKey === 'mobile-qr-link' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>{dl.copiedInstallLinkBtn}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>{dl.copyInstallLinkBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Desktop Checksum + Download Button */
                    <div className="rounded-xl bg-white dark:bg-[#0D1A33] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-mono font-medium text-[#0B1B36] dark:text-white truncate">
                          {formatBrandText(resolvedTabArtifact.pkgName)}
                        </p>
                        <p className="text-[10.5px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate">
                          {dl.shaLabel}: {resolvedTabArtifact.sha256.slice(0, 24)}...
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid="modal-direct-download-btn"
                        onClick={() => handleDirectDownload(resolvedTabArtifact)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{dl.saveReceiptBtn}</span>
                      </button>
                    </div>
                  )}

                  {activeTab === 'linux' && (
                    <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                      {dl.modalLinux.storeNotice}
                    </p>
                  )}

                  {preparedPkg && (
                    <p
                      data-testid="modal-download-prepared"
                      className="text-xs font-medium text-[#059669] dark:text-[#34D399] flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{dl.packageReadyText.replace('{pkg}', preparedPkg)}</span>
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {/* CLI Tab */}
          {activeTab === 'cli' && (
            <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['npm', 'brew', 'curl', 'powershell'] as InstallMethod[]).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setCliMethod(method)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      cliMethod === method
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-[#0D1A33] text-[#314A70] dark:text-[#B6CAEB]'
                    }`}
                  >
                    {INSTALL_COMMANDS[method].label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#071226] px-4 py-3 flex items-center justify-between gap-3">
                <code className="text-xs font-mono text-[#E2ECFF] overflow-x-auto">
                  {formatBrandText(INSTALL_COMMANDS[cliMethod].command)}
                </code>
                <button
                  type="button"
                  aria-label={t.modal.cli.copyAria}
                  onClick={() =>
                    handleCopy('cli-cmd', formatBrandText(INSTALL_COMMANDS[cliMethod].command))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#142647] text-xs font-medium text-[#93ACD3] hover:text-white shrink-0 cursor-pointer"
                >
                  {copiedKey === 'cli-cmd' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span>{t.common.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.common.copy}</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                {formatBrandText(INSTALL_COMMANDS[cliMethod].note)}
              </p>
            </div>
          )}

          {/* IDE Tab */}
          {activeTab === 'ide' && (
            <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-5 space-y-3">
              {[
                {
                  id: 'vscode',
                  name: 'VS Code / Cursor / Windsurf',
                  cmd: `code --install-extension ${oemConfig.cliCommand}.birdcoder-vscode`,
                },
                {
                  id: 'jetbrains',
                  name: t.modal.ide.jetbrainsName,
                  cmd: formatBrandText(t.modal.ide.jetbrainsCmd),
                },
              ].map((ext) => (
                <div
                  key={ext.id}
                  className="rounded-xl bg-white dark:bg-[#0D1A33] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                      {ext.name}
                    </p>
                    <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate mt-0.5">
                      {ext.cmd}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(ext.id, ext.cmd)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EEF4FF] dark:bg-[#142647] text-xs font-medium text-[#1D4ED8] dark:text-[#7DD3FC] cursor-pointer shrink-0"
                  >
                    {copiedKey === ext.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === ext.id ? t.common.copied : t.common.copy}</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Enterprise Tab */}
          {activeTab === 'enterprise' && (
            <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-5 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white">
                  {eco.enterpriseModal.title}
                </h3>
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-1">
                  {eco.enterpriseModal.desc}
                </p>
              </div>

              {enterpriseReceipt ? (
                <div className="rounded-xl bg-white dark:bg-[#0D1A33] p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#059669] dark:text-[#34D399] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {eco.enterpriseModal.successTitle} · {enterpriseReceipt.ticketId}
                    </span>
                  </p>
                  <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                    {eco.enterpriseModal.successDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEnterpriseReceipt(null);
                      saveEnterpriseInquiryToStorage(null);
                    }}
                    className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    {eco.enterpriseModal.sendAnotherBtn}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnterpriseSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                        {eco.enterpriseModal.emailLabel}
                      </span>
                      <input
                        type="email"
                        value={enterpriseEmail}
                        onChange={(e) => setEnterpriseEmail(e.target.value)}
                        placeholder={eco.enterpriseModal.emailPlaceholder}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D1A33] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                        {eco.enterpriseModal.teamSizeLabel}
                      </span>
                      <select
                        value={enterpriseTeamSize}
                        onChange={(e) => setEnterpriseTeamSize(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D1A33] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                      >
                        {eco.enterpriseModal.teamSizes.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                      {eco.enterpriseModal.notesLabel}
                    </span>
                    <textarea
                      rows={2}
                      value={enterpriseNotes}
                      onChange={(e) => setEnterpriseNotes(e.target.value)}
                      placeholder={eco.enterpriseModal.notesPlaceholder}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D1A33] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                    />
                  </label>
                  {enterpriseError && (
                    <p className="text-[11px] text-[#DC2626] dark:text-[#F87171]">
                      {enterpriseError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    {eco.enterpriseModal.submitBtn}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Available OS summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
            <span>{dl.detectedPrefix}: {dl.osRows[detectedPlatform.os].shortName} ({detectedPlatform.arch.toUpperCase()})</span>
            <span>{DESKTOP_OS_ORDER.map((id) => dl.osRows[id].shortName).join(' · ')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
