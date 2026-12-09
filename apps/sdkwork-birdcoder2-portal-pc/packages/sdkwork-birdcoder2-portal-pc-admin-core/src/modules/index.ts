/**
 * Module registry entrypoint of the internal admin surface
 * (`@sdkwork/birdcoder2-portal-pc-admin-core/modules`).
 */
export interface AdminModuleDescriptor {
  readonly id: 'operations';
  readonly packageName: string;
  readonly surface: 'backend-admin';
  /** Route prefix owned by the module under the admin surface. */
  readonly routePrefix: string;
}

export const ADMIN_MODULES: readonly AdminModuleDescriptor[] = Object.freeze([
  {
    id: 'operations',
    packageName: '@sdkwork/birdcoder2-portal-pc-admin-operations',
    surface: 'backend-admin',
    routePrefix: '#/admin/operations',
  },
]);

export function listAdminModules(): readonly AdminModuleDescriptor[] {
  return ADMIN_MODULES;
}
