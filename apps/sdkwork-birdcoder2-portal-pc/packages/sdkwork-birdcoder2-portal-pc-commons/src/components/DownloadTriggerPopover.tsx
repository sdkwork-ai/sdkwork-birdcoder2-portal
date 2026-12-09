import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  QrCode,
  Smartphone,
  Tablet,
} from 'lucide-react';
import {
  DESKTOP_OS_ORDER,
  DownloadArtifact,
  filterArtifactsByDeviceForm,
  getArtifactsForOs,
  isArtifactComingSoon,
  isMobileOs,
  isOsComingSoon,
  MOBILE_OS_ORDER,
  PlatformOsId,
  resolveArtifact,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { usePreferences } from '../contexts/PreferencesContext';
import { DOWNLOAD_TRANSLATIONS } from '../i18n/downloadTranslations';
import { buildQrSvgData } from '../utils/qrMatrix';
import { MiniProgramQrCard } from './MiniProgramQrCard';

export interface DownloadTriggerPopoverProps {
  label?: string;
  buttonClassName?: string;
  wrapperClassName?: string;
  popoverAlign?: 'left' | 'center' | 'right';
  popoverPlacement?: 'bottom' | 'top';
  submenuSide?: 'right' | 'left';
  showIcon?: boolean;
  triggerTestId?: string;
  onOpenChange?: (open: boolean) => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  onOpenAllOptions?: () => void;
}

function OsIcon({ os }: { os: PlatformOsId }) {
  switch (os) {
    case 'macos':
    case 'ios':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-4 h-4 shrink-0">
          <path d="M13.6 10.4c0-2 1.65-2.96 1.72-3-.94-1.37-2.4-1.56-2.91-1.58-1.22-.13-2.41.73-3.03.73-.63 0-1.58-.71-2.6-.69-1.32.02-2.55.77-3.23 1.96-1.39 2.4-.36 5.95.98 7.9.66.95 1.44 2.02 2.47 1.98 1-.04 1.38-.64 2.58-.64 1.2 0 1.54.64 2.59.62 1.07-.02 1.74-.96 2.39-1.92.76-1.1 1.07-2.18 1.09-2.24-.02-.01-2.05-.79-2.05-3.12ZM11.62 4.52c.54-.66.91-1.58.81-2.5-.78.03-1.74.52-2.3 1.18-.5.58-.94 1.52-.82 2.42.87.07 1.77-.44 2.31-1.1Z" />
        </svg>
      );
    case 'windows':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-4 h-4 shrink-0">
          <path d="M2.5 3.6 9.3 2.6v6.8H2.5V3.6Zm7.7-1.1 7.3-1.1v8H10.2V2.5ZM2.5 10.3h6.8v6.9l-6.8-1V10.3Zm7.7 0h7.3v8.1l-7.3-1.1v-7Z" />
        </svg>
      );
    case 'harmonyos_pc':
    case 'harmonyos_mobile':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="w-4 h-4 shrink-0">
          <circle cx="10" cy="10" r="6.75" />
          <path d="M6.4 10.6c1-2.2 2.3-3.4 3.6-3.4s2.6 1.2 3.6 3.4" strokeLinecap="round" />
          <path d="M5.4 12.8c1.5.9 3 .9 4.6.9s3.1 0 4.6-.9" strokeLinecap="round" />
        </svg>
      );
    case 'linux':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-4 h-4 shrink-0">
          <path d="M10 2.2c-2.05 0-3.2 1.55-3.2 3.85 0 .92.22 1.78.08 2.46-.22 1.06-1.66 2.55-1.66 4.42 0 1.48.72 2.57 1.65 3.12-.28.35-.74.66-.74 1.13 0 .54.68.82 1.66.82.78 0 1.35-.24 1.67-.58h1.08c.32.34.89.58 1.67.58.98 0 1.66-.28 1.66-.82 0-.47-.46-.78-.74-1.13.93-.55 1.65-1.64 1.65-3.12 0-1.87-1.44-3.36-1.66-4.42-.14-.68.08-1.54.08-2.46 0-2.3-1.15-3.85-3.2-3.85Zm-1.1 3.7a.55.55 0 1 1 0 1.1.55.55 0 0 1 0-1.1Zm2.2 0a.55.55 0 1 1 0 1.1.55.55 0 0 1 0-1.1ZM10 7.75c.68 0 1.22.35 1.22.72 0 .37-.54.78-1.22.78s-1.22-.41-1.22-.78c0-.37.54-.72 1.22-.72Z" />
        </svg>
      );
    case 'android':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-4 h-4 shrink-0">
          <path d="M6.2 4.1 5.1 2.4a.45.45 0 0 1 .76-.48l1.15 1.8a5.8 5.8 0 0 1 5.98 0l1.15-1.8a.45.45 0 1 1 .76.48L13.8 4.1A5.2 5.2 0 0 1 15.6 8H4.4a5.2 5.2 0 0 1 1.8-3.9Zm1.7 2.1a.6.6 0 1 0 0-1.2.6.6 0 0 0 0 1.2Zm4.2 0a.6.6 0 1 0 0-1.2.6.6 0 0 0 0 1.2ZM4.4 9h11.2v5.4c0 .77-.63 1.4-1.4 1.4h-.8v2.1a.9.9 0 1 1-1.8 0v-2.1H8.4v2.1a.9.9 0 1 1-1.8 0v-2.1h-.8c-.77 0-1.4-.63-1.4-1.4V9Zm-2 .5a.9.9 0 0 1 .9.9v3.2a.9.9 0 1 1-1.8 0v-3.2a.9.9 0 0 1 .9-.9Zm15.2 0a.9.9 0 0 1 .9.9v3.2a.9.9 0 1 1-1.8 0v-3.2a.9.9 0 0 1 .9-.9Z" />
        </svg>
      );
    case 'miniprogram':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="w-4 h-4 shrink-0">
          <circle cx="10" cy="10" r="7.2" />
          <path d="M10 6.5a2.3 2.3 0 0 1 2.3 2.3v2.4a2.3 2.3 0 0 1-4.6 0" />
          <path d="M10 13.5a2.3 2.3 0 0 1-2.3-2.3V8.8" />
        </svg>
      );
  }
}

export function DownloadTriggerPopover({
  label,
  buttonClassName,
  wrapperClassName = 'relative inline-flex',
  popoverAlign = 'center',
  popoverPlacement = 'bottom',
  submenuSide,
  showIcon = true,
  triggerTestId,
  onOpenChange,
  onDownloadArtifact,
  onOpenAllOptions,
}: DownloadTriggerPopoverProps) {
  const { locale, detectedPlatform, oemConfig, localizeBrandData } = usePreferences();
  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);
  const [open, setOpen] = useState(false);
  const [hoveredOs, setHoveredOs] = useState<PlatformOsId>(detectedPlatform.os);
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'phone' | 'tablet'>('all');
  const [showSubmenuQr, setShowSubmenuQr] = useState(false);
  const [qrSelectedArtifactId, setQrSelectedArtifactId] = useState<string | null>(null);
  const [copiedQrLink, setCopiedQrLink] = useState(false);

  const closeTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const comingSoonPlatforms = oemConfig.comingSoonPlatforms;
  const defaultArtifact = resolveArtifact(detectedPlatform.os, detectedPlatform.arch);
  const isDefaultComingSoon = isArtifactComingSoon(defaultArtifact, comingSoonPlatforms);
  const resolvedArchShort =
    detectedPlatform.arch === 'arm64'
      ? 'ARM64'
      : detectedPlatform.arch === 'x64'
      ? 'x64'
      : 'Universal';

  const autoButtonLabel =
    label ??
    (isDefaultComingSoon
      ? dl.comingSoon.ctaTemplate.replace('{os}', dl.osRows[detectedPlatform.os].shortName)
      : dl.defaultCtaTemplate
          .replace('{os}', dl.osRows[detectedPlatform.os].shortName)
          .replace('{arch}', resolvedArchShort));

  const resolvedSubmenuSide: 'left' | 'right' =
    submenuSide ?? (popoverAlign === 'right' ? 'left' : 'right');

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const selectHoverOs = (os: PlatformOsId) => {
    setHoveredOs((prev) => {
      if (prev !== os) {
        setShowSubmenuQr(false);
        setQrSelectedArtifactId(null);
      }
      return os;
    });
  };

  const openMenu = () => {
    clearCloseTimer();
    setHoveredOs(detectedPlatform.os);
    setShowSubmenuQr(false);
    setOpen(true);
    onOpenChange?.(true);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      onOpenChange?.(false);
    }, 180);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const handleTriggerDefaultDownload = () => {
    if (defaultArtifact.deliveryType === 'qr') {
      clearCloseTimer();
      selectHoverOs('miniprogram');
      setOpen((prev) => {
        const next = !prev;
        onOpenChange?.(next);
        return next;
      });
      return;
    }
    setOpen(false);
    onOpenChange?.(false);
    onDownloadArtifact(defaultArtifact);
  };

  const handleSelectOsDefault = (os: PlatformOsId) => {
    if (os === 'miniprogram') {
      selectHoverOs('miniprogram');
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768 && hoveredOs !== os) {
      selectHoverOs(os);
      return;
    }
    const preferredArch = os === detectedPlatform.os ? detectedPlatform.arch : undefined;
    const artifact = resolveArtifact(os, preferredArch);
    setOpen(false);
    onOpenChange?.(false);
    onDownloadArtifact(artifact);
  };

  const handleSelectArtifact = (artifact: DownloadArtifact) => {
    if (artifact.deliveryType === 'qr') return;
    setOpen(false);
    onOpenChange?.(false);
    onDownloadArtifact(artifact);
  };

  const activeOsArtifacts = getArtifactsForOs(hoveredOs);
  const isMobileHovered = isMobileOs(hoveredOs) && hoveredOs !== 'miniprogram';
  const filteredSubmenuArtifacts = isMobileHovered
    ? filterArtifactsByDeviceForm(activeOsArtifacts, deviceFilter)
    : activeOsArtifacts;

  const qrCandidateArtifacts = useMemo(
    () => filteredSubmenuArtifacts.filter((item) => Boolean(item.qrUrl)),
    [filteredSubmenuArtifacts],
  );
  const activeQrArtifact =
    qrCandidateArtifacts.find((item) => item.id === qrSelectedArtifactId) ??
    qrCandidateArtifacts[0] ??
    null;

  const activeQrUrl = useMemo(() => {
    const raw =
      activeQrArtifact?.qrUrl ?? `https://${oemConfig.websiteDomain}/download/${hoveredOs}`;
    return raw.replace('birdcoder.dev', oemConfig.websiteDomain);
  }, [activeQrArtifact?.qrUrl, hoveredOs, oemConfig.websiteDomain]);

  const qrMatrix = useMemo(() => buildQrSvgData(activeQrUrl, 2), [activeQrUrl]);

  const handleCopyInstallUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(activeQrUrl);
    } catch {
      // Clipboard fallback
    }
    setCopiedQrLink(true);
    window.setTimeout(() => setCopiedQrLink(false), 1800);
  };

  const alignPositionClass =
    popoverAlign === 'right'
      ? 'right-0'
      : popoverAlign === 'left'
      ? 'left-0'
      : 'left-1/2 -translate-x-1/2';

  const placementPositionClass =
    popoverPlacement === 'top' ? 'bottom-full mb-2.5' : 'top-full mt-2.5';

  const getDeviceBadgeText = (artifact: DownloadArtifact): string => {
    if (artifact.deviceForm === 'tablet') return dl.deviceFormBadges.tablet;
    if (artifact.deviceForm === 'phone') return dl.deviceFormBadges.phone;
    return dl.deviceFormBadges.all;
  };

  const getQrChannelPillLabel = (artifact: DownloadArtifact): string => {
    switch (artifact.id) {
      case 'android-arm64':
        return `${dl.deviceFormBadges.phone} .apk`;
      case 'android-tablet-hd':
        return `${dl.deviceFormBadges.tablet} .apk`;
      case 'android-x64':
        return 'x86_64 .apk';
      case 'harmonyos-mobile-arm64':
        return `${dl.deviceFormBadges.phone} .hap`;
      case 'harmonyos-tablet-arm64':
        return `${dl.deviceFormBadges.tablet} .hap`;
      case 'ios-ipados-hd':
        return 'iPadOS HD';
      case 'ios-ipa':
        return 'MDM .ipa';
      default:
        return artifact.format;
    }
  };

  const renderOsRow = (os: PlatformOsId) => {
    const meta = dl.osRows[os];
    const isCurrentDevice = detectedPlatform.os === os;
    const isHovered = hoveredOs === os;
    const osComingSoon = isOsComingSoon(os, comingSoonPlatforms);
    const artifacts = getArtifactsForOs(os);
    const isRowMobile = isMobileOs(os) && os !== 'miniprogram';
    const visibleMobileAccordionArtifacts = isRowMobile
      ? filterArtifactsByDeviceForm(artifacts, deviceFilter)
      : artifacts;
    const hasSubmenu = artifacts.length >= 1;

    return (
      <div
        key={os}
        onMouseEnter={() => selectHoverOs(os)}
        className="relative"
      >
        <button
          type="button"
          data-testid={`download-os-row-${os}`}
          onClick={() => handleSelectOsDefault(os)}
          onFocus={() => selectHoverOs(os)}
          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            osComingSoon
              ? isHovered
                ? 'bg-white/90 dark:bg-[#142544] text-[#4B6488] dark:text-[#CBD5E1]'
                : 'bg-white/45 dark:bg-[#101D36]/60 text-[#4B6488] dark:text-[#93ACD3] hover:bg-white/90 dark:hover:bg-[#142544]'
              : isHovered
              ? 'bg-white dark:bg-[#172F59] text-[#0B1B36] dark:text-white'
              : 'bg-white/65 dark:bg-[#122241]/70 text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-white dark:hover:bg-[#172F59]'
          }`}
        >
          <span className="inline-flex items-center gap-2.5 min-w-0">
            <span
              className={
                osComingSoon
                  ? 'text-[#B45309] dark:text-[#FBBF24]'
                  : 'text-[#2563EB] dark:text-[#38BDF8]'
              }
            >
              <OsIcon os={os} />
            </span>
            <span className="truncate">{meta.rowLabel}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 shrink-0">
            {osComingSoon ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24] whitespace-nowrap">
                <Clock className="w-3 h-3 shrink-0" />
                <span>{dl.comingSoon.shortTag}</span>
              </span>
            ) : (
              <>
                {os === 'miniprogram' && (
                  <span className="text-[11px] font-medium text-[#2563EB] dark:text-[#38BDF8] whitespace-nowrap">
                    {dl.miniProgramQr.instantBadge}
                  </span>
                )}
                {isCurrentDevice && os !== 'miniprogram' && (
                  <span className="text-[11px] font-medium text-[#2563EB] dark:text-[#38BDF8] whitespace-nowrap">
                    {dl.currentDeviceTag}
                  </span>
                )}
              </>
            )}
            {hasSubmenu && (
              <ChevronRight className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3]" />
            )}
          </span>
        </button>

        {isHovered && (
          <div className="md:hidden mt-1.5 ml-2 pl-2 space-y-1.5">
            {os === 'miniprogram' && !osComingSoon ? (
              <MiniProgramQrCard variant="compact" testId="miniprogram-qr-mobile" />
            ) : (
              <>
                {isRowMobile && !osComingSoon && (
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-white/80 dark:bg-[#101F3A]">
                    {(['all', 'phone', 'tablet'] as const).map((formKey) => (
                      <button
                        key={formKey}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeviceFilter(formKey);
                        }}
                        className={`px-1.5 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          deviceFilter === formKey
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {dl.deviceFormFilter[formKey]}
                      </button>
                    ))}
                  </div>
                )}

                {visibleMobileAccordionArtifacts.map((artifact) => {
                  const copy = dl.artifactLabels[artifact.id];
                  const artifactComingSoon = isArtifactComingSoon(artifact, comingSoonPlatforms);
                  const isDetectedExact =
                    !artifactComingSoon &&
                    detectedPlatform.os === artifact.os &&
                    detectedPlatform.arch === artifact.arch;
                  return (
                    <button
                      key={artifact.id}
                      type="button"
                      onClick={() => handleSelectArtifact(artifact)}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[11px] bg-[#E4EEFE] dark:bg-[#142647] text-[#0B1B36] dark:text-white hover:bg-[#D5E5FD] dark:hover:bg-[#1C3666] transition-colors cursor-pointer"
                    >
                      <span className="truncate font-medium">{copy?.label ?? artifact.pkgName}</span>
                      {artifactComingSoon ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#B45309] dark:text-[#FBBF24] shrink-0">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{dl.comingSoon.shortTag}</span>
                        </span>
                      ) : isRowMobile ? (
                        <span className="text-[10px] font-medium text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                          {getDeviceBadgeText(artifact)}
                        </span>
                      ) : (
                        isDetectedExact && (
                          <span className="text-[10px] text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                            {dl.currentDeviceTag}
                          </span>
                        )
                      )}
                    </button>
                  );
                })}
                {os === 'linux' && (
                  <p className="px-2.5 py-1.5 rounded-lg bg-[#E4EEFE]/70 dark:bg-[#101F3A] text-[10.5px] leading-snug text-[#4B6488] dark:text-[#93ACD3] whitespace-pre-line">
                    {dl.linuxStoreNote}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      className={wrapperClassName}
    >
      <button
        type="button"
        data-testid={triggerTestId}
        onClick={handleTriggerDefaultDownload}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            openMenu();
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        className={
          buttonClassName ??
          'w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-[14.5px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]'
        }
      >
        {showIcon &&
          (isDefaultComingSoon ? (
            <Clock className="w-4 h-4 shrink-0" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
          ))}
        <span>{autoButtonLabel}</span>
      </button>

      {open && (
        <div
          role="menu"
          data-testid="download-popover-menu"
          aria-label={dl.allPlatformsTriggerAria}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
          className={`absolute ${placementPositionClass} ${alignPositionClass} z-50 w-[308px] sm:w-[342px] max-h-[72vh] overflow-y-auto md:max-h-none md:overflow-visible codex-scroll rounded-2xl bg-[#EFF5FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_22px_54px_-14px_rgba(4,11,24,0.28)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] p-3 text-left`}
        >
          <div className="space-y-1.5">
            <p className="px-2 pt-0.5 text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
              {dl.desktopHeading}
            </p>
            <div className="space-y-1">
              {DESKTOP_OS_ORDER.map((os) => renderOsRow(os))}
            </div>
          </div>

          <div className="mt-3 pt-2.5 space-y-1.5">
            <p className="px-2 text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
              {dl.mobileHeading}
            </p>
            <div className="space-y-1">
              {MOBILE_OS_ORDER.map((os) => renderOsRow(os))}
            </div>
          </div>

          {onOpenAllOptions && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenAllOptions();
              }}
              className="mt-3 w-full px-3 py-2 rounded-xl bg-[#E1ECFE] hover:bg-[#D3E3FD] dark:bg-[#142647] dark:hover:bg-[#1A3361] text-[11px] font-medium text-[#1D4ED8] dark:text-[#7DD3FC] text-center transition-colors cursor-pointer whitespace-nowrap"
            >
              {dl.allOptionsBtn}
            </button>
          )}

          <div
            data-testid="download-arch-submenu"
            onMouseEnter={clearCloseTimer}
            className={`hidden md:block absolute ${
              popoverPlacement === 'top' ? 'bottom-0 pb-3' : 'top-0 pt-3'
            } ${resolvedSubmenuSide === 'left' ? 'right-full pr-2.5' : 'left-full pl-2.5'}`}
          >
            <div className="w-[316px] rounded-2xl bg-[#EFF5FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_22px_54px_-14px_rgba(4,11,24,0.28)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] p-3">
              {/* Submenu Header */}
              <div className="px-1.5 pb-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#38BDF8] truncate">
                    {isOsComingSoon(hoveredOs, comingSoonPlatforms)
                      ? `${dl.osRows[hoveredOs].shortName} · ${dl.comingSoon.shortTag}`
                      : hoveredOs === 'miniprogram'
                      ? `${dl.osRows.miniprogram.shortName} · ${dl.miniProgramQr.instantBadge}`
                      : isMobileHovered
                      ? `${dl.osRows[hoveredOs].shortName} · ${dl.mobileSubmenuTitle}`
                      : `${dl.osRows[hoveredOs].shortName} · ${dl.archSubmenuTitle}`}
                  </p>
                  <p className="text-[10.5px] text-[#4B6488] dark:text-[#93ACD3] leading-snug mt-0.5">
                    {isOsComingSoon(hoveredOs, comingSoonPlatforms)
                      ? dl.comingSoon.roadmapNote
                      : hoveredOs === 'miniprogram'
                      ? dl.miniProgramQr.directScanTitle
                      : isMobileHovered
                      ? dl.mobileSubmenuHint
                      : dl.selectArchHint}
                  </p>
                </div>

                {isMobileHovered &&
                  !isOsComingSoon(hoveredOs, comingSoonPlatforms) &&
                  qrCandidateArtifacts.length > 0 && (
                    <button
                      type="button"
                      data-testid="submenu-qr-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowSubmenuQr((prev) => !prev);
                      }}
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        showSubmenuQr
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white dark:bg-[#142647] text-[#1D4ED8] dark:text-[#7DD3FC] hover:bg-[#DCE8FE] dark:hover:bg-[#1B335E]'
                      }`}
                    >
                      <QrCode className="w-3 h-3 shrink-0" />
                      <span>{showSubmenuQr ? dl.hideQrBtn : dl.toggleQrBtn}</span>
                    </button>
                  )}
              </div>

              {/* Mobile Phone / Tablet Form Factor Filter */}
              {isMobileHovered &&
                !showSubmenuQr &&
                !isOsComingSoon(hoveredOs, comingSoonPlatforms) && (
                  <div
                    data-testid="submenu-device-filter"
                    className="mb-2 grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/80 dark:bg-[#122241]"
                  >
                    {(['all', 'phone', 'tablet'] as const).map((formKey) => {
                      const active = deviceFilter === formKey;
                      return (
                        <button
                          key={formKey}
                          type="button"
                          data-testid={`submenu-filter-${formKey}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeviceFilter(formKey);
                          }}
                          className={`inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded-lg text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#2563EB] text-white'
                              : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                          }`}
                        >
                          {formKey === 'phone' && <Smartphone className="w-3 h-3 shrink-0" />}
                          {formKey === 'tablet' && <Tablet className="w-3 h-3 shrink-0" />}
                          <span>{dl.deviceFormFilter[formKey]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

              {/* Submenu Body */}
              {hoveredOs === 'miniprogram' && !isOsComingSoon('miniprogram', comingSoonPlatforms) ? (
                <MiniProgramQrCard variant="compact" testId="miniprogram-qr-popover" />
              ) : isMobileHovered &&
                showSubmenuQr &&
                !isOsComingSoon(hoveredOs, comingSoonPlatforms) &&
                activeQrArtifact ? (
                <div
                  data-testid="mobile-channel-qr-popover"
                  onClick={(e) => e.stopPropagation()}
                  className="space-y-2"
                >
                  {qrCandidateArtifacts.length > 1 && (
                    <div className="flex flex-wrap gap-1">
                      {qrCandidateArtifacts.map((item) => {
                        const active = activeQrArtifact.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setQrSelectedArtifactId(item.id)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-white dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3]'
                            }`}
                          >
                            {getQrChannelPillLabel(item)}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="rounded-xl bg-white dark:bg-[#122241] p-3 flex flex-col items-center text-center">
                    <div className="bg-white rounded-xl p-2 inline-flex items-center justify-center">
                      <svg
                        viewBox={`0 0 ${qrMatrix.viewBoxSize} ${qrMatrix.viewBoxSize}`}
                        className="w-[120px] h-[120px]"
                        shapeRendering="crispEdges"
                        role="img"
                        aria-label={dl.artifactLabels[activeQrArtifact.id]?.label ?? activeQrArtifact.pkgName}
                      >
                        <rect width={qrMatrix.viewBoxSize} height={qrMatrix.viewBoxSize} fill="#FFFFFF" />
                        <path d={qrMatrix.pathData} fill="#0B1B36" />
                      </svg>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#0B1B36] dark:text-white">
                      {dl.artifactLabels[activeQrArtifact.id]?.label ?? activeQrArtifact.pkgName}
                    </p>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-[#4B6488] dark:text-[#93ACD3]">
                      {dl.scanToMobileHint}
                    </p>
                    <div className="mt-2.5 w-full grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyInstallUrl}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFF5FF] hover:bg-[#DFEAFE] dark:bg-[#182E57] dark:hover:bg-[#203D72] text-[10.5px] font-medium text-[#1D4ED8] dark:text-[#7DD3FC] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedQrLink ? (
                          <Check className="w-3 h-3 shrink-0" />
                        ) : (
                          <Copy className="w-3 h-3 shrink-0" />
                        )}
                        <span>
                          {copiedQrLink ? dl.copiedInstallLinkBtn : dl.copyInstallLinkBtn}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectArtifact(activeQrArtifact)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[10.5px] font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3 h-3 shrink-0" />
                        <span>{dl.deviceFormBadges[activeQrArtifact.deviceForm === 'tablet' ? 'tablet' : activeQrArtifact.deviceForm === 'phone' ? 'phone' : 'all']}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {filteredSubmenuArtifacts.map((artifact) => {
                    const copy = dl.artifactLabels[artifact.id];
                    const artifactComingSoon = isArtifactComingSoon(artifact, comingSoonPlatforms);
                    const isDetectedExact =
                      !artifactComingSoon &&
                      !isMobileHovered &&
                      detectedPlatform.os === artifact.os &&
                      detectedPlatform.arch === artifact.arch;

                    return (
                      <button
                        key={artifact.id}
                        type="button"
                        data-testid={`download-artifact-${artifact.id}`}
                        onClick={() => handleSelectArtifact(artifact)}
                        className={`w-full text-left px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                          isDetectedExact
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white dark:bg-[#142647] text-[#0B1B36] dark:text-white hover:bg-[#E1ECFE] dark:hover:bg-[#1B335E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium leading-snug">
                            {copy?.label ?? artifact.pkgName}
                          </span>
                          {artifactComingSoon ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#B45309] dark:text-[#FBBF24] shrink-0">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{dl.comingSoon.shortTag}</span>
                            </span>
                          ) : isMobileHovered ? (
                            <span className="text-[10px] font-medium text-[#2563EB] dark:text-[#38BDF8] shrink-0 whitespace-nowrap">
                              {getDeviceBadgeText(artifact)}
                            </span>
                          ) : (
                            isDetectedExact && (
                              <span className="text-[10px] font-medium text-[#BAE6FD] shrink-0">
                                {dl.currentDeviceTag}
                              </span>
                            )
                          )}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center justify-between gap-2 text-[10.5px] ${
                            isDetectedExact ? 'text-white/80' : 'text-[#4B6488] dark:text-[#93ACD3]'
                          }`}
                        >
                          <span>{copy?.sublabel ?? artifact.format}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {hoveredOs === 'linux' && (
                <div className="mt-2.5 rounded-xl bg-white/85 dark:bg-[#122241] px-3 py-2.5 text-[11px] leading-relaxed text-[#4B6488] dark:text-[#93ACD3] whitespace-pre-line">
                  {dl.linuxStoreNote}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
