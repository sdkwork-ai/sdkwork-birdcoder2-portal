export interface SdkInventoryRecord {
  id: string;
  basePath: '/app/v3/api' | '/app/v3/api/iam';
  surface: 'app' | 'console';
  description: string;
}

export const APP_SDK_INVENTORY: SdkInventoryRecord[] = [
  {
    id: 'appbase-iam-app-sdk',
    basePath: '/app/v3/api/iam',
    surface: 'app',
    description: 'User authentication, session refresh, tenant selection, logout clearing',
  },
  {
    id: 'birdcoder-workspace-app-sdk',
    basePath: '/app/v3/api',
    surface: 'console',
    description: 'Parallel Git worktrees, cloud sandboxes, API key lifecycle, usage quota',
  },
  {
    id: 'birdcoder-marketplace-app-sdk',
    basePath: '/app/v3/api',
    surface: 'app',
    description: 'Plugins, MCP servers, Skills, A2A agents catalog & invocation sandbox',
  },
];
