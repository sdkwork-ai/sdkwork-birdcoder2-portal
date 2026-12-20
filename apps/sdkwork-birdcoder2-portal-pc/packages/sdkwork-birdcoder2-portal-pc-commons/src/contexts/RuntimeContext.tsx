import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  advanceBackgroundJob,
  AppbaseIamRuntime,
  AppSdkClients,
  BackgroundJobItem,
  buildRuntimeEnvironment,
  DeploymentProfile,
  DiagnosticsBundle,
  GlobalTokenManager,
  HostAdapter,
  IamSessionState,
  RuntimeEnvironmentConfig,
} from '@sdkwork/birdcoder2-portal-pc-core';

export interface RuntimeContextValue {
  environment: RuntimeEnvironmentConfig;
  tokenManager: GlobalTokenManager;
  iamRuntime: AppbaseIamRuntime;
  iamSession: IamSessionState;
  hostAdapter: HostAdapter;
  appSdk: AppSdkClients;
  isOnline: boolean;
  backgroundJobs: BackgroundJobItem[];
  enqueueBackgroundJob: (label: string, category?: BackgroundJobItem['category']) => void;
  controlBackgroundJob: (jobId: string, action: 'pause' | 'resume' | 'cancel' | 'complete') => void;
  switchDeploymentProfile: (nextProfile: DeploymentProfile) => void;
  exportDiagnostics: (activeRoute: string, note?: string) => boolean;
}

const RuntimeContext = createContext<RuntimeContextValue | null>(null);

export interface RuntimeProviderProps {
  initialEnvironment: RuntimeEnvironmentConfig;
  tokenManager: GlobalTokenManager;
  iamRuntime: AppbaseIamRuntime;
  hostAdapter: HostAdapter;
  initialAppSdk: AppSdkClients;
  createAppSdkForEnv: (env: RuntimeEnvironmentConfig, tm: GlobalTokenManager) => AppSdkClients;
  children: React.ReactNode;
}

export function RuntimeProvider({
  initialEnvironment,
  tokenManager,
  iamRuntime,
  hostAdapter,
  initialAppSdk,
  createAppSdkForEnv,
  children,
}: RuntimeProviderProps) {
  const [environment, setEnvironment] = useState<RuntimeEnvironmentConfig>(initialEnvironment);
  const [iamSession, setIamSession] = useState<IamSessionState>(() =>
    iamRuntime.getCurrentSession(),
  );
  const [appSdk, setAppSdk] = useState<AppSdkClients>(initialAppSdk);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [backgroundJobs, setBackgroundJobs] = useState<BackgroundJobItem[]>([
    {
      id: 'job-sync-worktree',
      label: 'Sync worktree index (birdcoder-cloudrouter)',
      category: 'sync',
      status: 'completed',
      progressPct: 100,
      createdAt: new Date().toISOString(),
    },
  ]);

  useEffect(() => {
    const unsub = iamRuntime.subscribe((next) => setIamSession(next));
    return unsub;
  }, [iamRuntime]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const enqueueBackgroundJob = (
    label: string,
    category: BackgroundJobItem['category'] = 'download',
  ) => {
    const item: BackgroundJobItem = {
      id: `job-${Date.now().toString(36)}`,
      label,
      category,
      status: 'running',
      progressPct: 45,
      createdAt: new Date().toISOString(),
    };
    setBackgroundJobs((prev) => [item, ...prev.slice(0, 5)]);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        setBackgroundJobs((prev) => advanceBackgroundJob(prev, item.id, 'complete'));
      }, 900);
    }
  };

  const controlBackgroundJob = (
    jobId: string,
    action: 'pause' | 'resume' | 'cancel' | 'complete',
  ) => {
    setBackgroundJobs((prev) => advanceBackgroundJob(prev, jobId, action));
  };

  const switchDeploymentProfile = (nextProfile: DeploymentProfile) => {
    const nextEnv = buildRuntimeEnvironment({
      lifecycleEnvironment: environment.lifecycleEnvironment,
      deploymentProfile: nextProfile,
      runtimeTarget: environment.runtimeTarget,
      onlineExperienceUrl: environment.onlineExperienceUrl,
      applicationKey: environment.applicationKey,
      downloadCatalogKey: environment.downloadCatalogKey,
    });
    iamRuntime.switchRuntimeProfile(nextEnv.deploymentProfile, nextEnv.lifecycleEnvironment);
    setEnvironment(nextEnv);
    setAppSdk(createAppSdkForEnv(nextEnv, tokenManager));
  };

  const exportDiagnostics = (activeRoute: string, note = 'User diagnostic export') => {
    const bundle: DiagnosticsBundle = {
      generatedAt: new Date().toISOString(),
      applicationCode: 'birdcoder',
      hostArchitecture: hostAdapter.architecture,
      deploymentProfile: environment.deploymentProfile,
      lifecycleEnvironment: environment.lifecycleEnvironment,
      runtimeTarget: environment.runtimeTarget,
      online: isOnline,
      authenticated: iamSession.authenticated,
      activeTenantId: iamSession.activeTenantId,
      activeRoute,
      tabletSpecVersion: '1.2',
      backgroundJobCount: backgroundJobs.length,
      note,
    };
    return hostAdapter.exportDiagnosticsFile(
      `birdcoder-diagnostics-${environment.deploymentProfile}-${Date.now()}.json`,
      bundle,
    );
  };

  return (
    <RuntimeContext.Provider
      value={{
        environment,
        tokenManager,
        iamRuntime,
        iamSession,
        hostAdapter,
        appSdk,
        isOnline,
        backgroundJobs,
        enqueueBackgroundJob,
        controlBackgroundJob,
        switchDeploymentProfile,
        exportDiagnostics,
      }}
    >
      {children}
    </RuntimeContext.Provider>
  );
}

export function useRuntime(): RuntimeContextValue {
  const ctx = useContext(RuntimeContext);
  if (!ctx) {
    throw new Error('useRuntime must be used within RuntimeProvider');
  }
  return ctx;
}
