# SDKWork BirdCoder2 Portal PC Admin Core

Machine authority: [`component.spec.json`](component.spec.json). This file is the human index only;
it never restates a global standard body.

- Package: `@sdkwork/birdcoder2-portal-pc-admin-core` (node-package)
- Layer role: `frontend-core`
- Surface: `backend-admin`
- Public exports: `.`, `./sdk`, `./modules`, `./host`, `./session`, `./composition`

## Authority

- `COMPONENT_SPEC.md` — Component contract and local spec system.
- `CODE_STYLE_SPEC.md` — Code organization for authored source.
- `NAMING_SPEC.md` — Canonical naming for the package and its exports.
- `TYPESCRIPT_CODE_SPEC.md` — TypeScript language authority.
- `MODULE_SPEC.md` — Reusable package contract and dependency direction.
- `APP_PC_ARCHITECTURE_SPEC.md` — PC package taxonomy, surfaces, and boundaries.
- `BACKEND_UI_SPEC.md` — Backend-admin UI and backend SDK boundary.
- `I18N_SPEC.md` — Authored message copy and locale layout.

## Verification

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck
node apps/sdkwork-birdcoder2-portal-pc/scripts/verify-pc-architecture.mjs --root apps/sdkwork-birdcoder2-portal-pc
```
