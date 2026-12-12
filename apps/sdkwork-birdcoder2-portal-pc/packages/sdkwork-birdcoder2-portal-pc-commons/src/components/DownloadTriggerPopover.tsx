import React, { useMemo, useState } from 'react';
import { Check, Clock, Copy, Download, QrCode, Smartphone, Tablet } from 'lucide-react';
import {
  SdkworkDownloadMenu,
  type SdkworkDownloadMenuGroup,
  type SdkworkDownloadMenuLabels,
  type SdkworkDownloadMenuOption,
  type SdkworkDownloadMenuPlatform,
} from '@sdkwork/appbase-pc-react/download';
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
import { useDownloadCatalog } from '../hooks/useDownloadCatalog';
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

type DeviceFilterId = 'all' | 'phone' | 'tablet';

const DEVICE_FILTER_IDS: readonly DeviceFilterId[] = ['all', 'phone', 'tablet'];

/**
 * Platform marks are product identity, so they stay in the portal while the trigger,
 * menu shell, hover timing, and keyboard behavior come from `@sdkwork/appbase-pc-react`.
 */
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

/**
 * Portal download surface.
 *
 * The interaction contract (hover timing, placement, keyboard, accessibility) is owned by
 * `SdkworkDownloadMenu` in `@sdkwork/appbase-pc-react`; this adapter only maps the portal's
 * artifact catalog, copy, and QR surfaces onto that contract.
 */
export function DownloadTriggerPopover({
  label,
  buttonClassName,
  wrapperClassName,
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
  const catalog = useDownloadCatalog();
  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);

  const [open, setOpen] = useState(false);
  const [activeOs, setActiveOs] = useState<PlatformOsId>(detectedPlatform.os);
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilterId>('all');
  const [showSubmenuQr, setShowSubmenuQr] = useState(false);
  const [qrSelectedArtifactId, setQrSelectedArtifactId] = useState<string | null>(null);
  const [copiedQrLink, setCopiedQrLink] = useState(false);

  const comingSoonPlatforms = oemConfig.comingSoonPlatforms;
  const defaultArtifact = resolveArtifact(catalog, detectedPlatform.os, detectedPlatform.arch);
  const isDefaultComingSoon = defaultArtifact
    ? isArtifactComingSoon(defaultArtifact, comingSoonPlatforms)
    : false;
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

  const labels: SdkworkDownloadMenuLabels = {
    menu: dl.allPlatformsTriggerAria,
    comingSoon: dl.comingSoon.shortTag,
    currentDevice: dl.currentDeviceTag,
    allOptions: dl.allOptionsBtn,
  };

  const updateOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  const activateOs = (os: PlatformOsId) => {
    if (os !== activeOs) {
      setShowSubmenuQr(false);
      setQrSelectedArtifactId(null);
    }
    setActiveOs(os);
  };

  const handleTriggerPrimary = (artifact: DownloadArtifact) => {
    if (artifact.deliveryType === 'qr') {
      activateOs('miniprogram');
      updateOpen(!open);
      return;
    }
    updateOpen(false);
    onDownloadArtifact(artifact);
  };

  const handleSelectPlatform = (platformId: string) => {
    const os = platformId as PlatformOsId;
    if (os === 'miniprogram') {
      activateOs('miniprogram');
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768 && activeOs !== os) {
      activateOs(os);
      return;
    }
    const preferredArch = os === detectedPlatform.os ? detectedPlatform.arch : undefined;
    const artifact = resolveArtifact(catalog, os, preferredArch);
    if (!artifact) {
      activateOs(os);
      return;
    }
    updateOpen(false);
    onDownloadArtifact(artifact);
  };

  const handleSelectOption = (platformId: string, optionId: string) => {
    const artifact = getArtifactsForOs(catalog, platformId as PlatformOsId).find(
      (item) => item.id === optionId,
    );
    if (!artifact || artifact.deliveryType === 'qr') {
      return;
    }
    updateOpen(false);
    onDownloadArtifact(artifact);
  };

  const activeOsArtifacts = getArtifactsForOs(catalog, activeOs);
  const isMobileActive = isMobileOs(activeOs) && activeOs !== 'miniprogram';
  const filteredActiveArtifacts = isMobileActive
    ? filterArtifactsByDeviceForm(activeOsArtifacts, deviceFilter)
    : activeOsArtifacts;

  const qrCandidateArtifacts = useMemo(
    () => filteredActiveArtifacts.filter((item) => Boolean(item.qrUrl)),
    [filteredActiveArtifacts],
  );

  const activeQrArtifact =
    qrCandidateArtifacts.find((item) => item.id === qrSelectedArtifactId)
    ?? qrCandidateArtifacts[0]
    ?? null;

  const activeQrUrl = useMemo(() => {
    const raw = activeQrArtifact?.qrUrl ?? `https://${oemConfig.websiteDomain}/download/${activeOs}`;
    return raw.replace('birdcoder.dev', oemConfig.websiteDomain);
  }, [activeQrArtifact?.qrUrl, activeOs, oemConfig.websiteDomain]);

  const qrMatrix = useMemo(() => buildQrSvgData(activeQrUrl, 2), [activeQrUrl]);

  // No catalog artifact for this platform means the download configuration is unreachable or
  // carries no build for it. Render a disabled trigger instead of a menu that cannot act.
  if (!defaultArtifact) {
    return (
      <button
        type="button"
        data-testid={triggerTestId}
        className={
          buttonClassName
          ?? 'inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E4EEFE] dark:bg-[#16294A] text-[#4B6488] dark:text-[#93ACD3] text-xs font-medium cursor-not-allowed'
        }
        disabled
        aria-label={dl.allPlatformsTriggerAria}
      >
        <Clock className="w-4 h-4 shrink-0" />
        <span>{dl.comingSoon.shortTag}</span>
      </button>
    );
  }

  const triggerArtifact: DownloadArtifact = defaultArtifact;

  const handleCopyInstallUrl = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(activeQrUrl);
    } catch {
      // Clipboard fallback: the URL stays visible on the card.
    }
    setCopiedQrLink(true);
    window.setTimeout(() => setCopiedQrLink(false), 1800);
  };

  const getDeviceBadgeText = (artifact: DownloadArtifact): string => {
    if (artifact.deviceForm === 'tablet') {
      return dl.deviceFormBadges.tablet;
    }
    if (artifact.deviceForm === 'phone') {
      return dl.deviceFormBadges.phone;
    }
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

  const toOption = (artifact: DownloadArtifact): SdkworkDownloadMenuOption => {
    const copy = dl.artifactLabels[artifact.id];
    const artifactComingSoon = isArtifactComingSoon(artifact, comingSoonPlatforms);
    const isDetectedExact =
      !artifactComingSoon
      && detectedPlatform.os === artifact.os
      && detectedPlatform.arch === artifact.arch;

    return {
      id: artifact.id,
      label: copy?.label ?? artifact.pkgName,
      description: copy?.sublabel ?? artifact.format,
      status: artifactComingSoon ? 'coming-soon' : 'available',
      highlighted: !isMobileActive && isDetectedExact,
      badge: isMobileActive && !artifactComingSoon ? getDeviceBadgeText(artifact) : undefined,
    };
  };

  const mobileChannelQrPanel =
    isMobileActive
    && showSubmenuQr
    && !isOsComingSoon(activeOs, comingSoonPlatforms)
    && activeQrArtifact ? (
      <div
        data-testid="mobile-channel-qr-popover"
        onClick={(event) => event.stopPropagation()}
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
              <span>{copiedQrLink ? dl.copiedInstallLinkBtn : dl.copyInstallLinkBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectOption(activeOs, activeQrArtifact.id)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[10.5px] font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3 h-3 shrink-0" />
              <span>
                {dl.deviceFormBadges[
                  activeQrArtifact.deviceForm === 'tablet'
                    ? 'tablet'
                    : activeQrArtifact.deviceForm === 'phone'
                    ? 'phone'
                    : 'all'
                ]}
              </span>
            </button>
          </div>
        </div>
      </div>
    ) : undefined;

  const buildPlatform = (os: PlatformOsId): SdkworkDownloadMenuPlatform => {
    const meta = dl.osRows[os];
    const osComingSoon = isOsComingSoon(os, comingSoonPlatforms);
    const artifacts = getArtifactsForOs(catalog, os);
    const isRowMobile = isMobileOs(os) && os !== 'miniprogram';
    const isActiveOs = os === activeOs;
    const rowArtifacts = isRowMobile
      ? filterArtifactsByDeviceForm(artifacts, deviceFilter)
      : artifacts;

    const platform: SdkworkDownloadMenuPlatform = {
      id: os,
      label: meta.rowLabel,
      icon: <OsIcon os={os} />,
      status: osComingSoon ? 'coming-soon' : 'available',
      current: detectedPlatform.os === os && os !== 'miniprogram',
      badge:
        os === 'miniprogram' && !osComingSoon ? dl.miniProgramQr.instantBadge : undefined,
      submenuTitle: osComingSoon
        ? `${meta.shortName} · ${dl.comingSoon.shortTag}`
        : os === 'miniprogram'
        ? `${meta.shortName} · ${dl.miniProgramQr.instantBadge}`
        : isRowMobile
        ? `${meta.shortName} · ${dl.mobileSubmenuTitle}`
        : `${meta.shortName} · ${dl.archSubmenuTitle}`,
      submenuHint: osComingSoon
        ? dl.comingSoon.roadmapNote
        : os === 'miniprogram'
        ? dl.miniProgramQr.directScanTitle
        : isRowMobile
        ? dl.mobileSubmenuHint
        : dl.selectArchHint,
    };

    if (os === 'miniprogram' && !osComingSoon) {
      return {
        ...platform,
        panel: <MiniProgramQrCard variant="compact" testId="miniprogram-qr-popover" />,
        compactPanel: <MiniProgramQrCard variant="compact" testId="miniprogram-qr-mobile" />,
      };
    }

    const options = rowArtifacts.map(toOption);

    if (isRowMobile && !osComingSoon) {
      platform.filter = {
        options: DEVICE_FILTER_IDS.map((filterId) => ({
          id: filterId,
          label: dl.deviceFormFilter[filterId],
          icon:
            filterId === 'phone' ? (
              <Smartphone className="w-3 h-3 shrink-0" />
            ) : filterId === 'tablet' ? (
              <Tablet className="w-3 h-3 shrink-0" />
            ) : undefined,
        })),
        value: deviceFilter,
        onChange: (filterId) => setDeviceFilter(filterId as DeviceFilterId),
      };
      platform.options = options;
      platform.submenuAction =
        qrCandidateArtifacts.length > 0 ? (
          <button
            type="button"
            data-testid="submenu-qr-toggle"
            onClick={(event) => {
              event.stopPropagation();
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
        ) : undefined;
    } else {
      platform.options = options;
    }

    if (os === 'linux') {
      platform.note = dl.linuxStoreNote;
    }

    if (isActiveOs && isRowMobile && showSubmenuQr && !osComingSoon) {
      platform.panel = mobileChannelQrPanel;
    }

    return platform;
  };

  const groups: readonly SdkworkDownloadMenuGroup[] = [
    {
      id: 'desktop',
      heading: dl.desktopHeading,
      platforms: DESKTOP_OS_ORDER.map(buildPlatform),
    },
    {
      id: 'mobile',
      heading: dl.mobileHeading,
      platforms: MOBILE_OS_ORDER.map(buildPlatform),
    },
  ];

  return (
    <SdkworkDownloadMenu
      activePlatformId={activeOs}
      align={popoverAlign}
      groups={groups}
      labels={labels}
      onActivePlatformChange={(platformId) => activateOs(platformId as PlatformOsId)}
      onOpenAllOptions={onOpenAllOptions}
      onOpenChange={updateOpen}
      onSelectOption={handleSelectOption}
      onSelectPlatform={handleSelectPlatform}
      onTriggerPrimary={() => handleTriggerPrimary(triggerArtifact)}
      open={open}
      panelClassName="codex-scroll"
      placement={popoverPlacement}
      showTriggerIcon={showIcon}
      submenuSide={submenuSide}
      testIds={{
        trigger: triggerTestId,
        menu: 'download-popover-menu',
        submenu: 'download-arch-submenu',
        platformRow: (platformId) => `download-os-row-${platformId}`,
        option: (_platformId, optionId) => `download-artifact-${optionId}`,
      }}
      triggerClassName={buttonClassName}
      triggerIcon={isDefaultComingSoon ? <Clock className="w-4 h-4 shrink-0" /> : undefined}
      triggerLabel={autoButtonLabel}
      wrapperClassName={wrapperClassName}
    />
  );
}
