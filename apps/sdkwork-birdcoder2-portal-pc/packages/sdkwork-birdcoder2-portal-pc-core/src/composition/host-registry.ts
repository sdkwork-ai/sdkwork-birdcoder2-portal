import { HostAdapter, HostArchitecture, createBrowserHostAdapter } from '../host/hostAdapter';

const registeredHosts = new Map<HostArchitecture, () => HostAdapter>([
  ['browser', createBrowserHostAdapter],
]);

export function registerHostAdapterFactory(
  arch: HostArchitecture,
  factory: () => HostAdapter,
): void {
  registeredHosts.set(arch, factory);
}

export function resolveHostAdapter(preferred?: HostArchitecture): HostAdapter {
  if (preferred && registeredHosts.has(preferred)) {
    return registeredHosts.get(preferred)!();
  }
  return createBrowserHostAdapter();
}
