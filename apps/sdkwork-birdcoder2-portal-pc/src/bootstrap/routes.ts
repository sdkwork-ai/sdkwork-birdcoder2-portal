import {
  formatRouteHash,
  getRouteSurface,
  PageId,
  parseHashToRoute,
  SurfaceKind,
} from '@sdkwork/birdcoder2-portal-pc-core';

export interface ParsedAppRoute {
  page: PageId;
  sectionAnchor: string | null;
  surface: SurfaceKind;
}

export function resolveRouteFromHash(hash: string): ParsedAppRoute {
  const parsed = parseHashToRoute(hash);
  return {
    page: parsed.page,
    sectionAnchor: parsed.sectionAnchor,
    surface: getRouteSurface(parsed.page),
  };
}

export { formatRouteHash, getRouteSurface, parseHashToRoute };
