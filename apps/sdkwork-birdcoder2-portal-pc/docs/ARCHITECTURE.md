# BirdCoder2 Portal PC Application Architecture

`sdkwork-birdcoder2-portal-pc` is the PC browser application root for the BirdCoder2 portal. It is
aligned with `APP_PC_ARCHITECTURE_SPEC.md` (PC Application Architecture Standard) and
`APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md`.

## 1. Shape

One React + Vite renderer, one workspace, one static artifact per deployment profile.

```text
apps/sdkwork-birdcoder2-portal-pc/
  src/          thin shell: main.tsx, App.tsx, AuthGate.tsx, index.css, bootstrap/*
  packages/     16 workspace packages (infrastructure, capability, console, admin, host adapters)
  etc/          authored deployment projection + 10 browser runtime-env carriers
  public/       static assets; runtime-env.json is generated per build
  tests/        boundary and contract tests (vitest)
  specs/        component/application contracts
```

## 2. Surfaces

| Surface | Route prefix | Packages |
| --- | --- | --- |
| App (public portal) | `/` | `pc-shell`, `pc-capabilities`, `pc-workbench`, `pc-marketplace`, `pc-postman` |
| Customer console | `#/console/*` | `pc-console-core`, `pc-console-shell`, `pc-console-workspace` |
| Internal backend admin | `#/admin/*` | `pc-admin-core`, `pc-admin-shell`, `pc-admin-operations` |

`src/AuthGate.tsx` enforces the surface session boundary; `src/App.tsx` only assembles. App-capability
packages never import `admin-*`, and only `admin-*` references the `/backend/v3/api` boundary.

## 3. Bootstrap

`src/bootstrap/` is the whole composition layer:

- `environment.ts` — reads `globalThis.SDKWORK_RUNTIME_ENV` (published by `/runtime-env.js`) for the
  deployment profile, lifecycle environment, and SDK base URLs; falls back to profile defaults.
- `sdkClients.ts` — app-api ports (`/app/v3/api`).
- `iamRuntime.ts` — appbase IAM runtime and the single global `TokenManager`.
- `runtime.ts` — assembles the cached runtime bundle once and registers search-index contributors.
- `routes.ts` — hash route parsing and surface resolution.
- `downloads.ts` — loads the backend-owned download catalog (application runtime `downloads` →
  linked Deployments catalog → bundled fallback) before the first render
  ([`DOWNLOAD_CONFIG.md`](DOWNLOAD_CONFIG.md)).

Host adapters are selected through `pc-core`'s `HostAdapter` contract; capability packages never touch
a native global.

Every package owns `specs/component.spec.json` + `specs/README.md` (`COMPONENT_SPEC.md`), declaring its
layer role, public exports, provided/required ports, and canonical spec links. The three core packages
(`pc-core`, `pc-console-core`, `pc-admin-core`) also expose the canonical `./sdk`, `./modules`,
`./host`, `./session`, and `./composition` subpaths; capability packages consume those entrypoints and
never import another package's `src/**`.

The app-api port still serves local mock data, so the core component contracts declare
`composition.consumerIntegrationsExempt = true`; wiring generated SDK clients must remove that
exemption and add `contracts.sdkDependencies`.

## 4. Build and deployment

| Concern | Value |
| --- | --- |
| Runner | `sdkwork-specs/tools/build-browser-client.mjs` |
| Out dir | `dist/<deployment-profile>/<envAlias>/` (bare `dist/` is never published) |
| Standalone base URLs | same-origin `/` |
| Cloud base URLs | `https://api<lifecycleSuffix>.sdkwork.com` (registered platform gateway edge) |
| Runtime document | `etc/browser/*.json` → (build) `public/runtime-env.json` → `runtime-env.js` → `globalThis.SDKWORK_RUNTIME_ENV` |
| Download catalog | Backend-owned: application runtime settings `downloads` + linked published download config (`/app/v3/api/system/app/runtime`, `/app/v3/api/downloads/config/{key}`), both in the `downloads.config.json` structure; bundled `public/config/downloads.config.json` only as last-resort fallback ([`DOWNLOAD_CONFIG.md`](DOWNLOAD_CONFIG.md)) |
| Access token | `vite.config.ts` embeds the selected profile's public `SDKWORK_ACCESS_TOKEN` through `@sdkwork/iam-credential-entry/vite` (OEM-anchor checked) |
| Dev server | Vite on `127.0.0.1:5192`, serve-only runtime-env middleware |

## 5. Verification

```bash
pnpm check                                            # 15 repository gates
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck # tsc -p tsconfig.json --noEmit
pnpm --filter @sdkwork/birdcoder2-portal-pc test      # vitest
pnpm build:pc:prod                                    # canonical production build
node scripts/verify-pc-architecture.mjs --root .      # package taxonomy / thin root / boundary rules
```

## 6. Known alignment debt

The owner asked that no existing content be deleted while the architecture is aligned. These items
are therefore retained as tracked deviations (details:
[`../AGENTS.md` § Known Alignment Debt](../AGENTS.md#known-alignment-debt)):

1. Desktop host packages `pc-{tauri,electron,capacitor}` with `src-tauri/` — unused by the browser
   bundle; this root is browser-first.
2. `src/{components,contexts,data,i18n,utils}` — duplicate copies of modules owned by `packages/`.
3. `config/` — retired example carriers, never read by a build (see [`../config/README.md`](../config/README.md)).
4. Authored message copy still uses flat `i18n/*Translations.ts` files instead of
   `<locale>/<domain>/<capability>/<fragment>.ts` (`I18N_SPEC.md`); the split is a separate reviewed
   change because it rewrites copy dictionaries.
