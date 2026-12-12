# Download Configuration (runtime JSON)

The download surface — header / hero / footer / surfaces triggers, the platform popover, and the
download modal — is driven entirely by one served JSON document. No installer name, version, or URL
lives in TypeScript, so a release can be published by editing that document alone.

## 1. One authority

| Artifact | Path | Served at |
| --- | --- | --- |
| Authored source | `public/config/downloads.config.json` | dev server and `dist/<profile>/<envAlias>/config/downloads.config.json` |

`public/` is copied verbatim into the build output, so after a successful publish the deployed file
is the same document at the same path — editing it there needs no rebuild.

## 2. Runtime flow

```text
src/bootstrap/downloads.ts          bootstrap: await bootstrapDownloadCatalog() before mount
  → core downloads/catalog.ts       fetch('/config/downloads.config.json', cache: 'no-cache')
  → core downloads/normalize.ts     tolerant normalization → DownloadCatalog + issues
  → core downloads/selectors.ts     pure queries (per OS, per arch, device form, coming soon)
  → commons useDownloadCatalog()    React snapshot for the download components
```

| Module | Responsibility |
| --- | --- |
| `packages/...-core/src/downloads/types.ts` | `DownloadCatalog`, `DownloadArtifact`, `DownloadReleaseInfo` |
| `packages/...-core/src/downloads/normalize.ts` | document → catalog, `{version}` expansion, URL derivation, issue reporting |
| `packages/...-core/src/downloads/catalog.ts` | fetch / publish / subscribe / reset store |
| `packages/...-core/src/downloads/selectors.ts` | platform and architecture selection |
| `packages/...-core/src/downloads/downloadReceipt.ts` | `.sha256.txt` release receipt |
| `packages/...-commons/src/hooks/useDownloadCatalog.ts` | the only React binding |

`packages/...-core/src/utils/platformDetection.ts` keeps OS/CPU detection only; the artifact list
is not code.

## 3. Document shape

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

### `release`

| Field | Notes |
| --- | --- |
| `version` | Rendered as `Package`/`Release` metadata and substituted into every `{version}` token. A leading `v` is stripped, so `v1.9.0` and `1.9.0` are equivalent. |
| `channel` | Free text (`stable`, `beta`, …) printed on the receipt. Defaults to `stable`. |
| `releasedAt` | Free text date; informational. |
| `downloadBaseUrl` | Base for derived asset URLs. Trailing slashes are trimmed. Empty disables derivation. |

### `artifacts[]`

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Unique. Keys the localized copy (`DOWNLOAD_TRANSLATIONS[locale].artifactLabels`) and the component test ids. A duplicate id is reported and skipped. |
| `os` | yes | `macos`, `windows`, `harmonyos_pc`, `harmonyos_mobile`, `linux`, `ios`, `android`, `miniprogram`. Unknown values are reported and skipped. |
| `arch` | no | `arm64`, `x64`, `universal`. Defaults to `universal`; an unknown value is reported and replaced. |
| `format` | no | Short label such as `.dmg`, `App Store`, `Pad HD .apk`. Falls back to the localized sublabel. |
| `pkgName` | no | File or package name. Supports the `{version}` token. Missing → the `id` is used and a problem is reported. |
| `sha256` | no | 64-character lowercase hex digest. A malformed value is reported but kept, so a copy edit is never silently lost. |
| `url` | no | Explicit asset URL (absolute or root-relative). When absent, it derives to `<downloadBaseUrl>/v<version>/<pkgName>`. |
| `deliveryType` | no | `binary`, `store`, or `qr`. Defaults to `binary`; `qr` never starts a file download. |
| `deviceForm` | no | `phone`, `tablet`, `all`, `desktop`; drives the modal/popover device filter. |
| `installChannel` | no | `store`, `tablet`, `direct`, `beta`, `enterprise`, `qr`. |
| `qrUrl` | no | `http(s)://` or root-relative only; anything else is reported and dropped. A `birdcoder.dev` host is rewritten to the OEM domain at render time. |
| `notes` | no | Free text reserved for future surfaces. |

Order inside `artifacts[]` is the order the UI presents, and the first entry for a platform is that
platform's default when nothing else matches.

## 4. After a release

1. Bump `release.version` and let the `{version}` tokens rename every package, **or** write literal
   names and per-artifact `url` values when a release pipeline publishes elsewhere.
2. Update `sha256` (and `url` when it is not the derived release path).
3. Save. In a deployed `dist/`, edit `config/downloads.config.json` in place; locally, edit
   `public/config/downloads.config.json` — the dev server serves it without a rebuild.
4. Reload the page. The catalog is fetched with `cache: 'no-cache'`, so a hard refresh is not needed.

Platforms that are announced but not shipped stay marked *coming soon* through the OEM configuration
(`birdcoder_oem_config` / the OEM modal), not through this document. Removing every artifact of a
platform leaves its tab empty; marking the platform coming soon routes visitors to the waitlist.

## 5. Failure behavior

- The document is normalized, never executed: an unknown `os`, a duplicate `id`, or an unsafe
  `qrUrl` drops that entry and is reported through `console.warn` as `[downloads] <path>: <message>`.
- If the document is unreachable or unusable, the empty catalog is published: download triggers
  render disabled with the coming-soon tag and the rest of the portal is unaffected.
- `getDownloadConfigIssues()` exposes the last reported problems for diagnostics and tests.

## 6. Verification

```bash
pnpm --filter @sdkwork/birdcoder2-portal-pc test
```

`tests/platformDetection.test.ts` loads the real `downloads.config.json` and asserts it normalizes
with zero issues, covers every platform, and keeps localized copy for every `id`;
`tests/downloadConfig.test.ts` pins the normalization, URL derivation, store, and retry contracts.
