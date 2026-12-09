import type {
  ApiKeyTokenRecord,
  AppSdkClients,
  ConsoleUsageMetrics,
  WorkspaceWorktreeRecord,
} from '@sdkwork/birdcoder2-portal-pc-core';

export interface ConsoleSnapshot {
  worktrees: WorkspaceWorktreeRecord[];
  apiKeys: ApiKeyTokenRecord[];
  usage: ConsoleUsageMetrics;
}

export function loadConsoleSnapshot(appSdk: AppSdkClients): ConsoleSnapshot {
  return {
    worktrees: appSdk.listWorktrees(),
    apiKeys: appSdk.listApiKeys(),
    usage: appSdk.getUsageMetrics(),
  };
}
