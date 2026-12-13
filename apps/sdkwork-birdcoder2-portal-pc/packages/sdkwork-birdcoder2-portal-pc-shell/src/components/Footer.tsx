import React from 'react';
import { ArrowUpRight, Monitor, Moon, Palette, ShieldCheck, Sun } from 'lucide-react';
import {
  BirdcoderMark,
  DownloadTriggerPopover,
  usePreferences,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  DownloadArtifact,
  LOCALE_OPTIONS,
  ONLINE_EXPERIENCE_URL,
  PageId,
  parseRouteHref,
  PLATFORM_UI_COPY,
  SurfaceId,
  THEME_OPTIONS,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { FooterSocialBar } from './FooterSocialBar';

interface FooterProps {
  onNavigatePage: (page: PageId, sectionAnchor?: string | null, surface?: SurfaceId) => void;
  onNavigateHash: (hash: string) => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  onSelectSurface: (surface: SurfaceId) => void;
}

export function Footer({
  onNavigatePage,
  onNavigateHash,
  onDownloadArtifact,
  onSelectSurface,
}: FooterProps) {
  const {
    locale,
    isLocaleExplicit,
    setLocale,
    setLocaleAuto,
    themePreference,
    setThemePreference,
    oemConfig,
    setOemModalOpen,
    t,
  } = usePreferences();

  const platformCopy = PLATFORM_UI_COPY[locale];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    surface?: SurfaceId,
  ) => {
    e.preventDefault();
    if (surface) {
      onSelectSurface(surface);
    }
    const parsed = parseRouteHref(href);
    onNavigatePage(parsed.page, parsed.sectionAnchor, surface);
  };

  return (
    <footer className="bg-[#F3F7FF] dark:bg-[#050B16] text-[#0B1B36] dark:text-[#EFF6FF] transition-colors duration-150">
      {/* Bottom CTA Banner */}
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 pt-10 sm:pt-14 pb-10">
        <div className="rounded-2xl bg-[#E8F0FE] dark:bg-[#0D1A33] border border-[#0B1B36]/[0.06] dark:border-white/[0.08] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
              {t.footer.ctaHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
              {t.footer.ctaSubhead}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <DownloadTriggerPopover
              label={t.footer.primaryCta}
              popoverAlign="right"
              popoverPlacement="top"
              submenuSide="left"
              triggerTestId="footer-download-trigger"
              onDownloadArtifact={onDownloadArtifact}
            />

            <a
              href="/products/cli-ide"
              onClick={(e) => handleLinkClick(e, '/products/cli-ide', 'cli')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1C3563] text-sm font-medium text-[#0B1B36] dark:text-white transition-colors whitespace-nowrap"
            >
              <span>{t.footer.secondaryCta}</span>
            </a>

            <a
              href={ONLINE_EXPERIENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1C3563] text-sm font-medium text-[#1D4ED8] dark:text-[#7DD3FC] transition-colors whitespace-nowrap"
            >
              <span>{t.header.tryCta}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Columns & Social Bar */}
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 pb-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Brand Block + Surface Switcher */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <BirdcoderMark className="w-7 h-7 shrink-0" />
              <span className="text-base font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                {oemConfig.brandName}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3] max-w-sm">
              {t.footer.tagline}
            </p>

            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B6488] dark:text-[#93ACD3]">
                {platformCopy.surfaceNavTitle}
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                {[
                  { hash: '/', label: platformCopy.appSurfaceLink },
                  { hash: '/console/workspace', label: platformCopy.consoleSurfaceLink },
                  { hash: '/admin/operations', label: platformCopy.adminSurfaceLink },
                ].map((surfaceLink, idx) => (
                  <React.Fragment key={surfaceLink.hash}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#4B6488]/50 dark:text-[#93ACD3]/40 select-none">
                        ·
                      </span>
                    )}
                    <a
                      href={surfaceLink.hash}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateHash(surfaceLink.hash);
                      }}
                      className="font-medium text-[#314A70] hover:text-[#1D4ED8] dark:text-[#B6CAEB] dark:hover:text-white hover:underline underline-offset-4 transition-colors"
                    >
                      {surfaceLink.label}
                    </a>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Right Navigation Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {t.footer.columns.map((column) => (
              <div key={column.heading} className="space-y-3">
                <h3 className="text-xs font-semibold text-[#0B1B36] dark:text-white tracking-tight">
                  {column.heading}
                </h3>
                <ul className="space-y-2">
                  {column.links.map((link) => (
                    <li key={`${column.heading}-${link.href}-${link.label}`}>
                      <a
                        href={link.href}
                        onClick={(e) => handleLinkClick(e, link.href, link.surface)}
                        className="text-xs text-[#4B6488] hover:text-[#1D4ED8] dark:text-[#93ACD3] dark:hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Social QR Bar (CN & Global Editions) */}
        <FooterSocialBar />

        {/* Controls Row: Theme, OEM & Language */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1A33]">
              {THEME_OPTIONS.map((mode) => {
                const active = themePreference === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setThemePreference(mode)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                    }`}
                  >
                    {mode === 'dark' ? (
                      <Moon className="w-3 h-3" />
                    ) : mode === 'light' ? (
                      <Sun className="w-3 h-3" />
                    ) : (
                      <Monitor className="w-3 h-3" />
                    )}
                    <span>{t.preferences.themeNames[mode]}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOemModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#E4EEFE] dark:bg-[#0D1A33] dark:hover:bg-[#142647] text-[11px] font-medium text-[#0B1B36] dark:text-[#B6CAEB] transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>OEM</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1A33]">
            {LOCALE_OPTIONS.map((opt) => {
              const active = locale === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              );
            })}
            <button
              type="button"
              data-testid="footer-locale-auto"
              aria-pressed={!isLocaleExplicit}
              onClick={() => setLocaleAuto()}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                isLocaleExplicit
                  ? 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  : 'bg-[#2563EB] text-white'
              }`}
            >
              {t.preferences.followSystemLabel}
            </button>
          </div>
        </div>

        {/* Centered Legal, ICP & Public Security Filing Row */}
        <div
          data-testid="footer-legal-compliance"
          className="pt-6 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06] flex flex-col items-center justify-center text-center gap-2.5 text-[11.5px] text-[#4B6488] dark:text-[#93ACD3]"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            <span>{t.footer.copyright}</span>
            <a
              href="/legal/terms"
              onClick={(e) => handleLinkClick(e, '/legal/terms')}
              className="hover:text-[#0B1B36] dark:hover:text-white transition-colors"
            >
              {t.footer.terms}
            </a>
            <a
              href="/legal/privacy"
              onClick={(e) => handleLinkClick(e, '/legal/privacy')}
              className="hover:text-[#0B1B36] dark:hover:text-white transition-colors"
            >
              {t.footer.privacy}
            </a>
            <a
              href="/company/compliance"
              onClick={(e) => handleLinkClick(e, '/company/compliance')}
              className="hover:text-[#0B1B36] dark:hover:text-white transition-colors"
            >
              {t.footer.security}
            </a>
          </div>

          <div
            data-testid="footer-filing-centered"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5"
          >
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0B1B36] dark:hover:text-white transition-colors"
            >
              {t.footer.icpText}
            </a>
            <a
              href="https://beian.mps.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#0B1B36] dark:hover:text-white transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
              <span>{t.footer.policeText}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
