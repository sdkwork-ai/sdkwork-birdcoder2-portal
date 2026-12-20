# Online-development contract (`pnpm prod`)

Authority: `APP_ONLINE_DEV_SPEC.md`, `PNPM_SCRIPT_SPEC.md` section 3.1. This
repository opts in by exposing the root `prod` command.

`pnpm prod` is a **development surface**, not a release, deploy, or packaging
step. It runs the local, live-reloading PC renderer against the already deployed
`cloud.production` environment. It starts no local API gateway, worker,
database, migration, or seed process, and it never builds or deploys anything.

## Command

```bash
export SDKWORK_OEM_DOMAIN=birdcoder.com
pnpm prod -- --dry-run
pnpm prod
pnpm prod -- --same-origin-fanout
pnpm stop
```

PowerShell:

```powershell
$env:SDKWORK_OEM_DOMAIN = 'birdcoder.com'
pnpm prod -- --dry-run
pnpm prod -- --same-origin-fanout
pnpm stop
```

The lifecycle is pinned: `deploymentProfile = cloud`,
`environment = production`, profile `cloud.production`. `--deployment-profile`
and `--environment` exist only to restate that and fail closed otherwise.

The OEM domain is explicit: `--oem-domain <domain>` or `SDKWORK_OEM_DOMAIN`
(for example `birdcoder.com`). The catalog default is never a selector. The
launcher materializes/verifies the selected domain's OEM build context
(`oem-build-context.mjs --oem-domain <domain>`), then selects that binding's
`environments.production.apiBaseUrl` as the session edge. The origin must be
declared by the online-dev allow-list below.

## Runtime target

| id | runtime | application root | local runner | renderer origin |
| --- | --- | --- | --- | --- |
| `pc` | browser | `apps/sdkwork-birdcoder2-portal-pc` | Vite dev server | `http://127.0.0.1:5192` |

`--architecture pc` selects the renderer; `--architecture all` is the same
single target in this repository. Any other id fails before a surface starts.
`--port <port>` overrides the renderer port (default `5192`, declared by
`SDKWORK_BIRDCODER2_PORTAL_INTERNAL_DEV_PORT`).

The online-dev state machine lives in `tools/portal-online-dev.mjs`. The
resolved plan printed by `--dry-run` is the verification artifact: profile,
OEM, edge, transport mode, per-target runner, and every injected key.

## Edge authority

The `cloud.production` profile declares the only allowed edges in
`etc/topology/overrides/cloud.production.env`, materialized into
`etc/topology/cloud.production.env`:

| carrier | meaning |
| --- | --- |
| `SDKWORK_BIRDCODER2_PORTAL_WEB_DEV_API_PROXY_TARGET` | declared primary (reference) edge |
| `SDKWORK_BIRDCODER2_PORTAL_WEB_DEV_API_PROXY_TARGETS` | allow-list; the selected OEM binding's production edge must be in it |

These carriers are development-only: no build, release, or deploy artifact
reads them. The selected OEM binding remains the prose authority for the
current deployment's API origin.

`--api-origin <https origin>` and `--browser-api-origin <https origin>` only
confirm the edge of the selected OEM binding. They cannot repoint the profile
or introduce a second authority; an undeclared or mismatching value fails
before any surface starts. One session has exactly one selected edge.

## Browser transport

**Default - cloud style** (`mode=cloud-edge-base`). The locally served
`/runtime-env.js` mirrors the deployed cloud client: every SDK base URL is the
selected deployed edge (for example `https://api.birdcoder.com`), and every API
call targets that edge directly. The deployed edge must allow the workstation
origin (`http://127.0.0.1:<port>`) in its local debug CORS allow-list. The
launcher probes the preflight and reports a missing allowance; it never widens
the deployed policy. An unreachable edge fails closed before startup; an
explicit `--allow-unreachable` only warns for offline diagnosis.

**Explicit fallback - same-origin fan-out** (`--same-origin-fanout`,
`mode=same-origin-dev-server-fan-out`). The browser keeps the renderer origin
as its API base and the Vite dev server proxies the canonical API prefixes
(`/app/v3/api`, `/backend/v3/api`, `/v1`, `/healthz`, `/readyz`, `/livez`) to
the selected edge through `SDKWORK_DEV_API_PROXY_TARGET`. The flag warns, the
lifecycle identity and selected edge stay unchanged, and it must be chosen
explicitly - the default never silently switches transport.

To start the current production deployment, use `--same-origin-fanout` when
its CORS preflight does not return the workstation origin.

## Credentials

- The renderer carries the selected profile's public application access token
  (the same class of token the deployed cloud client embeds). A provisioned
  value exported as `SDKWORK_ACCESS_TOKEN` from a private secret source wins.
- The session injects no fixture, generated, or local bootstrap access token.
  Interactive user authorization stays the deployed IAM login flow.
- Starting the session never registers applications, provisions credentials,
  seeds data, or writes a deployed CORS policy.

## Session state and stop

The supervisor records its session in the standard private runtime state
`<OS temp>/sdkwork/sdkwork-app/<repo-sha>/development-session.json` with its
supervisor PID, child PIDs, OEM, edge, transport mode, and a 2 s heartbeat.
`pnpm stop` reads that registry and reclaims only the recorded supervisor, its
children, and the ports they own. It never kills processes merely by executable
name and never touches deployed services. A live, fresh recorded session makes
`pnpm prod` fail closed until `pnpm stop` is run.

## Verification

```bash
node ../sdkwork-specs/tools/check-online-dev-standard.mjs --root .
pnpm prod -- --oem-domain birdcoder.com --dry-run
pnpm --filter @sdkwork/birdcoder2-portal-pc test
```

The contract test pins the runtime-target registry, the injected keys, the
cloud-style vs fan-out base URLs, the fail-closed branches, and the dry-run
plan. A real cloud-style session is proven by the browser calling the declared
edge and by its preflight returning the renderer origin in
`Access-Control-Allow-Origin`.
