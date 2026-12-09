# `etc/` — authored deployment source

`etc/` is the authored source of deployment truth for this repository
(`SOURCE_CONFIG_SPEC.md`). Nothing here is generated, and nothing generated ever
lives here.

| File | Owns |
| --- | --- |
| `sdkwork.deployment.config.json` | Repository deployment index: supported deployment profiles, lifecycle environments, the application origin per environment, and the unified cloud API edge per environment (`ENVIRONMENT_SPEC.md` §5.1). |

## Rules

- The application manifest (`apps/sdkwork-birdcoder2-portal-pc/agent.app.config.json`) is identity,
  release, media, and artifact metadata. It is **not** runtime configuration authority.
- Per-environment browser runtime values are authored per application root in
  `apps/sdkwork-birdcoder2-portal-pc/etc/`, not here. This file only declares the repository-wide
  profile set and cloud API edge those projections must resolve to.
- Derived artifacts — `.env.<deployment-profile>.<environment>` and
  `apps/sdkwork-birdcoder2-portal-pc/public/runtime-env.json` — are produced by
  `../sdkwork-specs/tools/build-browser-client.mjs` per build. Never hand-edit them.
- Never commit secrets, tokens, signing keys, database URLs, Redis credentials, or private service
  endpoints here.

Verification:

```bash
pnpm check:source-config
pnpm check:runtime-env
```
