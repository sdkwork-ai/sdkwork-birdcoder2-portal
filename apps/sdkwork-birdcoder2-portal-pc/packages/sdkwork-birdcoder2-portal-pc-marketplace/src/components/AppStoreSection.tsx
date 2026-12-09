import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Blocks,
  Bot,
  Check,
  Code2,
  Copy,
  Database,
  Play,
  Plug,
  Search,
  Sparkles,
  Terminal,
  Webhook,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  InvocationLanguage,
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_LISTINGS,
  MARKETPLACE_UI,
  MarketCategory,
  MarketplaceListing,
  SpecificMarketCategory,
} from '../data/marketplaceData';
import {
  loadInstalledMarketplaceFromStorage,
  saveInstalledMarketplaceToStorage,
  toggleInstalledMarketplaceId,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  buildMarketplaceCodeSnippet,
  filterMarketplaceListings,
  MarketplaceInvocationResult,
  simulateMarketplaceInvocation,
} from '../utils/marketplaceEngine';
import type { PageId } from '@sdkwork/birdcoder2-portal-pc-core';

interface AppStoreSectionProps {
  initialCategory?: MarketCategory;
  focusListingId?: string;
  focusNonce?: number;
  compactHeader?: boolean;
  onNavigatePage?: (page: PageId) => void;
}

const CATEGORY_ICONS: Record<SpecificMarketCategory, React.ReactNode> = {
  api: <Webhook className="w-4 h-4" />,
  sdk: <Code2 className="w-4 h-4" />,
  mcp: <Database className="w-4 h-4" />,
  plugins: <Plug className="w-4 h-4" />,
  agent: <Bot className="w-4 h-4" />,
  skills: <Sparkles className="w-4 h-4" />,
};

const LANGUAGE_LABELS: Record<InvocationLanguage, string> = {
  curl: 'cURL',
  typescript: 'TypeScript',
  python: 'Python',
  go: 'Go',
};

export function AppStoreSection({
  initialCategory,
  focusListingId,
  focusNonce,
  compactHeader = false,
  onNavigatePage,
}: AppStoreSectionProps) {
  const { locale, t, localizeBrandData, formatBrandText } = usePreferences();
  const ui = localizeBrandData(MARKETPLACE_UI[locale]);

  const [category, setCategory] = useState<MarketCategory>(initialCategory ?? 'all');
  const [query, setQuery] = useState('');
  const [installedIds, setInstalledIds] = useState<string[]>(() =>
    loadInstalledMarketplaceFromStorage(),
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Developer Call Workbench State
  const initialSelected = useMemo(() => {
    const pool = initialCategory && initialCategory !== 'all'
      ? MARKETPLACE_LISTINGS.filter((item) => item.category === initialCategory)
      : MARKETPLACE_LISTINGS;
    return pool[0] ?? MARKETPLACE_LISTINGS[0];
  }, [initialCategory]);

  const [selectedItemId, setSelectedItemId] = useState<string>(initialSelected.id);
  const [invokeLang, setInvokeLang] = useState<InvocationLanguage>(
    initialSelected.supportedLanguages[0] ?? 'typescript',
  );
  const [repoInput, setRepoInput] = useState<string>(initialSelected.defaultRepo);
  const [payloadInput, setPayloadInput] = useState<string>(initialSelected.defaultPrompt);
  const [invocationResult, setInvocationResult] = useState<MarketplaceInvocationResult>(() =>
    simulateMarketplaceInvocation(
      initialSelected,
      initialSelected.defaultRepo,
      initialSelected.defaultPrompt,
      locale,
    ),
  );
  const [activeConsoleTab, setActiveConsoleTab] = useState<'response' | 'trace'>('response');
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const selectedItemIdRef = useRef(selectedItemId);
  const repoInputRef = useRef(repoInput);
  const payloadInputRef = useRef(payloadInput);
  selectedItemIdRef.current = selectedItemId;
  repoInputRef.current = repoInput;
  payloadInputRef.current = payloadInput;

  useEffect(() => {
    if (focusListingId) {
      const target = MARKETPLACE_LISTINGS.find((item) => item.id === focusListingId);
      if (target) {
        setCategory(initialCategory ?? target.category);
        setQuery('');
        setSelectedItemId(target.id);
        setInvokeLang(target.supportedLanguages[0] ?? 'typescript');
        setRepoInput(target.defaultRepo);
        setPayloadInput(target.defaultPrompt);
        selectedItemIdRef.current = target.id;
        repoInputRef.current = target.defaultRepo;
        payloadInputRef.current = target.defaultPrompt;
        setInvocationResult(
          simulateMarketplaceInvocation(target, target.defaultRepo, target.defaultPrompt, locale),
        );
        return;
      }
    }
    if (initialCategory) {
      setCategory(initialCategory);
      const firstForCategory =
        MARKETPLACE_LISTINGS.find((item) =>
          initialCategory === 'all' ? true : item.category === initialCategory,
        ) ?? MARKETPLACE_LISTINGS[0];
      setSelectedItemId(firstForCategory.id);
      setInvokeLang(firstForCategory.supportedLanguages[0] ?? 'typescript');
      setRepoInput(firstForCategory.defaultRepo);
      setPayloadInput(firstForCategory.defaultPrompt);
      selectedItemIdRef.current = firstForCategory.id;
      repoInputRef.current = firstForCategory.defaultRepo;
      payloadInputRef.current = firstForCategory.defaultPrompt;
      setInvocationResult(
        simulateMarketplaceInvocation(
          firstForCategory,
          firstForCategory.defaultRepo,
          firstForCategory.defaultPrompt,
          locale,
        ),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategory, focusListingId, focusNonce]);

  useEffect(() => {
    const currentItem =
      MARKETPLACE_LISTINGS.find((item) => item.id === selectedItemIdRef.current) ??
      MARKETPLACE_LISTINGS[0];
    setInvocationResult(
      simulateMarketplaceInvocation(
        currentItem,
        repoInputRef.current,
        payloadInputRef.current,
        locale,
      ),
    );
  }, [locale]);

  const visibleItems = useMemo(
    () => filterMarketplaceListings(MARKETPLACE_LISTINGS, category, query, locale),
    [category, query, locale],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<MarketCategory, number> = {
      all: MARKETPLACE_LISTINGS.length,
      api: 0,
      sdk: 0,
      mcp: 0,
      plugins: 0,
      agent: 0,
      skills: 0,
    };
    for (const item of MARKETPLACE_LISTINGS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const selectedItem = useMemo(
    () => MARKETPLACE_LISTINGS.find((item) => item.id === selectedItemId) ?? MARKETPLACE_LISTINGS[0],
    [selectedItemId],
  );

  const selectListingForInvoke = (item: MarketplaceListing) => {
    setSelectedItemId(item.id);
    setInvokeLang(item.supportedLanguages[0] ?? 'typescript');
    setRepoInput(item.defaultRepo);
    setPayloadInput(item.defaultPrompt);
    selectedItemIdRef.current = item.id;
    repoInputRef.current = item.defaultRepo;
    payloadInputRef.current = item.defaultPrompt;
    setInvocationResult(
      simulateMarketplaceInvocation(item, item.defaultRepo, item.defaultPrompt, locale),
    );
    consoleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleRunCall = () => {
    setInvocationResult(
      simulateMarketplaceInvocation(selectedItem, repoInput, payloadInput, locale),
    );
  };

  const toggleInstall = (id: string) => {
    setInstalledIds((prev) => {
      const next = toggleInstalledMarketplaceId(prev, id);
      saveInstalledMarketplaceToStorage(next);
      return next;
    });
  };

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback in headless environments
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
  };

  const generatedSnippet = useMemo(
    () =>
      formatBrandText(
        buildMarketplaceCodeSnippet(selectedItem, invokeLang, repoInput, payloadInput),
      ),
    [selectedItem, invokeLang, repoInput, payloadInput, formatBrandText],
  );

  return (
    <section
      id="appstore"
      className={`scroll-mt-16 ${
        compactHeader ? 'py-6 sm:py-8' : 'py-12 sm:py-16 border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05]'
      } bg-[#F3F7FF] dark:bg-[#0A1428] transition-colors duration-200`}
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        {!compactHeader && (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div className="max-w-3xl">
              <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                {ui.kicker}
              </p>
              <h2
                className="text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white mb-3"
                style={{ textWrap: 'balance' }}
              >
                {ui.headline}
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#4B6488] dark:text-[#93ACD3]">
                {ui.subhead}
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
              <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums">
                {ui.installedCounter.replace('{count}', String(installedIds.length))}
              </p>
              {onNavigatePage && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('developers/api-reference')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <span>{ui.categories.api}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <span aria-hidden="true" className="text-[#4B6488]/40 text-xs">·</span>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('developers/sdk-reference')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <span>{ui.categories.sdk}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6-Pillar Market Switcher + Live Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
          <div
            role="tablist"
            aria-label={ui.kicker}
            className="w-full sm:w-auto flex sm:inline-flex items-center sm:flex-wrap gap-1 p-1 rounded-xl bg-[#E4EEFE] dark:bg-[#122241] border border-[#0B1B36]/[0.06] dark:border-white/[0.08] overflow-x-auto no-scrollbar self-start"
          >
            {MARKETPLACE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  data-testid={`market-tab-${cat}`}
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat);
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(new CustomEvent('birdcoder:route-progress'));
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                  }`}
                >
                  <span>{ui.categories[cat]}</span>
                  <span
                    className={`ml-1.5 text-[11px] ${
                      active ? 'text-white/80' : 'text-[#5D7599] dark:text-[#8FB0DF]'
                    }`}
                  >
                    ({categoryCounts[cat]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            {compactHeader && (
              <span className="hidden xl:inline text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums whitespace-nowrap">
                {ui.installedCounter.replace('{count}', String(installedIds.length))}
              </span>
            )}
            <div className="relative w-full lg:w-80">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                aria-label={ui.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45 transition-shadow"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.common.close}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Active Market Summary Line (Zero-pill) */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 px-1">
          <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
            {ui.categoryDescriptions[category]}
          </p>
          <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums shrink-0">
            {ui.activeMarketSummary.replace('{shown}', String(visibleItems.length))}
          </p>
        </div>

        {/* Marketplace Catalog Grid */}
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-10 text-center space-y-4 mb-8">
            <p className="text-sm text-[#4B6488] dark:text-[#93ACD3]">{ui.emptyState}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {ui.clearFiltersBtn}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {visibleItems.map((item) => {
              const copy = localizeBrandData(item.localized[locale]);
              const isInstalled = installedIds.includes(item.id);
              const isSelected = selectedItem.id === item.id;
              const isExpanded = expandedId === item.id;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  data-testid={`market-card-${item.id}`}
                  className={`rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors duration-150 border ${
                    isSelected
                      ? 'bg-[#EEF4FF] dark:bg-[#13294F] border-[#2563EB]/45 dark:border-[#38BDF8]/45'
                      : 'bg-white dark:bg-[#0D1A33] border-[#0B1B36]/[0.07] dark:border-white/[0.08] hover:border-[#2563EB]/30 dark:hover:border-[#38BDF8]/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="inline-flex items-center gap-2 text-[#2563EB] dark:text-[#38BDF8]">
                        {CATEGORY_ICONS[item.category] ?? <Blocks className="w-4 h-4" />}
                        <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                          {ui.categories[item.category]}
                        </span>
                      </span>
                      <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3] tabular-nums truncate">
                        <span>{copy.publisher}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono">{item.version}</span>
                      </p>
                    </div>

                    <h3 className="text-base font-semibold tracking-[-0.015em] text-[#0B1B36] dark:text-white mb-1">
                      {copy.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3] line-clamp-2 mb-3.5">
                      {copy.description}
                    </p>

                    <div className="text-[11px] text-[#4B6488] dark:text-[#93ACD3] space-y-1 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07] pt-3">
                      <p className="truncate font-mono text-[11px] text-[#2563EB] dark:text-[#38BDF8]">
                        {formatBrandText(item.endpointOrPackage)}
                      </p>
                      <p className="truncate tabular-nums">
                        {copy.permissions} · {copy.usageMetric} · {item.latencySla}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {isExpanded && (
                      <div className="rounded-xl bg-[#071226] text-[#E2ECFF] p-3 space-y-2.5 text-[11px]">
                        <div className="flex items-center justify-between gap-2 text-[#93ACD3]">
                          <span className="font-semibold text-[#7DD3FC]">
                            {ui.manifestDetailsHeading}
                          </span>
                          <span className="font-mono tabular-nums">{item.latencySla}</span>
                        </div>
                        <p className="text-[#CBE2FF]">
                          <span className="text-[#93ACD3]">{ui.manifestPermissionLabel}: </span>
                          {copy.permissions}
                        </p>
                        <div className="rounded-lg bg-white/[0.05] px-2.5 py-1.5 flex items-center justify-between gap-2 font-mono">
                          <span className="truncate">$ {formatBrandText(item.installCmd)}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.id, formatBrandText(item.installCmd))}
                            aria-label={ui.manifestBtn}
                            className="shrink-0 inline-flex items-center gap-1 text-[#93ACD3] hover:text-white cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        {onNavigatePage && (item.category === 'api' || item.category === 'sdk') && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigatePage(
                                item.category === 'api'
                                  ? 'developers/api-workbench'
                                  : 'developers/sdk-workbench',
                              )
                            }
                            className="inline-flex items-center gap-1 text-[#7DD3FC] hover:text-white font-medium cursor-pointer"
                          >
                            <span>
                              {item.category === 'api'
                                ? ui.openApiWorkbenchBtn
                                : ui.openSdkWorkbenchBtn}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid={`market-invoke-${item.id}`}
                        onClick={() => selectListingForInvoke(item)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white dark:bg-[#38BDF8] dark:hover:bg-[#7DD3FC] dark:text-[#060D1A]'
                            : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                        }`}
                      >
                        <Play className="w-3 h-3 shrink-0" />
                        <span>{isSelected ? ui.selectedActiveBtn : ui.selectInvokeBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleInstall(item.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                          isInstalled
                            ? 'bg-[#D8E7FE] text-[#1D4ED8] border-[#2563EB]/25 dark:bg-[#1B3766] dark:text-[#7DD3FC] dark:border-[#38BDF8]/30'
                            : 'bg-transparent hover:bg-[#EFF5FF] dark:hover:bg-[#132445] border-[#0B1B36]/[0.1] dark:border-white/[0.12] text-[#0B1B36] dark:text-[#EFF6FF]'
                        }`}
                      >
                        {isInstalled ? ui.installedBtn : ui.installBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                          isExpanded
                            ? 'bg-[#EFF5FF] dark:bg-[#132445] border-[#2563EB]/30 dark:border-[#38BDF8]/30 text-[#1D4ED8] dark:text-[#38BDF8]'
                            : 'bg-transparent hover:bg-[#EFF5FF] dark:hover:bg-[#132445] border-[#0B1B36]/[0.1] dark:border-white/[0.12] text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {isExpanded ? ui.hideManifestBtn : ui.manifestBtn}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Interactive Developer Invocation Console */}
        <div
          id="marketplace-invocation-console"
          ref={consoleRef}
          data-testid="marketplace-invocation-console"
          className="rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-1">
                {ui.categories[selectedItem.category]} · {localizeBrandData(selectedItem.localized[locale]).name}
              </p>
              <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                <span>{ui.workbench.title}</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#4B6488] dark:text-[#93ACD3] mt-1">
                {ui.workbench.subtitle}
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] self-start md:self-auto">
              {selectedItem.supportedLanguages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setInvokeLang(lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    invokeLang === lang
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Customizable Invocation Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-5">
            <label className="md:col-span-4 block space-y-1.5">
              <span className="text-xs font-medium text-[#0B1B36] dark:text-[#E2ECFF]">
                {ui.workbench.targetRepoLabel}
              </span>
              <input
                type="text"
                data-testid="marketplace-repo-input"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </label>

            <label className="md:col-span-8 block space-y-1.5">
              <span className="text-xs font-medium text-[#0B1B36] dark:text-[#E2ECFF]">
                {ui.workbench.inputPayloadLabel}
              </span>
              <input
                type="text"
                data-testid="marketplace-payload-input"
                value={payloadInput}
                onChange={(e) => setPayloadInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="marketplace-run-call"
                onClick={handleRunCall}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{ui.workbench.runCallBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy('workbench-code', generatedSnippet)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedId === 'workbench-code' ? (
                  <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>
                  {copiedId === 'workbench-code'
                    ? ui.workbench.copiedBtn
                    : ui.workbench.copyCodeBtn}
                </span>
              </button>
            </div>

            <p className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
              <span>{ui.workbench.statusLabel}: {invocationResult.statusText}</span>
              <span aria-hidden="true"> · </span>
              <span>{ui.workbench.latencyLabel}: {invocationResult.latencyMs}ms</span>
              <span aria-hidden="true"> · </span>
              <span>{invocationResult.traceId}</span>
            </p>
          </div>

          {/* Code Snippet & Live Response Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="min-w-0 rounded-xl bg-[#071226] ring-1 ring-white/[0.08] p-4 text-xs font-mono text-[#E2ECFF] overflow-x-auto leading-relaxed">
              <p className="text-[11px] text-[#7DD3FC] mb-2">
                {ui.workbench.codeSnippetTab} · {LANGUAGE_LABELS[invokeLang]}
              </p>
              <pre className="whitespace-pre-wrap break-words">
                <code>{generatedSnippet}</code>
              </pre>
            </div>

            <div className="min-w-0 rounded-xl bg-[#071226] ring-1 ring-white/[0.08] p-4 text-xs font-mono text-[#E2ECFF] overflow-x-auto leading-relaxed">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveConsoleTab('response')}
                    className={`text-[11px] cursor-pointer ${
                      activeConsoleTab === 'response'
                        ? 'text-[#38BDF8] font-semibold'
                        : 'text-[#93ACD3] hover:text-white'
                    }`}
                  >
                    {ui.workbench.responseTab}
                  </button>
                  <span aria-hidden="true" className="text-[#4B6488]">/</span>
                  <button
                    type="button"
                    onClick={() => setActiveConsoleTab('trace')}
                    className={`text-[11px] cursor-pointer ${
                      activeConsoleTab === 'trace'
                        ? 'text-[#38BDF8] font-semibold'
                        : 'text-[#93ACD3] hover:text-white'
                    }`}
                  >
                    {ui.workbench.traceTab}
                  </button>
                </div>
                <span className="text-[11px] text-[#93ACD3] tabular-nums">
                  {invocationResult.traceId}
                </span>
              </div>

              {activeConsoleTab === 'response' ? (
                <pre data-testid="marketplace-invocation-output" className="whitespace-pre-wrap break-words">
                  <code>{formatBrandText(invocationResult.responsePayloadJson)}</code>
                </pre>
              ) : (
                <ul className="space-y-1.5 text-[11px] text-[#CBE2FF]">
                  {invocationResult.steps.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                      <span>{formatBrandText(step)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
