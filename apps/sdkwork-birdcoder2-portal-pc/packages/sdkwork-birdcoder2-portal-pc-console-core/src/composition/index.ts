/**
 * Composition entrypoint of the user console surface
 * (`@sdkwork/birdcoder2-portal-pc-console-core/composition`).
 *
 * The console composes the shared app core (IAM runtime, token manager, host
 * contract) and consumes the app-api port; it owns no backend boundary
 * (`APP_COMPOSITION_SPEC.md`).
 */
export interface ConsoleSurfaceComposition {
  readonly surface: 'console';
  readonly dependsOn: readonly string[];
  readonly ownsBackendAdminSdk: false;
  readonly consumesAppApi: true;
}

export const CONSOLE_SURFACE_COMPOSITION: ConsoleSurfaceComposition = Object.freeze({
  surface: 'console',
  dependsOn: ['@sdkwork/birdcoder2-portal-pc-core'],
  ownsBackendAdminSdk: false,
  consumesAppApi: true,
});
