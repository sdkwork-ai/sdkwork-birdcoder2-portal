import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, QrCode } from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { buildQrSvgData } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  getDefaultSocialRegion,
  getSocialChannels,
  SOCIAL_SECTION_COPY,
  SocialChannelId,
  SocialRegion,
} from '@sdkwork/birdcoder2-portal-pc-core';

function SocialPlatformIcon({ id, className = 'w-4 h-4' }: { id: SocialChannelId; className?: string }) {
  switch (id) {
    case 'wechat-oa':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M9.5 4.5C5.36 4.5 2 7.26 2 10.67c0 1.94 1.09 3.67 2.8 4.8l-.7 2.13 2.47-1.24c.9.25 1.9.39 2.93.39.32 0 .64-.02.95-.05-.21-.56-.32-1.15-.32-1.77 0-3.04 2.96-5.5 6.6-5.5.34 0 .68.02 1.01.07C17.07 6.61 13.63 4.5 9.5 4.5Zm-2.6 4.55a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm5.15 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" />
          <path d="M17.2 10.6c-3.15 0-5.7 2.12-5.7 4.74 0 2.61 2.55 4.73 5.7 4.73.68 0 1.34-.1 1.95-.29l1.86.94-.52-1.6c1.27-.9 2.09-2.25 2.09-3.78 0-2.62-2.55-4.74-5.7-4.74Zm-1.9 3.87a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Zm3.8 0a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
        </svg>
      );
    case 'wechat-group':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <circle cx="9" cy="8.5" r="3" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path d="M3.5 18.5c.6-2.9 2.75-4.5 5.5-4.5s4.9 1.6 5.5 4.5" />
          <path d="M15.2 14.3c2 .25 3.6 1.55 4.3 3.9" />
        </svg>
      );
    case 'douyin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M15.7 3.5c.56 2.16 2.1 3.69 4.26 4.02v2.9a7.17 7.17 0 0 1-4.23-1.35v6.02a5.54 5.54 0 1 1-4.78-5.49v3.01a2.6 2.6 0 1 0 1.84 2.48V3.5h2.91Z" />
        </svg>
      );
    case 'bilibili':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="m8.2 4.2 2.4 2.3M15.8 4.2l-2.4 2.3" />
          <rect x="3.5" y="6.8" width="17" height="12.4" rx="3.4" />
          <path d="M8.7 11.4v2.2M15.3 11.4v2.2" strokeWidth="2.1" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.244 3H21l-6.02 6.88L22.06 21h-5.54l-4.34-5.68L7.21 21H4.45l6.44-7.36L4.1 3h5.68l3.92 5.19L18.244 3Zm-.97 16.3h1.53L8.94 4.62H7.3l9.974 14.68Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M13.5 21v-7.6h2.55l.38-2.96H13.5V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.29-.12-2.26 0-3.81 1.38-3.81 3.92v2.18H7.88v2.96h2.56V21h3.06Z" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M19.27 6.33a16.4 16.4 0 0 0-4.05-1.26.06.06 0 0 0-.06.03c-.18.31-.37.72-.51 1.04a15.1 15.1 0 0 0-4.53 0 10.6 10.6 0 0 0-.52-1.04.06.06 0 0 0-.06-.03 16.4 16.4 0 0 0-4.05 1.26.05.05 0 0 0-.02.02C2.9 10.22 2.2 14 2.54 17.73a.07.07 0 0 0 .03.05 16.5 16.5 0 0 0 4.97 2.51.06.06 0 0 0 .07-.02c.38-.52.72-1.07 1.02-1.65a.06.06 0 0 0-.03-.08 10.9 10.9 0 0 1-1.55-.74.06.06 0 0 1-.01-.1c.1-.08.21-.16.31-.24a.06.06 0 0 1 .06-.01c3.25 1.48 6.77 1.48 9.98 0a.06.06 0 0 1 .06.01c.1.08.2.16.31.24a.06.06 0 0 1 0 .1c-.5.29-1.01.54-1.55.74a.06.06 0 0 0-.03.08c.3.58.64 1.13 1.02 1.65a.06.06 0 0 0 .07.02 16.5 16.5 0 0 0 4.97-2.51.07.07 0 0 0 .03-.05c.41-4.32-.69-8.07-2.92-11.38a.05.05 0 0 0-.02-.02ZM9.45 15.44c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2 1.8.9 1.79 2-.79 2-1.79 2Zm5.1 0c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2 1.8.9 1.79 2-.79 2-1.79 2Z" />
        </svg>
      );
    case 'github':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2.75a9.25 9.25 0 0 0-2.92 18.03c.46.08.63-.2.63-.44v-1.56c-2.58.56-3.12-1.24-3.12-1.24-.42-1.07-1.03-1.36-1.03-1.36-.84-.58.06-.56.06-.56.93.07 1.42.95 1.42.95.82 1.42 2.16 1.01 2.69.77.08-.6.32-1.01.58-1.24-2.06-.24-4.23-1.03-4.23-4.58 0-1.01.36-1.84.95-2.49-.1-.23-.41-1.18.09-2.46 0 0 .78-.25 2.55.95a8.8 8.8 0 0 1 4.64 0c1.77-1.2 2.54-.95 2.54-.95.51 1.28.2 2.23.1 2.46.59.65.95 1.48.95 2.49 0 3.56-2.17 4.34-4.24 4.57.33.29.63.86.63 1.73v2.57c0 .25.17.53.64.44A9.25 9.25 0 0 0 12 2.75Z"
          />
        </svg>
      );
  }
}

export function FooterSocialBar() {
  const { locale, oemConfig } = usePreferences();
  const sectionCopy = SOCIAL_SECTION_COPY[locale];

  const [region, setRegion] = useState<SocialRegion>(() => getDefaultSocialRegion(locale));
  const [selectedByRegion, setSelectedByRegion] = useState<Record<SocialRegion, SocialChannelId>>({
    cn: 'wechat-oa',
    global: 'x',
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setRegion(getDefaultSocialRegion(locale));
  }, [locale]);

  const channels = useMemo(
    () => getSocialChannels(region, oemConfig, locale),
    [region, oemConfig, locale],
  );
  const activeChannel = useMemo(
    () => channels.find((c) => c.id === selectedByRegion[region]) ?? channels[0],
    [channels, region, selectedByRegion],
  );
  const activeCopy = activeChannel.labels[locale];
  const qrData = useMemo(() => buildQrSvgData(activeChannel.qrUrl, 2), [activeChannel.qrUrl]);

  const handleSelectChannel = (channelId: SocialChannelId) => {
    setSelectedByRegion((prev) => ({
      ...prev,
      [region]: channelId,
    }));
  };

  const handleCopyHandle = async () => {
    try {
      await navigator.clipboard.writeText(activeChannel.handle);
    } catch {
      // Clipboard fallback in restricted headless environments
    }
    setCopiedId(activeChannel.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === activeChannel.id ? null : prev));
    }, 1800);
  };

  return (
    <section
      data-testid="footer-social-bar"
      aria-label={sectionCopy.heading}
      className="border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06] pt-8 pb-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
    >
      {/* Left: Heading, Region Switcher & Social Channel Selector */}
      <div className="flex-1 min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-[#0B1B36] dark:text-white tracking-tight">
              {sectionCopy.heading}
            </h3>
            <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-0.5">
              {sectionCopy.subhead}
            </p>
          </div>

          {/* China Mainland vs Global Edition Segmented Toggle */}
          <div
            role="tablist"
            aria-label={sectionCopy.regionSwitchAria}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F7FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] shrink-0"
          >
            {(['cn', 'global'] as SocialRegion[]).map((reg) => {
              const active = region === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`social-region-${reg}`}
                  onClick={() => setRegion(reg)}
                  className={`px-3 py-1.5 rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {sectionCopy.regions[reg]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Social Platform Buttons */}
        <ul
          aria-label={sectionCopy.channelListAria}
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
        >
          {channels.map((channel) => {
            const active = activeChannel.id === channel.id;
            const label = channel.labels[locale];
            return (
              <li key={channel.id} className="min-w-0">
                <button
                  type="button"
                  data-testid={`social-channel-${channel.id}`}
                  aria-pressed={active}
                  onMouseEnter={() => handleSelectChannel(channel.id)}
                  onClick={() => handleSelectChannel(channel.id)}
                  className={`w-full group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left cursor-pointer min-w-0 transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-[#F3F7FF] hover:bg-[#E5EEFD] text-[#0B1B36] dark:bg-[#0D1A33] dark:hover:bg-[#132547] dark:text-white ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-white/15 text-white'
                        : 'bg-white dark:bg-[#152B52] text-[#2563EB] dark:text-[#38BDF8]'
                    }`}
                  >
                    <SocialPlatformIcon id={channel.id} className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold leading-tight truncate">
                      {label.name}
                    </span>
                    <span
                      className={`block text-[10.5px] leading-tight mt-0.5 truncate ${
                        active ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                      }`}
                    >
                      {label.badge}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right: Scannable Real QR Code Spotlight Card */}
      <div
        data-testid="social-qr-spotlight"
        className="w-full lg:w-[410px] xl:w-[445px] shrink-0 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-3.5 sm:p-4 flex items-center gap-4"
      >
        <div className="w-[88px] h-[88px] rounded-xl bg-white ring-1 ring-[#0B1B36]/[0.08] p-1.5 shrink-0 flex items-center justify-center">
          <svg
            data-testid="social-qr-svg"
            viewBox={`0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}`}
            className="w-full h-full"
            role="img"
            aria-label={`${activeCopy.name} ${sectionCopy.qrAriaSuffix}`}
          >
            <rect width={qrData.viewBoxSize} height={qrData.viewBoxSize} fill="#FFFFFF" />
            <path d={qrData.pathData} fill="#0B1B36" />
          </svg>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
            <div className="inline-flex items-center gap-1.5 min-w-0">
              <span className="text-[#2563EB] dark:text-[#38BDF8] shrink-0">
                <SocialPlatformIcon id={activeChannel.id} className="w-3.5 h-3.5" />
              </span>
              <span
                data-testid="social-qr-title"
                className="text-xs font-semibold text-[#0B1B36] dark:text-white"
              >
                {activeCopy.name}
              </span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10.5px] font-medium text-[#2563EB] dark:text-[#38BDF8] shrink-0">
              <QrCode className="w-3 h-3" />
              <span>{sectionCopy.scanHint}</span>
            </span>
          </div>

          <p className="text-[11.5px] leading-snug text-[#4B6488] dark:text-[#93ACD3]">
            {activeCopy.qrCaption}
          </p>

          <p
            data-testid="social-qr-handle"
            className="text-[11px] font-mono text-[#0B1B36] dark:text-[#CFE1FF] truncate"
            title={activeChannel.handle}
          >
            {activeChannel.handle}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              data-testid="social-qr-copy"
              onClick={handleCopyHandle}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-[#E5EEFD] dark:bg-[#152B52] dark:hover:bg-[#1C386A] text-[10.5px] font-medium text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
            >
              {copiedId === activeChannel.id ? (
                <>
                  <Check className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{sectionCopy.copiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-[#4B6488] dark:text-[#93ACD3]" />
                  <span>{sectionCopy.copyLabel}</span>
                </>
              )}
            </button>

            {activeChannel.externalUrl && (
              <a
                data-testid="social-qr-visit"
                href={activeChannel.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-[#E5EEFD] dark:bg-[#152B52] dark:hover:bg-[#1C386A] text-[10.5px] font-medium text-[#2563EB] dark:text-[#38BDF8] transition-colors"
              >
                <span>{sectionCopy.visitLabel}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
