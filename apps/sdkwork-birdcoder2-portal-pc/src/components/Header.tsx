import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe,
  Menu,
  Monitor,
  Moon,
  Palette,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SurfaceId } from '../data/codexData';
import { ECOSYSTEM_TRANSLATIONS } from '../i18n/ecosystemTranslations';
import { GLOBAL_SEARCH_UI } from '../utils/globalSearch';
import { ACCENT_THEME_PRESETS, isExternalOpenPlatformUrl, sanitizeOpenPlatformTarget } from '../utils/oem';
import {
  LOCALE_OPTIONS,
  THEME_OPTIONS,
  ThemePreference,
  toggleEnglishChineseLocale,
} from '../utils/preferences';
import {
  getActiveHeaderSelection,
  PageId,
  parseHashToRoute,
} from '../utils/pageRoutes';
import { DownloadArtifact, resolveArtifact } from '../utils/platformDetection';
import { DownloadTriggerPopover } from './DownloadTriggerPopover';
import { BirdcoderMark } from './OpenAILogo';

interface HeaderProps {
  activePage: PageId;
  onNavigatePage: (page: PageId, sectionAnchor?: string | null, surface?: SurfaceId) => void;
  onOpenDownload: () => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  onSelectSurface: (surface: SurfaceId) => void;
  onOpenSearch: () => void;
}

const THEME_ICONS: Record<ThemePreference, React.ReactNode> = {
  light: <Sun className="w-3.5 h-3.5" />,
  dark: <Moon className="w-3.5 h-3.5" />,
  system: <Monitor className="w-3.5 h-3.5" />,
};

export function Header({
  activePage,
  onNavigatePage,
  onOpenDownload,
  onDownloadArtifact,
  onSelectSurface,
  onOpenSearch,
}: HeaderProps) {
  const {
    locale,
    setLocale,
    themePreference,
    resolvedTheme,
    setThemePreference,
    accentTheme,
    setAccentTheme,
    accentPalette,
    oemConfig,
    setOemModalOpen,
    localizeBrandData,
    t,
    detectedPlatform,
  } = usePreferences();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>('products');
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const hoverOpenedMenuRef = useRef<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setThemeMenuOpen(false);
        setMobileMenuOpen(false);
        hoverOpenedMenuRef.current = null;
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setThemeMenuOpen(false);
        hoverOpenedMenuRef.current = null;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const navGroups = t.header.navGroups;
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const searchUi = localizeBrandData(GLOBAL_SEARCH_UI[locale]);
  const currentGroup = navGroups.find((g) => g.id === activeMenu) ?? null;
  const { isHome, activeNavGroupId, activeRefId } = getActiveHeaderSelection(activePage);

  useEffect(() => {
    setExpandedMobileGroup(activeNavGroupId);
  }, [activeNavGroupId]);

  const handleLinkNavigation = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    options?: { action?: 'download'; surface?: SurfaceId },
  ) => {
    setActiveMenu(null);
    setThemeMenuOpen(false);
    setMobileMenuOpen(false);
    hoverOpenedMenuRef.current = null;
    if (options?.surface) {
      onSelectSurface(options.surface);
    }
    if (options?.action === 'download') {
      e.preventDefault();
      onOpenDownload();
      return;
    }
    const parsed = parseHashToRoute(href);
    e.preventDefault();
    onNavigatePage(parsed.page, parsed.sectionAnchor, options?.surface);
  };

  const openPlatformTarget = sanitizeOpenPlatformTarget(oemConfig.openPlatformUrl);
  const openPlatformExternal = isExternalOpenPlatformUrl(openPlatformTarget);
  const openPlatformRoute = openPlatformExternal ? null : parseHashToRoute(openPlatformTarget);
  const isOpenPlatformActive = Boolean(
    openPlatformRoute && activePage !== 'home' && openPlatformRoute.page === activePage,
  );

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => {
        setActiveMenu(null);
        hoverOpenedMenuRef.current = null;
      }}
      className={`sticky top-0 z-40 w-full backdrop-blur-md transition-colors duration-150 ${
        scrolled || activeMenu
          ? 'bg-[#F5F9FF]/95 dark:bg-[#091326]/95 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07]'
          : 'bg-white/95 dark:bg-[#060D1A]/95 border-b border-transparent'
      }`}
    >
      <div className="w-full max-w-[1760px] min-[1920px]:max-w-[1860px] mx-auto px-4 sm:px-6 xl:px-6 min-[1440px]:px-7 2xl:px-10 h-[60px] sm:h-[64px] min-[1440px]:h-[68px] flex items-center justify-between gap-3 xl:gap-4 min-[1440px]:gap-5 2xl:gap-6">
        {/* Zone 1: Single-line Brand Wordmark (Supports Live OEM Branding) */}
        <a
          href="#overview"
          data-testid="header-brand-wordmark"
          onClick={(e) => {
            e.preventDefault();
            setActiveMenu(null);
            setThemeMenuOpen(false);
            setMobileMenuOpen(false);
            hoverOpenedMenuRef.current = null;
            onNavigatePage('home', 'overview');
          }}
          className="inline-flex items-center gap-1.5 min-[1440px]:gap-2 text-[#0B1B36] dark:text-[#EFF6FF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
        >
          <BirdcoderMark className="w-[22px] h-[22px] min-[1440px]:w-[25px] min-[1440px]:h-[25px] 2xl:w-[27px] 2xl:h-[27px] text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
          <span className="text-[15.5px] min-[1360px]:text-[16.5px] min-[1440px]:text-[18px] 2xl:text-[19px] font-semibold tracking-[-0.02em] max-w-[135px] min-[1440px]:max-w-[165px] 2xl:max-w-[185px] truncate">
            {oemConfig.brandName}
          </span>
        </a>

        {/* Zone 2: Concise single-line global nav items + Home + direct API/SDK Reference links */}
        <nav
          aria-label={
            locale === 'zh-CN'
              ? '主导航'
              : locale === 'ja'
              ? 'メインナビゲーション'
              : locale === 'es'
              ? 'Navegación principal'
              : 'Primary navigation'
          }
          className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-1 min-[1440px]:gap-1.5 2xl:gap-2 min-[1720px]:gap-3"
        >
          <a
            href="#overview"
            data-testid="header-home"
            aria-current={isHome ? 'page' : undefined}
            onMouseEnter={() => {
              setActiveMenu(null);
              hoverOpenedMenuRef.current = null;
            }}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu(null);
              setThemeMenuOpen(false);
              setMobileMenuOpen(false);
              hoverOpenedMenuRef.current = null;
              onNavigatePage('home', 'overview');
            }}
            className={`relative px-1.5 2xl:px-2 py-2 text-[12px] min-[1440px]:text-[12.5px] 2xl:text-[13.5px] min-[1720px]:text-[14.5px] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 dark:focus-visible:ring-[#60A5FA]/50 rounded-sm ${
              isHome
                ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-semibold after:content-[""] after:absolute after:left-1.5 after:right-1.5 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#2563EB] dark:after:bg-[#38BDF8]'
                : 'text-[#4B6488] dark:text-[#93ACD3] font-medium hover:text-[#0B1B36] dark:hover:text-white'
            }`}
          >
            {t.header.homeLabel}
          </a>

          {navGroups.map((group) => {
            const isOpen = activeMenu === group.id;
            const isSelectedRoute = activeNavGroupId === group.id;
            return (
              <button
                key={group.id}
                type="button"
                aria-expanded={isOpen}
                aria-current={isSelectedRoute ? 'page' : undefined}
                onMouseEnter={() => {
                  setThemeMenuOpen(false);
                  if (activeMenu !== group.id) {
                    hoverOpenedMenuRef.current = group.id;
                    setActiveMenu(group.id);
                  }
                }}
                onClick={() => {
                  setThemeMenuOpen(false);
                  if (hoverOpenedMenuRef.current === group.id) {
                    hoverOpenedMenuRef.current = null;
                    setActiveMenu(group.id);
                    return;
                  }
                  setActiveMenu((prev) => (prev === group.id ? null : group.id));
                }}
                className={`relative inline-flex items-center px-1.5 2xl:px-2 py-2 text-[12px] min-[1440px]:text-[12.5px] 2xl:text-[13.5px] min-[1720px]:text-[14.5px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 dark:focus-visible:ring-[#60A5FA]/50 rounded-sm ${
                  isSelectedRoute
                    ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-semibold after:content-[""] after:absolute after:left-1.5 after:right-1.5 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#2563EB] dark:after:bg-[#38BDF8]'
                    : isOpen
                      ? 'text-[#0B1B36] dark:text-white font-medium after:content-[""] after:absolute after:left-1.5 after:right-1.5 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#0B1B36]/25 dark:after:bg-white/35'
                      : 'text-[#4B6488] dark:text-[#93ACD3] font-medium hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                <span>{group.label}</span>
              </button>
            );
          })}

          {t.header.referenceLinks.map((refLink) => {
            const isSelectedRoute = activeRefId === refLink.id;
            return (
              <a
                key={refLink.id}
                href={refLink.href}
                data-testid={`header-${refLink.id}`}
                aria-current={isSelectedRoute ? 'page' : undefined}
                onMouseEnter={() => {
                  setActiveMenu(null);
                  hoverOpenedMenuRef.current = null;
                }}
                onClick={(e) => handleLinkNavigation(e, refLink.href)}
                className={`relative px-1.5 2xl:px-2 py-2 text-[12px] min-[1440px]:text-[12.5px] 2xl:text-[13.5px] min-[1720px]:text-[14.5px] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 dark:focus-visible:ring-[#60A5FA]/50 rounded-sm ${
                  isSelectedRoute
                    ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-semibold after:content-[""] after:absolute after:left-1.5 after:right-1.5 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#2563EB] dark:after:bg-[#38BDF8]'
                    : 'text-[#4B6488] dark:text-[#93ACD3] font-medium hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                {refLink.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Global Search + Language & Theme Preferences + Open Platform + Primary Action */}
        <div className="flex items-center gap-1 min-[1440px]:gap-1.5 2xl:gap-2.5 shrink-0 relative">
          {/* Global Search Modal Trigger */}
          <button
            type="button"
            data-testid="header-search-trigger"
            aria-label={searchUi.triggerAria}
            title={searchUi.triggerAria}
            onClick={() => {
              setActiveMenu(null);
              setThemeMenuOpen(false);
              setMobileMenuOpen(false);
              hoverOpenedMenuRef.current = null;
              onOpenSearch();
            }}
            className="inline-flex items-center justify-center w-8 h-8 min-[1440px]:w-9 min-[1440px]:h-9 min-[1600px]:w-auto min-[1600px]:h-9 min-[1600px]:px-3.5 min-[1600px]:gap-2 rounded-full text-[13px] font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-[#0E1C36] dark:hover:bg-[#15284B] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Search className="w-3.5 h-3.5 min-[1440px]:w-4 min-[1440px]:h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
            <span className="hidden min-[1600px]:inline">{searchUi.triggerLabel}</span>
          </button>

          {/* English <-> Chinese Language Switcher */}
          <button
            type="button"
            data-testid="header-language-toggle"
            aria-label={
              locale === 'zh-CN'
                ? 'Switch interface language to English'
                : locale === 'ja'
                ? '表示言語を簡体字中国語に切り替え'
                : locale === 'es'
                ? 'Cambiar idioma a chino simplificado'
                : 'Switch interface language to Simplified Chinese'
            }
            aria-pressed={locale === 'zh-CN'}
            title={
              locale === 'zh-CN'
                ? 'Switch to English'
                : locale === 'ja'
                ? '簡体字中国語に切り替え'
                : locale === 'es'
                ? 'Cambiar a chino simplificado'
                : '切换为简体中文'
            }
            onClick={() => {
              setActiveMenu(null);
              setThemeMenuOpen(false);
              setLocale(toggleEnglishChineseLocale(locale));
            }}
            className="inline-flex items-center gap-1 min-[1600px]:gap-1.5 px-2 2xl:px-3 h-8 min-[1440px]:h-9 rounded-full text-[11.5px] 2xl:text-[13px] font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-[#0E1C36] dark:hover:bg-[#15284B] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Globe className="hidden min-[1600px]:inline-block w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
            <span
              className={
                locale === 'en'
                  ? 'font-semibold text-[#2563EB] dark:text-[#38BDF8]'
                  : 'text-[#4B6488] dark:text-[#93ACD3]'
              }
            >
              EN
            </span>
            <span aria-hidden="true" className="opacity-40">
              /
            </span>
            <span
              className={
                locale === 'zh-CN'
                  ? 'font-semibold text-[#2563EB] dark:text-[#38BDF8]'
                  : 'text-[#4B6488] dark:text-[#93ACD3]'
              }
            >
              中文
            </span>
          </button>

          {/* Theme Mode & Color Selector */}
          <div className="relative">
            <button
              type="button"
              data-testid="header-theme-trigger"
              aria-label={t.preferences.themeAria}
              aria-haspopup="menu"
              aria-expanded={themeMenuOpen}
              onClick={() => {
                setActiveMenu(null);
                setThemeMenuOpen((prev) => !prev);
              }}
              className="inline-flex items-center justify-center w-8 h-8 min-[1440px]:w-9 min-[1440px]:h-9 rounded-full text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-[#0E1C36] dark:hover:bg-[#15284B] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <span className="relative inline-flex items-center text-[#2563EB] dark:text-[#38BDF8]">
                {resolvedTheme === 'dark' ? (
                  <Moon className="w-3.5 h-3.5 min-[1440px]:w-4 min-[1440px]:h-4" />
                ) : (
                  <Sun className="w-3.5 h-3.5 min-[1440px]:w-4 min-[1440px]:h-4" />
                )}
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full -ml-1 -mt-2.5 shrink-0"
                  style={{ backgroundColor: accentPalette.primary }}
                />
              </span>
            </button>

            {themeMenuOpen && (
              <div
                role="menu"
                aria-label={t.preferences.themeLabel}
                className="animate-panel-reveal absolute right-0 mt-2 w-56 rounded-2xl bg-[#EFF5FF] dark:bg-[#0F1F3D] ring-1 ring-[#0B1B36]/[0.09] dark:ring-white/[0.1] shadow-[0_20px_50px_-12px_rgba(4,11,24,0.22)] dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.75)] p-2.5 z-50 space-y-2.5"
              >
                <div className="space-y-1">
                  {THEME_OPTIONS.map((mode) => {
                    const selected = themePreference === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          setThemePreference(mode);
                          setThemeMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-white dark:bg-[#193059] text-[#0B1B36] dark:text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:bg-white/70 dark:hover:bg-[#15294C] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          {THEME_ICONS[mode]}
                          <span>{t.preferences.themeNames[mode]}</span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />}
                      </button>
                    );
                  })}
                </div>

                {/* Theme Accent Swatches */}
                <div className="pt-2 space-y-1.5 bg-white/60 dark:bg-[#142647] rounded-xl p-2">
                  <p className="text-[10.5px] font-medium text-[#4B6488] dark:text-[#93ACD3] px-1">
                    {locale === 'zh-CN'
                      ? '主题配色'
                      : locale === 'ja'
                      ? 'テーマ配色'
                      : locale === 'es'
                      ? 'Color principal'
                      : 'Accent Color'}
                  </p>
                  <div className="flex items-center justify-between gap-1 px-1">
                    {ACCENT_THEME_PRESETS.map((preset) => {
                      const active = accentTheme === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          data-testid={`header-swatch-${preset.id}`}
                          title={preset.labels[locale]}
                          aria-label={preset.labels[locale]}
                          aria-pressed={active}
                          onClick={() => setAccentTheme(preset.id)}
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center transition-transform cursor-pointer ${
                            active ? 'scale-110 ring-2 ring-offset-2 ring-[#0B1B36] dark:ring-white dark:ring-offset-[#142647]' : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: preset.swatchHex }}
                        >
                          {active && <Check className="w-3 h-3 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setThemeMenuOpen(false);
                    setOemModalOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#193059] dark:hover:bg-[#224075] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>
                    {locale === 'zh-CN'
                      ? 'OEM 品牌与配色设置'
                      : locale === 'ja'
                      ? 'OEM・カラー設定'
                      : locale === 'es'
                      ? 'Configurar OEM y Color'
                      : 'OEM & Theme Config'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Direct OEM & Palette Trigger */}
          <button
            type="button"
            data-testid="header-oem-trigger"
            title={
              locale === 'zh-CN'
                ? '配色与 OEM 品牌配置'
                : locale === 'ja'
                ? 'OEM・テーマ設定'
                : locale === 'es'
                ? 'Configurar OEM'
                : 'OEM & Theme Config'
            }
            aria-label={
              locale === 'zh-CN'
                ? '打开主题配色与 OEM 配置'
                : locale === 'ja'
                ? 'テーマ配色と OEM 設定を開く'
                : locale === 'es'
                ? 'Abrir configuración de OEM y color'
                : 'Open Theme Color & OEM Configurator'
            }
            onClick={() => {
              setActiveMenu(null);
              setThemeMenuOpen(false);
              setOemModalOpen(true);
            }}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 min-[1440px]:w-9 min-[1440px]:h-9 rounded-full text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-[#0E1C36] dark:hover:bg-[#15284B] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Palette className="w-3.5 h-3.5 min-[1440px]:w-4 min-[1440px]:h-4 text-[#2563EB] dark:text-[#38BDF8]" />
          </button>

          <span
            aria-hidden="true"
            className="hidden sm:block h-4 w-px bg-[#0B1B36]/[0.1] dark:bg-white/[0.12] mx-0.5 shrink-0"
          />

          {/* Open Platform Top-Right Portal Trigger */}
          <a
            href={openPlatformTarget}
            data-testid="header-open-platform"
            target={openPlatformExternal ? '_blank' : undefined}
            rel={openPlatformExternal ? 'noopener noreferrer' : undefined}
            aria-current={isOpenPlatformActive ? 'page' : undefined}
            onClick={(e) => {
              if (openPlatformExternal) {
                setActiveMenu(null);
                setThemeMenuOpen(false);
                return;
              }
              handleLinkNavigation(e, openPlatformTarget);
            }}
            className={`hidden sm:inline-flex items-center justify-center gap-1.5 px-2.5 2xl:px-4 h-8 min-[1440px]:h-9 text-[12px] 2xl:text-[13.5px] min-[1720px]:text-[14px] font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
              isOpenPlatformActive
                ? 'bg-[#DCE8FE] dark:bg-[#183363] text-[#1D4ED8] dark:text-[#7DD3FC] ring-1 ring-[#2563EB]/30'
                : 'bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-[#0E1C36] dark:hover:bg-[#15284B] text-[#0B1B36] dark:text-[#EFF6FF] ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1]'
            }`}
          >
            <span>{t.header.openPlatformCta}</span>
            <ArrowUpRight className="hidden min-[1600px]:inline-block w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
          </a>

          <DownloadTriggerPopover
            triggerTestId="header-download-trigger"
            label={t.header.tryCta}
            showIcon={false}
            wrapperClassName="relative hidden sm:inline-flex"
            buttonClassName="inline-flex items-center justify-center px-2.5 2xl:px-4 h-8 min-[1440px]:h-9 text-[12px] 2xl:text-[13.5px] min-[1720px]:text-[14px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            popoverAlign="right"
            popoverPlacement="bottom"
            submenuSide="left"
            onOpenChange={(isOpen) => {
              if (isOpen) {
                setActiveMenu(null);
                setThemeMenuOpen(false);
              }
            }}
            onDownloadArtifact={onDownloadArtifact}
            onOpenAllOptions={onOpenDownload}
          />

          <button
            type="button"
            onClick={() => {
              setThemeMenuOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.header.closeMenuAria : t.header.openMenuAria}
            className="xl:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-[#0B1B36] dark:text-white bg-[#EFF5FF] dark:bg-[#0E1C36] hover:bg-[#E2ECFE] dark:hover:bg-[#15284B] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] transition-colors shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Dropdown Panel — Floating Absolute Popover (Zero Layout Shift) */}
      {currentGroup && (
        <div
          data-testid="header-nav-popover"
          className="animate-panel-reveal hidden xl:block absolute top-full left-0 right-0 z-50 bg-[#F4F8FF]/98 dark:bg-[#0B172E]/98 backdrop-blur-xl border-b border-[#0B1B36]/[0.08] dark:border-white/[0.09] shadow-[0_24px_56px_-16px_rgba(4,11,24,0.2)] dark:shadow-[0_28px_64px_-12px_rgba(0,0,0,0.75)]"
        >
          <div className="w-full max-w-[1760px] min-[1920px]:max-w-[1860px] mx-auto px-6 xl:px-8 2xl:px-10 py-8 grid grid-cols-12 gap-8">
            <div className="col-span-5 rounded-2xl bg-white dark:bg-[#10203D] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] p-6">
              <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                {currentGroup.label}
              </p>
              <h3 className="text-lg font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-2">
                {currentGroup.featuredTitle}
              </h3>
              <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                {currentGroup.featuredCopy}
              </p>
            </div>

            <div className="col-span-7 grid grid-cols-2 gap-3">
              {currentGroup.items.map((item) => {
                const parsed = parseHashToRoute(item.href);
                const isSelected = activePage !== 'home' && parsed.page === activePage;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleLinkNavigation(e, item.href, item)}
                    className={`group p-4 rounded-2xl transition-colors flex items-start justify-between gap-3 ring-1 ${
                      isSelected
                        ? 'bg-[#2563EB] text-white ring-[#2563EB]'
                        : 'bg-white dark:bg-[#10203D] hover:bg-[#E6EFFD] dark:hover:bg-[#162B52] ring-[#0B1B36]/[0.06] dark:ring-white/[0.07]'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-sm font-medium group-hover:underline underline-offset-4 ${
                          isSelected ? 'text-white' : 'text-[#0B1B36] dark:text-white'
                        }`}
                      >
                        {item.label}
                      </p>
                      <p
                        className={`text-xs mt-1 ${
                          isSelected ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected
                          ? 'text-white'
                          : 'text-[#2563EB] dark:text-[#38BDF8] group-hover:translate-x-0.5'
                      }`}
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer — Flat Borderless */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#F4F8FF] dark:bg-[#091428] px-5 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
          <button
            type="button"
            data-testid="mobile-header-search"
            aria-label={searchUi.triggerAria}
            onClick={() => {
              setActiveMenu(null);
              setThemeMenuOpen(false);
              setMobileMenuOpen(false);
              hoverOpenedMenuRef.current = null;
              onOpenSearch();
            }}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0F1E3A] hover:bg-[#E6EFFD] dark:hover:bg-[#15294C] text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 min-w-0 truncate">
              <Search className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
              <span className="truncate">{searchUi.inputPlaceholder}</span>
            </span>
            <span className="text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8] shrink-0">
              ⌘K
            </span>
          </button>

          <div className="space-y-2">
            <a
              href="#overview"
              data-testid="mobile-header-home"
              aria-current={isHome ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setActiveMenu(null);
                setThemeMenuOpen(false);
                setMobileMenuOpen(false);
                hoverOpenedMenuRef.current = null;
                onNavigatePage('home', 'overview');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                isHome
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-[#0F1E3A] text-[#0B1B36] dark:text-[#EFF6FF]'
              }`}
            >
              <span>{t.header.homeLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
            </a>

            <div className="grid grid-cols-2 gap-2">
              {t.header.referenceLinks.map((refLink) => {
                const isSelected = activeRefId === refLink.id;
                return (
                  <a
                    key={refLink.id}
                    href={refLink.href}
                    aria-current={isSelected ? 'page' : undefined}
                    onClick={(e) => handleLinkNavigation(e, refLink.href)}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-[#0F1E3A] text-[#0B1B36] dark:text-[#EFF6FF]'
                    }`}
                  >
                    <span className="truncate">{refLink.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>

          <nav
            aria-label={
              locale === 'zh-CN'
                ? '移动端导航'
                : locale === 'ja'
                ? 'モバイルナビゲーション'
                : locale === 'es'
                ? 'Navegación móvil'
                : 'Mobile navigation'
            }
            className="flex flex-col space-y-1.5"
          >
            {navGroups.map((group) => {
              const expanded = expandedMobileGroup === group.id;
              const isGroupSelected = activeNavGroupId === group.id;
              return (
                <div key={group.id} className="rounded-2xl bg-white dark:bg-[#0F1E3A] p-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setExpandedMobileGroup((prev) => (prev === group.id ? null : group.id))
                    }
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-[15px] font-medium rounded-xl transition-colors cursor-pointer ${
                      isGroupSelected
                        ? 'text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF5FF] dark:bg-[#142647]'
                        : 'text-[#0B1B36] dark:text-[#EFF6FF] hover:bg-[#EFF5FF] dark:hover:bg-[#15294C]'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] transition-transform duration-150 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-2 pb-2 pt-1 space-y-1">
                      {group.items.map((item) => {
                        const parsed = parseHashToRoute(item.href);
                        const isSelected = !activeRefId && activePage !== 'home' && parsed.page === activePage;
                        return (
                          <a
                            key={item.href}
                            href={item.href}
                            aria-current={isSelected ? 'page' : undefined}
                            onClick={(e) => handleLinkNavigation(e, item.href, item)}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                              isSelected
                                ? 'bg-[#2563EB] text-white'
                                : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white bg-[#F5F9FF] dark:bg-[#142647]'
                            }`}
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 opacity-75 shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Mobile Platform Quick Links */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
              {eco.mobileDrawer.quickLinksLabel}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {eco.mobileDrawer.quickLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkNavigation(e, link.href)}
                  className="px-2.5 py-2 rounded-xl text-xs font-medium text-center bg-white dark:bg-[#0F1E3A] text-[#0B1B36] dark:text-[#EFF6FF] hover:bg-[#E6EFFD] dark:hover:bg-[#15294C] transition-colors whitespace-nowrap truncate"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Mobile Theme & Accent Color Selector */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
              {t.preferences.themeLabel}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {THEME_OPTIONS.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setThemePreference(mode)}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    themePreference === mode
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white dark:bg-[#0F1E3A] text-[#4B6488] dark:text-[#93ACD3]'
                  }`}
                >
                  {THEME_ICONS[mode]}
                  <span>{t.preferences.themeNames[mode]}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#0F1E3A] rounded-xl px-3 py-2">
              <div className="flex items-center gap-2">
                {ACCENT_THEME_PRESETS.map((preset) => {
                  const active = accentTheme === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-label={preset.labels[locale]}
                      onClick={() => setAccentTheme(preset.id)}
                      className={`w-6 h-6 rounded-full inline-flex items-center justify-center cursor-pointer ${
                        active ? 'ring-2 ring-offset-2 ring-[#0B1B36] dark:ring-white' : ''
                      }`}
                      style={{ backgroundColor: preset.swatchHex }}
                    >
                      {active && <Check className="w-3 h-3 text-white" />}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setOemModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF5FF] dark:bg-[#142647] text-[11px] font-medium text-[#0B1B36] dark:text-white cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8]" />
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
            </div>
          </div>

          {/* Mobile Language Selector (4 Locales) */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
              {t.preferences.languageLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer ${
                    locale === opt.code
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white dark:bg-[#0F1E3A] text-[#4B6488] dark:text-[#93ACD3]'
                  }`}
                >
                  <span>{opt.nativeLabel}</span>
                  {locale === opt.code && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 grid grid-cols-2 gap-2">
            <a
              href={openPlatformTarget}
              data-testid="mobile-header-open-platform"
              target={openPlatformExternal ? '_blank' : undefined}
              rel={openPlatformExternal ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (!openPlatformExternal) {
                  handleLinkNavigation(e, openPlatformTarget);
                }
              }}
              className="w-full py-2.5 px-3 text-sm font-medium text-[#0B1B36] dark:text-white bg-white dark:bg-[#142647] hover:bg-[#E1ECFE] dark:hover:bg-[#1B335E] rounded-full transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>{t.header.openPlatformCta}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onDownloadArtifact(resolveArtifact(detectedPlatform.os, detectedPlatform.arch));
              }}
              className="w-full py-2.5 px-3 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors cursor-pointer whitespace-nowrap truncate"
            >
              {t.header.tryCta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
