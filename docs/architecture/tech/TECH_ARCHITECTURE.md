# birdcoder2-portal Technical Architecture

Status: active
Owner: sdkwork-birdcoder2
Updated: 2026-12-09
Specs: ARCHITECTURE_DECISION_SPEC.md, DOCUMENTATION_SPEC.md

## Document Map

- Add `TECH-<topic>.md` shards in this directory when the architecture grows beyond one reviewable screen.
- Application-root detail lives in [`../../../apps/sdkwork-birdcoder2-portal-pc/docs/ARCHITECTURE.md`](../../../apps/sdkwork-birdcoder2-portal-pc/docs/ARCHITECTURE.md).

## 1. Architecture Overview

本仓库交付一个**纯前端 PC 浏览器应用根**：

```text
仓库根 sdkwork-birdcoder2-portal/
  -> apps/sdkwork-birdcoder2-portal-pc/      （唯一的应用根）
       -> src/                               薄引导层：环境解析、SDK 端口、IAM 运行时、路由、AuthGate
       -> packages/                          16 个包：core / commons / shell / 能力包 / console / admin / 宿主适配器
       -> etc/browser/runtime-env.*.json     作者态运行时配置（10 个载体）
       -> public/runtime-env.json            由构建物化，gitignore
       -> dist/<profile>/<envAlias>/         构建产物
  -> etc/sdkwork.deployment.config.json      仓库级部署索引（profile 集合、cloud API 边缘）
  -> specs/topology.spec.json                运行时拓扑（client-only，单一 platform.api-gateway）
  -> 外部：已部署的 SDKWork application API（app-api /app/v3/api）
```

没有 Rust 服务端、没有数据库。构建产物是静态 bundle，业务数据来自外部 application API。

## 2. Technology Choices

| 关注点 | 选择 | 依据 |
| --- | --- | --- |
| UI 框架 | React 19 + TypeScript 6 | `APP_PC_REACT_UI_SPEC.md`、`TYPESCRIPT_CODE_SPEC.md` |
| 构建 | Vite 8，`outDir = dist/<profile>/<envAlias>` | `FRONTEND_CODE_SPEC.md` §7、`APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md` §2.1 |
| 测试 | Vitest（node 环境，15 个测试文件 / 84 条断言组） | `TEST_SPEC.md` |
| 包管理 | pnpm workspace（仓库根唯一声明，`workspace:*` 协议） | `PNPM_WORKSPACE_DEPENDENCY_SPEC.md` |
| 样式 | Tailwind CSS v4，唯一入口 `src/index.css`，`@source "../packages/*/src"` | `TAILWIND_CSS_INTEGRATION_SPEC.md`、`THEME_DARKMODE_SPEC.md` |
| 路由 | 自研 hash 路由（`pc-core/utils/pageRoutes` + `src/bootstrap/routes.ts`） | 无需引入路由库即可满足三段 surface |
| 运行时配置 | `etc/browser/runtime-env.<profileId>.json` → `/runtime-env.js` → `globalThis.SDKWORK_RUNTIME_ENV` | `BROWSER_RUNTIME_ENV_SPEC.md` §2-§4、`APP_RUNTIME_ENV_SPEC.md` §6 |
| 打包 | 单一 runtime-configurable 浏览器 zip 产物（dual profile） | `APP_MANIFEST_SPEC.md`、`GITHUB_WORKFLOW_SPEC.md` |

## 3. System Boundaries And Modules

| 层 | 位置 | 职责 | 禁止 |
| --- | --- | --- | --- |
| 引导 | `src/bootstrap/*`、`src/main.tsx` | 环境解析、SDK 端口组装、IAM 端口、路由元数据 | 业务页面、业务服务 |
| 核心 | `pc-core` | SDK 客户端端口、IAM 运行时、TokenManager、宿主适配器契约、路由/偏好/OEM 工具 | 业务页面、backend SDK 包装 |
| 公共 | `pc-commons` | 无领域含义的组件、hooks、i18n 片段、二维码与星空工具 | 业务服务、路由归属 |
| 应用壳 | `pc-shell` | 布局、Header/Footer、全局搜索、下载流程、AuthGate 接线 | console/admin 路由、业务服务 |
| 应用能力 | `pc-capabilities` / `pc-workbench` / `pc-marketplace` / `pc-postman` | 用户页面、搜索贡献者、服务 | console/admin 页面 |
| 用户控制台 | `pc-console-*` | 控制台 SDK 提供者、权限提示、工作区页面 | admin 资源、内部运营功能 |
| 内部后台 | `pc-admin-*` | `backend-admin` 边界：`/backend/v3/api`、运营上下文、路由守卫 | 用户登录 UI、app-api 会话创建 |

依赖方向（`APP_PC_ARCHITECTURE_SPEC.md` §6）：

```text
pc-core, pc-commons
  -> pc-shell, pc-console-*, pc-admin-*
  -> app / console / admin 能力包
  -> 根 src 组装
```

`pc-core` 与 `pc-commons` 不依赖任何能力包；非 admin 包不导入 admin 包，也不引用 `/backend/v3/api`
（由 `scripts/verify-pc-architecture.mjs` 强制）。

## 4. Directory And Package Layout

```text
apps/sdkwork-birdcoder2-portal-pc/
  .sdkwork/           应用根工作区元数据
  etc/                作者态部署投影
    sdkwork.deployment.config.json
    browser/runtime-env.<profileId>.json              ×10
  public/             静态资源（favicon、assets/）；runtime-env.json 由构建生成
  scripts/            verify-pc-architecture.mjs（应用根架构门禁）
  sdks/               SDK 工作区元数据（generator-owned）
  specs/              应用根契约：birdcoder-pc-architecture / tablet-adaptation
  src/
    main.tsx          React 根挂载
    App.tsx           组装边界
    AuthGate.tsx      会话门禁
    index.css         Tailwind 唯一样式入口
    vite-env.d.ts     SDKWORK_RUNTIME_ENV 桥接类型
    bootstrap/        environment / sdkClients / iamRuntime / runtime / routes
  packages/           16 个 workspace 包（core / commons / shell / 能力 / console / admin / 宿主适配器）
                     每个包自带 specs/component.spec.json + specs/README.md
  tests/              引导层与包边界测试（vitest）
  index.html          先加载 /runtime-env.js，再加载 /src/main.tsx
  vite.config.ts / vitest.config.ts / tsconfig.json
```

仓库根没有 `src/`、`packages/`、`config/`；这些是架构局部目录（`SDKWORK_WORKSPACE_SPEC.md` §1.1）。

## 5. API, SDK, And Data Ownership

- 数据所有权在**后端**。本仓库不持有持久化状态，不定义 OpenAPI 契约。
- 前端消费 app-api `/app/v3/api`。`src/bootstrap/sdkClients.ts` 与 `pc-core` 的 SDK 端口是唯一入口；
  UI 包只依赖端口。当前端口返回本地 mock 数据，生成的 app SDK 客户端替换该实现即可接入真实 API。
- `pc-admin-core` 是唯一的 `backend-admin` 边界（`/backend/v3/api`），路由守卫默认拒绝。
- `int64` 标识在整条链路上保持字符串（`API_SPEC.md` §13.6）。
- 认证：appbase IAM 提供登录与会话；引导层负责一个全局 TokenManager 绑定到 SDK 端口。

### 5.1 Module specs and composition

每个 workspace 包拥有自己的 `specs/component.spec.json` 与 `specs/README.md`（`COMPONENT_SPEC.md`）：
`component` 声明包身份与层角色，`contracts` 声明 `publicExports`、`providedPorts`、
`requiredPorts`、`sdkDependencies` 与 `layerRole`，`canonicalSpecs` 只链接全局规范而不复制其正文。

三个 core 包（`pc-core`、`pc-console-core`、`pc-admin-core`）额外暴露规范要求的子路径导出：
`./sdk`（HTTP 边界）、`./modules`（模块注册表）、`./host`（宿主契约）、`./session`（会话/令牌）、
`./composition`（依赖方向声明）。app/console 能力包只依赖这些入口与 `providedPorts`，
不跨包导入 `src/**`。

当前渲染器的 app-api 端口仍返回本地 mock 数据，因此 core 组件契约声明
`composition.consumerIntegrationsExempt = true`；接入生成的 app SDK 后必须移除该豁免
并补 `contracts.sdkDependencies`。

## 6. Security, Privacy, And Observability

- `etc/` 中不含密钥、token、数据库 URL 或私有端点；cloud 载体只放公开 API 边缘域名。
- `public/runtime-env.json` 与 `.env.*` 派生文件均被 gitignore，避免部署时文档污染开发服务器。
- 构建产物 `dist/` 被 gitignore；发布走标准产物流水线与校验和策略。
- 诊断日志只写非敏感信息；不记录 token、请求体凭据。

## 7. Deployment And Runtime Topology

| 部署形态 | 浏览器 SDK 基地址 | 说明 |
| --- | --- | --- |
| `standalone` | 同源根 `/` | 门户与 application API 由同一入口提供 |
| `cloud` | `https://api<lifecycleSuffix>.sdkwork.com` | 跨域访问已部署的平台 API 边缘 |

拓扑由 `specs/topology.spec.json` 声明（`archetype = application-client-root`，仅声明
`platform.api-gateway`），仓库级边缘在 `etc/sdkwork.deployment.config.json` 的
`environments.<env>.cloudApiBaseUrl` 中给出。

构建输出 `dist/<deployment-profile>/<envAlias>/`，裸 `dist/` 永远不是发布目标。开发服务器固定在
`127.0.0.1:5192`（standalone.development）；运行文档由 serve-only 中间件提供，不写磁盘。

## 8. Architecture Decision Index

尚无正式 ADR。已隐含的决策：

| 决策 | 理由 | 记录位置 |
| --- | --- | --- |
| `runtime.family = web`，产物为静态 bundle | 需求明确只要纯前端 | 本文件 §1、`agent.app.config.json` |
| 单一 runtime-configurable 双 profile 产物 | 同一产物服务 standalone 与 cloud，减少发布矩阵 | `agent.app.config.json`、`agent.workflow.json` |
| 默认部署形态 `standalone` | 本地可独立运行；`cloud` 作为第二形态 | `etc/sdkwork.deployment.config.json` |
| 运行时配置经 `SDKWORK_RUNTIME_ENV` 桥接 | 与共享 SDK 解析器同一契约，避免构建期注入 | `BROWSER_RUNTIME_ENV_SPEC.md` §4 |
| 根 `package.json` 依赖 `@sdkwork/sdk-common` | 相对基地址解析与运行时环境桥接由该基础库提供 | `BROWSER_RUNTIME_ENV_SPEC.md` §4-5 |
| 保留桌面宿主包与 `config/` 旧载体 | 所有者要求对齐期间不删除既有内容 | 应用根 `AGENTS.md` § Known Alignment Debt |
| 每个包声明 `component.spec.json` 与 core 子路径导出 | 组合式架构要求包契约与稳定入口，而不是跨包 `src` 引用 | 本文件 §5.1、各包 `specs/` |

## 9. Verification

```bash
pnpm check        # 15 道门禁：目录、AGENTS×2、docs、清单×2、etc、运行时配置、别名、脚本、dist、宿主、架构、三个托管块
pnpm typecheck    # app 根 tsc
pnpm test         # vitest（15 文件 / 84 测试）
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
| 原生宿主 | `check-client-host-packages.mjs --root apps/...` |
| 应用根架构 | `apps/.../scripts/verify-pc-architecture.mjs --root apps/...`（16 包，0 违规） |

工作区级组合审计（不在 15 道仓库门禁内，用于跨仓库对齐盘点）：

```bash
node ../sdkwork-specs/tools/verify-repo.mjs --root .
node ../sdkwork-specs/tools/check-workspace-member-protocol.mjs --root .
node ../sdkwork-specs/tools/check-dependency-list-completeness.mjs --root .
```

现状：`check-workspace-member-protocol` 与 `check-dependency-list-completeness` 通过；
`verify-repo` 仍报 14 项，全部来自两处已记录偏差 —— 嵌套的
`apps/sdkwork-birdcoder2-portal-pc/pnpm-workspace.yaml`（2 项，需删除才能消除）与 12 个
扁平 `i18n/*Translations.ts` 文件（需按 `<locale>/<domain>/<capability>/<fragment>` 重构）。
