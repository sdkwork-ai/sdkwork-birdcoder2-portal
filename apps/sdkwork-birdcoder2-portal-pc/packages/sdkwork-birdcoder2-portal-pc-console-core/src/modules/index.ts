/**
 * Module registry entrypoint of the user console surface
 * (`@sdkwork/birdcoder2-portal-pc-console-core/modules`).
 */
export interface ConsoleModuleDescriptor {
  readonly id: 'workspace';
  readonly packageName: string;
  readonly surface: 'console';
  /** Route prefix owned by the module under the console surface. */
  readonly routePrefix: string;
}

export const CONSOLE_MODULES: readonly ConsoleModuleDescriptor[] = Object.freeze([
  {
    id: 'workspace',
    packageName: '@sdkwork/birdcoder2-portal-pc-console-workspace',
    surface: 'console',
    routePrefix: '#/console/workspace',
  },
]);

export function listConsoleModules(): readonly ConsoleModuleDescriptor[] {
  return CONSOLE_MODULES;
}
