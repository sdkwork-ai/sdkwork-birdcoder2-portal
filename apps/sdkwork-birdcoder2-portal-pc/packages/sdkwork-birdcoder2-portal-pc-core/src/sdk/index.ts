/**
 * SDK entrypoint of the portal app core (`@sdkwork/birdcoder2-portal-pc-core/sdk`).
 *
 * One SDK client port per HTTP surface boundary: the app surface owns
 * `/app/v3/api`; the backend-admin surface is owned by `pc-admin-core`
 * (`APP_PC_ARCHITECTURE_SPEC.md` section 6, `SDK_SPEC.md`).
 */
export * from './appSdkClients';
