import { DeploymentProfile, LifecycleEnvironment } from '../config/environment';

export interface AuthTokenBundle {
  accessToken: string;
  refreshToken: string;
  expiresAtMs: number;
  profile: DeploymentProfile;
  environment: LifecycleEnvironment;
}

export type TokenListener = (bundle: AuthTokenBundle | null) => void;

const TOKEN_KEY_PREFIX = 'birdcoder_session_token_v1';

export class GlobalTokenManager {
  private current: AuthTokenBundle | null = null;
  private listeners = new Set<TokenListener>();
  private profile: DeploymentProfile;
  private environment: LifecycleEnvironment;

  constructor(profile: DeploymentProfile, environment: LifecycleEnvironment) {
    this.profile = profile;
    this.environment = environment;
    this.current = this.readPersisted();
  }

  private getStorageKey(): string {
    return `${TOKEN_KEY_PREFIX}:${this.profile}:${this.environment}`;
  }

  private readPersisted(): AuthTokenBundle | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(this.getStorageKey());
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<AuthTokenBundle>;
      if (
        typeof parsed.accessToken === 'string' &&
        typeof parsed.refreshToken === 'string' &&
        typeof parsed.expiresAtMs === 'number'
      ) {
        return {
          accessToken: parsed.accessToken,
          refreshToken: parsed.refreshToken,
          expiresAtMs: parsed.expiresAtMs,
          profile: this.profile,
          environment: this.environment,
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private persist(bundle: AuthTokenBundle | null): void {
    if (typeof window === 'undefined') return;
    try {
      if (!bundle) {
        window.sessionStorage.removeItem(this.getStorageKey());
      } else {
        window.sessionStorage.setItem(this.getStorageKey(), JSON.stringify(bundle));
      }
    } catch {
      // Ignore sandbox storage constraints
    }
  }

  getToken(): string | null {
    if (!this.current) return null;
    return this.current.accessToken;
  }

  getBundle(): AuthTokenBundle | null {
    return this.current;
  }

  isExpired(nowMs = Date.now()): boolean {
    if (!this.current) return true;
    return nowMs >= this.current.expiresAtMs;
  }

  setTokens(bundle: Omit<AuthTokenBundle, 'profile' | 'environment'>): void {
    this.current = {
      ...bundle,
      profile: this.profile,
      environment: this.environment,
    };
    this.persist(this.current);
    this.notify();
  }

  switchProfile(profile: DeploymentProfile, environment: LifecycleEnvironment): void {
    this.profile = profile;
    this.environment = environment;
    this.current = this.readPersisted();
    this.notify();
  }

  clear(): void {
    this.current = null;
    this.persist(null);
    this.notify();
  }

  subscribe(listener: TokenListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.current);
    }
  }
}
