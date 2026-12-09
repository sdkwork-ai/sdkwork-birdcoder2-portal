/**
 * Session entrypoint of the portal app core
 * (`@sdkwork/birdcoder2-portal-pc-core/session`).
 *
 * One global token manager and one appbase IAM runtime per renderer
 * (`IAM_LOGIN_INTEGRATION_SPEC.md`, `CONFIG_SPEC.md`).
 */
export * from './tokenManager';
export * from './iamRuntime';
