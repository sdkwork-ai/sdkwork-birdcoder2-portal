/**
 * Session entrypoint of the internal admin surface
 * (`@sdkwork/birdcoder2-portal-pc-admin-core/session`).
 *
 * The admin surface reuses the single global IAM runtime owned by `pc-core` and
 * adds the operator guard that gates every `backend-admin` call
 * (`IAM_LOGIN_INTEGRATION_SPEC.md`, `PERMISSION_STANDARD_SPEC.md`).
 */
export type { IamSessionState, IamUserRole } from '@sdkwork/birdcoder2-portal-pc-core';
export { assertOperatorAccess } from '../services/adminService';
