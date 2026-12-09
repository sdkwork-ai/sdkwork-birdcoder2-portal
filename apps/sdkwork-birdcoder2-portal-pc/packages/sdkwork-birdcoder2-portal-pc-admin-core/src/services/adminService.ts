import type { IamSessionState } from '@sdkwork/birdcoder2-portal-pc-core';
import type {
  AdminAuditEntry,
  BackendSdkClients,
  GatewayHealthSnapshot,
  ManagedTenantRecord,
  ModerationQueueItem,
} from '../sdk/backendSdkClients';

export interface AdminSnapshot {
  health: GatewayHealthSnapshot;
  moderationQueue: ModerationQueueItem[];
  tenants: ManagedTenantRecord[];
  auditLog: AdminAuditEntry[];
}

export function assertOperatorAccess(session: IamSessionState): void {
  if (!session.authenticated || session.role !== 'staff-operator') {
    throw new Error('Staff operator role is required for Backend Admin operations.');
  }
}

export function loadAdminSnapshot(backendSdk: BackendSdkClients): AdminSnapshot {
  return {
    health: backendSdk.getGatewayHealth(),
    moderationQueue: backendSdk.listModerationQueue(),
    tenants: backendSdk.listManagedTenants(),
    auditLog: backendSdk.listAuditLog(),
  };
}
