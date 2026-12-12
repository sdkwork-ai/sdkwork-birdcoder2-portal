export type SurfaceKind = 'app' | 'console' | 'admin';

export type CoreSurfaceId = 'app' | 'cli' | 'ide' | 'cloud' | 'mobile';
export type CoreMarketCategory = 'all' | 'api' | 'sdk' | 'mcp' | 'plugins' | 'agent' | 'skills';

export type NavGroupId =
  | 'research'
  | 'products'
  | 'marketplace'
  | 'safety'
  | 'business'
  | 'developers'
  | 'company';

export type ConsolePageId = 'console/workspace' | 'console/keys' | 'console/usage';
export type ConsoleSubPage = ConsolePageId;
export type AdminPageId = 'admin/operations' | 'admin/moderation' | 'admin/tenants';
export type AdminSubPage = AdminPageId;

export type AppDedicatedPageId =
  | 'research/overview'
  | 'research/benchmarks'
  | 'research/continuity'
  | 'products/app'
  | 'products/cli-ide'
  | 'products/cloud'
  | 'products/mobile'
  | 'products/appstore'
  | 'products/scaffolding'
  | 'products/multi-agent'
  | 'marketplace/api'
  | 'marketplace/sdk'
  | 'marketplace/mcp'
  | 'marketplace/plugins'
  | 'marketplace/agent'
  | 'marketplace/skills'
  | 'safety/sandbox'
  | 'safety/reviews'
  | 'safety/privacy'
  | 'business/stories'
  | 'business/enterprise'
  | 'business/api'
  | 'developers/desktop-mobile'
  | 'developers/cli'
  | 'developers/scaffolding'
  | 'developers/api-reference'
  | 'developers/api-workbench'
  | 'developers/sdk-reference'
  | 'developers/sdk-workbench'
  | 'developers/quickstart'
  | 'company/about'
  | 'company/faq'
  | 'company/customers'
  | 'company/compliance'
  | 'company/news'
  | 'legal/terms'
  | 'legal/privacy';

export type DedicatedPageId = AppDedicatedPageId;
export type RoutePageId = 'home' | DedicatedPageId | ConsolePageId | AdminPageId;
export type PageId = RoutePageId;

export type PageModuleKind =
  | 'surfaces'
  | 'capabilities'
  | 'appstore'
  | 'scaffolding'
  | 'multi-agent'
  | 'continuity'
  | 'benchmarks'
  | 'testimonials'
  | 'pricing-workspace'
  | 'pricing-api'
  | 'faq'
  | 'quickstart'
  | 'api-reference'
  | 'api-workbench'
  | 'sdk-reference'
  | 'sdk-workbench'
  | 'compliance'
  | 'about'
  | 'news'
  | 'legal'
  | 'overview-architecture';

export type ModalTargetTab = 'macos' | 'windows' | 'mobile' | 'cli' | 'ide' | 'enterprise';

export interface DedicatedPageMeta {
  id: DedicatedPageId;
  group: NavGroupId;
  module: PageModuleKind;
  defaultSurface?: CoreSurfaceId;
  defaultMarketCategory?: CoreMarketCategory;
  primaryModalTab: ModalTargetTab;
  secondaryRoute?: PageId;
  related: DedicatedPageId[];
}

export const CONSOLE_PAGE_IDS: ConsolePageId[] = [
  'console/workspace',
  'console/keys',
  'console/usage',
];

export const ADMIN_PAGE_IDS: AdminPageId[] = [
  'admin/operations',
  'admin/moderation',
  'admin/tenants',
];

export const DEDICATED_PAGES: Record<DedicatedPageId, DedicatedPageMeta> = {
  'research/overview': {
    id: 'research/overview',
    group: 'research',
    module: 'overview-architecture',
    primaryModalTab: 'macos',
    secondaryRoute: 'research/benchmarks',
    related: ['research/benchmarks', 'research/continuity', 'safety/sandbox'],
  },
  'research/benchmarks': {
    id: 'research/benchmarks',
    group: 'research',
    module: 'benchmarks',
    primaryModalTab: 'cli',
    secondaryRoute: 'research/continuity',
    related: ['research/overview', 'research/continuity', 'safety/reviews'],
  },
  'research/continuity': {
    id: 'research/continuity',
    group: 'research',
    module: 'continuity',
    primaryModalTab: 'mobile',
    secondaryRoute: 'products/cloud',
    related: ['research/overview', 'research/benchmarks', 'products/mobile'],
  },
  'products/app': {
    id: 'products/app',
    group: 'products',
    module: 'surfaces',
    defaultSurface: 'app',
    primaryModalTab: 'macos',
    secondaryRoute: 'products/mobile',
    related: ['products/cli-ide', 'products/cloud', 'products/mobile'],
  },
  'products/cli-ide': {
    id: 'products/cli-ide',
    group: 'products',
    module: 'surfaces',
    defaultSurface: 'cli',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/cli',
    related: ['products/app', 'products/cloud', 'developers/cli'],
  },
  'products/cloud': {
    id: 'products/cloud',
    group: 'products',
    module: 'surfaces',
    defaultSurface: 'cloud',
    primaryModalTab: 'macos',
    secondaryRoute: 'research/continuity',
    related: ['products/app', 'products/mobile', 'research/continuity'],
  },
  'products/mobile': {
    id: 'products/mobile',
    group: 'products',
    module: 'surfaces',
    defaultSurface: 'mobile',
    primaryModalTab: 'mobile',
    secondaryRoute: 'developers/desktop-mobile',
    related: ['products/app', 'products/cloud', 'products/appstore'],
  },
  'products/appstore': {
    id: 'products/appstore',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'all',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/api-reference',
    related: ['marketplace/api', 'marketplace/sdk', 'marketplace/mcp'],
  },
  'products/scaffolding': {
    id: 'products/scaffolding',
    group: 'products',
    module: 'scaffolding',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/scaffolding',
    related: ['products/appstore', 'developers/scaffolding', 'products/mobile'],
  },
  'products/multi-agent': {
    id: 'products/multi-agent',
    group: 'products',
    module: 'multi-agent',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/cli',
    related: ['products/app', 'products/cli-ide', 'safety/sandbox'],
  },
  'marketplace/api': {
    id: 'marketplace/api',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'api',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/api-reference',
    related: ['developers/api-reference', 'marketplace/sdk', 'business/api'],
  },
  'marketplace/sdk': {
    id: 'marketplace/sdk',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'sdk',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/sdk-reference',
    related: ['developers/sdk-reference', 'marketplace/api', 'marketplace/plugins'],
  },
  'marketplace/mcp': {
    id: 'marketplace/mcp',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'mcp',
    primaryModalTab: 'cli',
    secondaryRoute: 'marketplace/plugins',
    related: ['marketplace/plugins', 'marketplace/agent', 'marketplace/skills'],
  },
  'marketplace/plugins': {
    id: 'marketplace/plugins',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'plugins',
    primaryModalTab: 'ide',
    secondaryRoute: 'marketplace/agent',
    related: ['marketplace/mcp', 'marketplace/agent', 'products/cli-ide'],
  },
  'marketplace/agent': {
    id: 'marketplace/agent',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'agent',
    primaryModalTab: 'cli',
    secondaryRoute: 'marketplace/skills',
    related: ['marketplace/skills', 'marketplace/mcp', 'safety/reviews'],
  },
  'marketplace/skills': {
    id: 'marketplace/skills',
    group: 'marketplace',
    module: 'appstore',
    defaultMarketCategory: 'skills',
    primaryModalTab: 'cli',
    secondaryRoute: 'products/appstore',
    related: ['marketplace/agent', 'marketplace/mcp', 'safety/sandbox'],
  },
  'safety/sandbox': {
    id: 'safety/sandbox',
    group: 'safety',
    module: 'capabilities',
    primaryModalTab: 'macos',
    secondaryRoute: 'safety/privacy',
    related: ['safety/reviews', 'safety/privacy', 'company/compliance'],
  },
  'safety/reviews': {
    id: 'safety/reviews',
    group: 'safety',
    module: 'capabilities',
    primaryModalTab: 'cli',
    secondaryRoute: 'research/benchmarks',
    related: ['safety/sandbox', 'safety/privacy', 'business/stories'],
  },
  'safety/privacy': {
    id: 'safety/privacy',
    group: 'safety',
    module: 'compliance',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'company/compliance',
    related: ['safety/sandbox', 'company/compliance', 'business/enterprise'],
  },
  'business/stories': {
    id: 'business/stories',
    group: 'business',
    module: 'testimonials',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'business/enterprise',
    related: ['business/enterprise', 'business/api', 'company/customers'],
  },
  'business/enterprise': {
    id: 'business/enterprise',
    group: 'business',
    module: 'pricing-workspace',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'safety/privacy',
    related: ['business/stories', 'business/api', 'safety/privacy'],
  },
  'business/api': {
    id: 'business/api',
    group: 'business',
    module: 'pricing-api',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/api-reference',
    related: ['developers/api-reference', 'marketplace/api', 'business/enterprise'],
  },
  'developers/desktop-mobile': {
    id: 'developers/desktop-mobile',
    group: 'developers',
    module: 'surfaces',
    defaultSurface: 'mobile',
    primaryModalTab: 'mobile',
    secondaryRoute: 'products/app',
    related: ['developers/cli', 'developers/scaffolding', 'developers/quickstart'],
  },
  'developers/cli': {
    id: 'developers/cli',
    group: 'developers',
    module: 'surfaces',
    defaultSurface: 'cli',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/quickstart',
    related: ['developers/api-reference', 'developers/sdk-reference', 'business/api'],
  },
  'developers/scaffolding': {
    id: 'developers/scaffolding',
    group: 'developers',
    module: 'scaffolding',
    primaryModalTab: 'cli',
    secondaryRoute: 'products/scaffolding',
    related: ['developers/cli', 'developers/quickstart', 'products/appstore'],
  },
  'developers/api-reference': {
    id: 'developers/api-reference',
    group: 'developers',
    module: 'api-reference',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/api-workbench',
    related: ['developers/api-workbench', 'marketplace/api', 'developers/sdk-reference'],
  },
  'developers/api-workbench': {
    id: 'developers/api-workbench',
    group: 'developers',
    module: 'api-workbench',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/api-reference',
    related: ['developers/api-reference', 'developers/sdk-workbench', 'marketplace/api'],
  },
  'developers/sdk-reference': {
    id: 'developers/sdk-reference',
    group: 'developers',
    module: 'sdk-reference',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/sdk-workbench',
    related: ['developers/sdk-workbench', 'marketplace/sdk', 'developers/api-reference'],
  },
  'developers/sdk-workbench': {
    id: 'developers/sdk-workbench',
    group: 'developers',
    module: 'sdk-workbench',
    primaryModalTab: 'cli',
    secondaryRoute: 'developers/sdk-reference',
    related: ['developers/sdk-reference', 'developers/api-workbench', 'marketplace/sdk'],
  },
  'developers/quickstart': {
    id: 'developers/quickstart',
    group: 'developers',
    module: 'quickstart',
    primaryModalTab: 'macos',
    secondaryRoute: 'developers/cli',
    related: ['developers/api-reference', 'developers/sdk-reference', 'developers/scaffolding'],
  },
  'company/about': {
    id: 'company/about',
    group: 'company',
    module: 'about',
    primaryModalTab: 'macos',
    secondaryRoute: 'company/customers',
    related: ['company/faq', 'company/customers', 'company/compliance'],
  },
  'company/faq': {
    id: 'company/faq',
    group: 'company',
    module: 'faq',
    primaryModalTab: 'macos',
    secondaryRoute: 'business/enterprise',
    related: ['company/about', 'company/compliance', 'business/enterprise'],
  },
  'company/customers': {
    id: 'company/customers',
    group: 'company',
    module: 'testimonials',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'business/stories',
    related: ['company/about', 'company/compliance', 'business/stories'],
  },
  'company/compliance': {
    id: 'company/compliance',
    group: 'company',
    module: 'compliance',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'safety/privacy',
    related: ['company/about', 'legal/privacy', 'safety/privacy'],
  },
  'company/news': {
    id: 'company/news',
    group: 'company',
    module: 'news',
    primaryModalTab: 'macos',
    secondaryRoute: 'research/overview',
    related: ['research/overview', 'products/mobile', 'company/customers'],
  },
  'legal/terms': {
    id: 'legal/terms',
    group: 'company',
    module: 'legal',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'legal/privacy',
    related: ['legal/privacy', 'company/compliance', 'safety/privacy'],
  },
  'legal/privacy': {
    id: 'legal/privacy',
    group: 'company',
    module: 'legal',
    primaryModalTab: 'enterprise',
    secondaryRoute: 'company/compliance',
    related: ['legal/terms', 'safety/privacy', 'company/compliance'],
  },
};

export const ALL_DEDICATED_PAGE_IDS = Object.keys(DEDICATED_PAGES) as DedicatedPageId[];

export function isDedicatedPageId(value: string): value is DedicatedPageId {
  return value in DEDICATED_PAGES;
}

export function isConsolePageId(value: string): value is ConsolePageId {
  return (CONSOLE_PAGE_IDS as string[]).includes(value);
}

export function isAdminPageId(value: string): value is AdminPageId {
  return (ADMIN_PAGE_IDS as string[]).includes(value);
}

export function getRouteSurface(page: PageId): SurfaceKind {
  if (isConsolePageId(page)) return 'console';
  if (isAdminPageId(page)) return 'admin';
  return 'app';
}

/**
 * Route parsing for the portal's default History routing.
 *
 * Canonical hrefs are paths (`/products/app`, `/legal/terms`, `/#pricing` for a home
 * section). Legacy hash hrefs (`#/products/app`, `#overview`) still parse so shared old
 * links and not-yet-migrated data keep working; the app shell rewrites a legacy hash URL
 * to its path form on load. External URLs never resolve to an internal page here — callers
 * that hand an external target to the router get `home`, matching the previous behavior.
 */
export function parseRouteHref(input: string): {
  page: PageId;
  sectionAnchor: string | null;
} {
  const cleaned = (input || '').trim();
  if (!cleaned || cleaned === '#' || cleaned === '/') {
    return { page: 'home', sectionAnchor: null };
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return { page: 'home', sectionAnchor: null };
  }

  // In-page anchor (`#pricing`): a home section, not a page navigation.
  if (cleaned.startsWith('#') && !cleaned.startsWith('#/')) {
    const anchor = cleaned.slice(1).split('?')[0];
    return { page: 'home', sectionAnchor: anchor || null };
  }

  const pathPart = cleaned.startsWith('#/') ? cleaned.slice(1) : cleaned;
  const [beforeHash, hashPart] = pathPart.split('#');
  const [rawPath] = beforeHash.split('?');
  const candidate = rawPath.replace(/^\/+/, '').replace(/\/+$/, '');

  if (!candidate) {
    return { page: 'home', sectionAnchor: hashPart || null };
  }
  if (
    isDedicatedPageId(candidate) ||
    isConsolePageId(candidate) ||
    isAdminPageId(candidate)
  ) {
    return { page: candidate, sectionAnchor: null };
  }
  if (candidate === 'console') {
    return { page: 'console/workspace', sectionAnchor: null };
  }
  if (candidate === 'admin') {
    return { page: 'admin/operations', sectionAnchor: null };
  }
  return { page: 'home', sectionAnchor: hashPart || null };
}

/** @deprecated Legacy hash alias of {@link parseRouteHref}; kept for old links/data. */
export function parseHashToRoute(hash: string): {
  page: PageId;
  sectionAnchor: string | null;
} {
  return parseRouteHref(hash);
}

/** Parse a bare `location.pathname` (e.g. `/products/appstore`) into a route. */
export function parsePathToRoute(pathname: string): {
  page: PageId;
  sectionAnchor: string | null;
} {
  return parseRouteHref(pathname);
}

export interface ResolvedLocationRoute {
  page: PageId;
  sectionAnchor: string | null;
  /** Leading-`?` query string, preserved from `search` or a legacy hash query. */
  search: string;
}

/**
 * Resolve the active route from a `Location`-shaped value. A non-root pathname wins
 * (History routing); on `/` a legacy `#/...` hash (with its query) or a `#anchor` home
 * section is honored so old shared links land on the same page.
 */
export function parseLocationToRoute(location: {
  pathname: string;
  search: string;
  hash: string;
}): ResolvedLocationRoute {
  const search =
    location.search && location.search !== '?'
      ? location.search
      : location.hash.includes('?')
        ? `?${parseRouteQueryParams(location.hash).toString()}`
        : '';
  const parsed =
    location.pathname && location.pathname !== '/'
      ? parseRouteHref(location.pathname)
      : parseRouteHref(location.hash || location.pathname || '');
  return { ...parsed, search };
}

export function parseRouteQueryParams(input: string): URLSearchParams {
  const qIdx = (input || '').indexOf('?');
  if (qIdx === -1) return new URLSearchParams();
  return new URLSearchParams(input.slice(qIdx + 1).split('#')[0]);
}

/** @deprecated Legacy alias of {@link parseRouteQueryParams}. */
export function parseHashQueryParams(hash: string): URLSearchParams {
  return parseRouteQueryParams(hash);
}

export function buildWorkbenchPath(
  page: 'developers/api-workbench' | 'developers/sdk-workbench',
  params?: Record<string, string | undefined>,
): string {
  if (!params) return `/${page}`;
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) search.set(k, v);
  }
  const qs = search.toString();
  return qs ? `/${page}?${qs}` : `/${page}`;
}

/** @deprecated Legacy hash form of {@link buildWorkbenchPath}. */
export function buildWorkbenchHash(
  page: 'developers/api-workbench' | 'developers/sdk-workbench',
  params?: Record<string, string | undefined>,
): string {
  return `#${buildWorkbenchPath(page, params)}`;
}

/** Canonical History path for a page; home sections ride the hash fragment (`/#pricing`). */
export function formatRoutePath(page: PageId, sectionAnchor?: string | null): string {
  if (page === 'home') {
    return sectionAnchor && sectionAnchor !== 'overview' ? `/#${sectionAnchor}` : '/';
  }
  return `/${page}`;
}

/** @deprecated Legacy hash form of {@link formatRoutePath}. */
export function formatRouteHash(page: PageId, sectionAnchor?: string | null): string {
  if (page === 'home') {
    return sectionAnchor ? `#${sectionAnchor}` : '#overview';
  }
  return `#/${page}`;
}

export type DirectReferenceLinkId = 'api-reference' | 'sdk-reference';

export function getActiveHeaderSelection(activePage: PageId): {
  isHome: boolean;
  activeNavGroupId: NavGroupId | null;
  activeRefId: DirectReferenceLinkId | null;
} {
  if (activePage === 'home') {
    return { isHome: true, activeNavGroupId: null, activeRefId: null };
  }
  if (activePage === 'developers/api-reference' || activePage === 'developers/api-workbench') {
    return { isHome: false, activeNavGroupId: null, activeRefId: 'api-reference' };
  }
  if (activePage === 'developers/sdk-reference' || activePage === 'developers/sdk-workbench') {
    return { isHome: false, activeNavGroupId: null, activeRefId: 'sdk-reference' };
  }
  if (isConsolePageId(activePage) || isAdminPageId(activePage)) {
    return { isHome: false, activeNavGroupId: null, activeRefId: null };
  }
  return {
    isHome: false,
    activeNavGroupId: DEDICATED_PAGES[activePage]?.group ?? null,
    activeRefId: null,
  };
}
