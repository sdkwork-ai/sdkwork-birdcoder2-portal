# Download Configuration (backend-owned)

The download surface — header / hero / footer / surfaces triggers, the platform popover, and the
download modal — is driven by one catalog. Its authority is the backend, not a file in this
repository:

1. the per-application runtime document owned by the CloudRouter admin Application Center,
2. the published download configuration of the Deployments catalog linked to that application, and
3. only as a last resort, the bundled `public/config/downloads.config.json`.

The reader lives in `packages/...-core/src/downloads/`; UI components only consume the published
snapshot through `useDownloadCatalog()` / `getDownloadCatalog()`.

## 1. Backend sources

Both app-api routes are **anonymous** (`security: []`): the gateway rejects a credential header on
an anonymous route (`40001`), so the download reader never sends an access token.

| Order | Source | Request | Notes |
| --- | --- | --- | --- |
| 1 | Application runtime `downloads` | `GET {deployAppApiBaseUrl}/app/v3/api/system/app/runtime?app_id={applicationKey}` | Per-application runtime settings; the `downloads` field is the document an operator published for this application. |
| 2 | Linked published download config | `GET {deployAppApiBaseUrl}/app/v3/api/downloads/config/{catalogKey}` | Used when `downloads` is a `{ "catalogKey": "..." }` pointer. The Deployments app-api projects the published catalog into the `downloads.config.json` structure. |
| 3 | Catalog key from the runtime env | same as 2, with `downloadCatalogKey` | Fallback when the runtime document is unreachable or carries no download config. |
| 4 | Bundled fallback | `GET /config/downloads.config.json` | `dist/`-editable legacy document; keeps an unmigrated deployment rendering. |

`deployAppApiBaseUrl`, `applicationKey`, and `downloadCatalogKey` come from the selected
deployment profile's runtime document (`etc/browser/runtime-env.<profileId>.json`). The build
materializes that document into `public/runtime-env.json` and then `/runtime-env.js` →
`globalThis.SDKWORK_RUNTIME_ENV`:

| Field | Value | Notes |
| --- | --- | --- |
| `deployAppApiBaseUrl` | `/` (standalone) or `https://api[-tier].<domain>` (cloud) | The same cloud API edge as the other SDK bases; the OEM binding's origin replaces it on an OEM build. |
| `applicationKey` | `sdkwork-birdcoder2-portal-pc` | Sent as `app_id`; it is the CloudRouter admin Application Center application key. |
| `downloadCatalogKey` | `sdkwork-birdcoder2-portal-pc` | Catalog linked to this application from the Application Center downloads section. |

A failed backend attempt never blanks the surface: the next source is tried, and the empty
catalog is published only when every source failed. Normalization issues are reported through
`console.warn` as `[downloads] <path>: <message>` and exposed by `getDownloadConfigIssues()`.

## 2. One document structure: `downloads.config.json`

Both backend routes deliver the **same document as `config/downloads.config.json`** — the portal's
`DownloadConfigDocument` (`schemaVersion: 1`, `release`, `artifacts[]`). The portal no longer maps a
second, Deployments-shaped document in the browser; it hands every backend response to the single
`normalizeDownloadConfig()` implementation (the same one that normalizes the bundled fallback).

The transport follows `API_SPEC.md` §15.1: the response is a `SdkWorkApiResponse`
(`{ code: 0, data, traceId }`), and because the published configuration is a single-resource payload
the document sits at **`data.item`** (§15.1.2) — never flattened under `data`. The reader rejects a
flattened payload and reports it as a download configuration issue, so a backend that silently
changes the envelope fails visibly instead of rendering an empty download page.

The application runtime `downloads` value (and therefore what the Application Center stores) is
either:

- **a pointer** — `{ "catalogKey": "sdkwork-birdcoder2-portal-pc" }`. The key resolves through
  `GET /app/v3/api/downloads/config/{catalogKey}`, which returns the portal document at `data.item`.
- **the portal document** — `{ "schemaVersion": 1, "release": { ... }, "artifacts": [ ... ] }`,
  documented below. It is accepted unchanged, with `source: 'backend'`.

The Deployments app-api owns the catalog → portal document projection
(`GET /app/v3/api/downloads/config/{catalogKey}`, operation `downloadConfig.public.retrieve`):
`product.version/channel` → `release`, every card action → one artifact (`id`, `os`, `arch`,
`format`, `pkgName`, `sha256`, `deliveryType`, plus an explicit `url` when the installer has one).
`harmonyos` maps to `harmonyos_pc` on a
desktop card and `harmonyos_mobile` on a mobile card; a `generic` action inside a `mini-program`
card becomes the `miniprogram` QR entry (`deliveryType: "qr"`, `installChannel: "qr"`, `qrUrl`).
Container/helm surfaces and disabled installers are omitted. The Deployments catalog remains the
single installer authority.

Field optionality is part of that contract and is pinned by
[`tests/downloadBackend.test.ts`](../tests/downloadBackend.test.ts): the artifact key set is exactly
the bundled document's keys plus `url`. The bundled document authors **no** `url` — it derives the
address from `release.downloadBaseUrl` + `pkgName` — so `url` is the only optional field and the
backend omits it when an installer has no explicit href.

## 3. Operator flow (CloudRouter admin Application Center)

The application must exist in Deploy, its IAM installation must be enabled, and the download
configuration must be associated with it. All OEM work selects the domain explicitly; the catalog
default is never a release/operator selector.

```bash
# 1. Check (and, with operator credentials, register) the application + its IAM installation.
node ../sdkwork-specs/tools/register-applications.mjs --workspace .. \
  --only sdkwork-birdcoder2-portal-pc --environment production --dry-run

# 2. Materialize the domain-selected OEM build context + public application access token matrix.
pnpm oem:context -- --oem-domain <domain>
pnpm workflow:materialize-client-env -- --oem-domain <domain>
pnpm check:client-env -- --oem-domain <domain>

# 3. Optional signed runtime application credential (needs the domain-local operator profile).
pnpm oem:refresh-access-token -- --oem-domain <domain>

# 4. Verify the download association/readback from outside.
pnpm check:download-backend -- --oem-domain <domain>
```

Registration writes the surface's `deployApplicationId` into `etc/oem/<key>/oem.json` and its
`deployApplicationUuid`. The public access token embeds that anchor (`app_id`/`aud`); the Vite
credential-entry plugin refuses a token whose anchor does not match the selected OEM binding.

In the CloudRouter admin:

1. **应用中心 → 应用** — open the `sdkwork-birdcoder2-portal-pc` application record.
2. **应用配置 → 下载** — create/select the Deployments catalog whose `catalogKey` is
   `sdkwork-birdcoder2-portal-pc`, add its cards/installers, and keep its **关联应用** (`appId`) on
   this application. Publish the catalog.
3. For the application runtime document, set its `downloads` field to the pointer
   `{ "catalogKey": "sdkwork-birdcoder2-portal-pc" }` (or publish a `downloads.config.json`
   document there). The pointer keeps the catalog in the Deployments console as the single
   installer authority; both paths hand the portal the `release` + `artifacts` structure.

The public runtime document is resolved with `app_id=<applicationKey>`; if the deployed backend
rejects that selector yet, the renderer's `downloadCatalogKey` fallback still reads the published
download configuration at the configured key.

## 4. Access token and OEM configuration

- Public application access token: `SDKWORK_ACCESS_TOKEN` in the selected `.env.<profile>` carrier,
  generated by the canonical materializer. `vite.config.ts` reads the carrier directly (never the
  merged `loadEnv` result), validates it through
  `createSdkworkPublicApplicationAccessTokenVitePlugin`, and embeds it as a same-origin external
  script (`/credential-entry-bootstrap-*.js`) so the renderer has `Access-Token` before login.
  Development `serve` may use the private local bootstrap handoff instead.
- The plugin receives the OEM surface `deployApplicationId` as `applicationId`, so a token from a
  sibling OEM or another application fails the build.
- OEM builds run with `--oem-domain <domain>`; the build tool rewrites every `*ApiBaseUrl` field to
  the binding's origin, so `deployAppApiBaseUrl` points at the OEM's own CloudRouter API. The
  `downloadCatalogKey` stays the same across OEMs because each OEM database owns its catalog row.
- Signed runtime credentials (`appAccessTokens.create`) are a separate, private credential class and
  are never committed; they are issued through the OEM domain's IAM by the canonical refresh tool.

## 5. Bundled fallback document shape

```json
{
  "schemaVersion": 1,
  "release": {
    "version": "1.8.0",
    "channel": "stable",
    "releasedAt": "2025-10-18",
    "downloadBaseUrl": "https://releases.birdcoder.dev"
  },
  "artifacts": [
    {
      "id": "macos-arm64",
      "os": "macos",
      "arch": "arm64",
      "format": ".dmg",
      "pkgName": "Birdcoder-{version}-macOS-arm64.dmg",
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "deliveryType": "binary"
    }
  ]
}
```

`release.version` is substituted into `{version}` tokens and, with `release.downloadBaseUrl`, derives
the URL of an artifact without an explicit `url`. A backend-owned artifact keeps its explicit
`href`; the portal never derives a URL for it.

Only the Deployments/portal shapes above are accepted. Unknown `os`, duplicate `id`, or unsafe
`qrUrl` entries are reported and dropped. If every source is unreachable or unusable, the empty
catalog is published: download triggers render disabled with the coming-soon tag and the rest of
the portal is unaffected.

## 6. Verification

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc typecheck
pnpm --filter @sdkwork/birdcoder2-portal-pc test
pnpm check
pnpm build:pc:prod -- --oem-domain <domain>   # OEM build; credential-entry plugin validates the token
pnpm check:download-backend -- --oem-domain <domain>
```

`tests/downloadBackend.test.ts` pins the origin resolver, the Deployments catalog mapping, the
runtime settings → pointer → catalog chain, the catalog-key fallback, the bundled fallback, and the
runtime-env application identity.
