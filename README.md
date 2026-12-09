# sdkwork-birdcoder2-portal

repository-kind: application

BirdCoder2 Portal — the pure front-end PC browser application root for BirdCoder2.

This repository ships **one React + Vite browser renderer**. It owns no Rust backend, no server
process, and no desktop/tablet native host: every `/app/v3/api` call is made through generated
TypeScript SDK clients against an already-deployed SDKWork application API
(`APP_SDK_INTEGRATION_SPEC.md`, `API_SPEC.md`).

## Authority

- Root architecture: `APP_PC_ARCHITECTURE_SPEC.md` §2, `APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md`
- Package UI: `APP_PC_REACT_UI_SPEC.md`, `UI_ARCHITECTURE_SPEC.md`
- Source configuration: `SOURCE_CONFIG_SPEC.md`, `ENVIRONMENT_SPEC.md` §5.1, `BROWSER_RUNTIME_ENV_SPEC.md`
- Workspace and commands: `SDKWORK_WORKSPACE_SPEC.md`, `PNPM_SCRIPT_SPEC.md`

## Canon

- [docs/README.md](docs/README.md)
- [docs/product/prd/PRD.md](docs/product/prd/PRD.md)
- [docs/architecture/tech/TECH_ARCHITECTURE.md](docs/architecture/tech/TECH_ARCHITECTURE.md)

## Standard root layout

```text
sdkwork-birdcoder2-portal/
  .sdkwork/                     # source-controlled workspace metadata and local plugins
  skills/                       # repository-owned agent skills
  bin/                          # operational helpers: windows/, linux/, macos/
  docs/                         # Canon documentation
  etc/                          # authored deployment index (SOURCE_CONFIG_SPEC.md)
  specs/                        # repository-scope contracts (topology.spec.json)
  scripts/                      # verification and generation utilities
  tools/                        # repository-local tool namespace
  assets/                       # repository-scope catalog and store media
  apps/
    sdkwork-birdcoder2-portal-pc/   # the PC browser application root
  package.json                  # workspace root command surface
  pnpm-workspace.yaml           # the single workspace declaration
```

There is deliberately no repository-root `src/`, `packages/`, or `config/`: those are
architecture-local directories under `apps/sdkwork-birdcoder2-portal-pc/`
(`SDKWORK_WORKSPACE_SPEC.md` §1.1).

## Application root

```text
apps/sdkwork-birdcoder2-portal-pc/
  .sdkwork/                     # app-root workspace metadata
  etc/                          # AUTHORED deployment profiles + browser runtime-env carriers
  public/                       # browser-served static assets (runtime-env.json is generated)
  scripts/                      # app-root verification utilities
  sdks/                         # app-root SDK workspaces (generator-owned)
  specs/                        # app-root contracts
  src/                          # thin shell entry: bootstrap, providers, routes, AuthGate
  packages/
    sdkwork-birdcoder2-portal-pc-core/       # SDK clients, TokenManager, IAM runtime, host adapters
    sdkwork-birdcoder2-portal-pc-commons/    # domain-neutral components, hooks, utilities
    sdkwork-birdcoder2-portal-pc-shell/      # app layout, navigation, route assembly
    sdkwork-birdcoder2-portal-pc-console-core/
    sdkwork-birdcoder2-portal-pc-admin-core/
  tests/                        # application-level integration and boundary tests
  index.html
  vite.config.ts
  vitest.config.ts
  tsconfig.json
```

Capability packages follow `sdkwork-birdcoder2-portal-pc-<capability>`,
`sdkwork-birdcoder2-portal-pc-console-<capability>`, and
`sdkwork-birdcoder2-portal-pc-admin-<capability>` (`APP_PC_ARCHITECTURE_SPEC.md` §3).

## Commands

```bash
pnpm install          # workspace install at the repository root
pnpm dev              # browser renderer dev server (standalone.development)
pnpm dev:pc:cloud     # browser renderer dev server against the cloud profile
pnpm build:pc:dev     # build the dev profile -> dist/standalone/dev/   (also :test, :staging, :demo, :prod)
pnpm build:pc:prod    # production browser build -> dist/standalone/prod/
pnpm build:pc:prod:cloud # production cloud build -> dist/cloud/prod/
pnpm typecheck        # app-root TypeScript program
pnpm test             # app-root vitest program
pnpm check            # repository gates (15, including the app-root PC architecture verifier)
pnpm verify           # check + typecheck + test
```

Browser builds emit `dist/<deployment-profile>/<envAlias>/`; a bare `dist/` is never a publish
target (`APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md` §2.1).

## Derived client env

`apps/sdkwork-birdcoder2-portal-pc/etc/browser/runtime-env.<profile>.<environment>.json` is the
authored source. `public/runtime-env.json` and the root `.env.*` files are derived per build and are
never edited by hand. The build materializes one carrier, and the Vite plugin serves it in dev and
publishes it to `globalThis.SDKWORK_RUNTIME_ENV` (`BROWSER_RUNTIME_ENV_SPEC.md` §4).

Repository-wide deployment values live in [`etc/sdkwork.deployment.config.json`](etc/sdkwork.deployment.config.json);
the runtime topology (client-only root, one platform API gateway) is
[`specs/topology.spec.json`](specs/topology.spec.json).

## Status

Aligned scaffold. In place today:

- a v3 application manifest (`agent.app.config.json`) with a dual-profile browser artifact binding;
- an authored `etc/` deployment index plus ten browser runtime-env carriers per application root;
- 16 capability/infrastructure packages under the `sdkwork-birdcoder2-portal-pc-*` taxonomy, with
  app / console / admin surface boundaries verified by `check:pc-architecture`;
- `pnpm check` (15 gates), `pnpm typecheck`, `pnpm test` (84 tests), and `pnpm build:pc:prod`.

Not implemented yet: generated app SDK clients wired to a live application API, and real IAM login.
The renderer currently resolves mock SDK data locally. Remaining spec deviations are listed in
[`apps/sdkwork-birdcoder2-portal-pc/AGENTS.md`](apps/sdkwork-birdcoder2-portal-pc/AGENTS.md#known-alignment-debt).
See [docs/architecture/tech/TECH_ARCHITECTURE.md](docs/architecture/tech/TECH_ARCHITECTURE.md).
