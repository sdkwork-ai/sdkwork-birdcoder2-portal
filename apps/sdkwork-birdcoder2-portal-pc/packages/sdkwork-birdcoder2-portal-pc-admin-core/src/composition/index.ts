/**
 * Composition entrypoint of the internal admin surface
 * (`@sdkwork/birdcoder2-portal-pc-admin-core/composition`).
 *
 * Declares the surface's dependency direction: the admin surface composes the
 * shared app core (IAM runtime, token manager, host contract) and owns the
 * `backend-admin` SDK boundary (`APP_COMPOSITION_SPEC.md`).
 */
export interface AdminSurfaceComposition {
  readonly surface: 'backend-admin';
  readonly dependsOn: readonly string[];
  readonly ownsBackendAdminSdk: true;
  readonly backendApiBasePath: string;
}

export const ADMIN_SURFACE_COMPOSITION: AdminSurfaceComposition = Object.freeze({
  surface: 'backend-admin',
  dependsOn: ['@sdkwork/birdcoder2-portal-pc-core'],
  ownsBackendAdminSdk: true,
  backendApiBasePath: '/backend/v3/api',
});

export { BACKEND_API_BASE_PATH } from '../sdk/backendSdkClients';
