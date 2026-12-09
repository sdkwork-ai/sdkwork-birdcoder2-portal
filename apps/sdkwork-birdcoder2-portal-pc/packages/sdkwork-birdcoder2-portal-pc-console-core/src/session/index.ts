/**
 * Session entrypoint of the user console surface
 * (`@sdkwork/birdcoder2-portal-pc-console-core/session`).
 *
 * The console reuses the single global IAM runtime and requires a signed-in
 * tenant owner; it never creates its own app-api session
 * (`IAM_LOGIN_INTEGRATION_SPEC.md`).
 */
import type { IamSessionState, IamUserRole } from '@sdkwork/birdcoder2-portal-pc-core';

export type { IamSessionState, IamUserRole };

/** Console access is limited to authenticated tenant owners. */
export function isConsoleSession(session: IamSessionState): boolean {
  return session.authenticated && session.role === 'tenant-owner';
}
