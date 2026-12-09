# SDKWork BirdCoder2 Portal PC Capacitor

Machine authority: [`component.spec.json`](component.spec.json). This file is the human index only;
it never restates a global standard body.

- Package: `@sdkwork/birdcoder2-portal-pc-capacitor` (node-package)
- Layer role: `frontend-host`
- Surface: `host/native`
- Public exports: `.`

## Authority

- `COMPONENT_SPEC.md` — Component contract and local spec system.
- `CODE_STYLE_SPEC.md` — Code organization for authored source.
- `NAMING_SPEC.md` — Canonical naming for the package and its exports.
- `TYPESCRIPT_CODE_SPEC.md` — TypeScript language authority.
- `MODULE_SPEC.md` — Reusable package contract and dependency direction.
- `DESKTOP_APP_ARCHITECTURE_SPEC.md` — Native host adapter contract.

## Verification

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck
node apps/sdkwork-birdcoder2-portal-pc/scripts/verify-pc-architecture.mjs --root apps/sdkwork-birdcoder2-portal-pc
```
