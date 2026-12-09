# Application Root Guidelines — sdkwork-birdcoder2-portal-pc

<!-- SDKWORK-AGENTS-GENERATED: v1 -->

## SDKWORK Soul

Read `../../../sdkwork-specs/SOUL.md` before executing tasks in this application root.

## SDKWORK Standards

<!-- SDKWORK-PROGRESSIVE-LOADING: v1 -->
Resolve this standards root once and use it as the global authority for the current task:

- `../../../sdkwork-specs/README.md`
- `../../../sdkwork-specs/SOUL.md`
- `../../../sdkwork-specs/AGENTS_SPEC.md`

Read only the relevant README task-matrix row or navigation heading, then load the selected authority sections.
<!-- /SDKWORK-PROGRESSIVE-LOADING: v1 -->

This application root is **browser-first**: one React + Vite renderer, `APP_SDK_INTEGRATION_SPEC.md`
consumption only, and no server process. It is not a repository entrypoint — the repository
authority is [`../../AGENTS.md`](../../AGENTS.md).

## Application Identity

- `agent.app.config.json` — v3 application manifest (identity, media, artifacts, release, security).
  `runtime.family = "web"`, `runtime.supportedDeploymentProfiles = ["standalone", "cloud"]`.
- `etc/` — the deployable-root source configuration (`SOURCE_CONFIG_SPEC.md`): the profile projection
  (`sdkwork.deployment.config.json`) and the ten authored browser runtime-env carriers
  (`etc/browser/runtime-env.<profileId>.json`).
- The manifest is **not** runtime configuration authority; `etc/` is.

## Local Dictionary Structure

Read only the location the current task reaches:

- `src/` — thin shell: `main.tsx`, `App.tsx`, `AuthGate.tsx`, `index.css`, `bootstrap/` (runtime env, IAM runtime, SDK clients, routes).
- `packages/` — `sdkwork-birdcoder2-portal-pc-{core,commons,shell}` infrastructure, capability packages, the `console-*` and `admin-*` surface families, and the `pc-{tauri,electron,capacitor}` host adapters.
- `etc/` — authored deployment projection and browser runtime-env carriers.
- `public/` — browser-served static assets. `public/runtime-env.json` is generated per build and is never hand-edited.
- `specs/` — component/application contracts that narrow the global standards.
- `docs/` — application architecture notes.
- `tests/` — application-level contract and boundary tests.
- `sdks/` — application-root SDK workspace metadata (generator-owned).

## Spec Resolution Order

<!-- SDKWORK-PROGRESSIVE-LOADING: v1 -->
Use dynamic progressive loading for the current task: resolve the selection before reading broad source context.

1. Classify the owned surface (renderer shell, package family, `etc/` projection, build, tests).
2. Locate only the relevant row in the root matrix (`../../AGENTS.md`) or the global README, then read that spec section.
3. Read implementation files only after the governing contract is selected.
<!-- /SDKWORK-PROGRESSIVE-LOADING: v1 -->

## Required Specs By Task Type

| Task | Read before editing | Load when the task reaches the condition |
| --- | --- | --- |
| Package taxonomy, route ownership, surface split | `APP_PC_ARCHITECTURE_SPEC.md` | `APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md`, `UI_ARCHITECTURE_SPEC.md`, `APP_PC_REACT_UI_SPEC.md` |
| Manifest, media, artifacts, release metadata | `APP_MANIFEST_SPEC.md` | `APP_ASSETS_SPEC.md`; verify with `check-app-manifest-standard.mjs` |
| `etc/` projection, browser runtime env, dist layout | `SOURCE_CONFIG_SPEC.md`, `ENVIRONMENT_SPEC.md` §5.1, `BROWSER_RUNTIME_ENV_SPEC.md` | `APP_RUNTIME_ENV_SPEC.md`; verify with `check-source-config-standard.mjs` and `check-browser-runtime-env-standard.mjs` |
| SDK consumption | `APP_SDK_INTEGRATION_SPEC.md`, `SDK_SPEC.md` | `IAM_LOGIN_INTEGRATION_SPEC.md` |
| Package commands and scripts | `PNPM_SCRIPT_SPEC.md` | `CODE_STYLE_SPEC.md` §7 |
| React/TypeScript source change | `CODE_STYLE_SPEC.md`, `NAMING_SPEC.md` | `TYPESCRIPT_CODE_SPEC.md`, `FRONTEND_CODE_SPEC.md` |
| List/search surface | `PAGINATION_SPEC.md` | verify with `../../../sdkwork-specs/tools/check-pagination.mjs` |
| Packaging workflow | `GITHUB_WORKFLOW_SPEC.md` | `RELEASE_SPEC.md`, `QUALITY_GATE_SPEC.md` |
| Closing any change | `TEST_SPEC.md` | `QUALITY_GATE_SPEC.md`, `CODE_REVIEW_SPEC.md` |

## Code Style Rules

Use `../../../sdkwork-specs/CODE_STYLE_SPEC.md` and `../../../sdkwork-specs/NAMING_SPEC.md` for authored
changes. This root authors TypeScript/React only; `TYPESCRIPT_CODE_SPEC.md` and `FRONTEND_CODE_SPEC.md`
are language-specific specs and are loaded on-demand only — never as a startup bundle.
Rust authorities do not apply: the renderer ships no Rust backend.

- Package specifiers are never aliased in `vite.config.ts`/`vitest.config.ts`
  (`APP_PC_ARCHITECTURE_SPEC.md` §2.0.1).
- Generated TypeScript SDKs keep `int64` as `string`; never convert ids to `number`.

## Build, Test, and Verification

<!-- SDKWORK-VERIFICATION-ROUTING: v1 -->
Choose only the narrowest verification selected by the changed surface; `bootstrap-*`, `align-*`,
`sync-*`, and `--write` commands are not verification defaults.
<!-- /SDKWORK-VERIFICATION-ROUTING: v1 -->

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc dev        # Vite dev server, standalone.development
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck  # tsc program for this root
pnpm --filter @sdkwork/birdcoder2-portal-pc test       # vitest program
pnpm build:pc:prod                                     # production build -> dist/standalone/prod/
```

`build:pc:*` is produced by `../../../sdkwork-specs/tools/build-browser-client.mjs`: it materializes
`public/runtime-env.json` from `etc/browser/`, typechecks, then emits `dist/<profile>/<envAlias>/`.
A bare `dist/` is never a publish target.

## Agent Execution Rules

<!-- SDKWORK-PROGRESSIVE-LOADING: v1 -->
Use dynamic progressive loading for the current task; treat indexes and cross-references as discovery, not as a startup bundle. Keep `../../../sdkwork-specs/SOUL.md` and the task-selected standards authoritative.
<!-- /SDKWORK-PROGRESSIVE-LOADING: v1 -->

- Never hand-edit `.env.<deployment-profile>.<environment>` or `public/runtime-env.json`; both are derived from `etc/`.
- `etc/` is deployable-root source configuration: profile identity, provenance, and the browser runtime document. Never commit secrets, tokens, signing keys, database URLs, or private service endpoints there.
- The runtime document reaches the renderer only through `/runtime-env.js` → `globalThis.SDKWORK_RUNTIME_ENV` (`BROWSER_RUNTIME_ENV_SPEC.md` §4); do not re-inject base URLs through `define`.
- Keep one SDK client per surface boundary: `appSdkClients` for `/app/v3/api`, `backendSdkClients` for `/backend/v3/api`.

## Human Review Rules

Request human review before changing:

- the application identity (`app.key`, `app.appType`, package identifiers) in `agent.app.config.json`;
- the supported deployment profile set, the default profile, or the cloud API edge in `etc/`;
- the app/console/admin package surface split;
- adding or retiring a workspace package, including a native host package.

## Known Alignment Debt

The following items are retained deliberately — the owner instructed that no existing content be
deleted while the architecture is aligned. They are tracked deviations, not accepted design:

1. `packages/sdkwork-birdcoder2-portal-pc-{tauri,electron,capacitor}` and `src-tauri/` — this root is a
   browser-first pure front-end application; the desktop/tablet host packages are unused by the web
   bundle and `../../AGENTS.md` forbids introducing them. Removal is pending explicit owner approval.
2. `src/{components,contexts,data,i18n,utils}` — duplicate copies of modules already owned by
   `packages/`. The renderer imports the package copies; these files are not reachable from
   `src/main.tsx` and are kept only because deletion was not authorized.
3. `config/` — retired example carriers (`*.example.json`, `*.toml.example`) preserved as reference
   material. `etc/` is the only authority; these files are never read by a build.
4. `pnpm-workspace.yaml` in this root — the repository root owns the single pnpm workspace; this file
   is inert (pnpm warns that its settings do not apply) and `verify-repo.mjs` reports it twice.
5. Authored message copy under `src/i18n/` and the package `i18n/` directories is still a flat
   `<name>Translations.ts` layout. `I18N_SPEC.md` requires
   `<locale>/<domain>/<capability>/<fragment>.ts`; the migration splits the existing dictionaries
   without changing their exported shape, so it lands as its own reviewed change rather than inside
   a structural alignment pass. `verify-repo.mjs` reports one issue per file until then.

Closed in the current pass: every package owns `specs/component.spec.json` + `specs/README.md`, and
the three core packages expose the canonical `./sdk`, `./modules`, `./host`, `./session`,
`./composition` subpaths.

## Documentation Canon

- [`../../docs/README.md`](../../docs/README.md)
- [`../../docs/architecture/tech/TECH_ARCHITECTURE.md`](../../docs/architecture/tech/TECH_ARCHITECTURE.md)
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
