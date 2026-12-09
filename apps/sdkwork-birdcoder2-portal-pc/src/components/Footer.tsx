import React from 'react';
import { ArrowRight, Check, Globe, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SurfaceId } from '../data/codexData';
import { ACCENT_THEME_PRESETS } from '../utils/oem';
import { LOCALE_OPTIONS, SupportedLocale, THEME_OPTIONS, ThemePreference } from '../utils/preferences';
import { PageId, parseHashToRoute } from '../utils/pageRoutes';
import { DownloadArtifact } from '../utils/platformDetection';
import { DownloadTriggerPopover } from './DownloadTriggerPopover';
import { FooterSocialBar } from './FooterSocialBar';
import { BirdcoderMark } from './OpenAILogo';

interface FooterProps {
  onNavigatePage: (page: PageId, sectionAnchor?: string | null, surface?: SurfaceId) => void;
  onOpenDownload: () => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  onSelectSurface: (surface: SurfaceId) => void;
}

const THEME_ICONS: Record<ThemePreference, React.ReactNode> = {
  light: <Sun className="w-3.5 h-3.5" />,
  dark: <Moon className="w-3.5 h-3.5" />,
  system: <Monitor className="w-3.5 h-3.5" />,
};

function PoliceFilingBadge() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="w-3.5 h-3.5 shrink-0 text-[#2563EB] dark:text-[#38BDF8]"
      fill="none"
    >
      <path
        d="M10 2.2 16 4.7v4.7c0 3.7-2.55 6.98-6 8.25-3.45-1.27-6-4.55-6-8.25V4.7L10 2.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 6.2v6.6M7.2 9.2h5.6"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Footer({
  onNavigatePage,
  onOpenDownload,
  onDownloadArtifact,
  onSelectSurface,
}: FooterProps) {
  const {
    locale,
    setLocale,
    themePreference,
    setThemePreference,
    accentTheme,
    setAccentTheme,
    oemConfig,
    setOemModalOpen,
    t,
  } = usePreferences();

  const handleRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    surface?: SurfaceId,
  ) => {
    e.preventDefault();
    if (surface) {
      onSelectSurface(surface);
    }
    const parsed = parseHashToRoute(href);
    onNavigatePage(parsed.page, parsed.sectionAnchor, surface);
  };

  return (
    <>
      {/* Closing Conversion Banner — Flat Tonal Tech Blue Band */}
      <section className="py-16 sm:py-24 bg-[#E7F0FF] dark:bg-[#0E1E3A] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.06] transition-colors duration-200">
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 text-center">
          <h2
            className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] text-[#0B1B36] dark:text-white max-w-2xl mx-auto mb-5"
            style={{ textWrap: 'balance' }}
          >
            {t.footer.ctaHeadline}
          </h2>
          <p className="text-base sm:text-lg text-[#4B6488] dark:text-[#93ACD3] max-w-xl mx-auto mb-9">
            {t.footer.ctaSubhead}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <DownloadTriggerPopover
              triggerTestId="footer-download-trigger"
              wrapperClassName="relative inline-flex w-full sm:w-auto justify-center"
              buttonClassName="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              popoverAlign="center"
              popoverPlacement="top"
              submenuSide="right"
              onDownloadArtifact={onDownloadArtifact}
              onOpenAllOptions={onOpenDownload}
            />
            <a
              href="#/products/cli-ide"
              onClick={(e) => handleRouteClick(e, '#/products/cli-ide', 'cli')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] font-medium text-[#0B1B36] dark:text-white bg-white hover:bg-[#E6EFFD] dark:bg-[#122241] dark:hover:bg-[#19305A] ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1] rounded-full transition-colors whitespace-nowrap"
            >
              {t.footer.secondaryCta}
              <ArrowRight className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
            </a>
          </div>
        </div>
      </section>

      {/* Birdcoder Flat Borderless Editorial Footer */}
      <footer
        id="site-footer"
        className="bg-[#FFFFFF] dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06] py-14 sm:py-20 transition-colors duration-200"
      >
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-10 pb-12">
            <div className="col-span-2">
              <a
                href="#overview"
                onClick={(e) => handleRouteClick(e, '#overview')}
                className="inline-flex items-center gap-2.5 text-[#0B1B36] dark:text-white font-semibold text-base tracking-tight mb-3"
              >
                <BirdcoderMark className="w-7 h-7 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <span>{oemConfig.brandName}</span>
              </a>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] max-w-xs leading-relaxed">
                {t.footer.tagline}
              </p>
            </div>

            {t.footer.columns.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8] mb-4">
                  {col.heading}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => handleRouteClick(e, link.href, link.surface)}
                        className="text-xs sm:text-[13px] text-[#0B1B36] dark:text-[#E2ECFF] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Industry-standard Regional Social Media & QR Code Bar (China Mainland vs Global) */}
          <FooterSocialBar />

          {/* Bottom Control Strip */}
          <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] px-5 py-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-[#4B6488] dark:text-[#93ACD3]">
            <div className="flex flex-wrap items-center gap-5">
              <p className="text-[#0B1B36] dark:text-[#EFF6FF] font-medium">{t.footer.copyright}</p>
              <a
                href="#/legal/terms"
                onClick={(e) => handleRouteClick(e, '#/legal/terms')}
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
              >
                {t.footer.terms}
              </a>
              <a
                href="#/legal/privacy"
                onClick={(e) => handleRouteClick(e, '#/legal/privacy')}
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
              >
                {t.footer.privacy}
              </a>
              <a
                href="#/company/compliance"
                onClick={(e) => handleRouteClick(e, '#/company/compliance')}
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
              >
                {t.footer.security}
              </a>
            </div>

            {/* Industry-standard Footer Theme, Accent Palette, OEM & Locale Switcher (Flat Borderless) */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Accent Theme Swatches */}
              <div
                role="group"
                aria-label={
                  locale === 'zh-CN'
                    ? '主题配色'
                    : locale === 'ja'
                    ? 'テーマ配色'
                    : locale === 'es'
                    ? 'Color principal'
                    : 'Theme Accent Color'
                }
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E5EEFD] dark:bg-[#132547]"
              >
                {ACCENT_THEME_PRESETS.map((preset) => {
                  const active = accentTheme === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`footer-swatch-${preset.id}`}
                      title={preset.labels[locale]}
                      aria-label={preset.labels[locale]}
                      aria-pressed={active}
                      onClick={() => setAccentTheme(preset.id)}
                      className={`w-4 h-4 rounded-full inline-flex items-center justify-center transition-transform cursor-pointer ${
                        active ? 'scale-115 ring-2 ring-offset-2 ring-[#0B1B36] dark:ring-white dark:ring-offset-[#132547]' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: preset.swatchHex }}
                    >
                      {active && <Check className="w-2.5 h-2.5 text-white" />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="footer-oem-trigger"
                onClick={() => setOemModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5EEFD] hover:bg-[#D5E4FC] dark:bg-[#132547] dark:hover:bg-[#1A315B] text-[11px] font-medium text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                <span>
                  {locale === 'zh-CN'
                    ? 'OEM 配置'
                    : locale === 'ja'
                    ? 'OEM 設定'
                    : locale === 'es'
                    ? 'Config OEM'
                    : 'OEM Config'}
                </span>
              </button>

              <div
                role="radiogroup"
                aria-label={t.preferences.themeAria}
                className="inline-flex items-center gap-0.5 p-1 rounded-full bg-[#E5EEFD] dark:bg-[#132547]"
              >
                {THEME_OPTIONS.map((mode) => {
                  const active = themePreference === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setThemePreference(mode)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      {THEME_ICONS[mode]}
                      <span>{t.preferences.themeNames[mode]}</span>
                    </button>
                  );
                })}
              </div>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5EEFD] dark:bg-[#132547] text-[11px] font-medium text-[#0B1B36] dark:text-white cursor-pointer">
                <Globe className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <select
                  aria-label={t.preferences.selectLanguageAria}
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as SupportedLocale)}
                  className="bg-transparent focus:outline-none cursor-pointer pr-1 text-[#0B1B36] dark:text-white dark:bg-[#132547]"
                >
                  {LOCALE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.nativeLabel}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Regulatory Filing Bar: Centered ICP & Public Security Record */}
          <div
            data-testid="footer-regulatory-bar"
            className="mt-6 pt-5 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06] px-2 flex flex-wrap items-center justify-center text-center gap-x-6 gap-y-2 text-[12px] text-[#4B6488] dark:text-[#93ACD3]"
          >
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              {t.footer.icpText}
            </a>
            <a
              href="https://beian.mps.gov.cn/#/query/webSearch?code=11010802045128"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              <PoliceFilingBadge />
              <span>{t.footer.policeText}</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
