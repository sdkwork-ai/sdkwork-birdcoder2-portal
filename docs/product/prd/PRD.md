# birdcoder2-portal PRD

Status: draft
Owner: sdkwork-birdcoder2
Application: birdcoder2-portal
Updated: 2026-12-03
Specs: REQUIREMENTS_SPEC.md, DOCUMENTATION_SPEC.md

## Document Map

- Add `PRD-<topic>.md` shards in this directory when the PRD grows beyond one reviewable screen.

## 1. Background And Problem

BirdCoder2 需要一个面向用户的门户前端：用户在其中查看、管理工作区、内容与账户相关资源。
该门户此前没有独立的代码仓库，前后端边界也不清晰。

本仓库只承担**前端**角色。BirdCoder2 的领域数据、权限判定与持久化由已部署的 SDKWork
application API 提供；本仓库不含 Rust 后端，也不含桌面或平板原生宿主。

## 2. Target Users

| 角色 | 目标 |
| --- | --- |
| BirdCoder2 终端用户 | 通过浏览器进入门户，完成日常查看与自助管理操作。 |
| 租户/组织管理者 | 在自己的权限范围内管理所属资源，不接触内部运营后台。 |
| 内部运营人员 | 后续阶段的 `backend-admin` 场景；当前版本不交付。 |

## 3. Goals And Non-Goals

Goals:

- 交付一个可在 PC 浏览器运行的 React + Vite 门户渲染器。
- 通过生成的 TypeScript app SDK 消费 SDKWork app-api，不在前端直连数据库或自建 HTTP 封装。
- 同时支持 `standalone` 与 `cloud` 两种部署形态，覆盖五个生命周期环境。
- 保持 app / console / admin 三个表面的包边界清晰，为后续能力包预留位置。

Non-Goals:

- 不自建后端服务、数据库表或 RPC 契约。
- 不交付 Tauri / Electron / Capacitor 桌面宿主或平板打包。
- 不在本仓库实现 IAM 身份提供方；登录依赖 appbase IAM。

## 4. Scope

首个里程碑（当前）交付标准骨架：

1. 标准仓库与 PC 应用根目录结构。
2. 应用清单、`etc/` 部署投影、十个浏览器运行时配置载体。
3. 薄渲染入口：环境解析、SDK 客户端端口、IAM 运行时端口、AuthGate、路由元数据。
4. 五个包家族骨架：`pc-core`、`pc-commons`、`pc-shell`、`pc-console-core`、`pc-admin-core`。
5. 规范门禁脚本 `pnpm check`。

## 5. User Scenarios

- **进入门户**：用户打开门户 URL，出现在 app 表面；引导层已从运行时文档解析出环境与 app-api 基地址。
- **未登录访问受保护页面**：AuthGate 拦截并提示需要登录；接入 appbase IAM 后改为展示登录入口。
- **切换部署形态**：同一份构建产物在 `standalone` 与 `cloud` 下分别以同源根 `/` 和环境专属
  `api-<lifecycle>.<brand>` 访问 app-api，前端代码无需改动。

## 6. Success Metrics

| 指标 | 目标 |
| --- | --- |
| 规范门禁 | `pnpm check` 全绿（14 道） |
| 类型检查与测试 | `pnpm typecheck`、`pnpm test` 通过 |
| 生产构建 | `pnpm build:pc:prod` 产出 `dist/standalone/prod/` |
| 首屏包体 | 初始 JS gzip 小于 200 kB（骨架阶段约 62 kB） |

## 7. Phases

| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| P0 骨架 | 目录、清单、etc、薄入口、包边界、门禁 | 已完成 |
| P1 SDK 与 IAM | `sdks/` app SDK 工作区、appbase IAM 登录接入 | 待开始 |
| P2 能力包 | `pc-<capability>` 页面、`pc-shell` 布局与导航 | 待开始 |
| P3 控制台与后台 | `pc-console-*`、`pc-admin-*` 表面 | 待规划 |
| P4 发布 | 产物签名、发布说明、上架 | 待规划 |

## 8. Linked Requirements

需求条目登记在 [../requirements/](../requirements/README.md)。当前没有已编号的需求条目；
P0 的约束直接来自 `APP_PC_ARCHITECTURE_SPEC.md` 与 `SDKWORK_WORKSPACE_SPEC.md`。

## 9. Open Questions

1. 门户的首批能力包是什么？（决定 `pc-<capability>` 命名与路由）
2. 是否需要 `pc-console-*` 表面？若需要，租户自助管理的范围是什么？
3. appbase IAM 登录使用 OAuth 重定向还是内嵌表单？
4. 门户对外域名与 `etc/browser/` 中 `applicationPublicHttpUrl` 的归属 brand 是什么？
5. 是否需要国际化？当前界面文案为简体中文，`titleKey` 已按 `I18N_SPEC.md` 预留。
