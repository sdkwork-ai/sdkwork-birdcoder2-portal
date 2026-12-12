import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPage } from '@sdkwork/birdcoder2-portal-pc-admin-operations';
import {
  BenchmarksSection,
  CapabilitiesSection,
  FaqSection,
  PricingSection,
  ScaffoldingSection,
  TestimonialsSection,
} from '@sdkwork/birdcoder2-portal-pc-capabilities';
import {
  AppErrorBoundary,
  BackToTopButton,
  PAGES_TRANSLATIONS,
  PreferencesProvider,
  RouteProgressBar,
  RuntimeProvider,
  usePreferences,
  useRuntime,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import { ConsolePage } from '@sdkwork/birdcoder2-portal-pc-console-workspace';
import {
  AdminSubPage,
  buildWorkbenchPath,
  ConsoleSubPage,
  DedicatedPageMeta,
  DownloadArtifact,
  DownloadPlatformTab,
  formatRoutePath,
  getRouteSurface,
  GlobalSearchEntry,
  isAdminPageId,
  isArtifactComingSoon,
  isConsolePageId,
  isDedicatedPageId,
  mapOsToModalTab,
  PageId,
  PageModuleKind,
  parseLocationToRoute,
  parseRouteHref,
  parseRouteQueryParams,
  SurfaceId,
  triggerDirectArtifactDownload,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  AppStoreSection,
  DeveloperReferenceModule,
} from '@sdkwork/birdcoder2-portal-pc-marketplace';
import {
  DedicatedPageView,
  DirectDownloadToast,
  DownloadModal,
  Footer,
  GlobalSearchModal,
  Header,
  OemConfiguratorModal,
  SearchSelectionFocus,
  WorkspaceSessionModal,
} from '@sdkwork/birdcoder2-portal-pc-shell';
import {
  HeroCommandCenter,
  MultiAgentParitySection,
  SurfacesSection,
  WorkflowContinuitySection,
} from '@sdkwork/birdcoder2-portal-pc-workbench';
import { AuthGate } from './AuthGate';
import { setStoredDeploymentProfile } from './bootstrap/environment';
import { initializeBirdcoderRuntime } from './bootstrap/runtime';

function AppRouterShell() {
  const { locale, oemConfig, detectedPlatform, localizeBrandData, formatBrandText, t } =
    usePreferences();
  const { environment, enqueueBackgroundJob } = useRuntime();

  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [downloadTab, setDownloadTab] = useState<DownloadPlatformTab>(() =>
    mapOsToModalTab(detectedPlatform.os),
  );
  const [selectedDownloadArtifact, setSelectedDownloadArtifact] =
    useState<DownloadArtifact | null>(null);
  const [downloadingArtifact, setDownloadingArtifact] = useState<DownloadArtifact | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [searchFocus, setSearchFocus] = useState<SearchSelectionFocus | null>(null);
  const [routeProgressTick, setRouteProgressTick] = useState(0);
  const [selectedTestimonialCompany, setSelectedTestimonialCompany] = useState<string>('all');
  const [activeSurface, setActiveSurface] = useState<SurfaceId>('app');
  const [activePage, setActivePage] = useState<PageId>(() => {
    if (typeof window === 'undefined') return 'home';
    return parseLocationToRoute(window.location).page;
  });

  useEffect(() => {
    setStoredDeploymentProfile(environment.deploymentProfile);
  }, [environment.deploymentProfile]);

  const openDownloadModal = useCallback(
    (tab?: DownloadPlatformTab, artifact: DownloadArtifact | null = null) => {
      setSelectedDownloadArtifact(artifact);
      setDownloadTab(
        artifact
          ? mapOsToModalTab(artifact.os)
          : tab ?? mapOsToModalTab(detectedPlatform.os),
      );
      setDownloadModalOpen(true);
    },
    [detectedPlatform.os],
  );

  const handleDownloadArtifact = useCallback(
    (artifact: DownloadArtifact) => {
      if (artifact.deliveryType === 'qr') return;
      if (isArtifactComingSoon(artifact, oemConfig.comingSoonPlatforms)) {
        setSelectedDownloadArtifact(artifact);
        setDownloadTab(mapOsToModalTab(artifact.os));
        setDownloadModalOpen(true);
        return;
      }
      setDownloadModalOpen(false);
      setSelectedDownloadArtifact(null);
      const started = triggerDirectArtifactDownload(artifact, {
        comingSoonPlatforms: oemConfig.comingSoonPlatforms,
        brandName: oemConfig.brandName,
        websiteDomain: oemConfig.websiteDomain,
      });
      if (!started) return;
      enqueueBackgroundJob(formatBrandText(artifact.pkgName), 'download');
      setDownloadingArtifact(artifact);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setDownloadingArtifact(null);
        toastTimerRef.current = null;
      }, 4500);
    },
    [
      enqueueBackgroundJob,
      formatBrandText,
      oemConfig.brandName,
      oemConfig.comingSoonPlatforms,
      oemConfig.websiteDomain,
    ],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const navigateTo = useCallback(
    (page: PageId, sectionAnchor?: string | null, surface?: SurfaceId) => {
      if (surface) {
        setActiveSurface(surface);
      }

      const targetPath = formatRoutePath(page, sectionAnchor);
      if (typeof window !== 'undefined') {
        const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        if (currentPath !== targetPath) {
          window.history.pushState(null, '', targetPath);
        }
      }

      setRouteProgressTick((prev) => prev + 1);
      setActivePage(page);

      if (typeof window !== 'undefined') {
        if (page === 'home' && sectionAnchor && sectionAnchor !== 'overview') {
          window.requestAnimationFrame(() => {
            document.getElementById(sectionAnchor)?.scrollIntoView({ behavior: 'smooth' });
          });
        } else if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }
    },
    [],
  );

  const navigateDirect = useCallback(
    (page: PageId, sectionAnchor?: string | null, surface?: SurfaceId) => {
      setSearchFocus(null);
      navigateTo(page, sectionAnchor, surface);
    },
    [navigateTo],
  );

  const applyRouteNavigation = useCallback((href: string, preserveSearchFocus = false) => {
    const parsed = parseRouteHref(href);
    const query = href.includes('?') ? `?${parseRouteQueryParams(href).toString()}` : '';
    const targetPath = `${formatRoutePath(parsed.page, parsed.sectionAnchor)}${query}`;
    if (!preserveSearchFocus) {
      setSearchFocus(null);
    }
    if (typeof window !== 'undefined') {
      const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (currentPath !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
    setRouteProgressTick((prev) => prev + 1);
    setActivePage(parsed.page);

    if (typeof window !== 'undefined') {
      if (
        parsed.page === 'home' &&
        parsed.sectionAnchor &&
        parsed.sectionAnchor !== 'overview'
      ) {
        window.requestAnimationFrame(() => {
          document.getElementById(parsed.sectionAnchor!)?.scrollIntoView({ behavior: 'smooth' });
        });
      } else if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  }, []);

  const navigateHash = useCallback(
    (href: string) => {
      applyRouteNavigation(href, false);
    },
    [applyRouteNavigation],
  );

  const handleSelectSearchEntry = useCallback(
    (entry: GlobalSearchEntry) => {
      setSearchModalOpen(false);
      setSearchFocus(
        entry.focusTarget ? { ...entry.focusTarget, nonce: Date.now() } : null,
      );
      if (entry.focusTarget?.apiEndpointId) {
        applyRouteNavigation(
          buildWorkbenchPath('developers/api-workbench', {
            endpoint: entry.focusTarget.apiEndpointId,
          }),
          true,
        );
        return;
      }
      if (entry.focusTarget?.sdkPackageId) {
        applyRouteNavigation(
          buildWorkbenchPath('developers/sdk-workbench', {
            pkg: entry.focusTarget.sdkPackageId,
            method: entry.focusTarget.sdkMethodId,
          }),
          true,
        );
        return;
      }
      navigateTo(entry.targetPage);
    },
    [applyRouteNavigation, navigateTo],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Legacy hash URLs (#/products/app) are rewritten to their History path form so shared
    // old links keep working while the address bar canonicalizes to paths.
    const normalizeLegacyHashRoute = () => {
      const { pathname, hash } = window.location;
      if (pathname === '/' && hash.startsWith('#/')) {
        const parsed = parseLocationToRoute(window.location);
        window.history.replaceState(null, '', `${formatRoutePath(parsed.page)}${parsed.search}`);
      }
    };
    normalizeLegacyHashRoute();
    const onLocationChange = () => {
      normalizeLegacyHashRoute();
      const parsed = parseLocationToRoute(window.location);
      setRouteProgressTick((prev) => prev + 1);
      setActivePage(parsed.page);
      if (parsed.page === 'home' && parsed.sectionAnchor && parsed.sectionAnchor !== 'overview') {
        window.requestAnimationFrame(() => {
          document.getElementById(parsed.sectionAnchor!)?.scrollIntoView({ behavior: 'smooth' });
        });
      } else if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let nextTitle = t.meta.title;
    let nextDescription = t.meta.description;

    if (isDedicatedPageId(activePage)) {
      const pageCopy = localizeBrandData(PAGES_TRANSLATIONS[locale].pages[activePage]);
      if (pageCopy) {
        nextTitle = `${pageCopy.navTitle} — ${oemConfig.brandName}`;
        nextDescription = pageCopy.subtitle;
      }
    } else if (isConsolePageId(activePage)) {
      nextTitle = `${oemConfig.brandName} Console — ${activePage}`;
    } else if (isAdminPageId(activePage)) {
      nextTitle = `${oemConfig.brandName} Admin — ${activePage}`;
    }

    document.title = nextTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', nextDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', nextTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', nextDescription);
  }, [activePage, locale, localizeBrandData, oemConfig.brandName, t.meta.description, t.meta.title]);

  const renderDomainModule = useCallback(
    (moduleKind: PageModuleKind, meta: DedicatedPageMeta): React.ReactNode => {
      switch (moduleKind) {
        case 'surfaces':
          return (
            <SurfacesSection
              activeSurface={activeSurface}
              onSelectSurface={setActiveSurface}
              onOpenDownload={openDownloadModal}
              onDownloadArtifact={handleDownloadArtifact}
            />
          );
        case 'capabilities':
          return <CapabilitiesSection />;
        case 'appstore':
          return (
            <AppStoreSection
              initialCategory={meta.defaultMarketCategory}
              focusListingId={searchFocus?.marketListingId}
              focusNonce={searchFocus?.nonce}
              compactHeader={true}
              onNavigatePage={(nextPage) => navigateDirect(nextPage)}
            />
          );
        case 'api-reference':
          return (
            <DeveloperReferenceModule
              mode="api"
              viewMode="market"
              focusEndpointId={searchFocus?.apiEndpointId}
              focusNonce={searchFocus?.nonce}
              onNavigatePage={(nextPage) => navigateDirect(nextPage)}
              onNavigateHash={navigateHash}
            />
          );
        case 'sdk-reference':
          return (
            <DeveloperReferenceModule
              mode="sdk"
              viewMode="market"
              focusSdkPackageId={searchFocus?.sdkPackageId}
              focusSdkMethodId={searchFocus?.sdkMethodId}
              focusNonce={searchFocus?.nonce}
              onNavigatePage={(nextPage) => navigateDirect(nextPage)}
              onNavigateHash={navigateHash}
            />
          );
        case 'scaffolding':
          return <ScaffoldingSection />;
        case 'multi-agent':
          return <MultiAgentParitySection />;
        case 'continuity':
          return <WorkflowContinuitySection />;
        case 'benchmarks':
          return <BenchmarksSection />;
        case 'testimonials':
          return <TestimonialsSection />;
        case 'pricing-workspace':
          return (
            <PricingSection
              onOpenDownload={openDownloadModal}
              onDownloadArtifact={handleDownloadArtifact}
              initialBillingMode="workspace"
            />
          );
        case 'pricing-api':
          return (
            <PricingSection
              onOpenDownload={openDownloadModal}
              onDownloadArtifact={handleDownloadArtifact}
              initialBillingMode="api"
            />
          );
        case 'faq':
          return <FaqSection />;
        case 'overview-architecture':
        default:
          return <WorkflowContinuitySection />;
      }
    },
    [
      activeSurface,
      handleDownloadArtifact,
      navigateDirect,
      navigateHash,
      openDownloadModal,
      searchFocus?.apiEndpointId,
      searchFocus?.marketListingId,
      searchFocus?.nonce,
      searchFocus?.sdkMethodId,
      searchFocus?.sdkPackageId,
    ],
  );

  const surfaceKind = getRouteSurface(activePage);

  if (surfaceKind === 'console') {
    const consoleSubPage = (isConsolePageId(activePage)
      ? activePage
      : 'console/workspace') as ConsoleSubPage;
    return (
      <AuthGate requiredSurface="console" onBackToApp={() => navigateDirect('home')}>
        <ConsolePage
          activeSubPage={consoleSubPage}
          onSelectSubPage={(nextSub) => navigateDirect(nextSub)}
          onBackToApp={() => navigateDirect('home')}
        />
      </AuthGate>
    );
  }

  if (surfaceKind === 'admin') {
    const adminSubPage = (isAdminPageId(activePage)
      ? activePage
      : 'admin/operations') as AdminSubPage;
    return (
      <AuthGate requiredSurface="admin" onBackToApp={() => navigateDirect('home')}>
        <AdminPage
          activeSubPage={adminSubPage}
          onSelectSubPage={(nextSub) => navigateDirect(nextSub)}
          onBackToApp={() => navigateDirect('home')}
        />
      </AuthGate>
    );
  }

  const isPostmanStudioRoute =
    activePage === 'developers/api-workbench' || activePage === 'developers/sdk-workbench';

  return (
    <div className="h-screen overflow-hidden bg-white dark:bg-[#060D1A] text-[#0B1B36] dark:text-[#EFF6FF] flex flex-col transition-colors duration-150">
      <RouteProgressBar triggerKey={routeProgressTick} />

      {isPostmanStudioRoute ? (
        <main className="flex-1 min-h-0 overflow-hidden">
          {activePage === 'developers/api-workbench' ? (
            <DeveloperReferenceModule
              mode="api"
              viewMode="workbench"
              focusEndpointId={searchFocus?.apiEndpointId}
              focusNonce={searchFocus?.nonce}
              onNavigatePage={(nextPage) => navigateDirect(nextPage)}
              onNavigateHash={navigateHash}
              onOpenHome={() => navigateDirect('home')}
              onOpenSearch={() => setSearchModalOpen(true)}
              onOpenWorkspaceSession={() => setWorkspaceModalOpen(true)}
            />
          ) : (
            <DeveloperReferenceModule
              mode="sdk"
              viewMode="workbench"
              focusSdkPackageId={searchFocus?.sdkPackageId}
              focusSdkMethodId={searchFocus?.sdkMethodId}
              focusNonce={searchFocus?.nonce}
              onNavigatePage={(nextPage) => navigateDirect(nextPage)}
              onNavigateHash={navigateHash}
              onOpenHome={() => navigateDirect('home')}
              onOpenSearch={() => setSearchModalOpen(true)}
              onOpenWorkspaceSession={() => setWorkspaceModalOpen(true)}
            />
          )}
        </main>
      ) : (
        <>
          <Header
            activePage={activePage}
            onNavigatePage={navigateDirect}
            onDownloadArtifact={handleDownloadArtifact}
            onSelectSurface={setActiveSurface}
            onOpenSearch={() => setSearchModalOpen(true)}
            onOpenWorkspaceSession={() => setWorkspaceModalOpen(true)}
          />

          <div
            ref={scrollContainerRef}
            id="app-scroll-container"
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col"
          >
            <main className="flex-1">
              {activePage === 'home' ? (
                <>
                  <HeroCommandCenter
                    onDownloadArtifact={handleDownloadArtifact}
                    onSelectSurface={setActiveSurface}
                    onSelectTeam={(companyId) => setSelectedTestimonialCompany(companyId)}
                  />
                  <MultiAgentParitySection />
                  <SurfacesSection
                    activeSurface={activeSurface}
                    onSelectSurface={setActiveSurface}
                    onOpenDownload={openDownloadModal}
                    onDownloadArtifact={handleDownloadArtifact}
                  />
                  <CapabilitiesSection />
                  <AppStoreSection onNavigatePage={navigateDirect} />
                  <ScaffoldingSection />
                  <WorkflowContinuitySection />
                  <BenchmarksSection />
                  <TestimonialsSection
                    selectedCompany={selectedTestimonialCompany}
                    onSelectCompany={setSelectedTestimonialCompany}
                  />
                  <PricingSection
                    onOpenDownload={openDownloadModal}
                    onDownloadArtifact={handleDownloadArtifact}
                  />
                  <FaqSection />
                </>
              ) : isDedicatedPageId(activePage) ? (
                <DedicatedPageView
                  pageId={activePage}
                  activeSurface={activeSurface}
                  onSelectSurface={setActiveSurface}
                  onNavigatePage={(nextPage) => navigateDirect(nextPage)}
                  onOpenDownload={openDownloadModal}
                  onDownloadArtifact={handleDownloadArtifact}
                  searchFocus={searchFocus}
                  renderDomainModule={renderDomainModule}
                />
              ) : null}
            </main>

            <Footer
              onNavigatePage={navigateDirect}
              onNavigateHash={navigateHash}
              onDownloadArtifact={handleDownloadArtifact}
              onSelectSurface={setActiveSurface}
            />
          </div>
        </>
      )}

      <GlobalSearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelectEntry={handleSelectSearchEntry}
      />

      <WorkspaceSessionModal
        open={workspaceModalOpen}
        onClose={() => setWorkspaceModalOpen(false)}
        onNavigateSurfaceHash={(hash) => {
          setWorkspaceModalOpen(false);
          navigateHash(hash);
        }}
      />

      <DownloadModal
        open={downloadModalOpen}
        initialTab={downloadTab}
        selectedArtifact={selectedDownloadArtifact}
        onClose={() => setDownloadModalOpen(false)}
      />

      <OemConfiguratorModal />

      <DirectDownloadToast
        artifact={downloadingArtifact}
        onDismiss={() => setDownloadingArtifact(null)}
      />

      {!isPostmanStudioRoute && (
        <BackToTopButton
          scrollContainerSelector="#app-scroll-container"
          heroSelector={activePage === 'home' ? '#overview' : '#page-hero'}
        />
      )}
    </div>
  );
}

export default function App() {
  const runtimeBundle = useMemo(() => initializeBirdcoderRuntime(), []);

  return (
    <AppErrorBoundary>
      <PreferencesProvider>
        <RuntimeProvider
          initialEnvironment={runtimeBundle.environment}
          tokenManager={runtimeBundle.tokenManager}
          iamRuntime={runtimeBundle.iamRuntime}
          hostAdapter={runtimeBundle.hostAdapter}
          initialAppSdk={runtimeBundle.initialAppSdk}
          createAppSdkForEnv={runtimeBundle.createAppSdkForEnv}
        >
          <AppRouterShell />
        </RuntimeProvider>
      </PreferencesProvider>
    </AppErrorBoundary>
  );
}
