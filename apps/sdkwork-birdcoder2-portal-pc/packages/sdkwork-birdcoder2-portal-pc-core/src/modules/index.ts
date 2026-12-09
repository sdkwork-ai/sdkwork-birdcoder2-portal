/**
 * Module registry entrypoint of the portal app core
 * (`@sdkwork/birdcoder2-portal-pc-core/modules`).
 *
 * The app surface composes its capability packages from this descriptor list
 * instead of importing them ad hoc, so route ownership and search contribution
 * stay declarative (`APP_COMPOSITION_SPEC.md`, `COMPOSABLE_ARCHITECTURE_SPEC.md`).
 */
export type PortalModuleId = 'capabilities' | 'workbench' | 'marketplace' | 'postman';

export interface PortalModuleDescriptor {
  readonly id: PortalModuleId;
  readonly packageName: string;
  readonly surface: 'app';
  /** Section anchor owned by the module on the portal page. */
  readonly anchor: string;
  /** Registers a global-search contributor during bootstrap. */
  readonly searchContributor: boolean;
}

export const PORTAL_APP_MODULES: readonly PortalModuleDescriptor[] = Object.freeze([
  {
    id: 'capabilities',
    packageName: '@sdkwork/birdcoder2-portal-pc-capabilities',
    surface: 'app',
    anchor: 'capabilities',
    searchContributor: true,
  },
  {
    id: 'workbench',
    packageName: '@sdkwork/birdcoder2-portal-pc-workbench',
    surface: 'app',
    anchor: 'workbench',
    searchContributor: true,
  },
  {
    id: 'marketplace',
    packageName: '@sdkwork/birdcoder2-portal-pc-marketplace',
    surface: 'app',
    anchor: 'marketplace',
    searchContributor: true,
  },
  {
    id: 'postman',
    packageName: '@sdkwork/birdcoder2-portal-pc-postman',
    surface: 'app',
    anchor: 'postman',
    searchContributor: false,
  },
]);

export function listPortalAppModules(): readonly PortalModuleDescriptor[] {
  return PORTAL_APP_MODULES;
}
