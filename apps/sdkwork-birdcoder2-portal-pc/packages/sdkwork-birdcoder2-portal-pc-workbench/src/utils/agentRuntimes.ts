import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export type AgentRuntimeId =
  | 'birdcoder'
  | 'codex'
  | 'claude-code'
  | 'opencode'
  | 'custom-a2a';

export type AgentLaneStatus = 'running' | 'review_ready' | 'merged';

export interface AgentRuntimeSpec {
  id: AgentRuntimeId;
  shortName: string;
  configFiles: string[];
  cliCommand: string;
  defaultModel: string;
  protocolBadge: string;
  localized: Record<
    SupportedLocale,
    {
      name: string;
      tagline: string;
      description: string;
      alignmentHighlights: string[];
      capabilities: {
        contextMemory: string;
        sandboxApproval: string;
        mcpAndHooks: string;
        headlessCi: string;
        subagentSwarm: string;
        modelRouting: string;
      };
    }
  >;
}

export interface ParallelAgentLane {
  id: string;
  runtimeId: AgentRuntimeId;
  worktree: string;
  branch: string;
  repo: string;
  model: string;
  configLoaded: string;
  status: AgentLaneStatus;
  additions: number;
  deletions: number;
  duration: string;
  prompt: string;
  outputSummary: Record<SupportedLocale, string>;
  traceSteps: {
    phase: string;
    command: string;
    result: string;
    localizedPhase?: Record<SupportedLocale, string>;
    localizedResult?: Record<SupportedLocale, string>;
  }[];
  diffPreview: {
    file: string;
    lines: { type: 'context' | 'add' | 'remove'; text: string }[];
  };
}

export interface MultiAgentSectionCopy {
  kicker: string;
  headline: string;
  subhead: string;
  orchestratorTitle: string;
  orchestratorSubtitle: string;
  selectRuntimesLabel: string;
  promptLabel: string;
  promptPlaceholder: string;
  dispatchBtn: string;
  dispatchError: string;
  presetLabel: string;
  presets: { id: string; label: string; prompt: string }[];
  filterAll: string;
  filterRunning: string;
  filterReview: string;
  filterMerged: string;
  statusLabels: Record<AgentLaneStatus, string>;
  actionAdvanceToReview: string;
  actionApproveMerge: string;
  actionMergedDone: string;
  inspectTraceHeading: string;
  inspectDiffHeading: string;
  configLoadedLabel: string;
  modelRoutedLabel: string;
  parityTitle: string;
  paritySubtitle: string;
  parityBadgeLabel: string;
  dropInCliLabel: string;
  configFilesLabel: string;
  alignmentAxes: {
    key:
      | 'contextMemory'
      | 'sandboxApproval'
      | 'mcpAndHooks'
      | 'headlessCi'
      | 'subagentSwarm'
      | 'modelRouting';
    label: string;
  }[];
  ideRuntimeLabel: string;
  ideMultiLabel: string;
  worktreesUnit: string;
  runningLiveLabel: string;
}

export const AGENT_RUNTIME_SPECS: AgentRuntimeSpec[] = [
  {
    id: 'birdcoder',
    shortName: 'Birdcoder',
    configFiles: ['AGENTS.md', 'CLAUDE.md', 'opencode.json', 'SKILL.md'],
    cliCommand: 'birdcoder run --parallel codex,claude-code,opencode',
    defaultModel: 'DeepSeek-V4.1 · Multi-Model Router',
    protocolBadge: 'Unified Swarm + Worktree',
    localized: {
      'zh-CN': {
        name: 'Birdcoder 原生多 Agent 引擎',
        tagline: '统一编排 Codex、Claude Code 与 OpenCode 并行协同',
        description:
          '原生融合多种编程智能体运行时协议，单条指令即可在多个独立 Git Worktree 中并发调度不同内核的 Agent，并通过统一时间线任务树与 Diff 仲裁器对比择优合并。',
        alignmentHighlights: [
          '自动聚合识别 AGENTS.md、CLAUDE.md、opencode.json 与 SKILL.md，无需重复配置项目记忆',
          '同一需求并发派发给多个异构 Agent 横向竞技或分工协作，零分支冲突',
          '内建沙箱权限策略、任务树（Task Tree）追踪与桌面/云端/移动端无缝交接',
        ],
        capabilities: {
          contextMemory: '自动合并读取 AGENTS.md + CLAUDE.md + opencode.json',
          sandboxApproval: 'OS 级 Worktree 沙箱 + 策略审批门禁',
          mcpAndHooks: '统一 MCP (stdio/SSE/HTTP) + SKILL.md + Lifecycle Hooks',
          headlessCi: 'birdcoder exec --json 流式输出与确定性退出码',
          subagentSwarm: '原生多 Agent 并发任务树（Frontend / Backend / QA 分工）',
          modelRouting: '60+ 国际与国产模型动态路由（BYOK / 云厂商 / Ollama）',
        },
      },
      en: {
        name: 'Birdcoder Unified Orchestrator',
        tagline: 'Orchestrate Codex, Claude Code, and OpenCode concurrently',
        description:
          'Unifies heterogeneous coding agent runtimes behind one workspace. Dispatch a single prompt across multiple runtime engines in isolated Git worktrees, track progress in one Task Tree, and merge the strongest verified diff.',
        alignmentHighlights: [
          'Auto-loads AGENTS.md, CLAUDE.md, opencode.json, and SKILL.md simultaneously with zero translation',
          'Run heterogeneous agents side by side on the same feature or split frontend, backend, and tests across lanes',
          'Shared OS sandbox boundaries, Timeline Task Tree, and seamless Desktop, Cloud, and Mobile handoff',
        ],
        capabilities: {
          contextMemory: 'Unified loader for AGENTS.md + CLAUDE.md + opencode.json',
          sandboxApproval: 'OS-enforced Git worktree sandbox & unified approval policy',
          mcpAndHooks: 'Shared MCP (stdio/SSE/HTTP), SKILL.md & lifecycle hooks',
          headlessCi: 'birdcoder exec --json structured event stream in CI/CD',
          subagentSwarm: 'Native multi-runtime task tree with parallel diff arbitration',
          modelRouting: '60+ global & China cloud models, BYOK, and local vLLM/Ollama',
        },
      },
      ja: {
        name: 'Birdcoder 統合オーケストレーター',
        tagline: 'Codex・Claude Code・OpenCode を並列協調実行',
        description:
          '異なるエージェントランタイムを単一ワークスペースに統合。隔離された Git Worktree で複数ランタイムを同時実行し、タスクツリーと差分比較で最適なパッチを採用できます。',
        alignmentHighlights: [
          'AGENTS.md / CLAUDE.md / opencode.json / SKILL.md を自動統合読み込み',
          '同一課題の競合ベンチやフロント・バックエンド分担を並列実行',
          '統一サンドボックス権限とデスクトップ・クラウド・モバイル同期',
        ],
        capabilities: {
          contextMemory: 'AGENTS.md + CLAUDE.md + opencode.json を自動統合',
          sandboxApproval: 'OS レベル Worktree サンドボックス＆承認ポリシー',
          mcpAndHooks: '共通 MCP (stdio/SSE/HTTP)・SKILL.md・Hooks 対応',
          headlessCi: 'birdcoder exec --json 構造化 CI ストリーム出力',
          subagentSwarm: '異種ランタイム並列タスクツリー＆差分比較',
          modelRouting: '60+ グローバル＆クラウドモデル・ローカル Ollama/vLLM',
        },
      },
      es: {
        name: 'Orquestador Unificado Birdcoder',
        tagline: 'Ejecuta Codex, Claude Code y OpenCode en paralelo',
        description:
          'Unifica múltiples runtimes de agentes en un solo espacio de trabajo. Lanza tareas simultáneas en worktrees Git aislados y compara diffs verificados antes de fusionar.',
        alignmentHighlights: [
          'Carga automática de AGENTS.md, CLAUDE.md, opencode.json y SKILL.md sin migración',
          'Ejecución paralela competitiva o dividida por capas sin conflictos de ramas',
          'Sandbox compartido, árbol de tareas unificado y sincronización móvil/cloud',
        ],
        capabilities: {
          contextMemory: 'Cargador unificado de AGENTS.md + CLAUDE.md + opencode.json',
          sandboxApproval: 'Sandbox OS por worktree Git y política de aprobación única',
          mcpAndHooks: 'MCP compartido (stdio/SSE/HTTP), SKILL.md y hooks',
          headlessCi: 'birdcoder exec --json con salida estructurada para CI/CD',
          subagentSwarm: 'Árbol multi-agente heterogéneo con arbitraje de diffs',
          modelRouting: '60+ modelos globales y cloud, BYOK y vLLM/Ollama local',
        },
      },
    },
  },
  {
    id: 'codex',
    shortName: 'Codex',
    configFiles: ['AGENTS.md', '~/.codex/config.toml'],
    cliCommand: 'birdcoder --runtime codex exec --sandbox workspace-write',
    defaultModel: 'OpenAI: GPT-5 · o3 Reasoning',
    protocolBadge: 'Codex Parity',
    localized: {
      'zh-CN': {
        name: 'Codex 兼容运行时',
        tagline: '完整对齐 OpenAI Codex CLI 与 App 工程协议',
        description:
          '100% 兼容 Codex 目录级 AGENTS.md 指令覆盖、config.toml 配置体系、approval-policy 审批流与 codex exec 无头 JSON 事件流，直接复用现有 Codex 工作流并接入 Birdcoder 多模型与时间线可视化。',
        alignmentHighlights: [
          '原生解析全局 ~/.codex/config.toml 与仓库多层级 AGENTS.md 覆盖规则',
          '完整支持 read-only / workspace-write / danger-full-access 沙箱等级与审批策略',
          '兼容 Responses API 工具调用、Codex App Worktree 会话及 @codex PR 审查指令',
        ],
        capabilities: {
          contextMemory: '支持全局与子目录层级 AGENTS.md 继承与实时热加载',
          sandboxApproval: '对齐 approval-policy (on-request/untrusted/never) 与沙箱模式',
          mcpAndHooks: '兼容 config.toml mcp_servers 与 Birdcoder SKILL.md 扩展',
          headlessCi: '完整兼容 codex exec --json / GitHub Actions 无头流水线',
          subagentSwarm: '支持多 Worktree 并行调度及主从任务上下文交接',
          modelRouting: '支持 OpenAI Responses API 及自定义兼容网关映射',
        },
      },
      en: {
        name: 'Codex Runtime Parity',
        tagline: 'Full protocol parity with OpenAI Codex CLI & Desktop App',
        description:
          'Drop-in compatibility with Codex hierarchical AGENTS.md discovery, config.toml profiles, OS sandbox modes, approval policies, and codex exec headless JSON streaming—enhanced with Birdcoder multi-model routing.',
        alignmentHighlights: [
          'Native parser for ~/.codex/config.toml and directory-scoped AGENTS.md overrides',
          'Exact mapping of read-only, workspace-write, and approval-policy security flags',
          'Compatible with Responses API streaming, isolated Git worktrees, and CI workflows',
        ],
        capabilities: {
          contextMemory: 'Hierarchical AGENTS.md discovery across monorepo subdirectories',
          sandboxApproval: 'Full approval-policy & OS sandbox (read-only / workspace-write)',
          mcpAndHooks: 'config.toml mcp_servers + bidirectional SKILL.md bridge',
          headlessCi: 'Drop-in codex exec --json / --full-auto CI compatibility',
          subagentSwarm: 'Parallel Git worktree threads with shared review queue',
          modelRouting: 'OpenAI Responses API + mapped DeepSeek/Qwen/Claude fallbacks',
        },
      },
      ja: {
        name: 'Codex 互換ランタイム',
        tagline: 'OpenAI Codex CLI / App プロトコルと完全互換',
        description:
          '階層型 AGENTS.md、config.toml、approval-policy、codex exec --json ストリーミングに完全対応し、既存の Codex 設定をそのまま Birdcoder 上で並列実行できます。',
        alignmentHighlights: [
          '~/.codex/config.toml とサブディレクトリ別 AGENTS.md をそのまま読み込み',
          'read-only / workspace-write サンドボックスと承認ポリシーを完全再現',
          'Responses API ツール実行と CI/CD ヘッドレス実行に対応',
        ],
        capabilities: {
          contextMemory: 'AGENTS.md の階層継承とサブディレクトリ上書き',
          sandboxApproval: 'approval-policy と OS サンドボックスモード完全互換',
          mcpAndHooks: 'config.toml mcp_servers と SKILL.md 連携',
          headlessCi: 'codex exec --json 形式での CI/CD 出力互換',
          subagentSwarm: '複数 Git Worktree の並列セッション実行',
          modelRouting: 'Responses API および各種互換モデルへの動的ルーティング',
        },
      },
      es: {
        name: 'Runtime Compatible Codex',
        tagline: 'Paridad completa con OpenAI Codex CLI y Desktop App',
        description:
          'Compatibilidad nativa con AGENTS.md jerárquicos, config.toml, políticas de aprobación, sandbox del sistema y codex exec --json, potenciados por el enrutador multimodelo de Birdcoder.',
        alignmentHighlights: [
          'Soporte directo para ~/.codex/config.toml y AGENTS.md por subcarpeta',
          'Mapeo exacto de read-only, workspace-write y approval-policy',
          'Streaming Responses API, worktrees Git y flujos headless en CI',
        ],
        capabilities: {
          contextMemory: 'Descubrimiento jerárquico de AGENTS.md en monorepos',
          sandboxApproval: 'Políticas de aprobación y sandbox OS idénticos a Codex',
          mcpAndHooks: 'mcp_servers de config.toml + puente SKILL.md',
          headlessCi: 'Compatible con codex exec --json para CI/CD',
          subagentSwarm: 'Hilos paralelos en Git worktrees aislados',
          modelRouting: 'Responses API y fallback a modelos Claude/DeepSeek/Qwen',
        },
      },
    },
  },
  {
    id: 'claude-code',
    shortName: 'Claude Code',
    configFiles: ['CLAUDE.md', '.claude/settings.json', '.mcp.json'],
    cliCommand: 'birdcoder --runtime claude -p --output-format stream-json',
    defaultModel: 'Anthropic: Claude 4.5 Sonnet',
    protocolBadge: 'Claude Code Parity',
    localized: {
      'zh-CN': {
        name: 'Claude Code 兼容运行时',
        tagline: '完整对齐 Claude Code 记忆体系、Hooks 与子智能体协作',
        description:
          '原生识别 CLAUDE.md 项目记忆、.claude/commands 自定义斜杠命令、PreToolUse/PostToolUse 钩子、/compact 上下文压缩与 Task/Explore 子智能体派发，直接替代命令行单窗口体验。',
        alignmentHighlights: [
          '自动加载 CLAUDE.md、CLAUDE.local.md 与 .claude/commands/*.md 自定义指令',
          '完整执行 PreToolUse / PostToolUse / Notification 生命周期 Hooks 校验',
          '支持 /compact 上下文压缩、allowedTools 精细授权与并行子智能体调度',
        ],
        capabilities: {
          contextMemory: '原生读取 CLAUDE.md / CLAUDE.local.md 与 @import 文件引用',
          sandboxApproval: '对齐 allowedTools / disallowedTools 细粒度工具白名单与权限模式',
          mcpAndHooks: '支持 .mcp.json (stdio/SSE/HTTP) 及 PreToolUse/PostToolUse Hooks',
          headlessCi: '兼容 claude -p --output-format stream-json 管道输出',
          subagentSwarm: '原生支持 Explore / Plan / Task 子智能体并发委派与结果汇总',
          modelRouting: '支持 Anthropic API、AWS Bedrock、Vertex AI 及国产兼容代理',
        },
      },
      en: {
        name: 'Claude Code Runtime Parity',
        tagline: 'Full parity with CLAUDE.md memory, hooks, slash commands & subagents',
        description:
          'Natively executes CLAUDE.md project memory, .claude/commands slash workflows, PreToolUse/PostToolUse hooks, .mcp.json servers, /compact session controls, and Task/Explore subagents inside Birdcoder worktrees.',
        alignmentHighlights: [
          'Reads CLAUDE.md, CLAUDE.local.md, and .claude/commands/*.md without conversion',
          'Executes PreToolUse & PostToolUse shell hooks with deterministic tool permissions',
          'Supports /compact, /clear, stream-json headless mode, and parallel Task subagents',
        ],
        capabilities: {
          contextMemory: 'CLAUDE.md, CLAUDE.local.md & @file memory imports',
          sandboxApproval: 'allowedTools / disallowedTools & permission prompt parity',
          mcpAndHooks: '.mcp.json (stdio/SSE/HTTP) + PreToolUse/PostToolUse hooks',
          headlessCi: 'claude -p --output-format stream-json CI compatibility',
          subagentSwarm: 'Parallel Explore / Plan / Task subagent delegation',
          modelRouting: 'Anthropic native, AWS Bedrock, Vertex AI & DeepSeek/Qwen endpoints',
        },
      },
      ja: {
        name: 'Claude Code 互換ランタイム',
        tagline: 'CLAUDE.md・Hooks・スラッシュコマンド・サブエージェント完全対応',
        description:
          'CLAUDE.md、.claude/commands、PreToolUse/PostToolUse フック、.mcp.json、/compact、Task サブエージェント委譲をそのまま Birdcoder の並列 Worktree 上で実行します。',
        alignmentHighlights: [
          'CLAUDE.md / CLAUDE.local.md / .claude/commands をそのまま読み込み',
          'PreToolUse・PostToolUse フックと allowedTools 権限制御を完全再現',
          'stream-json ヘッドレス出力および並列サブエージェント委譲に対応',
        ],
        capabilities: {
          contextMemory: 'CLAUDE.md / CLAUDE.local.md と @import 参照',
          sandboxApproval: 'allowedTools によるツール単位の細粒度権限管理',
          mcpAndHooks: '.mcp.json (stdio/SSE/HTTP) と Lifecycle Hooks 実行',
          headlessCi: 'claude -p --output-format stream-json 互換',
          subagentSwarm: 'Explore / Task サブエージェントの並列委譲',
          modelRouting: 'Anthropic・Bedrock・Vertex AI・互換ゲートウェイ接続',
        },
      },
      es: {
        name: 'Runtime Compatible Claude Code',
        tagline: 'Paridad con CLAUDE.md, hooks, comandos y subagentes Task',
        description:
          'Ejecuta de forma nativa memoria CLAUDE.md, comandos .claude/commands, hooks PreToolUse/PostToolUse, servidores .mcp.json, /compact y delegación de subagentes dentro de Birdcoder.',
        alignmentHighlights: [
          'Carga directa de CLAUDE.md, CLAUDE.local.md y comandos personalizados',
          'Soporte para hooks PreToolUse/PostToolUse y reglas allowedTools',
          'Modo headless stream-json y subagentes Explore/Task en paralelo',
        ],
        capabilities: {
          contextMemory: 'CLAUDE.md, CLAUDE.local.md e importaciones @archivo',
          sandboxApproval: 'Control granular con allowedTools y prompts de permiso',
          mcpAndHooks: '.mcp.json (stdio/SSE/HTTP) + hooks PreToolUse/PostToolUse',
          headlessCi: 'Compatible con claude -p --output-format stream-json',
          subagentSwarm: 'Subagentes Explore y Task paralelos en cada worktree',
          modelRouting: 'Anthropic, AWS Bedrock, Vertex AI y pasarelas compatibles',
        },
      },
    },
  },
  {
    id: 'opencode',
    shortName: 'OpenCode',
    configFiles: ['opencode.json', '.opencode/agents/'],
    cliCommand: 'birdcoder --runtime opencode run --agent build',
    defaultModel: 'Qwen3-Coder / Kimi-K2 · OpenCode BYOK',
    protocolBadge: 'OpenCode Parity',
    localized: {
      'zh-CN': {
        name: 'OpenCode 兼容运行时',
        tagline: '完整对齐 OpenCode 开源生态、LSP 感知与双模式智能体',
        description:
          '100% 兼容 opencode.json 配置、build / plan 双智能体切换、.opencode/agents 自定义角色定义、LSP 语言服务器实时诊断回环与 75+ 模型提供商 BYOK 直连。',
        alignmentHighlights: [
          '原生加载 opencode.json 与 .opencode/agents/*.md 自定义 Agent 与权限策略',
          '内建 LSP 语言服务器诊断联动（TS / Rust / Go / Python），编辑后秒级校验类型错误',
          '支持 Plan 只读规划 / Build 工程执行双模式切换与会话 share / attach 接力',
        ],
        capabilities: {
          contextMemory: '读取 opencode.json、AGENTS.md 与 .opencode/agents/*.md 定义',
          sandboxApproval: '对齐 plan（只读方案）与 build（沙箱写入）双智能体权限开关',
          mcpAndHooks: '原生支持 OpenCode mcp 配置与工具格式化扩展插件',
          headlessCi: '兼容 opencode run --format json 非交互式批处理运行',
          subagentSwarm: '支持主 Agent 派发子 Agent 会话及远程 opencode attach 接入',
          modelRouting: '对齐 75+ 模型提供商、通义千问/DeepSeek 与本地 Ollama/vLLM',
        },
      },
      en: {
        name: 'OpenCode Runtime Parity',
        tagline: 'Full parity with opencode.json, LSP diagnostics & build/plan agents',
        description:
          'Compatible with opencode.json schemas, .opencode/agents definitions, build/plan dual modes, live LSP compiler feedback loops, and 75+ BYOK/local model providers—upgraded with parallel GUI worktrees.',
        alignmentHighlights: [
          'Loads opencode.json and .opencode/agents/*.md custom agent personas automatically',
          'Live LSP diagnostic loop (tsserver, rust-analyzer, pyright) feeds compiler errors back',
          'Supports Plan vs. Build agent switching, session attach, and 75+ model providers',
        ],
        capabilities: {
          contextMemory: 'opencode.json + .opencode/agents/*.md custom roles',
          sandboxApproval: 'Plan (read-only) & Build (scoped edit) mode permission parity',
          mcpAndHooks: 'OpenCode MCP config + formatter & custom tool plugins',
          headlessCi: 'opencode run --format json automation parity',
          subagentSwarm: 'Session attach & multi-agent role switching across worktrees',
          modelRouting: '75+ BYOK providers, Alibaba Qwen, DeepSeek & local Ollama/vLLM',
        },
      },
      ja: {
        name: 'OpenCode 互換ランタイム',
        tagline: 'opencode.json・LSP 診断連携・build/plan モード完全対応',
        description:
          'opencode.json、.opencode/agents 定義、build/plan モード切替、LSP コンパイラ診断ループ、75+ モデルプロバイダ BYOK に完全準拠しています。',
        alignmentHighlights: [
          'opencode.json と .opencode/agents/*.md をそのまま自動読み込み',
          'LSP リアルタイム型・構文チェックによる自己修復ループ',
          'Plan / Build モード切替およびローカル Ollama / vLLM 接続対応',
        ],
        capabilities: {
          contextMemory: 'opencode.json と .opencode/agents/*.md 定義',
          sandboxApproval: 'Plan（読取専用）と Build（編集許可）の安全切替',
          mcpAndHooks: 'OpenCode MCP 設定およびカスタムツール互換',
          headlessCi: 'opencode run --format json 自動化互換',
          subagentSwarm: 'セッションアタッチと並列ワークツリー実行',
          modelRouting: '75+ プロバイダ・Qwen・DeepSeek・ローカル Ollama/vLLM',
        },
      },
      es: {
        name: 'Runtime Compatible OpenCode',
        tagline: 'Paridad con opencode.json, LSP en vivo y modos build/plan',
        description:
          'Compatible con opencode.json, roles en .opencode/agents, modos plan/build, bucle de diagnósticos LSP en tiempo real y más de 75 proveedores BYOK o modelos locales.',
        alignmentHighlights: [
          'Carga automática de opencode.json y perfiles .opencode/agents/*.md',
          'Integración LSP en tiempo real (TS, Rust, Python) tras cada edición',
          'Cambio directo entre modos Plan/Build y proveedores locales Ollama/vLLM',
        ],
        capabilities: {
          contextMemory: 'opencode.json + agentes personalizados .opencode/agents',
          sandboxApproval: 'Modos Plan (solo lectura) y Build (escritura controlada)',
          mcpAndHooks: 'Configuración MCP de OpenCode y plugins de herramientas',
          headlessCi: 'Compatible con opencode run --format json',
          subagentSwarm: 'Adjuntar sesiones remotas y trabajo multi-worktree',
          modelRouting: '75+ proveedores BYOK, Qwen, DeepSeek y Ollama/vLLM local',
        },
      },
    },
  },
  {
    id: 'custom-a2a',
    shortName: 'A2A / CLI',
    configFiles: ['agent.json', 'SKILL.md'],
    cliCommand: 'birdcoder --runtime a2a --bridge gemini-cli',
    defaultModel: 'Gemini 2.5 Pro · Custom A2A',
    protocolBadge: 'A2A & CLI Bridge',
    localized: {
      'zh-CN': {
        name: '自定义与 A2A 智能体桥接',
        tagline: '接入 Gemini CLI、Aider 或企业自研 Agent 纳入统一调度',
        description:
          '通过开放的 A2A (Agent-to-Agent) JSON-RPC 协议与 CLI Wrapper，把团队现有脚本智能体或第三方 CLI 封装进 Birdcoder 的 Git Worktree、沙箱网关与代码审查工作流。',
        alignmentHighlights: [
          '通过 agent.json 与标准 stdio/JSON-RPC 协议接入任意 CLI 编程助手',
          '自动继承 Birdcoder 的目录权限隔离、审计日志与敏感信息脱敏代理',
          '允许企业自研专家 Agent 与 Codex / Claude Code / OpenCode 混编流水线',
        ],
        capabilities: {
          contextMemory: '支持 SKILL.md 能力声明与 A2A Agent Card 元数据发现',
          sandboxApproval: '由 Birdcoder 网关统一接管文件系统隔离与出站网络白名单',
          mcpAndHooks: '桥接内部 RPC 工具、私网 GitLab/Jira 与合规审查 MCP',
          headlessCi: '统一包装为确定性退出码与标准化轨迹事件流',
          subagentSwarm: '可作为下游节点嵌入多 Agent 有向无环图编排流程',
          modelRouting: '支持自建私有模型推理集群、华为昇腾与专有云 MaaS',
        },
      },
      en: {
        name: 'Custom & A2A Bridge',
        tagline: 'Wrap Gemini CLI, Aider, or internal agents inside Birdcoder sandboxes',
        description:
          'Connect custom CLI tools or A2A (Agent-to-Agent) JSON-RPC workers into Birdcoder’s Git worktree isolation, unified Timeline trace, and enterprise audit layer.',
        alignmentHighlights: [
          'Standard agent.json card and stdio/JSON-RPC adapter for any external CLI agent',
          'Enforces Birdcoder OS seatbelt sandboxes and zero-secret environment injection',
          'Compose internal enterprise agents alongside Codex, Claude Code, and OpenCode',
        ],
        capabilities: {
          contextMemory: 'SKILL.md skill manifests + A2A Agent Card discovery',
          sandboxApproval: 'OS seatbelt sandboxing & outbound network allowlisting',
          mcpAndHooks: 'Bridges private enterprise MCPs (GitLab, Jira, internal RPC)',
          headlessCi: 'Normalizes arbitrary CLI logs into Birdcoder trace JSON events',
          subagentSwarm: 'Composable as parallel lanes inside heterogeneous swarms',
          modelRouting: 'Private vLLM clusters, Ascend NPU, and dedicated VPC endpoints',
        },
      },
      ja: {
        name: 'カスタム / A2A ブリッジ',
        tagline: 'Gemini CLI・Aider・社内独自エージェントを統合実行',
        description:
          'オープンな A2A プロトコルと CLI ブリッジを通じて、既存の外部ツールや社内エージェントを Birdcoder の Worktree 隔離環境で安全に並列稼働できます。',
        alignmentHighlights: [
          'agent.json と標準 JSON-RPC による外部 CLI のシームレス統合',
          'ファイルシステム保護と監査ログを Birdcoder 側で強制適用',
          'Codex や Claude Code と組み合わせたハイブリッドパイプライン構築',
        ],
        capabilities: {
          contextMemory: 'SKILL.md と A2A Agent Card メタデータ',
          sandboxApproval: 'ゲートウェイ側でのネットワーク・ファイル制御',
          mcpAndHooks: '社内プライベート Git / Jira MCP 連携',
          headlessCi: '任意 CLI 出力の標準トレース変換',
          subagentSwarm: '異種エージェントレーンへの並列組み込み',
          modelRouting: '自社推論クラスタ・専用 VPC エンドポイント対応',
        },
      },
      es: {
        name: 'Puente A2A / CLI Propio',
        tagline: 'Integra Gemini CLI, Aider o agentes internos bajo un sandbox común',
        description:
          'Conecta herramientas CLI externas o workers A2A JSON-RPC dentro de los worktrees aislados, línea temporal y capa de auditoría de Birdcoder.',
        alignmentHighlights: [
          'Adaptador agent.json y stdio/JSON-RPC para cualquier agente externo',
          'Sandbox de red y sistema de archivos aplicado por Birdcoder',
          'Combina agentes internos con Codex, Claude Code y OpenCode en paralelo',
        ],
        capabilities: {
          contextMemory: 'SKILL.md + descubrimiento mediante A2A Agent Card',
          sandboxApproval: 'Aislamiento del sistema y listas blancas de red',
          mcpAndHooks: 'Puente para servidores MCP internos (GitLab, Jira)',
          headlessCi: 'Normaliza salidas CLI a eventos JSON estándar',
          subagentSwarm: 'Participa como carril paralelo en enjambres mixtos',
          modelRouting: 'Clústeres privados vLLM y endpoints VPC dedicados',
        },
      },
    },
  },
];

export const INITIAL_PARALLEL_LANES: ParallelAgentLane[] = [
  {
    id: 'lane-codex-backend',
    runtimeId: 'codex',
    worktree: 'wt-codex-01',
    branch: 'agent/codex/jwt-rotation',
    repo: 'core/identity-gateway',
    model: 'GPT-5 · o3',
    configLoaded: 'AGENTS.md · config.toml',
    status: 'review_ready',
    additions: 64,
    deletions: 18,
    duration: '1m 42s',
    prompt: 'Implement PKCE S256 verifier & rotating refresh token family revocation',
    outputSummary: {
      'zh-CN': '已基于 AGENTS.md 规范完成 PKCE S256 校验与 Refresh Token 重放吊销，18 项并发安全单测全绿。',
      en: 'Implemented S256 PKCE verification and refresh-token reuse revocation per AGENTS.md; 18/18 tests passing.',
      ja: 'AGENTS.md に準拠し PKCE S256 検証とトークン失効を実装。18 件のテストに合格。',
      es: 'Implementó verificación PKCE S256 y revocación de tokens según AGENTS.md; 18/18 pruebas OK.',
    },
    traceSteps: [
      {
        phase: '01 · Load AGENTS.md',
        command: 'birdcoder --runtime codex --sandbox workspace-write',
        result: 'Loaded 3 directory AGENTS.md rules + approval-policy=on-request',
        localizedPhase: {
          'zh-CN': '01 · 加载 AGENTS.md',
          en: '01 · Load AGENTS.md',
          ja: '01 · AGENTS.md 読込',
          es: '01 · Cargar AGENTS.md',
        },
        localizedResult: {
          'zh-CN': '已加载 3 层目录 AGENTS.md 规范与 approval-policy=on-request',
          en: 'Loaded 3 directory AGENTS.md rules + approval-policy=on-request',
          ja: '3 階層の AGENTS.md ルールと approval-policy=on-request を読込済み',
          es: 'Cargadas 3 reglas AGENTS.md + approval-policy=on-request',
        },
      },
      {
        phase: '02 · Patch Auth Flow',
        command: 'apply_patch packages/auth/src/pkce.ts',
        result: 'Added timingSafeEqual S256 check + token-family invalidation',
        localizedPhase: {
          'zh-CN': '02 · 修改鉴权链路',
          en: '02 · Patch Auth Flow',
          ja: '02 · 認証フロー修正',
          es: '02 · Parchear flujo Auth',
        },
        localizedResult: {
          'zh-CN': '新增 timingSafeEqual S256 校验与令牌家族吊销逻辑',
          en: 'Added timingSafeEqual S256 check + token-family invalidation',
          ja: 'timingSafeEqual S256 検証とトークンファミリー失効を追加',
          es: 'Añadida validación timingSafeEqual S256 e invalidación de familia',
        },
      },
      {
        phase: '03 · Verify Suite',
        command: 'pnpm --filter auth test --run',
        result: '18 / 18 passed in isolated worktree wt-codex-01',
        localizedPhase: {
          'zh-CN': '03 · 运行验证套件',
          en: '03 · Verify Suite',
          ja: '03 · テスト検証',
          es: '03 · Verificar suite',
        },
        localizedResult: {
          'zh-CN': '在隔离工作树 wt-codex-01 中 18 / 18 项测试全部通过',
          en: '18 / 18 passed in isolated worktree wt-codex-01',
          ja: '隔離ワークツリー wt-codex-01 で 18 / 18 件合格',
          es: '18 / 18 superadas en worktree aislado wt-codex-01',
        },
      },
    ],
    diffPreview: {
      file: 'packages/auth/src/pkce.ts',
      lines: [
        { type: 'context', text: 'export function verifyCodeChallenge(verifier: string, expected: string) {' },
        { type: 'remove', text: '  return sha256Base64Url(verifier) === expected;' },
        { type: 'add', text: '  const digest = base64Url(createHash("sha256").update(verifier).digest());' },
        { type: 'add', text: '  return timingSafeEqual(Buffer.from(digest), Buffer.from(expected));' },
        { type: 'context', text: '}' },
      ],
    },
  },
  {
    id: 'lane-claude-frontend',
    runtimeId: 'claude-code',
    worktree: 'wt-claude-02',
    branch: 'agent/claude/tenant-guard',
    repo: 'apps/admin-console',
    model: 'Claude 4.5 Sonnet',
    configLoaded: 'CLAUDE.md · .claude/commands',
    status: 'review_ready',
    additions: 82,
    deletions: 24,
    duration: '1m 58s',
    prompt: 'Refactor multi-tenant switcher & run PreToolUse lint + Playwright checks',
    outputSummary: {
      'zh-CN': '已按 CLAUDE.md 组件规范重构多租户切换弹窗，自动触发 PostToolUse 类型检查与无障碍聚焦回归。',
      en: 'Refactored tenant switcher per CLAUDE.md conventions; PostToolUse typecheck & Playwright focus checks passed.',
      ja: 'CLAUDE.md に沿ってテナント切替 UI を改修し、PostToolUse 型検査と Playwright テストに合格。',
      es: 'Refactorizó selector multi-tenant según CLAUDE.md; PostToolUse y Playwright verificados.',
    },
    traceSteps: [
      {
        phase: '01 · Load CLAUDE.md + Hooks',
        command: 'birdcoder --runtime claude -p --mcp .mcp.json',
        result: 'Mounted CLAUDE.md memory + PreToolUse/PostToolUse hooks',
        localizedPhase: {
          'zh-CN': '01 · 加载 CLAUDE.md + Hooks',
          en: '01 · Load CLAUDE.md + Hooks',
          ja: '01 · CLAUDE.md + Hooks 読込',
          es: '01 · Cargar CLAUDE.md + Hooks',
        },
        localizedResult: {
          'zh-CN': '已挂载 CLAUDE.md 记忆与 PreToolUse/PostToolUse 钩子',
          en: 'Mounted CLAUDE.md memory + PreToolUse/PostToolUse hooks',
          ja: 'CLAUDE.md メモリと PreToolUse/PostToolUse フックをマウント',
          es: 'Memoria CLAUDE.md y hooks PreToolUse/PostToolUse montados',
        },
      },
      {
        phase: '02 · Subagent Explore',
        command: 'Task(Explore): audit TenantSelector & LoginModal',
        result: 'Located missing organizationId preservation on continuation retry',
        localizedPhase: {
          'zh-CN': '02 · 子智能体探索检索',
          en: '02 · Subagent Explore',
          ja: '02 · Explore サブエージェント',
          es: '02 · Subagente Explore',
        },
        localizedResult: {
          'zh-CN': '定位续传重试时遗漏 organizationId 透传的问题',
          en: 'Located missing organizationId preservation on continuation retry',
          ja: '継続リトライ時の organizationId 欠落箇所を特定',
          es: 'Localizada pérdida de organizationId al reintentar continuación',
        },
      },
      {
        phase: '03 · PostToolUse Hook',
        command: 'npm run lint && playwright-cli snapshot',
        result: '0 lint errors · accessible keyboard navigation verified',
        localizedPhase: {
          'zh-CN': '03 · PostToolUse 校验钩子',
          en: '03 · PostToolUse Hook',
          ja: '03 · PostToolUse フック検証',
          es: '03 · Hook PostToolUse',
        },
        localizedResult: {
          'zh-CN': '0 个 Lint 错误 · 已验证无障碍键盘导航聚焦',
          en: '0 lint errors · accessible keyboard navigation verified',
          ja: 'Lint エラー 0 件 · キーボード操作検証完了',
          es: '0 errores de lint · navegación por teclado verificada',
        },
      },
    ],
    diffPreview: {
      file: 'src/components/TenantSwitcherModal.tsx',
      lines: [
        { type: 'context', text: 'const handleConfirmOrg = (option: TenantOption) => {' },
        { type: 'remove', text: '  submitLogin({ continuationToken });' },
        { type: 'add', text: '  if (!option.organizationId) return setError(t.missingOrgId);' },
        { type: 'add', text: '  submitLogin({ continuationToken, organizationId: option.organizationId });' },
        { type: 'context', text: '};' },
      ],
    },
  },
  {
    id: 'lane-opencode-lsp',
    runtimeId: 'opencode',
    worktree: 'wt-opencode-03',
    branch: 'agent/opencode/gateway-routes',
    repo: 'services/cloud-gateway',
    model: 'Qwen3-Coder · DeepSeek V4.1',
    configLoaded: 'opencode.json · LSP active',
    status: 'running',
    additions: 49,
    deletions: 11,
    duration: 'Running',
    prompt: 'Sync OpenAPI 3.1 gateway routes with rust-analyzer & tsserver diagnostics',
    outputSummary: {
      'zh-CN': '已加载 opencode.json 并连接 LSP 诊断，正在核对 Rust 网关路由与 TypeScript SDK 契约一致性。',
      en: 'Loaded opencode.json with live LSP diagnostics; verifying Rust gateway schema against TypeScript SDK types.',
      ja: 'opencode.json と LSP 診断を起動し、Rust ゲートウェイと TS SDK の型整合性を検証中。',
      es: 'Cargó opencode.json con LSP activo; validando contrato entre gateway Rust y SDK TypeScript.',
    },
    traceSteps: [
      {
        phase: '01 · Load opencode.json',
        command: 'birdcoder --runtime opencode --agent build',
        result: 'Connected rust-analyzer & typescript-language-server LSP',
        localizedPhase: {
          'zh-CN': '01 · 加载 opencode.json',
          en: '01 · Load opencode.json',
          ja: '01 · opencode.json 読込',
          es: '01 · Cargar opencode.json',
        },
        localizedResult: {
          'zh-CN': '已连接 rust-analyzer 与 typescript-language-server LSP',
          en: 'Connected rust-analyzer & typescript-language-server LSP',
          ja: 'rust-analyzer と typescript-language-server LSP に接続',
          es: 'Conectado a LSP rust-analyzer y typescript-language-server',
        },
      },
      {
        phase: '02 · Sync Schema & Routes',
        command: 'edit src/contracts/gatewayRoutes.ts',
        result: 'Updated /app/v3/api & /marketplace/v3/api response envelopes',
        localizedPhase: {
          'zh-CN': '02 · 同步契约与路由',
          en: '02 · Sync Schema & Routes',
          ja: '02 · スキーマ・ルート同期',
          es: '02 · Sincronizar esquema y rutas',
        },
        localizedResult: {
          'zh-CN': '已更新 /app/v3/api 与 /marketplace/v3/api 响应体结构',
          en: 'Updated /app/v3/api & /marketplace/v3/api response envelopes',
          ja: '/app/v3/api および /marketplace/v3/api のレスポンス定義を更新',
          es: 'Actualizados los envelopes /app/v3/api y /marketplace/v3/api',
        },
      },
      {
        phase: '03 · LSP Diagnostic Check',
        command: 'lsp.diagnostics(workspace)',
        result: '0 type errors across 14 contract files · running integration smoke...',
        localizedPhase: {
          'zh-CN': '03 · LSP 诊断校验',
          en: '03 · LSP Diagnostic Check',
          ja: '03 · LSP 診断チェック',
          es: '03 · Comprobación LSP',
        },
        localizedResult: {
          'zh-CN': '14 个契约文件 0 类型错误 · 正在执行集成冒烟验证...',
          en: '0 type errors across 14 contract files · running integration smoke...',
          ja: '14 件の契約ファイルで型エラー 0 · 統合スモークテスト実行中...',
          es: '0 errores de tipo en 14 contratos · ejecutando smoke test...',
        },
      },
    ],
    diffPreview: {
      file: 'src/contracts/gatewayRoutes.ts',
      lines: [
        { type: 'context', text: 'export interface LoginContextResponse {' },
        { type: 'context', text: '  continuationToken: string;' },
        { type: 'add', text: '  organizationOptions: Array<{ organizationId: string; displayName: string }>;' },
        { type: 'add', text: '  runtimeMode: "client" | "standalone";' },
        { type: 'context', text: '}' },
      ],
    },
  },
];

export const MULTI_AGENT_UI_COPY: Record<SupportedLocale, MultiAgentSectionCopy> = {
  'zh-CN': {
    kicker: 'Birdcoder 核心特色 · 多智能体协同与协议全对齐',
    headline: '一个工作台，并行驾驭 Codex、Claude Code 与 OpenCode。',
    subhead:
      '告别在多个终端窗口和孤立配置间来回切换。Birdcoder 在隔离的 Git Worktree 中原生兼容主流 Agent 协议，让它们围绕同一代码库并发编写、互相校验、择优合并。',
    orchestratorTitle: '多 Agent 并行编排控制台',
    orchestratorSubtitle: '勾选任意内核组合派发同一任务，实时对比各 Worktree 进度、轨迹与代码 Diff',
    selectRuntimesLabel: '选择参与并行的 Agent 内核',
    promptLabel: '并发研发指令',
    promptPlaceholder: '输入研发任务，同时派发给所选的多个 Agent 并行执行...',
    dispatchBtn: '并发启动多 Agent',
    dispatchError: '请先输入任务描述并至少选择一个 Agent 内核。',
    presetLabel: '快捷演练任务',
    presets: [
      {
        id: 'auth-fix',
        label: '多租户鉴权加固',
        prompt: '重构多租户 JWT 轮换与组织权限校验，并补全集成测试与 OpenAPI 文档',
      },
      {
        id: 'perf-opt',
        label: '慢查询并行调优',
        prompt: '排查仪表盘 N+1 SQL 查询并改造批量聚合接口，验证 P95 延迟低于 35ms',
      },
    ],
    filterAll: '全部通道',
    filterRunning: '运行中',
    filterReview: '待审阅',
    filterMerged: '已合并',
    statusLabels: {
      running: '运行中',
      review_ready: '待审阅',
      merged: '已合并',
    },
    actionAdvanceToReview: '标记测试通过',
    actionApproveMerge: '采纳并合并 Diff',
    actionMergedDone: '已合入主干',
    inspectTraceHeading: '协议执行轨迹',
    inspectDiffHeading: 'Worktree 变更预览',
    configLoadedLabel: '加载配置',
    modelRoutedLabel: '模型路由',
    parityTitle: '主流 Agent 能力完整对齐矩阵',
    paritySubtitle: '无缝承接团队现有的配置、Project Memory、Hooks、MCP 与无头 CI 规范',
    parityBadgeLabel: '完整协议对齐',
    dropInCliLabel: '原生等价启动指令',
    configFilesLabel: '自动识别配置文件',
    alignmentAxes: [
      { key: 'contextMemory', label: '上下文与记忆文件' },
      { key: 'sandboxApproval', label: '沙箱与审批策略' },
      { key: 'mcpAndHooks', label: 'MCP / Skills / Hooks' },
      { key: 'headlessCi', label: '无头 CI 与 JSON 流' },
      { key: 'subagentSwarm', label: '子智能体与多 Worktree' },
      { key: 'modelRouting', label: '模型与私有网关路由' },
    ],
    ideRuntimeLabel: '内核',
    ideMultiLabel: '多 Agent 并行 (3×)',
    worktreesUnit: '个工作树',
    runningLiveLabel: '实时执行中',
  },
  en: {
    kicker: 'Birdcoder Signature Engine · Multi-Agent & Full Protocol Parity',
    headline: 'One workspace to run Codex, Claude Code, and OpenCode in parallel.',
    subhead:
      'Stop juggling separate CLI windows and incompatible config files. Birdcoder aligns natively with every major coding agent protocol and orchestrates them side by side in isolated Git worktrees.',
    orchestratorTitle: 'Parallel Multi-Agent Dispatch Console',
    orchestratorSubtitle: 'Select multiple runtimes, dispatch one prompt concurrently, and inspect each worktree diff & trace',
    selectRuntimesLabel: 'Active Runtimes for Parallel Run',
    promptLabel: 'Shared engineering prompt',
    promptPlaceholder: 'Dispatch one engineering task across selected agent runtimes...',
    dispatchBtn: 'Run Parallel Agents',
    dispatchError: 'Enter a task prompt and select at least one agent runtime.',
    presetLabel: 'Quick scenarios',
    presets: [
      {
        id: 'auth-fix',
        label: 'Harden multi-tenant JWT',
        prompt: 'Harden multi-tenant JWT rotation, add org permission checks, and update OpenAPI docs',
      },
      {
        id: 'perf-opt',
        label: 'Eliminate N+1 queries',
        prompt: 'Profile dashboard SQL latency, batch aggregations, and verify P95 stays under 35ms',
      },
    ],
    filterAll: 'All Lanes',
    filterRunning: 'Running',
    filterReview: 'Review Ready',
    filterMerged: 'Merged',
    statusLabels: {
      running: 'Running',
      review_ready: 'Review Ready',
      merged: 'Merged',
    },
    actionAdvanceToReview: 'Complete Checks',
    actionApproveMerge: 'Approve & Merge Diff',
    actionMergedDone: 'Merged to main',
    inspectTraceHeading: 'Runtime Execution Trace',
    inspectDiffHeading: 'Worktree Diff Preview',
    configLoadedLabel: 'Loaded config',
    modelRoutedLabel: 'Model route',
    parityTitle: 'Codex · Claude Code · OpenCode Full Alignment',
    paritySubtitle: 'Zero migration friction—keep your existing project memory files, hooks, MCP servers, and CI flags',
    parityBadgeLabel: '100% Protocol Aligned',
    dropInCliLabel: 'Drop-in CLI command',
    configFilesLabel: 'Auto-discovered files',
    alignmentAxes: [
      { key: 'contextMemory', label: 'Context & Memory Files' },
      { key: 'sandboxApproval', label: 'Sandbox & Approvals' },
      { key: 'mcpAndHooks', label: 'MCP, Skills & Hooks' },
      { key: 'headlessCi', label: 'Headless CI & JSON' },
      { key: 'subagentSwarm', label: 'Subagents & Worktrees' },
      { key: 'modelRouting', label: 'Models & Private Endpoints' },
    ],
    ideRuntimeLabel: 'Runtime',
    ideMultiLabel: 'Multi-Agent (3×)',
    worktreesUnit: 'worktrees',
    runningLiveLabel: 'Live',
  },
  ja: {
    kicker: 'Birdcoder の特徴 · マルチエージェント並列実行と完全互換',
    headline: 'Codex、Claude Code、OpenCode をひとつの基盤で並列運用。',
    subhead:
      '異なる CLI や設定ファイルを切り替える手間を解消。Birdcoder は各エージェントの記憶ファイル・Hooks・MCP に完全準拠し、隔離された Git Worktree 上で同時実行します。',
    orchestratorTitle: 'マルチエージェント並列実行コンソール',
    orchestratorSubtitle: '複数のランタイムを選択してタスクを同時起動し、トレースと差分を比較できます',
    selectRuntimesLabel: '並列実行するエージェントを選択',
    promptLabel: '共通開発プロンプト',
    promptPlaceholder: '選択した複数エージェントに同時送信するタスクを入力...',
    dispatchBtn: '並列実行を開始',
    dispatchError: 'プロンプトと少なくとも1つのランタイムを指定してください。',
    presetLabel: 'サンプルタスク',
    presets: [
      {
        id: 'auth-fix',
        label: 'マルチテナント認証強化',
        prompt: 'マルチテナント JWT ローテーションと権限検証を実装し OpenAPI を更新',
      },
      {
        id: 'perf-opt',
        label: 'N+1 クエリ最適化',
        prompt: 'ダッシュボードの N+1 SQL を一括取得に改修し P95 35ms 未満を検証',
      },
    ],
    filterAll: 'すべて',
    filterRunning: '実行中',
    filterReview: 'レビュー待ち',
    filterMerged: 'マージ済み',
    statusLabels: {
      running: '実行中',
      review_ready: 'レビュー待ち',
      merged: 'マージ済み',
    },
    actionAdvanceToReview: 'テスト完了にする',
    actionApproveMerge: '差分を承認・マージ',
    actionMergedDone: 'main に統合済み',
    inspectTraceHeading: '実行トレース',
    inspectDiffHeading: 'Worktree 差分プレビュー',
    configLoadedLabel: '読込設定',
    modelRoutedLabel: 'モデル経路',
    parityTitle: 'Codex · Claude Code · OpenCode 完全互換マトリクス',
    paritySubtitle: '既存の AGENTS.md、CLAUDE.md、opencode.json、MCP、CI スクリプトをそのまま利用可能',
    parityBadgeLabel: '完全プロトコル互換',
    dropInCliLabel: '互換 CLI コマンド',
    configFilesLabel: '自動認識ファイル',
    alignmentAxes: [
      { key: 'contextMemory', label: 'メモリ・設定ファイル' },
      { key: 'sandboxApproval', label: 'サンドボックス・承認制御' },
      { key: 'mcpAndHooks', label: 'MCP / Skills / Hooks' },
      { key: 'headlessCi', label: 'ヘッドレス CI / JSON' },
      { key: 'subagentSwarm', label: 'サブエージェント並列性' },
      { key: 'modelRouting', label: 'モデル・ゲートウェイ経路' },
    ],
    ideRuntimeLabel: 'ランタイム',
    ideMultiLabel: 'マルチ Agent (3×)',
    worktreesUnit: 'ワークツリー',
    runningLiveLabel: 'リアルタイム',
  },
  es: {
    kicker: 'Diferencial Birdcoder · Multi-Agente y Paridad de Protocolos',
    headline: 'Un solo entorno para ejecutar Codex, Claude Code y OpenCode en paralelo.',
    subhead:
      'Deja de alternar entre terminales y configuraciones incompatibles. Birdcoder adopta de forma nativa cada protocolo y coordina múltiples agentes en worktrees Git aislados.',
    orchestratorTitle: 'Consola de Ejecución Multi-Agente Paralela',
    orchestratorSubtitle: 'Selecciona varios runtimes, envía un prompt simultáneo y compara trazas y diffs',
    selectRuntimesLabel: 'Runtimes activos para ejecución paralela',
    promptLabel: 'Prompt de ingeniería compartido',
    promptPlaceholder: 'Enviar una tarea simultánea a los runtimes seleccionados...',
    dispatchBtn: 'Ejecutar Agentes en Paralelo',
    dispatchError: 'Escribe un prompt y selecciona al menos un runtime.',
    presetLabel: 'Escenarios rápidos',
    presets: [
      {
        id: 'auth-fix',
        label: 'JWT multi-tenant',
        prompt: 'Reforzar rotación JWT multi-tenant, añadir permisos org y actualizar OpenAPI',
      },
      {
        id: 'perf-opt',
        label: 'Optimizar consultas N+1',
        prompt: 'Eliminar consultas SQL N+1 del panel y verificar P95 por debajo de 35ms',
      },
    ],
    filterAll: 'Todos',
    filterRunning: 'Ejecutando',
    filterReview: 'Listo para revisar',
    filterMerged: 'Fusionado',
    statusLabels: {
      running: 'Ejecutando',
      review_ready: 'Listo para revisar',
      merged: 'Fusionado',
    },
    actionAdvanceToReview: 'Completar pruebas',
    actionApproveMerge: 'Aprobar y fusionar Diff',
    actionMergedDone: 'Fusionado en main',
    inspectTraceHeading: 'Traza de ejecución',
    inspectDiffHeading: 'Vista previa del Diff',
    configLoadedLabel: 'Config cargada',
    modelRoutedLabel: 'Modelo asignado',
    parityTitle: 'Matriz de Paridad: Codex · Claude Code · OpenCode',
    paritySubtitle: 'Mantén tus archivos AGENTS.md, CLAUDE.md, opencode.json, hooks, MCP y pipelines CI sin cambios',
    parityBadgeLabel: 'Paridad 100%',
    dropInCliLabel: 'Comando CLI directo',
    configFilesLabel: 'Archivos detectados',
    alignmentAxes: [
      { key: 'contextMemory', label: 'Archivos de Contexto y Memoria' },
      { key: 'sandboxApproval', label: 'Sandbox y Aprobaciones' },
      { key: 'mcpAndHooks', label: 'MCP, Skills y Hooks' },
      { key: 'headlessCi', label: 'CI Headless y JSON' },
      { key: 'subagentSwarm', label: 'Subagentes y Worktrees' },
      { key: 'modelRouting', label: 'Modelos y Endpoints Privados' },
    ],
    ideRuntimeLabel: 'Runtime',
    ideMultiLabel: 'Multi-Agente (3×)',
    worktreesUnit: 'worktrees',
    runningLiveLabel: 'En vivo',
  },
};

export function getAgentRuntimeSpec(runtimeId: AgentRuntimeId): AgentRuntimeSpec {
  return (
    AGENT_RUNTIME_SPECS.find((spec) => spec.id === runtimeId) ?? AGENT_RUNTIME_SPECS[0]
  );
}

export function filterAgentLanes(
  lanes: ParallelAgentLane[],
  filter: 'all' | AgentLaneStatus,
): ParallelAgentLane[] {
  if (filter === 'all') return lanes;
  return lanes.filter((lane) => lane.status === filter);
}

export function advanceLaneStatus(
  lanes: ParallelAgentLane[],
  laneId: string,
  targetStatus?: AgentLaneStatus,
): ParallelAgentLane[] {
  return lanes.map((lane) => {
    if (lane.id !== laneId) return lane;
    const nextStatus: AgentLaneStatus =
      targetStatus ??
      (lane.status === 'running'
        ? 'review_ready'
        : lane.status === 'review_ready'
        ? 'merged'
        : 'merged');
    return {
      ...lane,
      status: nextStatus,
      duration: nextStatus !== 'running' && lane.duration === 'Running' ? '1m 36s' : lane.duration,
    };
  });
}

export function launchParallelAgentTask(
  existingLanes: ParallelAgentLane[],
  rawPrompt: string,
  runtimeIds: AgentRuntimeId[],
  repo = 'birdcoder/cloud-platform',
  locale: SupportedLocale = 'en',
): ParallelAgentLane[] {
  const prompt = rawPrompt.trim();
  if (!prompt || runtimeIds.length === 0) {
    return existingLanes;
  }

  const uniqueRuntimes = Array.from(new Set(runtimeIds));
  const baseIdx = existingLanes.length + 1;

  const created: ParallelAgentLane[] = uniqueRuntimes.map((runtimeId, offset) => {
    const spec = getAgentRuntimeSpec(runtimeId);
    const num = String(baseIdx + offset).padStart(2, '0');
    const shortSlug = prompt
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 18) || 'task';

    const phase1Localized: Record<SupportedLocale, string> = {
      'zh-CN': `01 · 加载 ${spec.configFiles[0]}`,
      en: `01 · Load ${spec.configFiles[0]}`,
      ja: `01 · ${spec.configFiles[0]} 読込`,
      es: `01 · Cargar ${spec.configFiles[0]}`,
    };
    const result1Localized: Record<SupportedLocale, string> = {
      'zh-CN': `已在隔离 Git Worktree 中初始化 ${spec.shortName} 适配器`,
      en: `Initialized ${spec.shortName} adapter inside isolated Git worktree`,
      ja: `隔離 Git Worktree 内に ${spec.shortName} アダプタを初期化`,
      es: `Adaptador ${spec.shortName} inicializado en worktree aislado`,
    };
    const phase2Localized: Record<SupportedLocale, string> = {
      'zh-CN': '02 · 规划与编码编辑',
      en: '02 · Plan & Edit',
      ja: '02 · 設計と編集',
      es: '02 · Planificar y editar',
    };
    const result2Localized: Record<SupportedLocale, string> = {
      'zh-CN': `已路由至 ${spec.defaultModel} · 正在索引工作区上下文...`,
      en: `Routed to ${spec.defaultModel} · indexing workspace context...`,
      ja: `${spec.defaultModel} へルーティング · ワークスペース解析中...`,
      es: `Enrutado a ${spec.defaultModel} · indexando contexto...`,
    };

    return {
      id: `lane-${runtimeId}-${Date.now()}-${offset}`,
      runtimeId,
      worktree: `wt-${spec.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '')}-${num}`,
      branch: `agent/${runtimeId}/${shortSlug}`,
      repo,
      model: spec.defaultModel,
      configLoaded: spec.configFiles.slice(0, 2).join(' · '),
      status: 'running',
      additions: 28 + offset * 14,
      deletions: 6 + offset * 3,
      duration: 'Running',
      prompt,
      outputSummary: {
        'zh-CN': `已在隔离工作树中以 ${spec.shortName} 内核启动并行执行：「${prompt}」`,
        en: `Dispatched parallel ${spec.shortName} execution in isolated worktree for: "${prompt}"`,
        ja: `隔離 Worktree で ${spec.shortName} ランタイムの並列実行を開始：「${prompt}」`,
        es: `Ejecución paralela con ${spec.shortName} iniciada en worktree aislado: "${prompt}"`,
      },
      traceSteps: [
        {
          phase: phase1Localized[locale],
          command: spec.cliCommand,
          result: result1Localized[locale],
          localizedPhase: phase1Localized,
          localizedResult: result1Localized,
        },
        {
          phase: phase2Localized[locale],
          command: `analyze "${prompt.slice(0, 48)}"`,
          result: result2Localized[locale],
          localizedPhase: phase2Localized,
          localizedResult: result2Localized,
        },
      ],
      diffPreview: {
        file: `src/agents/${runtimeId}Patch.ts`,
        lines: [
          { type: 'context', text: `// Parallel lane orchestrated by Birdcoder (${spec.shortName})` },
          { type: 'add', text: `export const runtimeAdapter = "${runtimeId}";` },
          { type: 'add', text: `export const taskIntent = ${JSON.stringify(prompt.slice(0, 64))};` },
        ],
      },
    };
  });

  return [...created, ...existingLanes];
}
