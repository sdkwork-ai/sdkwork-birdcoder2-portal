/**
 * Host adapter entrypoint of the portal app core
 * (`@sdkwork/birdcoder2-portal-pc-core/host`).
 *
 * Capability packages depend on the `HostAdapter` contract and never touch a
 * native global directly (`DESKTOP_APP_ARCHITECTURE_SPEC.md` host boundary).
 */
export * from './hostAdapter';
