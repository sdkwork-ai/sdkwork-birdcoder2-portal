# @sdkwork/birdcoder2-portal-pc-core

Shared PC runtime infrastructure:
- Deployment & lifecycle environment resolution (`standalone`/`cloud` × `development`/`test`/`staging`/`demo`/`production`)
- Host Adapter abstraction (`HostAdapter`, browser fallback, deep-link validation, diagnostics bundle, background jobs)
- Appbase IAM runtime & single global `TokenManager`
- App-API (`/app/v3/api`) injected SDK clients (strictly excludes backend SDKs)
- Pure domain utilities (preferences, OEM, platform detection, routes, social channels)
