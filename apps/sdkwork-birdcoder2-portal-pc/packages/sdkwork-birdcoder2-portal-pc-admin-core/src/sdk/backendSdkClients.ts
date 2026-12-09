export const BACKEND_API_BASE_PATH = '/backend/v3/api';

export interface RegionClusterNode {
  region: string;
  endpoint: string;
  status: 'healthy' | 'degraded';
  p95Ms: number;
  pods: number;
}

export interface GatewayHealthSnapshot {
  status: 'healthy' | 'degraded';
  readinessPct: number;
  p95LatencyMs: number;
  activeClusterNodes: number;
  lastCheckedIso: string;
  regionClusters: RegionClusterNode[];
}

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export interface ModerationQueueItem {
  id: string;
  listingName: string;
  publisher: string;
  category: 'mcp' | 'agent' | 'plugin' | 'skill';
  version: string;
  riskScore: 'low' | 'medium';
  status: ModerationStatus;
  submittedAt: string;
  requestedScopes: string[];
  summary: string;
}

export interface ManagedTenantRecord {
  id: string;
  name: string;
  plan: 'Enterprise VPC' | 'Team Cloud';
  samlSsoEnabled: boolean;
  zdrEnforced: boolean;
  seatsUsed: number;
  seatsMax: number;
}

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
}

export interface BackendSdkClients {
  readonly basePath: string;
  getGatewayHealth: () => GatewayHealthSnapshot;
  probeHealth: () => GatewayHealthSnapshot;
  listModerationQueue: () => ModerationQueueItem[];
  decideModerationItem: (
    id: string,
    decision: 'approved' | 'rejected',
    actorEmail: string,
  ) => ModerationQueueItem[];
  listManagedTenants: () => ManagedTenantRecord[];
  toggleTenantPolicy: (
    tenantId: string,
    policy: 'samlSsoEnabled' | 'zdrEnforced',
    actorEmail: string,
  ) => ManagedTenantRecord[];
  updateTenantSeats: (
    tenantId: string,
    delta: number,
    actorEmail: string,
  ) => ManagedTenantRecord[];
  listAuditLog: () => AdminAuditEntry[];
}

export function createBackendSdkClients(): BackendSdkClients {
  let health: GatewayHealthSnapshot = {
    status: 'healthy',
    readinessPct: 99.98,
    p95LatencyMs: 28,
    activeClusterNodes: 12,
    lastCheckedIso: '2026-12-05T04:10:00Z',
    regionClusters: [
      { region: 'us-west-2', endpoint: 'gw-usw2.birdcoder.dev', status: 'healthy', p95Ms: 24, pods: 4 },
      { region: 'eu-central-1', endpoint: 'gw-euc1.birdcoder.dev', status: 'healthy', p95Ms: 29, pods: 3 },
      { region: 'ap-southeast-1', endpoint: 'gw-aps1.birdcoder.dev', status: 'healthy', p95Ms: 31, pods: 3 },
      { region: 'cn-east-hangzhou', endpoint: 'gw-hz.birdcoder.cn', status: 'healthy', p95Ms: 19, pods: 2 },
    ],
  };

  let moderationQueue: ModerationQueueItem[] = [
    {
      id: 'mod-pg-explain',
      listingName: 'Postgres Explain MCP',
      publisher: 'Supabase Lab',
      category: 'mcp',
      version: '2.4.1',
      riskScore: 'low',
      status: 'pending',
      submittedAt: '14m ago',
      requestedScopes: ['db.explain.readonly', 'schema.inspect'],
      summary: 'Read-only AST & query-plan inspector without mutation privileges.',
    },
    {
      id: 'mod-owasp-audit',
      listingName: 'OWASP Zero-Trust Skill',
      publisher: 'SecOps Guild',
      category: 'skill',
      version: '1.9.0',
      riskScore: 'medium',
      status: 'pending',
      submittedAt: '42m ago',
      requestedScopes: ['fs.read', 'shell.semgrep'],
      summary: 'Runs static Semgrep & AST security rules inside offline sandbox.',
    },
    {
      id: 'mod-figma-handoff',
      listingName: 'Figma Token Sync Agent',
      publisher: 'DesignOps Studio',
      category: 'agent',
      version: '3.1.2',
      riskScore: 'low',
      status: 'approved',
      submittedAt: '3h ago',
      requestedScopes: ['figma.variables.read', 'fs.write.tokens'],
      summary: 'Maps Figma variables into Tailwind v4 design tokens deterministically.',
    },
  ];

  let tenants: ManagedTenantRecord[] = [
    {
      id: 'tenant-acme',
      name: 'Acme Engineering',
      plan: 'Enterprise VPC',
      samlSsoEnabled: true,
      zdrEnforced: true,
      seatsUsed: 142,
      seatsMax: 200,
    },
    {
      id: 'tenant-finpay',
      name: 'FinPay Core Cloud',
      plan: 'Enterprise VPC',
      samlSsoEnabled: false,
      zdrEnforced: true,
      seatsUsed: 84,
      seatsMax: 120,
    },
    {
      id: 'tenant-studio',
      name: 'Nova Studio Labs',
      plan: 'Team Cloud',
      samlSsoEnabled: false,
      zdrEnforced: false,
      seatsUsed: 18,
      seatsMax: 40,
    },
  ];

  let auditLog: AdminAuditEntry[] = [
    {
      id: 'aud-01',
      timestamp: '04:08:12 UTC',
      actor: 'ops@birdcoder.dev',
      action: 'gateway.readiness.verified',
      target: 'edge-gateway-us-west',
    },
    {
      id: 'aud-02',
      timestamp: '03:54:09 UTC',
      actor: 'ops@birdcoder.dev',
      action: 'marketplace.approved',
      target: 'Figma Token Sync Agent@3.1.2',
    },
  ];

  const pushAudit = (actor: string, action: string, target: string) => {
    const now = new Date().toISOString().slice(11, 19) + ' UTC';
    auditLog = [
      {
        id: `aud-${Date.now().toString(36)}`,
        timestamp: now,
        actor,
        action,
        target,
      },
      ...auditLog,
    ].slice(0, 20);
  };

  return {
    basePath: BACKEND_API_BASE_PATH,
    getGatewayHealth: () => ({
      ...health,
      regionClusters: health.regionClusters.map((c) => ({ ...c })),
    }),
    probeHealth: () => {
      const nextP95 = 24 + ((health.p95LatencyMs + 3) % 9);
      health = {
        ...health,
        p95LatencyMs: nextP95,
        lastCheckedIso: new Date().toISOString(),
        regionClusters: health.regionClusters.map((c, idx) => ({
          ...c,
          p95Ms: Math.max(16, nextP95 - 4 + idx * 3),
        })),
      };
      return {
        ...health,
        regionClusters: health.regionClusters.map((c) => ({ ...c })),
      };
    },
    listModerationQueue: () => moderationQueue.map((item) => ({ ...item, requestedScopes: [...item.requestedScopes] })),
    decideModerationItem: (id, decision, actorEmail) => {
      let matchedName = id;
      moderationQueue = moderationQueue.map((item) => {
        if (item.id !== id) return item;
        matchedName = `${item.listingName}@${item.version}`;
        return { ...item, status: decision };
      });
      pushAudit(actorEmail, `marketplace.${decision}`, matchedName);
      return moderationQueue.map((item) => ({ ...item, requestedScopes: [...item.requestedScopes] }));
    },
    listManagedTenants: () => tenants.map((t) => ({ ...t })),
    toggleTenantPolicy: (tenantId, policy, actorEmail) => {
      let targetName = tenantId;
      tenants = tenants.map((t) => {
        if (t.id !== tenantId) return t;
        targetName = t.name;
        return { ...t, [policy]: !t[policy] };
      });
      pushAudit(actorEmail, `tenant.toggle.${policy}`, targetName);
      return tenants.map((t) => ({ ...t }));
    },
    updateTenantSeats: (tenantId, delta, actorEmail) => {
      let targetName = tenantId;
      let nextMax = 0;
      tenants = tenants.map((t) => {
        if (t.id !== tenantId) return t;
        targetName = t.name;
        nextMax = Math.max(t.seatsUsed, Math.min(2000, t.seatsMax + delta));
        return { ...t, seatsMax: nextMax };
      });
      pushAudit(actorEmail, `tenant.seats.adjusted(${nextMax})`, targetName);
      return tenants.map((t) => ({ ...t }));
    },
    listAuditLog: () => auditLog.map((a) => ({ ...a })),
  };
}
