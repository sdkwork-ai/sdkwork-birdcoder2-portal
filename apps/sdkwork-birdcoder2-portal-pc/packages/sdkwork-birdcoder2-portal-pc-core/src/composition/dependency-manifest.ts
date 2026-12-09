export interface DependencyManifestEntry {
  packageName: string;
  role: 'core' | 'commons' | 'shell' | 'app' | 'console' | 'admin' | 'host';
  surface: 'shared' | 'app' | 'console' | 'backend-admin' | 'native-host';
}

export const PC_DEPENDENCY_MANIFEST: DependencyManifestEntry[] = [
  { packageName: '@sdkwork/birdcoder2-portal-pc-core', role: 'core', surface: 'shared' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-commons', role: 'commons', surface: 'shared' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-shell', role: 'shell', surface: 'app' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-workbench', role: 'app', surface: 'app' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-marketplace', role: 'app', surface: 'app' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-capabilities', role: 'app', surface: 'app' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-console-core', role: 'core', surface: 'console' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-console-shell', role: 'shell', surface: 'console' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-console-workspace', role: 'console', surface: 'console' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-admin-core', role: 'core', surface: 'backend-admin' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-admin-shell', role: 'shell', surface: 'backend-admin' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-admin-operations', role: 'admin', surface: 'backend-admin' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-tauri', role: 'host', surface: 'native-host' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-electron', role: 'host', surface: 'native-host' },
  { packageName: '@sdkwork/birdcoder2-portal-pc-capacitor', role: 'host', surface: 'native-host' },
];
