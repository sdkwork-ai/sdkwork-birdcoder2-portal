import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Code2,
  Moon,
  PanelLeft,
  Search,
  Settings2,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { POSTMAN_STUDIO_UI } from '../i18n/postmanTranslations';

export interface ActivityRailItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface PostmanStudioShellProps {
  mode: 'api' | 'sdk';
  rootTestId: string;
  rootId: string;
  backHref: string;
  backLabel: string;
  backTestId: string;
  publisher: string;
  verified?: boolean;
  collectionOrPkgName: string;
  onBackToMarket: () => void;
  onSwitchMode?: (nextMode: 'api' | 'sdk') => void;
  onOpenHome?: () => void;
  onOpenSearch?: () => void;
  onOpenWorkspaceSession?: () => void;
  headerLeftExtra?: React.ReactNode;
  headerRightControls?: React.ReactNode;
  railItems: ActivityRailItem[];
  activeRailId: string;
  onSelectRail: (id: string) => void;
  explorerContent: React.ReactNode;
  rightDrawerOpen?: boolean;
  rightDrawerTitle?: string;
  onCloseRightDrawer?: () => void;
  rightDrawerContent?: React.ReactNode;
  children: React.ReactNode;
}

export function PostmanStudioShell({
  mode,
  rootTestId,
  rootId,
  backHref,
  backLabel,
  backTestId,
  publisher,
  verified,
  collectionOrPkgName,
  onBackToMarket,
  onSwitchMode,
  onOpenHome,
  onOpenSearch,
  onOpenWorkspaceSession,
  headerLeftExtra,
  headerRightControls,
  railItems,
  activeRailId,
  onSelectRail,
  explorerContent,
  rightDrawerOpen = false,
  rightDrawerTitle,
  onCloseRightDrawer,
  rightDrawerContent,
  children,
}: PostmanStudioShellProps) {
  const { locale, resolvedTheme, setThemePreference, oemConfig, t } = usePreferences();
  const studioUi = POSTMAN_STUDIO_UI[locale];
  const [desktopExplorerOpen, setDesktopExplorerOpen] = useState(true);
  const [mobileExplorerOpen, setMobileExplorerOpen] = useState(false);

  const handleToggleRail = (id: string) => {
    if (id === activeRailId && desktopExplorerOpen) {
      setDesktopExplorerOpen(false);
    } else {
      onSelectRail(id);
      setDesktopExplorerOpen(true);
    }
  };

  return (
    <section
      id={rootId}
      data-testid={rootTestId}
      className="h-screen w-full max-w-full overflow-hidden flex flex-col bg-[#F3F7FF] dark:bg-[#071122] text-[#0B1B36] dark:text-[#EFF6FF] transition-colors duration-150"
    >
      {/* Full-Screen Postman Workspace Top Bar */}
      <header className="h-12 shrink-0 w-full bg-white dark:bg-[#0C1930] border-b border-[#0B1B36]/[0.08] dark:border-white/[0.08] px-3 flex items-center justify-between gap-2 z-30">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {onOpenHome && (
            <button
              type="button"
              onClick={onOpenHome}
              title={oemConfig.brandName}
              aria-label={oemConfig.brandName}
              className="w-7 h-7 rounded-lg bg-[#2563EB] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              {oemConfig.brandName.slice(0, 1).toUpperCase()}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                setDesktopExplorerOpen((prev) => !prev);
              } else {
                setMobileExplorerOpen((prev) => !prev);
              }
            }}
            aria-label={studioUi.explorerToggleLabel}
            className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#F5F9FF] hover:bg-[#E7F0FF] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white border border-[#0B1B36]/[0.08] dark:border-white/[0.09] cursor-pointer shrink-0"
          >
            <PanelLeft className="w-3.5 h-3.5" />
          </button>

          <a
            href={backHref}
            data-testid={backTestId}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onBackToMarket();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-[#F5F9FF] hover:bg-[#E7F0FF] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#1D4ED8] dark:text-[#7DD3FC] border border-[#2563EB]/20 dark:border-[#38BDF8]/25 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{backLabel}</span>
          </a>

          {onSwitchMode && (
            <div className="hidden md:inline-flex items-center p-0.5 rounded-lg bg-[#F3F7FF] dark:bg-[#142647] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0">
              <button
                type="button"
                data-testid="studio-switch-api"
                onClick={() => onSwitchMode('api')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'api'
                    ? 'bg-white dark:bg-[#0E1C36] text-[#1D4ED8] dark:text-[#7DD3FC] shadow-xs'
                    : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                <Terminal className="w-3 h-3 shrink-0" />
                <span>{studioUi.apiModeLabel}</span>
              </button>
              <button
                type="button"
                data-testid="studio-switch-sdk"
                onClick={() => onSwitchMode('sdk')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'sdk'
                    ? 'bg-white dark:bg-[#0E1C36] text-[#1D4ED8] dark:text-[#7DD3FC] shadow-xs'
                    : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                <Code2 className="w-3 h-3 shrink-0" />
                <span>{studioUi.sdkModeLabel}</span>
              </button>
            </div>
          )}

          <div className="hidden lg:flex items-center gap-1.5 min-w-0 text-xs pl-0.5">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0B1B36] dark:text-white shrink-0">
              {verified && (
                <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
              )}
              <span className="max-w-[110px] xl:max-w-[140px] truncate">{publisher}</span>
            </span>
            <span aria-hidden="true" className="text-[#7A91B5]">
              /
            </span>
            <span className="font-medium text-[#4B6488] dark:text-[#93ACD3] truncate max-w-[130px] xl:max-w-[200px] 2xl:max-w-[260px]">
              {collectionOrPkgName}
            </span>
          </div>

          {headerLeftExtra}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerRightControls}

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={studioUi.searchShortcutLabel}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F9FF] hover:bg-[#E7F0FF] dark:bg-[#142647] dark:hover:bg-[#1A315B] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#4B6488] dark:text-[#93ACD3] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <kbd className="text-[10px] font-mono opacity-80">⌘K</kbd>
            </button>
          )}

          <button
            type="button"
            onClick={() => setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label={
              resolvedTheme === 'dark' ? studioUi.themeLightLabel : studioUi.themeDarkLabel
            }
            className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-lg bg-[#F5F9FF] hover:bg-[#E7F0FF] dark:bg-[#142647] dark:hover:bg-[#1A315B] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>

          {onOpenWorkspaceSession && (
            <button
              type="button"
              onClick={onOpenWorkspaceSession}
              aria-label={studioUi.workspaceMenuLabel}
              className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-lg bg-[#F5F9FF] hover:bg-[#E7F0FF] dark:bg-[#142647] dark:hover:bg-[#1A315B] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Main Full-Screen Multi-Pane Studio Body */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left Postman Activity Rail */}
        <nav
          aria-label={studioUi.explorerToggleLabel}
          className="hidden lg:flex w-[88px] shrink-0 flex-col items-center py-2 px-1 gap-1.5 bg-[#F8FAFF] dark:bg-[#091428] border-r border-[#0B1B36]/[0.08] dark:border-white/[0.08]"
        >
          {railItems.map((item) => {
            const active = activeRailId === item.id && desktopExplorerOpen;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                data-testid={`${mode}-rail-tab-${item.id}`}
                onClick={() => handleToggleRail(item.id)}
                className={`relative w-full py-2 px-0.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5EEFE] dark:bg-[#14294F] text-[#1D4ED8] dark:text-[#7DD3FC]'
                    : 'text-[#4B6488] dark:text-[#93ACD3] hover:bg-[#EFF5FF] dark:hover:bg-[#122241] hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="text-[10px] font-medium leading-tight text-center w-full truncate">
                  {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute top-1 right-1 px-1 rounded-full bg-[#2563EB] text-white text-[9px] font-mono leading-tight tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Left Explorer Sidebar (Laptop-tuned proportions) */}
        {desktopExplorerOpen && (
          <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 bg-white dark:bg-[#0E1C36] border-r border-[#0B1B36]/[0.08] dark:border-white/[0.08] flex-col min-h-0 overflow-hidden">
            {explorerContent}
          </aside>
        )}

        {/* Mobile Explorer Overlay Drawer */}
        {mobileExplorerOpen && (
          <div className="lg:hidden fixed inset-0 top-12 z-40 flex">
            <aside className="w-80 max-w-[86vw] h-full bg-white dark:bg-[#0E1C36] border-r border-[#0B1B36]/[0.08] dark:border-white/[0.08] flex flex-col min-h-0 shadow-xl">
              <div className="px-3 py-2 border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                  {studioUi.explorerToggleLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileExplorerOpen(false)}
                  aria-label={t.common.close}
                  className="p-1 rounded-md text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 flex flex-col">{explorerContent}</div>
            </aside>
            <button
              type="button"
              aria-label={studioUi.closeExplorerLabel}
              onClick={() => setMobileExplorerOpen(false)}
              className="flex-1 bg-black/45 cursor-pointer"
            />
          </div>
        )}

        {/* Center Workbench Canvas */}
        <div className="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden bg-white dark:bg-[#0B172E]">
          {children}
        </div>

        {/* Desktop Optional Right Code Snippet Drawer */}
        {rightDrawerOpen && rightDrawerContent && (
          <aside className="hidden lg:flex w-80 xl:w-92 shrink-0 bg-[#071226] text-[#E2ECFF] border-l border-white/[0.08] flex-col min-h-0">
            <div className="px-3.5 py-2.5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Code2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>{rightDrawerTitle ?? studioUi.codeSnippetsTitle}</span>
              </div>
              {onCloseRightDrawer && (
                <button
                  type="button"
                  onClick={onCloseRightDrawer}
                  aria-label={studioUi.closeDrawerLabel}
                  className="p-1 rounded-md text-[#93ACD3] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-3.5">
              {rightDrawerContent}
            </div>
          </aside>
        )}

        {/* Mobile Code Drawer Sheet */}
        {rightDrawerOpen && rightDrawerContent && (
          <div className="lg:hidden fixed inset-0 top-12 z-40 flex justify-end">
            <button
              type="button"
              aria-label={studioUi.closeDrawerLabel}
              onClick={onCloseRightDrawer}
              className="flex-1 bg-black/45 cursor-pointer"
            />
            <aside className="w-88 max-w-[90vw] h-full bg-[#071226] text-[#E2ECFF] border-l border-white/[0.08] flex flex-col min-h-0 shadow-xl">
              <div className="px-3.5 py-2.5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
                <span className="text-xs font-semibold text-white">
                  {rightDrawerTitle ?? studioUi.codeSnippetsTitle}
                </span>
                {onCloseRightDrawer && (
                  <button
                    type="button"
                    onClick={onCloseRightDrawer}
                    aria-label={studioUi.closeDrawerLabel}
                    className="p-1 rounded-md text-[#93ACD3] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-3.5">
                {rightDrawerContent}
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
