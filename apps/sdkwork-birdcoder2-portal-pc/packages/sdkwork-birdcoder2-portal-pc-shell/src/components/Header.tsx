import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  Globe,
  Menu,
  Monitor,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import {
  BirdcoderMark,
  DownloadTriggerPopover,
  ECOSYSTEM_TRANSLATIONS,
  usePreferences,
  useRuntime,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  CONSOLE_PLATFORM_URL,
  DownloadArtifact,
  getActiveHeaderSelection,
  isExternalOpenPlatformUrl,
  LOCALE_OPTIONS,
  ONLINE_EXPERIENCE_URL,
  PageId,
  parseRouteHref,
  PLATFORM_UI_COPY,
  sanitizeOpenPlatformTarget,
  SurfaceId,
  THEME_OPTIONS,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface HeaderProps {
  activePage: PageId;
  onNavigatePage: (page: PageId, sectionAnchor?: string | null, surface?: SurfaceId) => void;
  onDownloadArtifact: (artifact: DownloadArtifact) => void;
  onSelectSurface: (surface: SurfaceId) => void;
  onOpenSearch: () => void;
  onOpenWorkspaceSession: () => void;
}

export function Header({
  activePage,
  onNavigatePage,
  onDownloadArtifact,
  onSelectSurface,
  onOpenSearch,
  onOpenWorkspaceSession,
}: HeaderProps) {
  const {
    locale,
    isLocaleExplicit,
    setLocale,
    setLocaleAuto,
    themePreference,
    setThemePreference,
    oemConfig,
    setOemModalOpen,
    localizeBrandData,
    t,
  } = usePreferences();
  const { iamSession, isOnline } = useRuntime();

  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const platformCopy = PLATFORM_UI_COPY[locale];

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeNavTimerRef = useRef<number | null>(null);

  const activeSelection = getActiveHeaderSelection(activePage);
  const openPlatformTarget = sanitizeOpenPlatformTarget(oemConfig.openPlatformUrl);
  const isOpenPlatformExternal = isExternalOpenPlatformUrl(openPlatformTarget);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setActionsMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
        setActionsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const clearNavTimer = () => {
    if (closeNavTimerRef.current !== null) {
      window.clearTimeout(closeNavTimerRef.current);
      closeNavTimerRef.current = null;
    }
  };

  const openNavMenu = (groupId: string) => {
    clearNavTimer();
    setActionsMenuOpen(false);
    setOpenMenuId(groupId);
  };

  const scheduleNavClose = () => {
    clearNavTimer();
    closeNavTimerRef.current = window.setTimeout(() => {
      setOpenMenuId(null);
    }, 140);
  };

  const handleRouteHref = (href: string, surface?: SurfaceId) => {
    setOpenMenuId(null);
    setActionsMenuOpen(false);
    setMobileOpen(false);
    if (surface) {
      onSelectSurface(surface);
    }
    const parsed = parseRouteHref(href);
    onNavigatePage(parsed.page, parsed.sectionAnchor, surface);
  };

  const handleOpenPlatformClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setActionsMenuOpen(false);
    if (isOpenPlatformExternal) return;
    e.preventDefault();
    handleRouteHref(openPlatformTarget);
  };

  const currentLocaleLabel =
    LOCALE_OPTIONS.find((item) => item.code === locale)?.shortLabel ??
    (locale === 'zh-CN' ? '中文' : locale.toUpperCase());

  return (
    <header
      ref={headerRef}
      className="relative z-40 shrink-0 w-full bg-white/95 dark:bg-[#060D1A]/95 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.06] backdrop-blur-md transition-colors duration-150"
    >
      {!isOnline && (
        <div
          data-testid="offline-recovery-banner"
          role="status"
          className="w-full bg-[#FEF3C7] dark:bg-[#23190B] text-[#92400E] dark:text-[#FCD34D] text-[13px] font-medium px-4 py-1.5 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{platformCopy.offlineBanner}</span>
        </div>
      )}

      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-4 min-[1520px]:px-6 2xl:px-8 h-[70px] flex items-center justify-between gap-2.5 sm:gap-3 min-[1520px]:gap-4">
        {/* Left: Brand Logo + Desktop Navigation */}
        <div className="flex items-center gap-2 min-[1520px]:gap-4 shrink-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setOpenMenuId(null);
              setActionsMenuOpen(false);
              setMobileOpen(false);
              onNavigatePage('home', 'overview');
            }}
            className="inline-flex items-center gap-2 shrink-0 py-1 bg-transparent transition-opacity hover:opacity-85 cursor-pointer"
          >
            <BirdcoderMark className="w-7 h-7 shrink-0" />
            <span className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[#0B1B36] dark:text-white whitespace-nowrap">
              {oemConfig.brandName}
            </span>
          </a>

          {/* Primary Nav — crisp 14px typography without boxed capsules */}
          <nav aria-label="Primary navigation" className="hidden min-[1400px]:flex items-center gap-1 min-[1520px]:gap-2 2xl:gap-3 shrink-0">
            <a
              href="/"
              data-testid="header-nav-home"
              aria-current={activeSelection.isHome ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                handleRouteHref('#overview');
              }}
              className={`px-1.5 min-[1520px]:px-2 py-2 border-b-2 text-[14px] font-medium transition-colors whitespace-nowrap ${
                activeSelection.isHome
                  ? 'border-[#2563EB] dark:border-[#38BDF8] text-[#1D4ED8] dark:text-[#60A5FA]'
                  : 'border-transparent text-[#314A70] hover:text-[#0B1B36] dark:text-[#C4D6F2] dark:hover:text-white'
              }`}
            >
              {t.header.homeLabel}
            </a>

            {t.header.navGroups.map((group) => {
              const isOpen = openMenuId === group.id;
              const isActive = activeSelection.activeNavGroupId === group.id;
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => openNavMenu(group.id)}
                  onMouseLeave={scheduleNavClose}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => handleRouteHref(group.href)}
                    className={`inline-flex items-center gap-1 px-1.5 min-[1520px]:px-2 py-2 border-b-2 text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive || isOpen
                        ? 'border-[#2563EB] dark:border-[#38BDF8] text-[#1D4ED8] dark:text-[#60A5FA]'
                        : 'border-transparent text-[#314A70] hover:text-[#0B1B36] dark:text-[#C4D6F2] dark:hover:text-white'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`hidden 2xl:inline w-3.5 h-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      onMouseEnter={clearNavTimer}
                      onMouseLeave={scheduleNavClose}
                      className="absolute left-0 top-full pt-2 z-50 w-[580px]"
                    >
                      <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1] shadow-[0_24px_60px_-14px_rgba(4,11,24,0.28)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.82)] p-4 grid grid-cols-12 gap-4">
                        <div className="col-span-5 rounded-xl bg-white dark:bg-[#122447] p-4 flex flex-col justify-between">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
                              {group.label}
                            </p>
                            <h3 className="mt-1.5 text-[15px] font-semibold text-[#0B1B36] dark:text-white">
                              {group.featuredTitle}
                            </h3>
                            <p className="mt-1.5 text-[13px] leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
                              {group.featuredCopy}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRouteHref(group.href)}
                            className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline underline-offset-4 cursor-pointer self-start"
                          >
                            <span>{group.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="col-span-7 space-y-1">
                          {group.items.map((item) => (
                            <a
                              key={`${group.id}-${item.href}-${item.label}`}
                              href={item.href}
                              onClick={(e) => {
                                e.preventDefault();
                                handleRouteHref(item.href, item.surface);
                              }}
                              className="block rounded-xl px-3 py-2.5 hover:bg-white dark:hover:bg-[#14274A] transition-colors"
                            >
                              <p className="text-[13.5px] font-semibold text-[#0B1B36] dark:text-white">
                                {item.label}
                              </p>
                              <p className="mt-0.5 text-xs leading-snug text-[#4B6488] dark:text-[#93ACD3]">
                                {item.description}
                              </p>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Direct API Market & SDK Market Links */}
            {t.header.referenceLinks.map((refLink) => {
              const isActive = activeSelection.activeRefId === refLink.id;
              return (
                <a
                  key={refLink.id}
                  href={refLink.href}
                  data-testid={`header-ref-${refLink.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteHref(refLink.href);
                  }}
                  className={`px-1.5 min-[1520px]:px-2 py-2 border-b-2 text-[14px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#2563EB] dark:border-[#38BDF8] text-[#1D4ED8] dark:text-[#60A5FA]'
                      : 'border-transparent text-[#314A70] hover:text-[#0B1B36] dark:text-[#C4D6F2] dark:hover:text-white'
                  }`}
                >
                  {refLink.label}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right: Uncluttered 3-Item Zone (Wide Search Bar, Unified Controls Dropdown, Primary Download) */}
        <div className="flex items-center justify-end gap-2 min-[1520px]:gap-2.5 flex-1 min-w-0">
          <button
            type="button"
            data-testid="header-search-btn"
            onClick={() => {
              setActionsMenuOpen(false);
              onOpenSearch();
            }}
            aria-label={`${platformCopy.headerSearchPlaceholder} (⌘K)`}
            title={`${platformCopy.headerSearchPlaceholder} (⌘K)`}
            className="inline-flex items-center justify-between gap-2.5 h-9 flex-1 min-w-[132px] sm:min-w-[200px] min-[1400px]:min-w-[220px] max-w-[320px] px-3.5 rounded-lg bg-[#F3F7FF] hover:bg-[#EAF1FE] dark:bg-[#0D1A33] dark:hover:bg-[#132445] border border-[#0B1B36]/[0.08] hover:border-[#2563EB]/35 dark:border-white/[0.1] dark:hover:border-[#38BDF8]/40 text-[13.5px] font-normal text-[#567094] dark:text-[#8FA8CC] transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <Search className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
              <span className="truncate">{platformCopy.headerSearchPlaceholder}</span>
            </span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white/85 dark:bg-[#081224] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] font-mono text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3] shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Consolidated Workspace & Preferences Dropdown (Try Birdcoder, Workspace, Open Platform, Language, Theme, OEM) */}
          <div className="relative hidden sm:block shrink-0">
            <button
              type="button"
              data-testid="header-controls-dropdown"
              onClick={() => {
                setOpenMenuId(null);
                setActionsMenuOpen((prev) => !prev);
              }}
              aria-label={platformCopy.headerMenuAria}
              aria-haspopup="menu"
              aria-expanded={actionsMenuOpen}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#F3F7FF] hover:bg-[#E4EEFE] dark:bg-[#0E1C36] dark:hover:bg-[#15294F] border border-[#0B1B36]/[0.07] dark:border-white/[0.09] text-[13.5px] font-medium text-[#0B1B36] dark:text-[#E2ECFF] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
              <span>{currentLocaleLabel}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#4B6488] dark:text-[#93ACD3] transition-transform duration-150 ${
                  actionsMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {actionsMenuOpen && (
              <div
                role="menu"
                data-testid="header-controls-menu"
                className="absolute right-0 top-full mt-2.5 z-50 w-[320px] rounded-2xl bg-[#F3F7FF] dark:bg-[#0D1A33] ring-1 ring-[#0B1B36]/[0.09] dark:ring-white/[0.11] shadow-[0_24px_60px_-14px_rgba(4,11,24,0.3)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.84)] p-3.5 space-y-3.5"
              >
                {/* Workspace & Platform */}
                <div className="space-y-1.5">
                  <p className="px-1 text-xs font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                    {platformCopy.headerMenuWorkspaceSection}
                  </p>
                  <a
                    href={ONLINE_EXPERIENCE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="header-online-experience"
                    onClick={() => setActionsMenuOpen(false)}
                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-[#EEF4FF] hover:bg-[#DCE8FE] dark:bg-[#13264A] dark:hover:bg-[#1B3463] text-[14px] font-semibold text-[#1D4ED8] dark:text-[#7DD3FC] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>{t.header.tryCta}</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                  <button
                    type="button"
                    data-testid="header-workspace-session"
                    onClick={() => {
                      setActionsMenuOpen(false);
                      onOpenWorkspaceSession();
                    }}
                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white dark:bg-[#122447] hover:bg-[#E4EEFE] dark:hover:bg-[#17305D] text-[14px] font-medium text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Activity
                        className={`w-4 h-4 ${
                          iamSession.authenticated ? 'text-[#10B981]' : 'text-[#2563EB] dark:text-[#38BDF8]'
                        }`}
                      />
                      <span>
                        {iamSession.authenticated
                          ? platformCopy.workspaceButtonSignedIn
                          : platformCopy.workspaceButton}
                      </span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#4B6488] dark:text-[#93ACD3]" />
                  </button>

                  <a
                    href={openPlatformTarget}
                    target={isOpenPlatformExternal ? '_blank' : undefined}
                    rel={isOpenPlatformExternal ? 'noopener noreferrer' : undefined}
                    onClick={handleOpenPlatformClick}
                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white/75 dark:bg-[#10203E] hover:bg-white dark:hover:bg-[#17305D] text-[14px] font-medium text-[#0B1B36] dark:text-[#E2ECFF] transition-colors"
                  >
                    <span>{t.header.openPlatformCta}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#4B6488] dark:text-[#93ACD3]" />
                  </a>
                </div>

                {/* Language Selector */}
                <div className="pt-2.5 border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] space-y-2">
                  <p className="px-1 text-xs font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                    {platformCopy.headerMenuLanguageSection}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['zh-CN', 'en', 'ja', 'es'] as const).map((code) => {
                      const labels: Record<string, string> = {
                        'zh-CN': '简体中文',
                        en: 'English',
                        ja: '日本語',
                        es: 'Español',
                      };
                      const active = locale === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          data-testid={`locale-opt-${code}`}
                          onClick={() => {
                            setLocale(code);
                            setActionsMenuOpen(false);
                          }}
                          className={`px-3 py-2 rounded-xl text-[13.5px] font-medium text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white dark:bg-[#122447] text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#E4EEFE] dark:hover:bg-[#17305D]'
                          }`}
                        >
                          {labels[code]}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    data-testid="locale-opt-auto"
                    aria-pressed={!isLocaleExplicit}
                    onClick={() => {
                      setLocaleAuto();
                      setActionsMenuOpen(false);
                    }}
                    className={`mt-1.5 w-full px-3 py-2 rounded-xl text-[13.5px] font-medium text-left transition-colors cursor-pointer ${
                      isLocaleExplicit
                        ? 'bg-white dark:bg-[#122447] text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#E4EEFE] dark:hover:bg-[#17305D]'
                        : 'bg-[#2563EB] text-white'
                    }`}
                  >
                    {t.preferences.followSystemLabel}
                  </button>
                </div>

                {/* Theme & OEM Section */}
                <div className="pt-2.5 border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] space-y-2">
                  <p className="px-1 text-xs font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                    {platformCopy.headerMenuAppearanceSection}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {THEME_OPTIONS.map((mode) => {
                      const active = themePreference === mode;
                      const icon =
                        mode === 'dark' ? (
                          <Moon className="w-3.5 h-3.5" />
                        ) : mode === 'light' ? (
                          <Sun className="w-3.5 h-3.5" />
                        ) : (
                          <Monitor className="w-3.5 h-3.5" />
                        );
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setThemePreference(mode)}
                          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white dark:bg-[#122447] text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#E4EEFE] dark:hover:bg-[#17305D]'
                          }`}
                        >
                          {icon}
                          <span>{t.preferences.themeNames[mode]}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-testid="header-oem-btn"
                    onClick={() => {
                      setActionsMenuOpen(false);
                      setOemModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white dark:bg-[#122447] hover:bg-[#E4EEFE] dark:hover:bg-[#17305D] text-[13.5px] font-medium text-[#0B1B36] dark:text-[#E2ECFF] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Palette className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                      <span>{platformCopy.headerMenuOemAction}</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#4B6488] dark:text-[#93ACD3]" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Console CTA */}
          <div className="hidden sm:block shrink-0">
            <a
              href={CONSOLE_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="header-console-cta"
              className="inline-flex items-center justify-center h-10 px-5 text-[14px] font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-full transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{platformCopy.headerConsoleLabel}</span>
            </a>
          </div>

          {/* Mobile / Tablet Drawer Trigger */}
          <button
            type="button"
            data-testid="header-mobile-menu-btn"
            aria-label={mobileOpen ? t.header.closeMenuAria : t.header.openMenuAria}
            onClick={() => {
              setActionsMenuOpen(false);
              setMobileOpen((prev) => !prev);
            }}
            className="min-[1400px]:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F3F7FF] dark:bg-[#0E1C36] text-[#0B1B36] dark:text-white cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileOpen && (
        <div
          data-testid="mobile-nav-drawer"
          className="min-[1400px]:hidden bg-[#F3F7FF] dark:bg-[#0A152B] px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto text-[13.5px]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={CONSOLE_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="mobile-console-cta"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2563EB] text-white text-xs font-semibold"
            >
              <span>{platformCopy.headerConsoleLabel}</span>
            </a>

            <a
              href={ONLINE_EXPERIENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#132547] text-xs font-medium text-[#1D4ED8] dark:text-[#7DD3FC]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.header.tryCta}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenWorkspaceSession();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#132547] text-xs font-medium text-[#0B1B36] dark:text-white cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{platformCopy.workspaceButton}</span>
            </button>

            <DownloadTriggerPopover
              popoverAlign="left"
              popoverPlacement="bottom"
              submenuSide="right"
              triggerTestId="mobile-nav-download-trigger"
              buttonClassName="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#132547] text-xs font-medium text-[#0B1B36] dark:text-white cursor-pointer whitespace-nowrap"
              onDownloadArtifact={(artifact) => {
                setMobileOpen(false);
                onDownloadArtifact(artifact);
              }}
            />
          </div>

          {/* Quick Links */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B6488] dark:text-[#93ACD3]">
              {eco.mobileDrawer.quickLinksLabel}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="/"
                data-testid="mobile-nav-home"
                aria-current={activeSelection.isHome ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleRouteHref('#overview');
                }}
                className={`px-3 py-2 rounded-xl text-xs font-medium ${
                  activeSelection.isHome
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white dark:bg-[#122241] text-[#0B1B36] dark:text-[#E2ECFF]'
                }`}
              >
                {t.header.homeLabel}
              </a>
              {t.header.referenceLinks.map((refLink) => (
                <a
                  key={refLink.id}
                  href={refLink.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteHref(refLink.href);
                  }}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#122241] text-xs font-medium text-[#1D4ED8] dark:text-[#7DD3FC]"
                >
                  {refLink.label}
                </a>
              ))}
              {eco.mobileDrawer.quickLinks.map((qLink) => (
                <a
                  key={`${qLink.href}-${qLink.label}`}
                  href={qLink.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteHref(qLink.href);
                  }}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#122241] text-xs font-medium text-[#0B1B36] dark:text-[#E2ECFF]"
                >
                  {qLink.label}
                </a>
              ))}
            </div>
          </div>

          {/* Nav Groups */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {t.header.navGroups.map((group) => (
              <div key={group.id} className="rounded-xl bg-white dark:bg-[#10203D] p-3 space-y-1.5">
                <a
                  href={group.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteHref(group.href);
                  }}
                  className="block text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8]"
                >
                  {group.label}
                </a>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <a
                      key={`${group.id}-${item.label}`}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleRouteHref(item.href, item.surface);
                      }}
                      className="block text-xs text-[#0B1B36] dark:text-[#E2ECFF] py-0.5"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Locale + Theme Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-1">
              {(['zh-CN', 'en', 'ja', 'es'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    locale === code
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white dark:bg-[#122241] text-[#4B6488] dark:text-[#93ACD3]'
                  }`}
                >
                  {code === 'zh-CN' ? '中文' : code.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {THEME_OPTIONS.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setThemePreference(mode)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    themePreference === mode
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white dark:bg-[#122241] text-[#4B6488] dark:text-[#93ACD3]'
                  }`}
                >
                  {t.preferences.themeNames[mode]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
