import { GlobalTokenManager } from './tokenManager';
import { DeploymentProfile, LifecycleEnvironment } from '../config/environment';

export type IamUserRole = 'app-user' | 'tenant-owner' | 'staff-operator';

export interface WorkspaceTenantOption {
  tenantId: string;
  organizationName: string;
  planTier: 'Plus' | 'Pro' | 'Enterprise';
  role: IamUserRole;
}

export interface IamSessionState {
  authenticated: boolean;
  userId: string;
  displayName: string;
  email: string;
  role: IamUserRole;
  activeTenantId: string;
  activeWorkspaceName: string;
  tenants: WorkspaceTenantOption[];
  lastRefreshedAt: string | null;
}

export type IamSessionListener = (state: IamSessionState) => void;

const SESSION_META_KEY = 'birdcoder_iam_session_v1';

const DEFAULT_TENANTS: WorkspaceTenantOption[] = [
  {
    tenantId: 'org-birdcoder-core',
    organizationName: 'Birdcoder Engineering',
    planTier: 'Enterprise',
    role: 'tenant-owner',
  },
  {
    tenantId: 'org-cloudrouter-prod',
    organizationName: 'CloudRouter Platform',
    planTier: 'Pro',
    role: 'staff-operator',
  },
];

export const ANONYMOUS_IAM_SESSION: IamSessionState = {
  authenticated: false,
  userId: 'guest',
  displayName: 'Guest Builder',
  email: '',
  role: 'app-user',
  activeTenantId: 'org-birdcoder-core',
  activeWorkspaceName: 'birdcoder-cloudrouter',
  tenants: DEFAULT_TENANTS,
  lastRefreshedAt: null,
};

export class AppbaseIamRuntime {
  private state: IamSessionState;
  private listeners = new Set<IamSessionListener>();
  private tokenManager: GlobalTokenManager;
  private profile: DeploymentProfile;
  private environment: LifecycleEnvironment;

  constructor(
    tokenManager: GlobalTokenManager,
    profile: DeploymentProfile,
    environment: LifecycleEnvironment,
  ) {
    this.tokenManager = tokenManager;
    this.profile = profile;
    this.environment = environment;
    this.state = this.restoreSession();
  }

  private getStorageKey(): string {
    return `${SESSION_META_KEY}:${this.profile}:${this.environment}`;
  }

  private restoreSession(): IamSessionState {
    if (typeof window === 'undefined') return ANONYMOUS_IAM_SESSION;
    try {
      const raw = window.sessionStorage.getItem(this.getStorageKey());
      const token = this.tokenManager.getToken();
      if (!raw || !token) return ANONYMOUS_IAM_SESSION;
      const parsed = JSON.parse(raw) as Partial<IamSessionState>;
      if (!parsed.authenticated || !parsed.email) return ANONYMOUS_IAM_SESSION;
      return {
        ...ANONYMOUS_IAM_SESSION,
        ...parsed,
        authenticated: true,
      };
    } catch {
      return ANONYMOUS_IAM_SESSION;
    }
  }

  private persistSession(next: IamSessionState): void {
    if (typeof window === 'undefined') return;
    try {
      if (!next.authenticated) {
        window.sessionStorage.removeItem(this.getStorageKey());
      } else {
        window.sessionStorage.setItem(this.getStorageKey(), JSON.stringify(next));
      }
    } catch {
      // Ignore storage constraints
    }
  }

  getCurrentSession(): IamSessionState {
    return this.state;
  }

  signIn(params: {
    email: string;
    displayName?: string;
    role?: IamUserRole;
    tenantId?: string;
  }): IamSessionState {
    const cleanEmail = params.email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Valid email is required for IAM sign-in');
    }
    const role: IamUserRole = params.role ?? 'tenant-owner';
    const tenantId = params.tenantId ?? DEFAULT_TENANTS[0].tenantId;
    const matchedTenant =
      DEFAULT_TENANTS.find((t) => t.tenantId === tenantId) ?? DEFAULT_TENANTS[0];

    const now = Date.now();
    this.tokenManager.setTokens({
      accessToken: `bc_app_${role}_${now.toString(36)}`,
      refreshToken: `bc_ref_${(now + 1).toString(36)}`,
      expiresAtMs: now + 3600_000,
    });

    const next: IamSessionState = {
      authenticated: true,
      userId: `usr_${cleanEmail.split('@')[0].replace(/[^a-z0-9]/gi, '') || 'builder'}`,
      displayName: params.displayName?.trim() || cleanEmail.split('@')[0],
      email: cleanEmail,
      role,
      activeTenantId: matchedTenant.tenantId,
      activeWorkspaceName: 'birdcoder-cloudrouter',
      tenants: DEFAULT_TENANTS,
      lastRefreshedAt: new Date(now).toISOString(),
    };
    this.state = next;
    this.persistSession(next);
    this.notify();
    return next;
  }

  register(params: { email: string; displayName: string }): IamSessionState {
    return this.signIn({
      email: params.email,
      displayName: params.displayName,
      role: 'tenant-owner',
    });
  }

  refreshSession(): IamSessionState {
    if (!this.state.authenticated) return this.state;
    const now = Date.now();
    this.tokenManager.setTokens({
      accessToken: `bc_app_${this.state.role}_${now.toString(36)}`,
      refreshToken: `bc_ref_${(now + 2).toString(36)}`,
      expiresAtMs: now + 3600_000,
    });
    this.state = {
      ...this.state,
      lastRefreshedAt: new Date(now).toISOString(),
    };
    this.persistSession(this.state);
    this.notify();
    return this.state;
  }

  switchTenant(tenantId: string): IamSessionState {
    const matched = DEFAULT_TENANTS.find((t) => t.tenantId === tenantId);
    if (!matched) return this.state;
    this.state = {
      ...this.state,
      activeTenantId: matched.tenantId,
    };
    this.persistSession(this.state);
    this.notify();
    return this.state;
  }

  switchWorkspace(workspaceName: string): IamSessionState {
    const clean = workspaceName.trim();
    if (!clean) return this.state;
    this.state = {
      ...this.state,
      activeWorkspaceName: clean,
    };
    this.persistSession(this.state);
    this.notify();
    return this.state;
  }

  switchRuntimeProfile(
    profile: DeploymentProfile,
    environment: LifecycleEnvironment,
  ): void {
    this.profile = profile;
    this.environment = environment;
    this.tokenManager.switchProfile(profile, environment);
    this.state = this.restoreSession();
    this.notify();
  }

  signOut(): IamSessionState {
    this.tokenManager.clear();
    this.state = ANONYMOUS_IAM_SESSION;
    this.persistSession(this.state);
    this.notify();
    return this.state;
  }

  hasRole(required: IamUserRole): boolean {
    if (!this.state.authenticated) return false;
    if (required === 'app-user') return true;
    if (required === 'tenant-owner') {
      return this.state.role === 'tenant-owner' || this.state.role === 'staff-operator';
    }
    return this.state.role === 'staff-operator';
  }

  subscribe(listener: IamSessionListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
