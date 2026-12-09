# .sdkwork workspace

Repository-local workspace metadata and plugins for `sdkwork-birdcoder2-portal`.

Authority: `../sdkwork-specs/SDKWORK_WORKSPACE_SPEC.md`.

## What lives here

- `plugins/` — repository-local agent plugins, each with its own `README.md`.
- `local/`, `tmp/`, `cache/`, `secrets/` — ignored local/private state. They are not committed and
  are never a source of standards.

## What does not live here

- Agent skills. They live in `skills/` at the owning module root (`AGENT_SKILLS_SPEC.md`);
  `.sdkwork/skills/` is retired.
- Generated SDK reports. Those are written by `sdkgen` under a generated SDK workspace's own
  `.sdkwork/` and are generator-owned.
- Runtime state. Runtime data belongs in `~/.sdkwork/<application-code>`
  (`RUNTIME_DIRECTORY_SPEC.md`).
