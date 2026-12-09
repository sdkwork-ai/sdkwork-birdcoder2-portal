# bin

Cross-platform operational entry scripts for `sdkwork-birdcoder2-portal`.

Authority: `../sdkwork-specs/MODULE_BIN_SPEC.md` and `../sdkwork-specs/PORTABILITY_SPEC.md`.

## Rules

- Package commands remain the canonical development interface; scripts here may only call them.
- Platform-specific helpers live in `windows/`, `linux/`, and `macos/`.
- This repository ships no server or desktop process, so there are no start/stop/status scripts.

```text
bin/
  windows/
  linux/
  macos/
```
