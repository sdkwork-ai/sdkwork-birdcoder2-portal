# SDKWork BirdCoder2 Portal PC Capabilities

Machine authority: [`component.spec.json`](component.spec.json). This file is the human index only;
it never restates a global standard body.

- Package: `@sdkwork/birdcoder2-portal-pc-capabilities` (react-package)
- Layer role: `frontend-feature`
- Surface: `app`
- Public exports: `.`

## Authority

- `COMPONENT_SPEC.md` — Component contract and local spec system.
- `CODE_STYLE_SPEC.md` — Code organization for authored source.
- `NAMING_SPEC.md` — Canonical naming for the package and its exports.
- `TYPESCRIPT_CODE_SPEC.md` — TypeScript language authority.
- `MODULE_SPEC.md` — Reusable package contract and dependency direction.
- `FRONTEND_SPEC.md` — UI-service-SDK layering and state rules.
- `UI_ARCHITECTURE_SPEC.md` — UI architecture selection.
- `APP_PC_REACT_UI_SPEC.md` — PC React package split and interaction rules.
- `APP_PC_ARCHITECTURE_SPEC.md` — PC package taxonomy, surfaces, and boundaries.
- `I18N_SPEC.md` — Authored message copy and locale layout.

## Verification

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck
node apps/sdkwork-birdcoder2-portal-pc/scripts/verify-pc-architecture.mjs --root apps/sdkwork-birdcoder2-portal-pc
```
