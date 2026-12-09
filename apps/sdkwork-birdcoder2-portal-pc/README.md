# sdkwork-birdcoder2-portal-pc

BirdCoder2 Portal PC — the browser application root of the SDKWork BirdCoder2 portal. One
React + Vite renderer: product surfaces, capability overview, pricing, download entry points, and
the online experience link, assembled from npm-style workspace packages.

This root ships **no server process** and holds no persistence. Every business call is an
`/app/v3/api` app-api request; the deployable artifact is a static bundle.

## Authority

| Contract | Authority |
| --- | --- |
| Package taxonomy, surfaces, host boundary | `APP_PC_ARCHITECTURE_SPEC.md`, `APP_PC_REACT_UI_SPEC.md` |
| Identity, media, artifacts, release | `APP_MANIFEST_SPEC.md` — see `agent.app.config.json` |
| Profiles, browser runtime env, dist layout | `SOURCE_CONFIG_SPEC.md`, `ENVIRONMENT_SPEC.md` §5.1, `BROWSER_RUNTIME_ENV_SPEC.md` |
| SDK consumption | `APP_SDK_INTEGRATION_SPEC.md`, `SDK_SPEC.md` |
| Commands | `PNPM_SCRIPT_SPEC.md` |

Routing for agents: [`AGENTS.md`](AGENTS.md). Repository authority: [`../../AGENTS.md`](../../AGENTS.md).

## Layout

```text
src/                     thin shell (bootstrap, App, AuthGate, index.css)
packages/                workspace packages
  sdkwork-birdcoder2-portal-pc-core         SDK ports, IAM runtime, TokenManager, host adapters
  sdkwork-birdcoder2-portal-pc-commons      domain-neutral components, hooks, i18n fragments
  sdkwork-birdcoder2-portal-pc-shell        layout, navigation, search modal, download flow
  sdkwork-birdcoder2-portal-pc-capabilities marketing sections (capabilities, pricing, FAQ, ...)
  sdkwork-birdcoder2-portal-pc-workbench    IDE/workbench demo section
  sdkwork-birdcoder2-portal-pc-marketplace  app store and developer reference
  sdkwork-birdcoder2-portal-pc-postman      API workbench and SDK workbench
  sdkwork-birdcoder2-portal-pc-console-*    user console surface (core/shell/workspace)
  sdkwork-birdcoder2-portal-pc-admin-*      internal admin surface (core/shell/operations)
  sdkwork-birdcoder2-portal-pc-{tauri,electron,capacitor}   host adapters (see Known Debt below)
etc/
  sdkwork.deployment.config.json            profile projection for this root
  browser/runtime-env.<profileId>.json      ten authored runtime-env carriers
public/                  static assets; runtime-env.json is generated per build
specs/                   component/application contracts
tests/                   boundary and contract tests
docs/                    architecture notes
sdks/                    generated SDK workspace metadata
```

## Commands

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc dev        # Vite dev server — standalone.development, 127.0.0.1:5192
pnpm dev:pc:cloud                                      # repository-level cloud dev server
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck  # tsc program
pnpm --filter @sdkwork/birdcoder2-portal-pc test       # vitest program
pnpm build:pc:prod                                     # -> dist/standalone/prod/
pnpm build:pc:prod:cloud                               # -> dist/cloud/prod/
```

`build:pc:*` runs `sdkwork-specs/tools/build-browser-client.mjs`, which materializes
`public/runtime-env.json` from `etc/browser/`, typechecks, then builds through Vite into
`dist/<deployment-profile>/<envAlias>/`. A bare `dist/` is never a publish target.

## Runtime configuration

`etc/browser/runtime-env.<profileId>.json` (10 carriers: `{standalone,cloud} ×
{development,test,staging,demo,production}`) is the authored source. The build materializes one into
`public/runtime-env.json`; `index.html` loads `/runtime-env.js`, which publishes
`globalThis.SDKWORK_RUNTIME_ENV`, and `src/bootstrap/environment.ts` reads the base URLs from that
bridge. Neither generated file is hand-edited.

## Known debt

Retained by owner instruction while the architecture is aligned — see
[`AGENTS.md` § Known Alignment Debt](AGENTS.md#known-alignment-debt):

- `packages/sdkwork-birdcoder2-portal-pc-{tauri,electron,capacitor}` (and `src-tauri/`) are desktop
  host adapters; this root is browser-first and `../../AGENTS.md` forbids introducing them.
- `src/{components,contexts,data,i18n,utils}` duplicate modules owned by `packages/`.
- `config/` keeps retired example carriers as reference; `etc/` is the only authority.
- `pnpm-workspace.yaml` in this root is inert — the repository root owns the single pnpm workspace.
