import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Copy,
  Download,
  Eye,
  GitFork,
  LayoutGrid,
  Play,
  Search,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  buildWorkbenchPath,
  formatRoutePath,
  PageId,
  parseHashQueryParams,
  parseRouteHref,
  parseRouteQueryParams,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { PostmanApiWorkbench, PostmanSdkWorkbench } from '@sdkwork/birdcoder2-portal-pc-postman';
import {
  API_MARKET_CATEGORIES,
  API_MARKETPLACE_COLLECTIONS,
  API_REFERENCE_ENDPOINTS,
  ApiMarketCategoryId,
  ApiMarketSortOption,
  MARKETPLACE_UI,
  SDK_MARKET_CATEGORIES,
  SDK_REFERENCE_PACKAGES,
  SdkMarketCategoryId,
  SdkMarketSortOption,
} from '../data/marketplaceData';
import {
  filterApiCollections,
  filterSdkMarketplacePackages,
  getApiCategoryCounts,
  getSdkCategoryCounts,
  loadMarketplaceSocialState,
  MarketplaceSocialState,
  saveMarketplaceSocialState,
  toggleSocialId,
  triggerPostmanCollectionExport,
} from '../utils/marketplaceEngine';

interface DeveloperReferenceModuleProps {
  mode: 'api' | 'sdk';
  viewMode?: 'market' | 'workbench';
  focusEndpointId?: string;
  focusSdkPackageId?: string;
  focusSdkMethodId?: string;
  focusNonce?: number;
  onNavigatePage: (page: PageId) => void;
  onNavigateHash?: (hash: string) => void;
  onOpenHome?: () => void;
  onOpenSearch?: () => void;
  onOpenWorkspaceSession?: () => void;
}

const METHOD_TEXT_STYLES: Record<string, string> = {
  GET: 'text-[#059669] dark:text-[#34D399]',
  POST: 'text-[#2563EB] dark:text-[#38BDF8]',
  PUT: 'text-[#D97706] dark:text-[#FBBF24]',
  DELETE: 'text-[#DC2626] dark:text-[#F87171]',
};

function getVendorMonogram(publisher: string): string {
  const words = publisher
    .replace(/\b(Inc|Ltd|Corp|LLC|Co)\b\.?/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] ?? 'AP').slice(0, 2).toUpperCase();
}

interface WorkbenchParams {
  collection?: string;
  endpoint?: string;
  pkg?: string;
  method?: string;
}

function readWorkbenchParams(): WorkbenchParams {
  if (typeof window === 'undefined') return {};
  // History routing carries the selection in `location.search`; the legacy hash query is
  // still read as a fallback for the first render of an old shared workbench link.
  const searchParams = parseRouteQueryParams(window.location.search);
  const hashParams = parseHashQueryParams(window.location.hash);
  const pick = (key: string) => searchParams.get(key) ?? hashParams.get(key) ?? undefined;
  return {
    collection: pick('collection'),
    endpoint: pick('endpoint'),
    pkg: pick('pkg'),
    method: pick('method'),
  };
}

export function DeveloperReferenceModule({
  mode,
  viewMode = 'market',
  focusEndpointId,
  focusSdkPackageId,
  focusSdkMethodId,
  focusNonce,
  onNavigatePage,
  onNavigateHash,
  onOpenHome,
  onOpenSearch,
  onOpenWorkspaceSession,
}: DeveloperReferenceModuleProps) {
  const { locale, t, localizeBrandData, formatBrandText } = usePreferences();
  const ui = localizeBrandData(MARKETPLACE_UI[locale]);

  const [socialState, setSocialState] = useState<MarketplaceSocialState>(() =>
    loadMarketplaceSocialState(),
  );
  const [workbenchParams, setWorkbenchParams] = useState<WorkbenchParams>(() =>
    readWorkbenchParams(),
  );

  // API Market Filter State
  const [apiCategory, setApiCategory] = useState<ApiMarketCategoryId>('all');
  const [apiQuery, setApiQuery] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [apiSort, setApiSort] = useState<ApiMarketSortOption>('popular');

  // SDK Market Filter State
  const [sdkCategory, setSdkCategory] = useState<SdkMarketCategoryId>('all');
  const [sdkQuery, setSdkQuery] = useState('');
  const [sdkVerifiedOnly, setSdkVerifiedOnly] = useState(false);
  const [sdkSort, setSdkSort] = useState<SdkMarketSortOption>('popular');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || viewMode !== 'workbench') return;
    const syncFromLocation = () => {
      setWorkbenchParams(readWorkbenchParams());
    };
    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, [viewMode, mode]);

  const updateSocial = (updater: (prev: MarketplaceSocialState) => MarketplaceSocialState) => {
    setSocialState((prev) => {
      const next = updater(prev);
      saveMarketplaceSocialState(next);
      return next;
    });
  };

  const navigateHashOrPage = (href: string, fallbackPage: PageId) => {
    if (onNavigateHash) {
      onNavigateHash(href);
    } else if (typeof window !== 'undefined') {
      window.history.pushState(null, '', formatRoutePath(parseRouteHref(href).page));
      window.dispatchEvent(new PopStateEvent('popstate'));
    } else {
      onNavigatePage(fallbackPage);
    }
  };

  const handleAnchorNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (onNavigateHash) {
      onNavigateHash(href);
    } else if (typeof window !== 'undefined') {
      window.history.pushState(null, '', formatRoutePath(parseRouteHref(href).page));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback in headless environments
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const categoryCounts = useMemo(() => getApiCategoryCounts(API_MARKETPLACE_COLLECTIONS), []);
  const filteredCollections = useMemo(
    () =>
      filterApiCollections(
        API_MARKETPLACE_COLLECTIONS,
        {
          category: apiCategory,
          query: apiQuery,
          verifiedOnly,
          sort: apiSort,
        },
        locale,
      ),
    [apiCategory, apiQuery, verifiedOnly, apiSort, locale],
  );

  const sdkCategoryCounts = useMemo(() => getSdkCategoryCounts(SDK_REFERENCE_PACKAGES), []);
  const filteredSdks = useMemo(
    () =>
      filterSdkMarketplacePackages(
        SDK_REFERENCE_PACKAGES,
        {
          category: sdkCategory,
          query: sdkQuery,
          verifiedOnly: sdkVerifiedOnly,
          sort: sdkSort,
        },
        locale,
      ),
    [sdkCategory, sdkQuery, sdkVerifiedOnly, sdkSort, locale],
  );

  if (viewMode === 'workbench') {
    if (mode === 'api') {
      return (
        <PostmanApiWorkbench
          collections={API_MARKETPLACE_COLLECTIONS}
          endpoints={API_REFERENCE_ENDPOINTS}
          initialCollectionId={workbenchParams.collection}
          initialEndpointId={workbenchParams.endpoint}
          focusEndpointId={focusEndpointId}
          focusNonce={focusNonce}
          forkedCollectionIds={socialState.forkedCollections}
          watchedCollectionIds={socialState.watchedCollections}
          onToggleForkCollection={(collectionId) =>
            updateSocial((prev) => ({
              ...prev,
              forkedCollections: toggleSocialId(prev.forkedCollections, collectionId),
            }))
          }
          onToggleWatchCollection={(collectionId) =>
            updateSocial((prev) => ({
              ...prev,
              watchedCollections: toggleSocialId(prev.watchedCollections, collectionId),
            }))
          }
          backHref="/developers/api-reference"
          onBackToMarket={() =>
            navigateHashOrPage('/developers/api-reference', 'developers/api-reference')
          }
          onSwitchToSdkStudio={() =>
            navigateHashOrPage('/developers/sdk-workbench', 'developers/sdk-workbench')
          }
          onOpenHome={onOpenHome ?? (() => onNavigatePage('home'))}
          onOpenSearch={onOpenSearch}
          onOpenWorkspaceSession={onOpenWorkspaceSession}
          onSyncSelection={(collectionId, endpointId) => {
            if (typeof window === 'undefined') return;
            const nextPath = buildWorkbenchPath('developers/api-workbench', {
              collection: collectionId,
              endpoint: endpointId,
            });
            const currentPath = `${window.location.pathname}${window.location.search}`;
            if (currentPath !== nextPath) {
              window.history.replaceState(null, '', nextPath);
            }
          }}
        />
      );
    }

    return (
      <PostmanSdkWorkbench
        packages={SDK_REFERENCE_PACKAGES}
        initialPkgId={workbenchParams.pkg}
        initialMethodId={workbenchParams.method}
        focusSdkPackageId={focusSdkPackageId}
        focusSdkMethodId={focusSdkMethodId}
        focusNonce={focusNonce}
        starredSdkIds={socialState.starredSdks}
        forkedSdkIds={socialState.forkedSdks}
        onToggleStarSdk={(pkgId) =>
          updateSocial((prev) => ({
            ...prev,
            starredSdks: toggleSocialId(prev.starredSdks, pkgId),
          }))
        }
        onToggleForkSdk={(pkgId) =>
          updateSocial((prev) => ({
            ...prev,
            forkedSdks: toggleSocialId(prev.forkedSdks, pkgId),
          }))
        }
        backHref="/developers/sdk-reference"
        onBackToMarket={() =>
          navigateHashOrPage('/developers/sdk-reference', 'developers/sdk-reference')
        }
        onSwitchToApiStudio={() =>
          navigateHashOrPage('/developers/api-workbench', 'developers/api-workbench')
        }
        onOpenHome={onOpenHome ?? (() => onNavigatePage('home'))}
        onOpenSearch={onOpenSearch}
        onOpenWorkspaceSession={onOpenWorkspaceSession}
        onSyncSelection={(pkgId, methodId) => {
          if (typeof window === 'undefined') return;
          const nextPath = buildWorkbenchPath('developers/sdk-workbench', {
            pkg: pkgId,
            method: methodId,
          });
          const currentPath = `${window.location.pathname}${window.location.search}`;
          if (currentPath !== nextPath) {
            window.history.replaceState(null, '', nextPath);
          }
        }}
      />
    );
  }

  if (mode === 'api') {
    const defaultCollection = API_MARKETPLACE_COLLECTIONS[0];
    const defaultEndpointId = defaultCollection.endpointIds[0] ?? API_REFERENCE_ENDPOINTS[0].id;

    return (
      <section
        id="api-reference-console"
        data-testid="api-reference-console"
        className="py-4 bg-[#F3F7FF] dark:bg-[#0A1428] transition-colors duration-200"
      >
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 space-y-3.5">
          {/* Compact API Market Filter Toolbar */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label={ui.apiMarket.collectionsHeading}
                className="flex flex-wrap items-center gap-1.5"
              >
                {API_MARKET_CATEGORIES.map((cat) => {
                  const selected = apiCategory === cat.id;
                  const count = categoryCounts[cat.id] ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      data-testid={`api-cat-${cat.id}`}
                      aria-selected={selected}
                      onClick={() => setApiCategory(cat.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        selected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#F3F7FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      {cat.labels[locale]} ({count})
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onNavigatePage('marketplace/api')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
              >
                <span>{ui.apiReference.openMarketBtn}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  data-testid="api-market-search"
                  value={apiQuery}
                  onChange={(e) => setApiQuery(e.target.value)}
                  placeholder={ui.apiMarket.searchPlaceholder}
                  aria-label={ui.apiMarket.searchPlaceholder}
                  className="w-full pl-8.5 pr-8 py-1.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
                {apiQuery && (
                  <button
                    type="button"
                    onClick={() => setApiQuery('')}
                    aria-label={t.common.close}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center p-1 rounded-lg bg-[#F3F7FF] dark:bg-[#142647] border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                  <span
                    data-testid="api-view-cards"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-[#0E1C36] text-[#1D4ED8] dark:text-[#7DD3FC] shadow-xs whitespace-nowrap shrink-0"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                    <span>{ui.apiMarket.viewCardsBtn}</span>
                  </span>
                  <a
                    href={buildWorkbenchPath('developers/api-workbench', {
                      collection: defaultCollection.id,
                      endpoint: defaultEndpointId,
                    })}
                    data-testid="api-view-workbench"
                    onClick={(e) =>
                      handleAnchorNav(
                        e,
                        buildWorkbenchPath('developers/api-workbench', {
                          collection: defaultCollection.id,
                          endpoint: defaultEndpointId,
                        }),
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Terminal className="w-3.5 h-3.5 shrink-0" />
                    <span>{ui.apiMarket.viewWorkbenchBtn}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-75" />
                  </a>
                </div>

                <button
                  type="button"
                  data-testid="api-verified-toggle"
                  onClick={() => setVerifiedOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                    verifiedOnly
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
                  }`}
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>{ui.apiMarket.verifiedOnlyLabel}</span>
                </button>

                <label className="inline-flex items-center gap-1.5 text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  <span>{ui.apiMarket.sortLabel}:</span>
                  <select
                    data-testid="api-market-sort"
                    value={apiSort}
                    onChange={(e) => setApiSort(e.target.value as ApiMarketSortOption)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45 cursor-pointer"
                  >
                    <option value="popular">{ui.apiMarket.sortOptions.popular}</option>
                    <option value="latency">{ui.apiMarket.sortOptions.latency}</option>
                    <option value="updated">{ui.apiMarket.sortOptions.updated}</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {filteredCollections.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-10 text-center space-y-3">
              <p className="text-sm text-[#4B6488] dark:text-[#93ACD3]">
                {ui.apiMarket.emptyCollections}
              </p>
              <button
                type="button"
                onClick={() => {
                  setApiCategory('all');
                  setApiQuery('');
                  setVerifiedOnly(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
              >
                {ui.categories.all}
              </button>
            </div>
          ) : (
            <div
              data-testid="api-vendor-grid"
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            >
              {filteredCollections.map((col) => {
                const colEndpoints = col.endpointIds
                  .map((id) => API_REFERENCE_ENDPOINTS.find((ep) => ep.id === id))
                  .filter((ep): ep is (typeof API_REFERENCE_ENDPOINTS)[number] => Boolean(ep));
                const previewEndpoints = colEndpoints.slice(0, 3);
                const hiddenCount = Math.max(0, colEndpoints.length - previewEndpoints.length);
                const colForked = socialState.forkedCollections.includes(col.id);
                const colWatched = socialState.watchedCollections.includes(col.id);
                const categoryMeta = API_MARKET_CATEGORIES.find((c) => c.id === col.category);
                const colWorkbenchHash = buildWorkbenchPath('developers/api-workbench', {
                  collection: col.id,
                });

                return (
                  <article
                    key={col.id}
                    data-testid={`api-vendor-card-${col.id}`}
                    className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] hover:border-[#2563EB]/35 dark:hover:border-[#38BDF8]/35 p-5 flex flex-col justify-between gap-3.5 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="w-9 h-9 rounded-xl bg-[#EEF4FF] dark:bg-[#142647] text-[#1D4ED8] dark:text-[#7DD3FC] font-mono text-xs font-semibold flex items-center justify-center shrink-0"
                          >
                            {getVendorMonogram(col.publisher)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1B36] dark:text-[#E2ECFF]">
                              {col.verified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                              )}
                              <span className="truncate">{col.publisher}</span>
                            </div>
                            <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate tabular-nums">
                              {col.latencyMs}ms · {col.uptimePct}% · {col.updatedAgo[locale]}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8] whitespace-nowrap shrink-0 tabular-nums">
                          {colEndpoints.length} {ui.apiMarket.collectionMetaEndpoints}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <a
                          href={colWorkbenchHash}
                          onClick={(e) => handleAnchorNav(e, colWorkbenchHash)}
                          className="block text-left text-[15px] font-semibold tracking-tight text-[#0B1B36] dark:text-white hover:text-[#2563EB] dark:hover:text-[#38BDF8] transition-colors line-clamp-1"
                        >
                          {formatBrandText(col.name[locale])}
                        </a>
                        <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] line-clamp-2 leading-relaxed">
                          {formatBrandText(col.description[locale])}
                        </p>
                      </div>

                      <div className="border-y border-[#0B1B36]/[0.06] dark:border-white/[0.07] divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]">
                        {previewEndpoints.map((ep) => {
                          const epWorkbenchHash = buildWorkbenchPath('developers/api-workbench', {
                            collection: col.id,
                            endpoint: ep.id,
                          });
                          return (
                            <a
                              key={ep.id}
                              href={epWorkbenchHash}
                              onClick={(e) => handleAnchorNav(e, epWorkbenchHash)}
                              title={`${ep.method} ${ep.path} — ${ep.title[locale]}`}
                              className="group block w-full py-2 px-1.5 text-left hover:bg-[#F5F9FF] dark:hover:bg-[#132445] transition-colors rounded-sm space-y-0.5"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`font-mono text-[11px] font-semibold w-12 shrink-0 ${
                                    METHOD_TEXT_STYLES[ep.method] ?? 'text-[#2563EB] dark:text-[#38BDF8]'
                                  }`}
                                >
                                  {ep.method}
                                </span>
                                <span className="text-xs font-medium text-[#0B1B36] dark:text-[#E2ECFF] truncate flex-1">
                                  {ep.title[locale]}
                                </span>
                                <ArrowUpRight className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                              </div>
                              <p className="pl-14 font-mono text-[11px] text-[#5D7599] dark:text-[#8FB0DF] truncate">
                                {ep.path}
                              </p>
                            </a>
                          );
                        })}
                        {hiddenCount > 0 && (
                          <a
                            href={colWorkbenchHash}
                            onClick={(e) => handleAnchorNav(e, colWorkbenchHash)}
                            className="block w-full py-1.5 px-1.5 text-left text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8] hover:underline"
                          >
                            {ui.apiMarket.moreEndpointsLabel.replace('{count}', String(hiddenCount))}
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-0.5">
                      <p className="text-[11px] font-mono text-[#5D7599] dark:text-[#8FB0DF] truncate">
                        {categoryMeta ? `${categoryMeta.labels[locale]} · ` : ''}
                        {col.authScheme} · OpenAPI {col.openApiVersion}
                      </p>

                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={colWorkbenchHash}
                          data-testid={`api-open-collection-${col.id}`}
                          onClick={(e) => handleAnchorNav(e, colWorkbenchHash)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>{ui.apiMarket.openCollectionBtn}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-85" />
                        </a>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            data-testid={`api-card-fork-${col.id}`}
                            aria-label={`${ui.apiMarket.forkAction} ${formatBrandText(col.name[locale])}`}
                            onClick={() =>
                              updateSocial((prev) => ({
                                ...prev,
                                forkedCollections: toggleSocialId(prev.forkedCollections, col.id),
                              }))
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                              colForked
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-[#E2ECFF] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
                            }`}
                          >
                            <GitFork className="w-3 h-3 shrink-0" />
                            <span>{(col.forksCount + (colForked ? 1 : 0)).toLocaleString()}</span>
                          </button>

                          <button
                            type="button"
                            data-testid={`api-card-watch-${col.id}`}
                            aria-label={`${ui.apiMarket.watchAction} ${formatBrandText(col.name[locale])}`}
                            onClick={() =>
                              updateSocial((prev) => ({
                                ...prev,
                                watchedCollections: toggleSocialId(
                                  prev.watchedCollections,
                                  col.id,
                                ),
                              }))
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                              colWatched
                                ? 'bg-[#1E3A8A] text-white border-[#38BDF8]/40'
                                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-[#E2ECFF] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
                            }`}
                          >
                            <Eye className="w-3 h-3 shrink-0" />
                            <span>{(col.watchersCount + (colWatched ? 1 : 0)).toLocaleString()}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              triggerPostmanCollectionExport(
                                col,
                                API_REFERENCE_ENDPOINTS,
                                col.baseUrl,
                              )
                            }
                            aria-label={`${ui.apiMarket.exportPostmanBtn} ${formatBrandText(col.name[locale])}`}
                            title={ui.apiMarket.exportPostmanBtn}
                            className="p-1.5 rounded-lg bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#2563EB] dark:text-[#7DD3FC] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] transition-colors cursor-pointer shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // SDK Marketplace Directory View
  const defaultSdk = SDK_REFERENCE_PACKAGES[0];
  const defaultMethod = defaultSdk.methods[0];

  return (
    <section
      id="sdk-reference-console"
      data-testid="sdk-reference-console"
      className="py-4 bg-[#F3F7FF] dark:bg-[#0A1428] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 space-y-3.5">
        <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div
              role="tablist"
              aria-label={ui.sdkReference.languagesHeading}
              className="flex flex-wrap items-center gap-1.5"
            >
              {SDK_MARKET_CATEGORIES.map((cat) => {
                const active = sdkCategory === cat.id;
                const count = sdkCategoryCounts[cat.id] ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    data-testid={`sdk-cat-${cat.id}`}
                    aria-selected={active}
                    onClick={() => setSdkCategory(cat.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F3F7FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                    }`}
                  >
                    {cat.labels[locale]} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigatePage('marketplace/sdk')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>{ui.sdkReference.openMarketBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                data-testid="sdk-market-search"
                value={sdkQuery}
                onChange={(e) => setSdkQuery(e.target.value)}
                placeholder={ui.sdkMarket.searchPlaceholder}
                aria-label={ui.sdkMarket.searchPlaceholder}
                className="w-full pl-8.5 pr-8 py-1.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
              {sdkQuery && (
                <button
                  type="button"
                  onClick={() => setSdkQuery('')}
                  aria-label={t.common.close}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-lg bg-[#F3F7FF] dark:bg-[#142647] border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                <span
                  data-testid="sdk-view-cards"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-[#0E1C36] text-[#1D4ED8] dark:text-[#7DD3FC] shadow-xs whitespace-nowrap shrink-0"
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  <span>{ui.sdkMarket.viewCardsBtn}</span>
                </span>
                <a
                  href={buildWorkbenchPath('developers/sdk-workbench', {
                    pkg: defaultSdk.id,
                    method: defaultMethod.id,
                  })}
                  data-testid="sdk-view-workbench"
                  onClick={(e) =>
                    handleAnchorNav(
                      e,
                      buildWorkbenchPath('developers/sdk-workbench', {
                        pkg: defaultSdk.id,
                        method: defaultMethod.id,
                      }),
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Terminal className="w-3.5 h-3.5 shrink-0" />
                  <span>{ui.sdkMarket.viewWorkbenchBtn}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-75" />
                </a>
              </div>

              <button
                type="button"
                data-testid="sdk-verified-toggle"
                onClick={() => setSdkVerifiedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                  sdkVerifiedOnly
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
                }`}
              >
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>{ui.sdkMarket.verifiedOnlyLabel}</span>
              </button>

              <label className="inline-flex items-center gap-1.5 text-xs text-[#4B6488] dark:text-[#93ACD3]">
                <span>{ui.sdkMarket.sortLabel}:</span>
                <select
                  data-testid="sdk-market-sort"
                  value={sdkSort}
                  onChange={(e) => setSdkSort(e.target.value as SdkMarketSortOption)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45 cursor-pointer"
                >
                  <option value="popular">{ui.sdkMarket.sortOptions.popular}</option>
                  <option value="forks">{ui.sdkMarket.sortOptions.forks}</option>
                  <option value="name">{ui.sdkMarket.sortOptions.name}</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        {filteredSdks.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-10 text-center space-y-3">
            <p className="text-sm text-[#4B6488] dark:text-[#93ACD3]">
              {ui.sdkMarket.emptyPackages}
            </p>
            <button
              type="button"
              onClick={() => {
                setSdkCategory('all');
                setSdkQuery('');
                setSdkVerifiedOnly(false);
              }}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
            >
              {ui.categories.all}
            </button>
          </div>
        ) : (
          <div
            data-testid="sdk-vendor-grid"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {filteredSdks.map((pkg) => {
              const previewMethods = pkg.methods.slice(0, 3);
              const hiddenCount = Math.max(0, pkg.methods.length - previewMethods.length);
              const pkgStarred = socialState.starredSdks.includes(pkg.id);
              const pkgForked = socialState.forkedSdks.includes(pkg.id);
              const categoryMeta = SDK_MARKET_CATEGORIES.find((c) => c.id === pkg.category);
              const installText = formatBrandText(pkg.installCmd);
              const pkgWorkbenchHash = buildWorkbenchPath('developers/sdk-workbench', {
                pkg: pkg.id,
              });

              return (
                <article
                  key={pkg.id}
                  data-testid={`sdk-vendor-card-${pkg.id}`}
                  className="rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] hover:border-[#2563EB]/35 dark:hover:border-[#38BDF8]/35 p-5 flex flex-col justify-between gap-3.5 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="w-9 h-9 rounded-xl bg-[#EEF4FF] dark:bg-[#142647] text-[#1D4ED8] dark:text-[#7DD3FC] font-mono text-xs font-semibold flex items-center justify-center shrink-0"
                        >
                          {getVendorMonogram(pkg.publisher)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1B36] dark:text-[#E2ECFF]">
                            {pkg.verifiedPublisher && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                            )}
                            <span className="truncate">{formatBrandText(pkg.publisher)}</span>
                          </div>
                          <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate tabular-nums">
                            {pkg.version} · {pkg.weeklyInstalls} · {pkg.license}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8] whitespace-nowrap shrink-0 tabular-nums">
                        {pkg.registry}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <a
                        href={pkgWorkbenchHash}
                        onClick={(e) => handleAnchorNav(e, pkgWorkbenchHash)}
                        className="block text-left text-[15px] font-semibold font-mono tracking-tight text-[#0B1B36] dark:text-white hover:text-[#2563EB] dark:hover:text-[#38BDF8] transition-colors line-clamp-1"
                      >
                        {formatBrandText(pkg.packageName)}
                      </a>
                      <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] line-clamp-2 leading-relaxed">
                        {formatBrandText(pkg.summary[locale])}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#071226] px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-[#E2ECFF]">
                      <span className="truncate">$ {installText}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(`sdk-card-install-${pkg.id}`, installText)}
                        aria-label={`${ui.workbench.copyCodeBtn} ${formatBrandText(pkg.packageName)}`}
                        className="text-[#93ACD3] hover:text-white cursor-pointer shrink-0"
                      >
                        {copiedKey === `sdk-card-install-${pkg.id}` ? (
                          <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="border-y border-[#0B1B36]/[0.06] dark:border-white/[0.07] divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]">
                      {previewMethods.map((method) => {
                        const methodWorkbenchHash = buildWorkbenchPath('developers/sdk-workbench', {
                          pkg: pkg.id,
                          method: method.id,
                        });
                        return (
                          <a
                            key={method.id}
                            href={methodWorkbenchHash}
                            onClick={(e) => handleAnchorNav(e, methodWorkbenchHash)}
                            title={method.signature}
                            className="group block w-full py-2 px-1.5 text-left hover:bg-[#F5F9FF] dark:hover:bg-[#132445] transition-colors rounded-sm space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <span className="font-mono text-xs font-medium text-[#0B1B36] dark:text-[#E2ECFF] truncate">
                                {method.title[locale]}
                              </span>
                              <ArrowUpRight className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                            </div>
                            <p className="font-mono text-[11px] text-[#5D7599] dark:text-[#8FB0DF] truncate">
                              {method.returnType}
                            </p>
                          </a>
                        );
                      })}
                      {hiddenCount > 0 && (
                        <a
                          href={pkgWorkbenchHash}
                          onClick={(e) => handleAnchorNav(e, pkgWorkbenchHash)}
                          className="block w-full py-1.5 px-1.5 text-left text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8] hover:underline"
                        >
                          {ui.sdkMarket.moreMethodsLabel.replace('{count}', String(hiddenCount))}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-0.5">
                    <p className="text-[11px] font-mono text-[#5D7599] dark:text-[#8FB0DF] truncate">
                      {categoryMeta ? `${categoryMeta.labels[locale]} · ` : ''}
                      {pkg.label} · {pkg.typeSafeBadge}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={pkgWorkbenchHash}
                        data-testid={`sdk-open-pkg-${pkg.id}`}
                        onClick={(e) => handleAnchorNav(e, pkgWorkbenchHash)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{ui.sdkMarket.openPackageBtn}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-85" />
                      </a>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          data-testid={`sdk-card-star-${pkg.id}`}
                          aria-label={`${ui.sdkMarket.starBtn} ${formatBrandText(pkg.packageName)}`}
                          onClick={() =>
                            updateSocial((prev) => ({
                              ...prev,
                              starredSdks: toggleSocialId(prev.starredSdks, pkg.id),
                            }))
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                            pkgStarred
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-[#E2ECFF] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
                          }`}
                        >
                          <Star className="w-3 h-3 shrink-0" />
                          <span>{(pkg.starsCount + (pkgStarred ? 1 : 0)).toLocaleString()}</span>
                        </button>

                        <button
                          type="button"
                          data-testid={`sdk-card-fork-${pkg.id}`}
                          aria-label={`${ui.sdkMarket.forkBtn} ${formatBrandText(pkg.packageName)}`}
                          onClick={() =>
                            updateSocial((prev) => ({
                              ...prev,
                              forkedSdks: toggleSocialId(prev.forkedSdks, pkg.id),
                            }))
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                            pkgForked
                              ? 'bg-[#1E3A8A] text-white border-[#38BDF8]/40'
                              : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-[#E2ECFF] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
                          }`}
                        >
                          <GitFork className="w-3 h-3 shrink-0" />
                          <span>{(pkg.forksCount + (pkgForked ? 1 : 0)).toLocaleString()}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
