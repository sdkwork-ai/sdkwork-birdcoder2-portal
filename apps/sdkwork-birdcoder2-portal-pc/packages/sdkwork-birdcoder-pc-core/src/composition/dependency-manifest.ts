export interface DependencyManifestEntry {
  packageName: string;
  role: 'core' | 'commons' | 'shell' | 'app' | 'console' | 'admin' | 'host';
  surface: 'shared' | 'app' | 'console' | 'backend-admin' | 'native-host';
}

export const PC_DEPENDENCY_MANIFEST: DependencyManifestEntry[] = [
  { packageName: '@sdkwork/birdcoder-pc-core', role: 'core', surface: 'shared' },
  { packageName: '@sdkwork/birdcoder-pc-commons', role: 'commons', surface: 'shared' },
  { packageName: '@sdkwork/birdcoder-pc-shell', role: 'shell', surface: 'app' },
  { packageName: '@sdkwork/birdcoder-pc-workbench', role: 'app', surface: 'app' },
  { packageName: '@sdkwork/birdcoder-pc-marketplace', role: 'app', surface: 'app' },
  { packageName: '@sdkwork/birdcoder-pc-capabilities', role: 'app', surface: 'app' },
  { packageName: '@sdkwork/birdcoder-pc-console-core', role: 'core', surface: 'console' },
  { packageName: '@sdkwork/birdcoder-pc-console-shell', role: 'shell', surface: 'console' },
  { packageName: '@sdkwork/birdcoder-pc-console-workspace', role: 'console', surface: 'console' },
  { packageName: '@sdkwork/birdcoder-pc-admin-core', role: 'core', surface: 'backend-admin' },
  { packageName: '@sdkwork/birdcoder-pc-admin-shell', role: 'shell', surface: 'backend-admin' },
  { packageName: '@sdkwork/birdcoder-pc-admin-operations', role: 'admin', surface: 'backend-admin' },
  { packageName: '@sdkwork/birdcoder-pc-tauri', role: 'host', surface: 'native-host' },
  { packageName: '@sdkwork/birdcoder-pc-electron', role: 'host', surface: 'native-host' },
  { packageName: '@sdkwork/birdcoder-pc-capacitor', role: 'host', surface: 'native-host' },
];
