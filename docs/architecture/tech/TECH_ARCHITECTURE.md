# birdcoder2-portal Technical Architecture

Status: draft
Owner: sdkwork-birdcoder2
Updated: 2026-12-03
Specs: ARCHITECTURE_DECISION_SPEC.md, DOCUMENTATION_SPEC.md

## Document Map

- Add `TECH-<topic>.md` shards in this directory when the architecture grows beyond one reviewable screen.

## 1. Architecture Overview

本仓库交付一个**纯前端 PC 浏览器应用根**：

```text
仓库根 sdkwork-birdcoder2-portal/
  -> apps/sdkwork-birdcoder2-portal-pc/      （唯一的应用根）
       -> src/                               薄引导层：环境、SDK 端口、IAM 端口、路由、AuthGate
       -> packages/                          pc-core / pc-commons / pc-shell / console / admin
       -> etc/browser/runtime-env.*.json     作者态运行时配置（10 个载体）
       -> public/runtime-env.json            由构建物化，gitignore
       -> dist/<profile>/<envAlias>/         构建产物
  -> 外部：已部署的 SDKWork application API（app-api /app/v3/api）
```

没有 Rust 后端、没有数据库、没有桌面或平板原生宿主。所有业务数据来自外部 application API，
通过生成的 TypeScript app SDK 访问。

## 2. Technology Choices

| 关注点 | 选择 | 依据 |
| --- | --- | --- |
| UI 框架 | React 19 + TypeScript 6 | `APP_PC_REACT_UI_SPEC.md`、`TYPESCRIPT_CODE_SPEC.md` |
| 构建 | Vite 8，`outDir = dist/<profile>/<envAlias>` | `FRONTEND_CODE_SPEC.md` §7、`APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md` §2.1 |
| 测试 | Vitest（node 环境） | `TEST_SPEC.md` |
| 包管理 | pnpm workspace（仓库根唯一声明） | `PNPM_WORKSPACE_DEPENDENCY_SPEC.md` |
| 样式 | 单一样式入口 `src/index.css`，使用平台 `light-dark()` 主题变量 | `THEME_DARKMODE_SPEC.md`；未引入 Tailwind CSS |
| 运行时配置 | `etc/browser/runtime-env.<profile>.<environment>.json` → `window.SDKWORK_RUNTIME_ENV` | `BROWSER_RUNTIME_ENV_SPEC.md` §3-4 |

刻意不选择的项：

- **Tailwind CSS**：`APP_PC_ARCHITECTURE_SPEC.md` §2.0 只在采用 Tailwind 时施加约束。骨架先用
  原生 CSS 变量，避免为占位界面引入额外依赖链；接入时按 `TAILWIND_CSS_INTEGRATION_SPEC.md`
  统一从 `src/index.css` 注册。
- **路由库**：尚无页面，暂不选型；`pc-shell` 只声明路由元数据契约。

## 3. System Boundaries And Modules

| 层 | 位置 | 职责 | 禁止 |
| --- | --- | --- | --- |
| 引导 | `src/bootstrap/*`、`src/main.tsx` | 环境解析、SDK 端口组装、IAM 端口、路由元数据 | 业务页面、业务服务 |
| 核心 | `pc-core` | SDK 客户端端口（`./sdk`）、IAM 运行时端口、宿主适配器契约 | 业务页面、backend SDK 包装 |
| 公共 | `pc-commons` | 无领域含义的组件、hooks、工具 | 业务服务、路由归属 |
| 应用壳 | `pc-shell` | 布局、导航、路由编排、AuthGate 接线 | console/admin 路由、业务服务 |
| 应用能力 | `pc-<capability>` | 用户页面、服务、hooks、i18n | console/admin 页面、SDK 客户端构造 |
| 用户控制台 | `pc-console-core` | 控制台 SDK 提供者、权限提示 | admin 资源、内部运营功能 |
| 内部后台 | `pc-admin-core` | `backend-admin` 边界：backend SDK、运营上下文、路由守卫 | 用户登录 UI、app-api 会话创建 |

依赖方向（`APP_PC_ARCHITECTURE_SPEC.md` §6）：

```text
pc-core, pc-commons
  -> pc-shell, pc-console-core, pc-admin-core
  -> app / console / admin capability packages
  -> 根 src 组装
```

`pc-core` 与 `pc-commons` 不得依赖任何能力包；app/console 包不得导入 admin 包内部。

## 4. Directory And Package Layout

```text
apps/sdkwork-birdcoder2-portal-pc/
  .sdkwork/           应用根工作区元数据
  etc/                作者态部署投影
    sdkwork.deployment.config.json
    browser/runtime-env.<profile>.<environment>.json   ×10
  public/             空（仅 .gitkeep）
  scripts/            dev-server.mjs
  sdks/               生成的 app SDK 工作区（暂无）
  specs/              应用根契约（暂无）
  src/
    main.tsx          React 根挂载
    App.tsx           组装边界
    AuthGate.tsx      会话门禁
    index.css         唯一样式入口
    runtime-env.d.ts  window.SDKWORK_RUNTIME_ENV 类型
    bootstrap/        environment / sdkClients / iamRuntime / runtime / routes
  packages/
    sdkwork-birdcoder2-portal-pc-core/
    sdkwork-birdcoder2-portal-pc-commons/
    sdkwork-birdcoder2-portal-pc-shell/
    sdkwork-birdcoder2-portal-pc-console-core/
    sdkwork-birdcoder2-portal-pc-admin-core/
  tests/              引导层与包边界测试
  index.html
  vite.config.ts / vitest.config.ts / tsconfig.json
```

仓库根没有 `src/`、`packages/`、`config/`；这些是架构局部目录
（`SDKWORK_WORKSPACE_SPEC.md` §1.1）。

## 5. API, SDK, And Data Ownership

- 数据所有权在**后端**。本仓库不持有任何持久化状态，不定义 OpenAPI 契约。
- 前端消费 app-api `/app/v3/api`。`src/bootstrap/sdkClients.ts` 与 `pc-core/src/sdk/ports.ts`
  声明的是**端口**：生成的 app SDK 客户端挂在端口后面，UI 包只依赖端口。
- `pc-admin-core` 是唯一的 `backend-admin` 边界（`/backend/v3/api`），骨架阶段不导出任何
  backend SDK 包装，且路由守卫默认拒绝。
- `int64` 标识在整条链路上保持字符串（`API_SPEC.md` §13.6）：前端不得把 id 转成 `number`。
- 认证：appbase IAM 提供登录与会话；引导层负责一个全局 TokenManager 绑定到 SDK 端口。

## 6. Security, Privacy, And Observability

- `etc/` 中不含密钥、token、数据库 URL 或私有端点；cloud 载体只放公开 API 边缘域名。
- `public/runtime-env.json` 与 `.env.*` 派生文件均被 gitignore，避免部署时文档污染开发服务器。
- 构建产物 `dist/` 被 gitignore；发布走标准产物流水线与校验和策略。
- 诊断日志只写非敏感信息；不记录 token、请求体凭据。

## 7. Deployment And Runtime Topology

| 部署形态 | 浏览器 SDK 基地址 | 说明 |
| --- | --- | --- |
| `standalone` | 同源根 `/` | 门户与 application API 由同一入口提供 |
| `cloud` | `https://api<lifecycleSuffix>.<brand>` | 跨域访问已部署的边缘 API |

构建输出 `dist/<deployment-profile>/<envAlias>/`，裸 `dist/` 永远不是发布目标。开发服务器默认
`127.0.0.1:5173`，并在设置了入口地址时把 `/app`、`/backend`、`/v1` 代理到该入口。

## 8. Architecture Decision Index

尚无正式 ADR。已隐含的决策：

| 决策 | 理由 | 记录位置 |
| --- | --- | --- |
| `runtime.family = web`，不引入任何原生宿主 | 需求明确只要纯前端 | 本文件 §1、`agent.app.config.json` |
| 默认部署形态 `standalone` | 本地可独立运行；`cloud` 作为第二形态 | `etc/sdkwork.deployment.config.json` |
| 骨架暂不引入 Tailwind CSS 与路由库 | 避免为占位界面引入依赖，待能力包定型再选型 | 本文件 §2 |
| 根 `package.json` 依赖 `@sdkwork/sdk-common` | 运行时环境桥接与相对基地址解析由该基础库提供 | `BROWSER_RUNTIME_ENV_SPEC.md` §4-5 |

## 9. Verification

```bash
pnpm check        # 14 道规范门禁：目录、AGENTS、docs、清单、etc、运行时配置、别名、脚本、dist、宿主、三个托管块
pnpm typecheck    # tsc -p tsconfig.json --noEmit
pnpm test         # vitest
pnpm build:pc:prod
```

| 面 | 证据 |
| --- | --- |
| 目录字典 | `check-workspace-layout.mjs --root .` |
| 应用清单 | `check-app-manifest-standard.mjs`、`check-app-manifest-deployment-standard.mjs` |
| 部署投影 | `check-source-config-standard.mjs --root apps/... --deployable` |
| 运行时配置 | `check-browser-runtime-env-standard.mjs --root .` |
| Vite 别名边界 | `check-vite-workspace-aliases.mjs --root apps/...` |
| 打包脚本族 | `check-browser-build-scripts.mjs --root .` |
| 产物布局 | `check-browser-dist-layout.mjs --root apps/...` |
| 无原生宿主 | `check-client-host-packages.mjs --root apps/...`（预期 0 个） |
