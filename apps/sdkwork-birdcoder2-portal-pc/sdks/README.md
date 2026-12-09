# Generated SDK Workspaces

This directory documents generated TypeScript SDK client families consumed by `sdkwork-birdcoder-pc`:

- **App Surface (`/app/v3/api`)**: Constructed in `src/bootstrap/sdkClients.ts` and exposed via `@sdkwork/birdcoder2-portal-pc-core` (`appSdkClients.ts`). Used by App and Console packages only.
- **Appbase IAM Runtime**: Constructed via `@sdkwork/birdcoder2-portal-pc-core` (`iamRuntime.ts`) with a single global `TokenManager` per session context.
- **Backend Admin Surface (`/backend/v3/api`)**: Constructed via `src/bootstrap/sdkClients.ts` and owned strictly by `@sdkwork/birdcoder2-portal-pc-admin-core` for `backend-admin` packages only.

Generated SDK files are never edited manually; business orchestration wraps injected SDK ports inside capability `services/`.
