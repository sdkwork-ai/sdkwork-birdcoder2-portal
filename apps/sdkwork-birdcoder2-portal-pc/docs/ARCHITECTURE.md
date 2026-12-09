# Birdcoder PC Application Architecture Runbook

`sdkwork-birdcoder-pc` implements the **SDKWork PC Application Architecture Standard (v1.2)** across PC browser web, desktop native (Tauri, Electron, Capacitor), and Tauri-packaged large-screen tablets (iPadOS & Android tablets).

## Architecture Overview

1. **Thin Root (`src/`)**:
   - `src/main.tsx` mounts the root stylesheet (`src/index.css` with Tailwind CSS v4 `@source` directives) and `App.tsx`.
   - `src/bootstrap/` resolves `environment`, constructs one global `TokenManager` + `appbase IAM runtime`, instantiates separate `appSdkClients` and guarded `backendSdkClients`, wires host adapters (`HostAdapter`), and registers routes.
   - `src/AuthGate.tsx` enforces surface session boundaries across App (`/`), Customer Console (`#/console/*`), and Internal Backend Admin (`#/admin/*`).

2. **Package Taxonomy (`packages/`)**:
   - Infrastructure: `sdkwork-birdcoder-pc-core`, `sdkwork-birdcoder-pc-commons`, `sdkwork-birdcoder-pc-shell`
   - App Capabilities: `sdkwork-birdcoder-pc-workbench`, `sdkwork-birdcoder-pc-postman`, `sdkwork-birdcoder-pc-marketplace`, `sdkwork-birdcoder-pc-capabilities`
   - User Console (`app-api` self-service): `sdkwork-birdcoder-pc-console-core`, `sdkwork-birdcoder-pc-console-shell`, `sdkwork-birdcoder-pc-console-workspace`
   - Internal Backend Admin (`backend-api` internal staff): `sdkwork-birdcoder-pc-admin-core`, `sdkwork-birdcoder-pc-admin-shell`, `sdkwork-birdcoder-pc-admin-operations`
   - Native Hosts (one per architecture): `sdkwork-birdcoder-pc-tauri` (Windows/macOS/Linux desktop + iPadOS/Android tablet), `sdkwork-birdcoder-pc-electron`, `sdkwork-birdcoder-pc-capacitor`

3. **Build, Verification & Compliance**:
   - `npm run verify:arch` runs `scripts/verify-pc-architecture.mjs` to enforce package naming, thin root, surface isolation, SDK export boundaries, Vite zero-alias workspace resolution, config separation, and tablet adaptation specs.
   - `npm run test` executes unit and architecture boundary tests via `tsx --test`.
