import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Clock, Download } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { DOWNLOAD_TRANSLATIONS } from '../i18n/downloadTranslations';
import {
  DESKTOP_OS_ORDER,
  DownloadArtifact,
  getArtifactsForOs,
  isArtifactComingSoon,
  isOsComingSoon,
  MOBILE_OS_ORDER,
  PlatformOsId,
  resolveArtifact,
} from '../utils/platformDetection';
import { MiniProgramQrCard } from './MiniProgramQrCard';

interface DownloadTriggerPopoverProps {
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

  const openMenu = () => {
    clearCloseTimer();
    setHoveredOs(detectedPlatform.os);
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
      setHoveredOs('miniprogram');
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
      setHoveredOs('miniprogram');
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

  const alignPositionClass =
    popoverAlign === 'right'
      ? 'right-0'
      : popoverAlign === 'left'
      ? 'left-0'
      : 'left-1/2 -translate-x-1/2';

  const placementPositionClass =
    popoverPlacement === 'top' ? 'bottom-full mb-2.5' : 'top-full mt-2.5';

  const renderOsRow = (os: PlatformOsId) => {
    const meta = dl.osRows[os];
    const isCurrentDevice = detectedPlatform.os === os;
    const isHovered = hoveredOs === os;
    const osComingSoon = isOsComingSoon(os, comingSoonPlatforms);
    const artifacts = getArtifactsForOs(os);
    const hasSubmenu = artifacts.length >= 1;

    return (
      <div
        key={os}
        onMouseEnter={() => setHoveredOs(os)}
        className="relative"
      >
        <button
          type="button"
          data-testid={`download-os-row-${os}`}
          onClick={() => handleSelectOsDefault(os)}
          onFocus={() => setHoveredOs(os)}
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

        {/* Mobile inline architecture items or Mini-Program QR when active */}
        {isHovered && (
          <div className="md:hidden mt-1.5 ml-2 pl-2 space-y-1">
            {os === 'miniprogram' && !osComingSoon ? (
              <MiniProgramQrCard variant="compact" testId="miniprogram-qr-mobile" />
            ) : (
              <>
                {artifacts.map((artifact) => {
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
          className={`absolute ${placementPositionClass} ${alignPositionClass} z-50 w-[308px] sm:w-[326px] rounded-2xl bg-[#EFF5FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_22px_54px_-14px_rgba(4,11,24,0.28)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] p-3 text-left`}
        >
          {/* Desktop OS Group */}
          <div className="space-y-1.5">
            <p className="px-2 pt-0.5 text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
              {dl.desktopHeading}
            </p>
            <div className="space-y-1">
              {DESKTOP_OS_ORDER.map((os) => renderOsRow(os))}
            </div>
          </div>

          {/* Mobile OS Group */}
          <div className="mt-3 pt-2.5 space-y-1.5">
            <p className="px-2 text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
              {dl.mobileHeading}
            </p>
            <div className="space-y-1">
              {MOBILE_OS_ORDER.map((os) => renderOsRow(os))}
            </div>
          </div>

          {/* Footer Quick Access to Full Modal (CLI, IDE, Enterprise) */}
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

          {/* Secondary CPU Architecture or Mini-Program QR Flyout Panel (Desktop md+) with invisible padding bridge */}
          <div
            data-testid="download-arch-submenu"
            onMouseEnter={clearCloseTimer}
            className={`hidden md:block absolute top-0 pt-3 ${
              resolvedSubmenuSide === 'left' ? 'right-full pr-2.5' : 'left-full pl-2.5'
            }`}
          >
            <div className="w-[264px] rounded-2xl bg-[#EFF5FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_22px_54px_-14px_rgba(4,11,24,0.28)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] p-3">
              <div className="px-2 pb-2">
                <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                  {isOsComingSoon(hoveredOs, comingSoonPlatforms)
                    ? `${dl.osRows[hoveredOs].shortName} · ${dl.comingSoon.shortTag}`
                    : hoveredOs === 'miniprogram'
                    ? `${dl.osRows.miniprogram.shortName} · ${dl.miniProgramQr.instantBadge}`
                    : `${dl.osRows[hoveredOs].shortName} · ${dl.archSubmenuTitle}`}
                </p>
                <p className="text-[10.5px] text-[#4B6488] dark:text-[#93ACD3]">
                  {isOsComingSoon(hoveredOs, comingSoonPlatforms)
                    ? dl.comingSoon.roadmapNote
                    : hoveredOs === 'miniprogram'
                    ? dl.miniProgramQr.directScanTitle
                    : dl.selectArchHint}
                </p>
              </div>

              {hoveredOs === 'miniprogram' && !isOsComingSoon('miniprogram', comingSoonPlatforms) ? (
                <MiniProgramQrCard variant="compact" testId="miniprogram-qr-popover" />
              ) : (
                <div className="space-y-1.5">
                  {activeOsArtifacts.map((artifact) => {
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
                        className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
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
