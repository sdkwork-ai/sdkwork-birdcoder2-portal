# Retired `config/` example carriers

`config/` is **not** configuration authority in this repository. The deployable-root source of truth
is [`../etc/`](../etc/) (`SOURCE_CONFIG_SPEC.md`):

- [`../etc/sdkwork.deployment.config.json`](../etc/sdkwork.deployment.config.json) — profile projection.
- [`../etc/browser/runtime-env.<profileId>.json`](../etc/browser) — the ten authored browser
  runtime-env carriers consumed by `sdkwork-specs/tools/build-browser-client.mjs`.

## What is in here

| Path | Status |
| --- | --- |
| `browser/runtime-env.<profile>.<environment>.example.json` | Retired template of the pre-`etc/` `config/browser/` layout. Superseded by `etc/browser/`; contains the older `birdcoder` application code and `birdcoder.dev` origins, which are **not** registered brand domains. |
| `desktop/*.toml.example`, `server/*.toml.example`, `container/*.toml.example` | Retired native/server/container templates. This root ships no desktop host, server process, or container image. |

Nothing in this directory is read by a build, a dev server, or a verification gate. It is retained
only because deleting it was not authorized; see
[`../AGENTS.md` § Known Alignment Debt](../AGENTS.md#known-alignment-debt).

Do not add new files here. Author runtime values in `../etc/` instead.
