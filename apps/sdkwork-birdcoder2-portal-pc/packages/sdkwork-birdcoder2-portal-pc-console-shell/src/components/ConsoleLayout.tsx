import React from 'react';
import { ArrowLeft, BarChart3, FolderGit2, KeyRound, ShieldCheck } from 'lucide-react';
import {
  BirdcoderMark,
  usePreferences,
  useRuntime,
  useViewportClass,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import { CONSOLE_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-console-core';
import type { ConsoleSubPage } from '@sdkwork/birdcoder2-portal-pc-core';

interface ConsoleLayoutProps {
  activeSubPage: ConsoleSubPage;
  onSelectSubPage: (subPage: ConsoleSubPage) => void;
  onBackToApp: () => void;
  children: React.ReactNode;
}

const CONSOLE_TABS: { id: ConsoleSubPage; icon: React.ReactNode }[] = [
  { id: 'console/workspace', icon: <FolderGit2 className="w-4 h-4 shrink-0" /> },
  { id: 'console/keys', icon: <KeyRound className="w-4 h-4 shrink-0" /> },
  { id: 'console/usage', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
];

export function ConsoleLayout({
  activeSubPage,
  onSelectSubPage,
  onBackToApp,
  children,
}: ConsoleLayoutProps) {
  const { locale, oemConfig } = usePreferences();
  const { iamRuntime, iamSession } = useRuntime();
  const viewport = useViewportClass();
  const copy = CONSOLE_TRANSLATIONS[locale];

  return (
    <div
      data-testid="console-surface-shell"
      className="h-screen overflow-hidden bg-[#F5F9FF] dark:bg-[#060D1A] text-[#0B1B36] dark:text-[#EFF6FF] flex flex-col"
    >
      {/* Top Bar */}
      <header className="relative z-30 shrink-0 bg-white/95 dark:bg-[#091326]/95 backdrop-blur-md border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 h-[64px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BirdcoderMark className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight truncate">
                {copy.surfaceTitle.startsWith(oemConfig.brandName)
                  ? copy.surfaceTitle
                  : `${oemConfig.brandName} · ${copy.surfaceTitle}`}
              </p>
              <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate">
                {copy.surfaceSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <label className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#0B1B36]/[0.08] dark:border-white/[0.1] bg-transparent text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span className="text-[#4B6488] dark:text-[#93ACD3]">{copy.tenantLabel}:</span>
              <select
                aria-label={copy.tenantLabel}
                value={iamSession.activeTenantId}
                onChange={(e) => iamRuntime.switchTenant(e.target.value)}
                className="bg-transparent text-[#0B1B36] dark:text-white focus:outline-none cursor-pointer"
              >
                {iamSession.tenants.map((t) => (
                  <option key={t.tenantId} value={t.tenantId} className="dark:bg-[#0D1A33]">
                    {t.organizationName}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              data-testid="console-back-app"
              onClick={onBackToApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{copy.backToApp}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Rail + Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <div className="max-w-[1520px] w-full mx-auto px-5 sm:px-8 py-6 lg:py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <aside
          aria-label={copy.navAria}
          className={`${
            viewport.isTabletOrMedium ? 'md:col-span-4' : 'md:col-span-3'
          } rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-2 space-y-1`}
        >
          {CONSOLE_TABS.map((tab) => {
            const active = activeSubPage === tab.id;
            const tabCopy = copy.tabs[tab.id];
            const slug = tab.id.split('/')[1];
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`console-tab-${slug}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectSubPage(tab.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg flex items-start gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#EFF5FF] dark:hover:bg-[#142647]'
                }`}
              >
                <span className="mt-0.5">{tab.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold truncate">{tabCopy.label}</span>
                  <span
                    className={`block text-[11px] leading-snug mt-0.5 ${
                      active ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                    }`}
                  >
                    {tabCopy.description}
                  </span>
                </span>
              </button>
            );
          })}
        </aside>

        <main className={`${viewport.isTabletOrMedium ? 'md:col-span-8' : 'md:col-span-9'} min-w-0`}>
          {children}
        </main>
        </div>
      </div>
    </div>
  );
}
