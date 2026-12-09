import type { SupportedLocale } from '../utils/preferences';

export type MarketCategory =
  | 'all'
  | 'api'
  | 'sdk'
  | 'mcp'
  | 'plugins'
  | 'agent'
  | 'skills';

export type SpecificMarketCategory = Exclude<MarketCategory, 'all'>;

export type InvocationLanguage = 'curl' | 'typescript' | 'python' | 'go';

export interface MarketplaceListing {
  id: string;
  slug: string;
  category: SpecificMarketCategory;
  publisher: string;
  version: string;
  usageMetric: string;
  endpointOrPackage: string;
  httpMethod?: 'POST' | 'GET';
  installCmd: string;
  permissions: string;
  latencySla: string;
  defaultRepo: string;
  defaultPrompt: string;
  supportedLanguages: InvocationLanguage[];
  localized: Record<
    SupportedLocale,
    {
      name: string;
      publisher: string;
      usageMetric: string;
      permissions: string;
      description: string;
      sampleOutcome: string;
    }
  >;
}

export interface ApiParamSpec {
  name: string;
  type: string;
  required: boolean;
  defaultValue: string;
  description: Record<SupportedLocale, string>;
}

export interface ApiReferenceEndpoint {
  id: string;
  method: 'POST' | 'GET';
  path: string;
  scope: string;
  rateLimit: string;
  title: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  params: ApiParamSpec[];
  responseFields: { field: string; type: string; description: Record<SupportedLocale, string> }[];
}

export interface SdkMethodSpec {
  id: string;
  signature: string;
  returnType: string;
  defaultInput: string;
  defaultRepo: string;
  title: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  params: { name: string; type: string; required: boolean; description: Record<SupportedLocale, string> }[];
}

export interface SdkLanguageSpec {
  id: 'typescript' | 'python' | 'go' | 'cli';
  label: string;
  packageName: string;
  version: string;
  installCmd: string;
  initSnippet: string;
  methods: SdkMethodSpec[];
}

export interface MarketplaceUiLocale {
  kicker: string;
  headline: string;
  subhead: string;
  searchPlaceholder: string;
  installedCounter: string;
  activeMarketSummary: string;
  emptyState: string;
  permissionsLabel: string;
  endpointLabel: string;
  selectInvokeBtn: string;
  selectedActiveBtn: string;
  installBtn: string;
  installedBtn: string;
  manifestBtn: string;
  hideManifestBtn: string;
  categories: Record<MarketCategory, string>;
  categoryDescriptions: Record<MarketCategory, string>;
  workbench: {
    title: string;
    subtitle: string;
    targetRepoLabel: string;
    inputPayloadLabel: string;
    clientLanguageLabel: string;
    runCallBtn: string;
    runningBtn: string;
    copyCodeBtn: string;
    copiedBtn: string;
    codeSnippetTab: string;
    responseTab: string;
    traceTab: string;
    statusLabel: string;
    latencyLabel: string;
    traceIdLabel: string;
    readyHint: string;
  };
  apiReference: {
    endpointsHeading: string;
    authLabel: string;
    rateLimitLabel: string;
    paramsHeading: string;
    paramCol: string;
    typeCol: string;
    requiredCol: string;
    descCol: string;
    requiredYes: string;
    requiredNo: string;
    responseSchemaHeading: string;
    tryCallHeading: string;
    runTestBtn: string;
    openMarketBtn: string;
  };
  sdkReference: {
    languagesHeading: string;
    installLabel: string;
    initLabel: string;
    methodsHeading: string;
    paramsHeading: string;
    returnTypeLabel: string;
    liveInvokeHeading: string;
    runMethodBtn: string;
    openMarketBtn: string;
  };
}

export const MARKETPLACE_CATEGORIES: MarketCategory[] = [
  'all',
  'api',
  'sdk',
  'mcp',
  'plugins',
  'agent',
  'skills',
];

export const MARKETPLACE_LISTINGS: MarketplaceListing[] = [
  // 1. API Market
  {
    id: 'api-agent-tasks',
    slug: 'POST /v1/tasks',
    category: 'api',
    publisher: 'Birdcoder Core API',
    version: 'v1.4',
    usageMetric: '1.8M calls/day',
    endpointOrPackage: 'POST https://api.birdcoder.dev/v1/tasks',
    httpMethod: 'POST',
    installCmd: 'curl -X POST https://api.birdcoder.dev/v1/tasks -H "Authorization: Bearer $BIRDCODER_API_KEY"',
    permissions: 'tasks:write · worktree:isolated',
    latencySla: 'p95 140ms ACK',
    defaultRepo: 'acme/billing-service',
    defaultPrompt: 'Add idempotent retry lock for invoice.paid webhooks with unit tests',
    supportedLanguages: ['curl', 'typescript', 'python', 'go'],
    localized: {
      en: {
        name: 'Tasks Execution API',
        publisher: 'Birdcoder Core API',
        usageMetric: '1.8M calls/day',
        permissions: 'tasks:write · worktree:isolated',
        description:
          'Dispatch autonomous multi-file coding tasks into isolated Git worktrees or cloud sandboxes with streaming step telemetry.',
        sampleOutcome: 'Created worktree task with 18/18 passing unit assertions.',
      },
      'zh-CN': {
        name: 'Tasks 任务执行 API',
        publisher: 'Birdcoder 核心接口',
        usageMetric: '180万次/日调用',
        permissions: 'tasks:write · 独立 Worktree 隔离',
        description:
          '通过 REST 接口向隔离 Git Worktree 或云端沙箱派发多文件研发任务，实时返回推理步骤与测试状态。',
        sampleOutcome: '已生成独立 Worktree 补丁并通过 18/18 单元测试校验。',
      },
      ja: {
        name: 'Tasks 実行 API',
        publisher: 'Birdcoder Core API',
        usageMetric: '180万回/日',
        permissions: 'tasks:write · worktree:isolated',
        description:
          '隔離された Git Worktree やクラウドサンドボックスへ複数ファイル編集タスクを投入し、進捗ストリームを取得します。',
        sampleOutcome: 'Worktree タスクを作成し 18/18 ユニットテストに合格しました。',
      },
      es: {
        name: 'API de Ejecución de Tareas',
        publisher: 'Birdcoder Core API',
        usageMetric: '1.8M llamadas/día',
        permissions: 'tasks:write · worktree:aislado',
        description:
          'Envía tareas autónomas multiarchivo a worktrees aislados o sandboxes cloud con telemetría de pasos en vivo.',
        sampleOutcome: 'Tarea creada en worktree con 18/18 pruebas unitarias aprobadas.',
      },
    },
  },
  {
    id: 'api-diff-review',
    slug: 'POST /v1/reviews/diff',
    category: 'api',
    publisher: 'Birdcoder Review API',
    version: 'v1.2',
    usageMetric: '920k calls/day',
    endpointOrPackage: 'POST https://api.birdcoder.dev/v1/reviews/diff',
    httpMethod: 'POST',
    installCmd: 'curl -X POST https://api.birdcoder.dev/v1/reviews/diff -H "Authorization: Bearer $BIRDCODER_API_KEY"',
    permissions: 'reviews:write · diff:read-only',
    latencySla: 'p95 190ms',
    defaultRepo: 'acme/web-platform',
    defaultPrompt: 'Audit PR #491 diff for schema drift, N+1 queries, and race conditions',
    supportedLanguages: ['curl', 'typescript', 'python', 'go'],
    localized: {
      en: {
        name: 'PR Diff Review API',
        publisher: 'Birdcoder Review API',
        usageMetric: '920k calls/day',
        permissions: 'reviews:write · diff:read-only',
        description:
          'Submit unified git diffs or PR URLs to detect concurrency hazards, backward-compatibility breaks, and missing tests.',
        sampleOutcome: 'Detected 0 critical hazards; validated backward compatibility across 6 files.',
      },
      'zh-CN': {
        name: 'Diff 代码审查 API',
        publisher: 'Birdcoder 审查引擎',
        usageMetric: '92万次/日调用',
        permissions: 'reviews:write · 只读 Diff 分析',
        description:
          '提交标准 Unified Diff 或 PR 链接，自动识别并发竞态、接口破坏性变更与缺失测试覆盖。',
        sampleOutcome: '未发现高危并发风险，6 个变更文件均通过向后兼容性核验。',
      },
      ja: {
        name: 'PR 差分レビュー API',
        publisher: 'Birdcoder Review API',
        usageMetric: '92万回/日',
        permissions: 'reviews:write · diff:read-only',
        description:
          'Unified Diff や PR URL を送信し、競合状態・破壊的変更・テスト漏れを自動検出します。',
        sampleOutcome: '重大な競合は 0 件、変更 6 ファイルの後方互換性を確認しました。',
      },
      es: {
        name: 'API de Revisión de Diffs',
        publisher: 'Birdcoder Review API',
        usageMetric: '920k llamadas/día',
        permissions: 'reviews:write · diff:solo-lectura',
        description:
          'Envía diffs unificados o URLs de PR para detectar condiciones de carrera, rupturas de compatibilidad y pruebas faltantes.',
        sampleOutcome: '0 riesgos críticos detectados; compatibilidad validada en 6 archivos.',
      },
    },
  },
  {
    id: 'api-sandbox-exec',
    slug: 'POST /v1/sandboxes/exec',
    category: 'api',
    publisher: 'Birdcoder Cloud Infra',
    version: 'v2.0',
    usageMetric: '640k calls/day',
    endpointOrPackage: 'POST https://api.birdcoder.dev/v1/sandboxes/exec',
    httpMethod: 'POST',
    installCmd: 'curl -X POST https://api.birdcoder.dev/v1/sandboxes/exec -H "Authorization: Bearer $BIRDCODER_API_KEY"',
    permissions: 'sandbox:exec · network:disabled',
    latencySla: 'p95 160ms',
    defaultRepo: 'acme/analytics-api',
    defaultPrompt: 'npm test -- --run tests/queries/summary.test.ts',
    supportedLanguages: ['curl', 'typescript', 'python', 'go'],
    localized: {
      en: {
        name: 'Cloud Sandbox Exec API',
        publisher: 'Birdcoder Cloud Infra',
        usageMetric: '640k calls/day',
        permissions: 'sandbox:exec · zero outbound network',
        description:
          'Execute deterministic test suites, migrations, and build verifications inside zero-network ephemeral Linux containers.',
        sampleOutcome: 'Container exit 0 · 24 passed in 2.4s inside Ubuntu 24.04 sandbox.',
      },
      'zh-CN': {
        name: '云端沙箱执行 API',
        publisher: 'Birdcoder 云端基础设施',
        usageMetric: '64万次/日调用',
        permissions: 'sandbox:exec · 断网隔离容器',
        description:
          '在零外网出站的临时 Linux 容器中安全执行回归测试套件、数据库迁移演练与构建校验。',
        sampleOutcome: '容器退出码 0 · Ubuntu 24.04 沙箱内 24 项用例 2.4s 全部通过。',
      },
      ja: {
        name: 'クラウドサンドボックス実行 API',
        publisher: 'Birdcoder Cloud Infra',
        usageMetric: '64万回/日',
        permissions: 'sandbox:exec · 外部通信遮断',
        description:
          '外部ネットワークを遮断した一時 Linux コンテナ内で、テストやビルド検証を安全かつ再現可能に実行します。',
        sampleOutcome: '終了コード 0 · Ubuntu 24.04 サンドボックスで 24 テスト合格 (2.4s)。',
      },
      es: {
        name: 'API de Sandbox Cloud Exec',
        publisher: 'Birdcoder Cloud Infra',
        usageMetric: '640k llamadas/día',
        permissions: 'sandbox:exec · sin red saliente',
        description:
          'Ejecuta suites de pruebas, migraciones y compilaciones deterministas en contenedores Linux efímeros sin salida a internet.',
        sampleOutcome: 'Código de salida 0 · 24 pruebas superadas en 2.4s en Ubuntu 24.04.',
      },
    },
  },

  // 2. SDK Market
  {
    id: 'sdk-typescript',
    slug: '@birdcoder/sdk',
    category: 'sdk',
    publisher: 'Birdcoder Official SDK',
    version: 'v3.2.0',
    usageMetric: '148k weekly npm',
    endpointOrPackage: 'client.tasks.create({ repo, prompt, effort })',
    installCmd: 'npm install @birdcoder/sdk',
    permissions: 'TypeScript 5.6+ · ESM / Node 20+',
    latencySla: 'Typed Streaming',
    defaultRepo: 'acme/web-platform',
    defaultPrompt: 'Refactor OAuth PKCE handler to enforce single-use refresh token rotation',
    supportedLanguages: ['typescript', 'curl'],
    localized: {
      en: {
        name: '@birdcoder/sdk (TypeScript)',
        publisher: 'Birdcoder Official SDK',
        usageMetric: '148k weekly npm',
        permissions: 'TypeScript 5.6+ · ESM / Edge',
        description:
          'Official zero-dependency TypeScript SDK with typed worktree streams, Zod schemas, and automatic idempotency keys.',
        sampleOutcome: 'Resolved typed TaskRun object with unified diff hunks and check statuses.',
      },
      'zh-CN': {
        name: '@birdcoder/sdk (TypeScript SDK)',
        publisher: 'Birdcoder 官方 SDK',
        usageMetric: '14.8万 周下载量',
        permissions: 'TypeScript 5.6+ · Node / Edge 全支持',
        description:
          '零外部依赖的官方 TypeScript SDK，内置强类型流式任务事件、Worktree Diff 解析与自动幂等锁。',
        sampleOutcome: '返回强类型 TaskRun 对象，包含 Diff 变更块与沙箱检查状态。',
      },
      ja: {
        name: '@birdcoder/sdk (TypeScript)',
        publisher: 'Birdcoder 公式 SDK',
        usageMetric: '14.8万 週間 npm',
        permissions: 'TypeScript 5.6+ · ESM / Node 20+',
        description:
          'ゼロ依存の公式 TypeScript SDK。型付きストリーミング、Worktree 差分取得、自動べき等キーを備えます。',
        sampleOutcome: '型安全な TaskRun と統合テスト結果を取得しました。',
      },
      es: {
        name: '@birdcoder/sdk (TypeScript)',
        publisher: 'Birdcoder Official SDK',
        usageMetric: '148k npm/semana',
        permissions: 'TypeScript 5.6+ · ESM / Edge',
        description:
          'SDK oficial TypeScript sin dependencias con streams tipados, análisis de worktrees y claves de idempotencia.',
        sampleOutcome: 'Devuelve objeto TaskRun tipado con bloques diff y verificaciones.',
      },
    },
  },
  {
    id: 'sdk-python',
    slug: 'birdcoder (PyPI)',
    category: 'sdk',
    publisher: 'Birdcoder Official SDK',
    version: 'v2.9.1',
    usageMetric: '96k weekly PyPI',
    endpointOrPackage: 'client.reviews.analyze(repo=..., pr_number=...)',
    installCmd: 'pip install birdcoder',
    permissions: 'Python 3.10+ · AsyncIO / Pydantic v2',
    latencySla: 'Async Streaming',
    defaultRepo: 'acme/ml-inference-api',
    defaultPrompt: 'Verify backward compatibility on FastAPI pydantic v2 response schemas',
    supportedLanguages: ['python', 'curl'],
    localized: {
      en: {
        name: 'birdcoder Python SDK',
        publisher: 'Birdcoder Official SDK',
        usageMetric: '96k weekly PyPI',
        permissions: 'Python 3.10+ · AsyncIO & Pydantic',
        description:
          'Sync and AsyncIO Python SDK built for backend CI verification, FastAPI tooling, and automated regression sweeps.',
        sampleOutcome: 'Returned ReviewReport(findings=1, confidence=0.96, tests_verified=True).',
      },
      'zh-CN': {
        name: 'birdcoder Python SDK',
        publisher: 'Birdcoder 官方 SDK',
        usageMetric: '9.6万 周下载量',
        permissions: 'Python 3.10+ · AsyncIO / Pydantic v2',
        description:
          '专为后端 CI 校验、FastAPI 服务集成与大规模静态回归巡检打造的同步/异步 Python 客户端。',
        sampleOutcome: '已返回结构化 ReviewReport（置信度 0.96，验证检查全部通过）。',
      },
      ja: {
        name: 'birdcoder Python SDK',
        publisher: 'Birdcoder 公式 SDK',
        usageMetric: '9.6万 週間 PyPI',
        permissions: 'Python 3.10+ · AsyncIO / Pydantic',
        description:
          'CI パイプライン、FastAPI 連携、自動回帰スイープ向けに最適化された同期/非同期 Python クライアント。',
        sampleOutcome: 'ReviewReport(findings=1, confidence=0.96) を取得しました。',
      },
      es: {
        name: 'SDK Python birdcoder',
        publisher: 'Birdcoder Official SDK',
        usageMetric: '96k PyPI/semana',
        permissions: 'Python 3.10+ · AsyncIO y Pydantic',
        description:
          'Cliente síncrono y AsyncIO para pipelines CI, servicios FastAPI y auditorías automáticas de regresión.',
        sampleOutcome: 'Devuelve ReviewReport con hallazgos estructurados y tests verificados.',
      },
    },
  },
  {
    id: 'sdk-go-mobile',
    slug: 'birdcoder-go & Mobile Relay SDK',
    category: 'sdk',
    publisher: 'Birdcoder Systems',
    version: 'v1.7.4',
    usageMetric: '54k downloads/mo',
    endpointOrPackage: 'client.Relay.Dispatch(ctx, &birdcoder.RelayRequest{...})',
    installCmd: 'go get github.com/birdcoder/birdcoder-go',
    permissions: 'Go 1.22+ · Swift / Kotlin bindings',
    latencySla: 'gRPC / HTTP2',
    defaultRepo: 'acme/mobile-ios',
    defaultPrompt: 'Stream sandbox diff summary to mobile biometric approval relay',
    supportedLanguages: ['go', 'typescript'],
    localized: {
      en: {
        name: 'Go & Mobile Relay SDK',
        publisher: 'Birdcoder Systems',
        usageMetric: '54k downloads/mo',
        permissions: 'Go 1.22+ · Mobile Push Relay',
        description:
          'Low-overhead Go module and mobile relay bindings for high-throughput task orchestration and mobile biometric approvals.',
        sampleOutcome: 'Dispatched signed relay payload to paired iOS & Android endpoints.',
      },
      'zh-CN': {
        name: 'Go 与移动端中继 SDK',
        publisher: 'Birdcoder 系统研发组',
        usageMetric: '5.4万 月下载',
        permissions: 'Go 1.22+ · 移动端生物审批中继',
        description:
          '面向高并发后端调度与移动端推送审批的低开销 Go SDK 及 Swift/Kotlin 原生绑定库。',
        sampleOutcome: '已向绑定设备下发加密 Diff 摘要与生物识别审批载荷。',
      },
      ja: {
        name: 'Go & モバイルリレー SDK',
        publisher: 'Birdcoder Systems',
        usageMetric: '5.4万 DL/月',
        permissions: 'Go 1.22+ · モバイル承認リレー',
        description:
          '高スループット基盤とモバイル生体承認向けの軽量 Go SDK および Swift/Kotlin バインディング。',
        sampleOutcome: 'ペアリング済み iOS/Android 端末へ署名付き承認通知を送信しました。',
      },
      es: {
        name: 'SDK Go y Relay Móvil',
        publisher: 'Birdcoder Systems',
        usageMetric: '54k descargas/mes',
        permissions: 'Go 1.22+ · Push Biométrico',
        description:
          'Módulo Go de baja latencia y bindings Swift/Kotlin para orquestación de tareas y aprobaciones móviles.',
        sampleOutcome: 'Payload cifrado enviado a los dispositivos iOS y Android vinculados.',
      },
    },
  },

  // 3. MCP Market
  {
    id: 'mcp-postgres-explain',
    slug: '@birdcoder/postgres-mcp',
    category: 'mcp',
    publisher: 'Birdcoder Data',
    version: 'v1.5.1',
    usageMetric: '28.9k installs',
    endpointOrPackage: 'mcp://postgres-explain/analyze_plan',
    installCmd: 'birdcoder mcp add postgres --read-only',
    permissions: 'EXPLAIN ANALYZE · Schema metadata only',
    latencySla: 'Read-only MCP',
    defaultRepo: 'acme/analytics-api',
    defaultPrompt: 'SELECT project_id, COUNT(*) FROM memberships WHERE project_id = ANY($1) GROUP BY 1',
    supportedLanguages: ['typescript', 'curl'],
    localized: {
      en: {
        name: 'Postgres Explain MCP',
        publisher: 'Birdcoder Data',
        usageMetric: '28.9k installs',
        permissions: 'EXPLAIN ANALYZE · Schema metadata only',
        description:
          'Inspects query execution plans, flags missing composite indexes, and validates Drizzle/Prisma schema diffs.',
        sampleOutcome: 'Plan verified: HashAggregate cost=18.4, zero sequential scans.',
      },
      'zh-CN': {
        name: 'Postgres Explain 性能调优 MCP',
        publisher: 'Birdcoder Data',
        usageMetric: '2.89万次安装',
        permissions: 'EXPLAIN ANALYZE · 仅读取元数据',
        description:
          '自动分析 SQL 执行计划、定位全表扫描与 N+1 查询瓶颈，并安全校验 Drizzle/Prisma 迁移脚本。',
        sampleOutcome: '执行计划验证通过：命中索引扫描，零全表顺序扫描。',
      },
      ja: {
        name: 'Postgres Explain MCP',
        publisher: 'Birdcoder Data',
        usageMetric: '28.9k 導入',
        permissions: 'EXPLAIN ANALYZE · スキーマのみ',
        description:
          'SQL 実行計画とインデックス利用状況を解析し、Drizzle / Prisma マイグレーションの安全性を検査します。',
        sampleOutcome: 'Index Scan 利用を確認。フルスキャンは検出されませんでした。',
      },
      es: {
        name: 'Postgres Explain MCP',
        publisher: 'Birdcoder Data',
        usageMetric: '28.9k instalaciones',
        permissions: 'EXPLAIN ANALYZE · Solo metadatos',
        description:
          'Analiza planes de ejecución SQL, detecta consultas N+1 y valida migraciones Drizzle o Prisma sin exponer datos.',
        sampleOutcome: 'Plan verificado: Index Scan activo con cero escaneos secuenciales.',
      },
    },
  },
  {
    id: 'mcp-figma-tokens',
    slug: '@birdcoder/figma-mcp',
    category: 'mcp',
    publisher: 'Design Systems',
    version: 'v2.1.0',
    usageMetric: '24.1k installs',
    endpointOrPackage: 'mcp://figma-bridge/extract_variables',
    installCmd: 'birdcoder mcp add figma-bridge --scope variables:read',
    permissions: 'Figma Variables · Tailwind v4 tokens',
    latencySla: 'Design Token Sync',
    defaultRepo: 'acme/design-system',
    defaultPrompt: 'Sync semantic Tech Blue color tokens and 8px spacing scale to Tailwind CSS v4',
    supportedLanguages: ['typescript', 'curl'],
    localized: {
      en: {
        name: 'Figma Design-to-Code MCP',
        publisher: 'Design Systems',
        usageMetric: '24.1k installs',
        permissions: 'Figma Variables · Read-only frames',
        description:
          'Connects Birdcoder agents directly to Figma variable collections, auto-layout specs, and React component trees.',
        sampleOutcome: 'Mapped 24 Figma color/spacing tokens into CSS custom properties.',
      },
      'zh-CN': {
        name: 'Figma 设计稿令牌桥接 MCP',
        publisher: 'Design Systems',
        usageMetric: '2.41万次安装',
        permissions: 'Figma Variables · 只读画板规范',
        description:
          '让智能体直接读取 Figma 变量系统、Auto-Layout 间距与语义色彩，高保真输出 Tailwind v4 组件。',
        sampleOutcome: '已提取并映射 24 个科技蓝语义变量与圆角间距规范。',
      },
      ja: {
        name: 'Figma Design-to-Code MCP',
        publisher: 'Design Systems',
        usageMetric: '24.1k 導入',
        permissions: 'Figma Variables · 読み取り専用',
        description:
          'Figma の変数や Auto-Layout 仕様をエージェントへ直接連携し、Tailwind v4 コードへ変換します。',
        sampleOutcome: '24 個のデザイン変数とスペーシング規約を同期しました。',
      },
      es: {
        name: 'Figma Design-to-Code MCP',
        publisher: 'Design Systems',
        usageMetric: '24.1k instalaciones',
        permissions: 'Figma Variables · Solo lectura',
        description:
          'Conecta tus agentes con variables y frames de Figma para generar componentes React y Tailwind v4 precisos.',
        sampleOutcome: '24 tokens de color y espaciado sincronizados correctamente.',
      },
    },
  },
  {
    id: 'mcp-playwright-inspector',
    slug: '@birdcoder/playwright-mcp',
    category: 'mcp',
    publisher: 'Birdcoder QA',
    version: 'v1.9.0',
    usageMetric: '21.7k installs',
    endpointOrPackage: 'mcp://playwright-inspector/verify_layout',
    installCmd: 'birdcoder mcp add playwright --headless',
    permissions: 'Headless Chromium · Localhost only',
    latencySla: 'DOM + Snapshot',
    defaultRepo: 'acme/web-platform',
    defaultPrompt: 'Verify header overflowX=false and capture 1440x900 + 390x844 snapshots',
    supportedLanguages: ['typescript', 'python'],
    localized: {
      en: {
        name: 'Playwright DOM Inspector MCP',
        publisher: 'Birdcoder QA',
        usageMetric: '21.7k installs',
        permissions: 'Headless Chromium · Local sandbox',
        description:
          'Provides real browser DOM accessibility trees, viewport overflow checks, and visual frame verification for agents.',
        sampleOutcome: 'Verified 0 console errors and overflowX=false across desktop & mobile.',
      },
      'zh-CN': {
        name: 'Playwright 浏览器巡检 MCP',
        publisher: 'Birdcoder QA',
        usageMetric: '2.17万次安装',
        permissions: '无头 Chromium · 本地回环限制',
        description:
          '赋予智能体真实浏览器 DOM 快照审查、响应式溢出检测与交互端到端验证能力。',
        sampleOutcome: '桌面与移动端验证完成：0 控制台报错，无横向溢出。',
      },
      ja: {
        name: 'Playwright DOM 検査 MCP',
        publisher: 'Birdcoder QA',
        usageMetric: '21.7k 導入',
        permissions: 'ヘッドレス Chromium · ローカル限定',
        description:
          '実ブラウザのアクセシビリティツリー取得とレスポンシブ崩れ検知を MCP 経由で実行します。',
        sampleOutcome: 'PC/モバイル双方でコンソールエラー 0・横スクロールなしを確認。',
      },
      es: {
        name: 'Playwright DOM Inspector MCP',
        publisher: 'Birdcoder QA',
        usageMetric: '21.7k instalaciones',
        permissions: 'Chromium headless · Sandbox local',
        description:
          'Permite a los agentes inspeccionar accesibilidad DOM real, detectar desbordamientos y validar vistas.',
        sampleOutcome: '0 errores de consola y sin scroll horizontal en escritorio/móvil.',
      },
    },
  },

  // 4. Plugins Market
  {
    id: 'plugin-vscode-ide',
    slug: '@birdcoder/ide-plugin',
    category: 'plugins',
    publisher: 'Birdcoder Official',
    version: 'v4.1.0',
    usageMetric: '86.4k installs',
    endpointOrPackage: 'ext://birdcoder.ide-companion',
    installCmd: 'code --install-extension birdcoder.birdcoder-ide',
    permissions: 'VS Code · Cursor · JetBrains IDEA',
    latencySla: 'Inline Diff Sync',
    defaultRepo: 'acme/design-system',
    defaultPrompt: 'Accept hunk 2 in src/components/Header.tsx and restore focus trap',
    supportedLanguages: ['typescript', 'curl'],
    localized: {
      en: {
        name: 'VS Code, Cursor & JetBrains Plugin',
        publisher: 'Birdcoder Official',
        usageMetric: '86.4k installs',
        permissions: 'Editor AST · Inline Diff Hunks',
        description:
          'Embeds Birdcoder inline diff review, active-tab context capture, and one-click cloud escalation inside your IDE.',
        sampleOutcome: 'Applied hunk-level patch directly into active editor workspace.',
      },
      'zh-CN': {
        name: 'VS Code / Cursor / JetBrains 插件',
        publisher: 'Birdcoder 官方插件',
        usageMetric: '8.64万次安装',
        permissions: '编辑器 AST 上下文 · 行内 Diff 审批',
        description:
          '将 Birdcoder 行内代码块审阅、打开标签页上下文自动注入与一键转交云端无缝嵌入主流 IDE。',
        sampleOutcome: '已在当前编辑器工作区精准合入指定代码块补丁。',
      },
      ja: {
        name: 'VS Code / Cursor / JetBrains プラグイン',
        publisher: 'Birdcoder 公式',
        usageMetric: '8.64万 導入',
        permissions: 'エディタ AST · インライン差分承認',
        description:
          'エディタ内で Birdcoder の差分ハンク承認、アクティブタブ文脈連携、クラウド引き継ぎを直接操作します。',
        sampleOutcome: '対象ファイルの選択ハンクをエディタへ即座に反映しました。',
      },
      es: {
        name: 'Plugin VS Code, Cursor y JetBrains',
        publisher: 'Birdcoder Official',
        usageMetric: '86.4k instalaciones',
        permissions: 'AST del editor · Diff inline',
        description:
          'Integra revisión inline bloque a bloque, contexto automático de pestañas y escalado directo a Birdcoder Cloud.',
        sampleOutcome: 'Parche aplicado limpiamente en el archivo activo del editor.',
      },
    },
  },
  {
    id: 'plugin-github-actions',
    slug: '@birdcoder/ci-action',
    category: 'plugins',
    publisher: 'Birdcoder DevOps',
    version: 'v2.3.0',
    usageMetric: '52.0k repos',
    endpointOrPackage: 'uses: birdcoder/ci-action@v2',
    installCmd: 'birdcoder ci init --provider github-actions',
    permissions: 'GitHub PR Comment · Status Check',
    latencySla: 'Deterministic JSON',
    defaultRepo: 'acme/core-api',
    defaultPrompt: 'Run headless PR check + migration drift detector on pull_request',
    supportedLanguages: ['curl', 'typescript'],
    localized: {
      en: {
        name: 'GitHub Actions PR Gate Plugin',
        publisher: 'Birdcoder DevOps',
        usageMetric: '52.0k repos',
        permissions: 'pull-requests:write · checks:write',
        description:
          'Drop-in CI/CD workflow plugin running headless birdcoder exec checks and posting line-anchored review annotations.',
        sampleOutcome: 'Posted PR check summary: 0 blockers, 100% migration safety pass.',
      },
      'zh-CN': {
        name: 'GitHub Actions CI 门禁插件',
        publisher: 'Birdcoder DevOps',
        usageMetric: '5.2万 仓库接入',
        permissions: 'pull-requests:write · 状态门禁校验',
        description:
          '开箱即用的 CI/CD 流水线插件，自动触发无头检查并在 PR 代码行上精准批注隐患。',
        sampleOutcome: 'CI 检查状态已回写：0 阻塞问题，数据库迁移校验 100% 通过。',
      },
      ja: {
        name: 'GitHub Actions PR ゲートプラグイン',
        publisher: 'Birdcoder DevOps',
        usageMetric: '5.2万 リポジトリ',
        permissions: 'pull-requests:write · checks:write',
        description:
          'PR ごとにヘッドレス birdcoder exec を実行し、行単位のレビュー注釈を自動投稿する CI プラグイン。',
        sampleOutcome: 'PR チェック完了：ブロッカー 0 件、マイグレーション検証合格。',
      },
      es: {
        name: 'Plugin GitHub Actions CI',
        publisher: 'Birdcoder DevOps',
        usageMetric: '52.0k repos',
        permissions: 'pull-requests:write · checks:write',
        description:
          'Plugin de flujo CI/CD que ejecuta birdcoder exec sin cabecera y comenta hallazgos directamente en el PR.',
        sampleOutcome: 'Check publicado: 0 bloqueadores, migración validada al 100%.',
      },
    },
  },
  {
    id: 'plugin-mobile-relay',
    slug: '@birdcoder/mobile-review',
    category: 'plugins',
    publisher: 'Birdcoder Mobile',
    version: 'v1.8.2',
    usageMetric: '31.4k installs',
    endpointOrPackage: 'ext://birdcoder.mobile-push-relay',
    installCmd: 'birdcoder plugin install @birdcoder/mobile-review',
    permissions: 'Encrypted Push · Biometric Sign-off',
    latencySla: '< 180ms Relay',
    defaultRepo: 'acme/storefront',
    defaultPrompt: 'Notify paired iOS/Android client when PR #491 sandbox suite turns green',
    supportedLanguages: ['typescript', 'go'],
    localized: {
      en: {
        name: 'Mobile Push & Biometric Plugin',
        publisher: 'Birdcoder Mobile',
        usageMetric: '31.4k installs',
        permissions: 'Push Relay · Face ID / Passkey',
        description:
          'Bridges cloud test completion alerts and 1-tap biometric PR approvals directly to Birdcoder iOS, Android, and Mini-Programs.',
        sampleOutcome: 'Delivered encrypted review card to paired mobile device.',
      },
      'zh-CN': {
        name: '移动端推送与生物审批插件',
        publisher: 'Birdcoder Mobile',
        usageMetric: '3.14万次安装',
        permissions: '加密消息中继 · 面容/指纹审批',
        description:
          '将云端沙箱测试结果、精简 Diff 卡片与一键指纹/面容合并操作实时桥接至手机端与小程序。',
        sampleOutcome: '已向绑定移动端推送加密 PR 审批卡片。',
      },
      ja: {
        name: 'モバイル通知 & 生体承認プラグイン',
        publisher: 'Birdcoder Mobile',
        usageMetric: '3.14万 導入',
        permissions: '暗号化プッシュ · 生体認証承認',
        description:
          'クラウドテスト完了通知とワンタップ生体 PR 承認を iOS/Android/ミニアプリへ配信します。',
        sampleOutcome: '連携済み端末へ暗号化レビューカードを配信しました。',
      },
      es: {
        name: 'Plugin Push Móvil y Biometría',
        publisher: 'Birdcoder Mobile',
        usageMetric: '31.4k instalaciones',
        permissions: 'Push cifrado · Aprobación biométrica',
        description:
          'Envía alertas de sandbox y tarjetas de aprobación biométrica en 1 toque a iOS, Android y Mini-Apps.',
        sampleOutcome: 'Tarjeta de revisión cifrada entregada al dispositivo vinculado.',
      },
    },
  },

  // 5. Agent Market
  {
    id: 'agent-pr-guardian',
    slug: '@birdcoder/pr-guardian',
    category: 'agent',
    publisher: 'Birdcoder Agents',
    version: 'v2.4.0',
    usageMetric: '42.8k deployments',
    endpointOrPackage: 'agent://birdcoder/pr-guardian',
    installCmd: 'birdcoder agent install @birdcoder/pr-guardian',
    permissions: 'Worktree Read · PR Comment · Zero Push',
    latencySla: 'High Reasoning',
    defaultRepo: 'acme/billing-service',
    defaultPrompt: 'Verify concurrency lock safety and Stripe webhook deduplication across PR diff',
    supportedLanguages: ['typescript', 'python', 'curl'],
    localized: {
      en: {
        name: 'PR Guardian Reviewer Agent',
        publisher: 'Birdcoder Agents',
        usageMetric: '42.8k deployments',
        permissions: 'Worktree Read · Regression Checks',
        description:
          'Autonomous multi-file reviewer specialized in catching migration drift, lockfile conflicts, and race conditions pre-merge.',
        sampleOutcome: 'Inspected 12 modified files; verified atomic lock TTL and error rollback.',
      },
      'zh-CN': {
        name: 'PR Guardian 架构审查智能体',
        publisher: 'Birdcoder 智能体中心',
        usageMetric: '4.28万次部署',
        permissions: '只读 Worktree · 跨文件回归审计',
        description:
          '专注于多文件联合推理的审查智能体，可在代码合并前精准捕获迁移漂移、依赖锁冲突与并发竞争缺陷。',
        sampleOutcome: '已完成 12 个改动文件扫描，确认分布式锁与回滚逻辑完备。',
      },
      ja: {
        name: 'PR Guardian レビューエージェント',
        publisher: 'Birdcoder Agents',
        usageMetric: '4.28万 配備',
        permissions: 'Worktree 読み取り · 回帰監査',
        description:
          'マイグレーション漏れやロックファイル競合、並列実行バグをマージ前に自動検知する自律レビューエージェント。',
        sampleOutcome: '12 ファイルを解析し、排他ロックとロールバックの整合性を確認。',
      },
      es: {
        name: 'Agente PR Guardian',
        publisher: 'Birdcoder Agents',
        usageMetric: '42.8k despliegues',
        permissions: 'Lectura Worktree · Checks de regresión',
        description:
          'Agente revisor autónomo que detecta deriva en migraciones, conflictos de lockfile y condiciones de carrera.',
        sampleOutcome: '12 archivos revisados; bloqueo atómico y rollback verificados.',
      },
    },
  },
  {
    id: 'agent-perf-profiler',
    slug: '@birdcoder/perf-profiler',
    category: 'agent',
    publisher: 'Birdcoder Data & Perf',
    version: 'v1.6.3',
    usageMetric: '22.5k deployments',
    endpointOrPackage: 'agent://birdcoder/perf-profiler',
    installCmd: 'birdcoder agent install @birdcoder/perf-profiler',
    permissions: 'Worktree Sandbox · Benchmark Replay',
    latencySla: 'Medium/High Effort',
    defaultRepo: 'acme/analytics-api',
    defaultPrompt: 'Eliminate sequential COUNT queries in GET /api/workspaces/summary',
    supportedLanguages: ['typescript', 'go', 'curl'],
    localized: {
      en: {
        name: 'Query & Latency Optimizer Agent',
        publisher: 'Birdcoder Data & Perf',
        usageMetric: '22.5k deployments',
        permissions: 'Worktree Sandbox · Replay Profiler',
        description:
          'Traces N+1 query loops, batches CTE aggregations, and validates p95 latency gains in isolated test fixtures.',
        sampleOutcome: 'Batched 42 queries into 1 CTE; simulated p95 dropped 380ms -> 29ms.',
      },
      'zh-CN': {
        name: 'SQL 与接口性能调优智能体',
        publisher: 'Birdcoder 性能实验室',
        usageMetric: '2.25万次部署',
        permissions: '隔离 Worktree · 压测基准回放',
        description:
          '自动定位 N+1 数据库循环查询，将其重构为单次 CTE 聚合，并在沙箱基准库中实测 p95 延迟收敛。',
        sampleOutcome: '已将 42 次串行查询合并为单条 CTE，p95 延迟由 380ms 降至 29ms。',
      },
      ja: {
        name: 'クエリ最適化 & レイテンシ改善エージェント',
        publisher: 'Birdcoder Data & Perf',
        usageMetric: '2.25万 配備',
        permissions: 'Worktree サンドボックス · ベンチマーク再現',
        description:
          'N+1 クエリの特定から CTE 一括集計への書き換え、一時 DB での p95 レイテンシ検証まで自動化します。',
        sampleOutcome: '42 回の連続クエリを 1 つの CTE に統合し p95 を 29ms へ短縮。',
      },
      es: {
        name: 'Agente Optimizador de Consultas',
        publisher: 'Birdcoder Data & Perf',
        usageMetric: '22.5k despliegues',
        permissions: 'Sandbox Worktree · Replay de benchmarks',
        description:
          'Localiza bucles N+1, agrupa consultas en CTE y valida mejoras de latencia p95 en entornos aislados.',
        sampleOutcome: '42 consultas agrupadas en 1 CTE; latencia p95 reducida a 29ms.',
      },
    },
  },
  {
    id: 'agent-mobile-qa',
    slug: '@birdcoder/mobile-qa-agent',
    category: 'agent',
    publisher: 'Mobile Guild',
    version: 'v1.4.0',
    usageMetric: '16.2k deployments',
    endpointOrPackage: 'agent://birdcoder/mobile-qa',
    installCmd: 'birdcoder agent install @birdcoder/mobile-qa',
    permissions: 'iOS Simulator · Android Emulator',
    latencySla: 'Visual Frame Diff',
    defaultRepo: 'acme/mobile-ios',
    defaultPrompt: 'Verify biometric prompt flow and dark mode contrast on iOS 17 simulator',
    supportedLanguages: ['typescript', 'curl'],
    localized: {
      en: {
        name: 'Mobile Simulator QA Agent',
        publisher: 'Mobile Guild',
        usageMetric: '16.2k deployments',
        permissions: 'Simulator CLI · Screenshot Diffing',
        description:
          'Boots headless iOS & Android simulators after code changes, taps critical user journeys, and checks UI layout clipping.',
        sampleOutcome: 'Captured 4 simulator viewports; zero touch-target or contrast failures.',
      },
      'zh-CN': {
        name: '移动端模拟器巡检智能体',
        publisher: 'Mobile Guild',
        usageMetric: '1.62万次部署',
        permissions: 'iOS/Android 模拟器 · UI 截图对比',
        description:
          '代码修改后自动启动无头 iOS 与 Android 仿真器，遍历关键操作路径并检验深浅色模式及触控区合规性。',
        sampleOutcome: '已完成 4 个机型分辨率截图对比，未发现文字截断或溢出。',
      },
      ja: {
        name: 'モバイルシミュレータ QA エージェント',
        publisher: 'Mobile Guild',
        usageMetric: '1.62万 配備',
        permissions: 'Simulator CLI · スクリーンショット比較',
        description:
          'モバイルコード変更後にヘッドレス iOS/Android エミュレータを起動し、主要導線と UI 崩れを検査します。',
        sampleOutcome: '4 画面の検証を完了し、タップ領域・コントラスト基準を満たしました。',
      },
      es: {
        name: 'Agente QA de Simuladores Móviles',
        publisher: 'Mobile Guild',
        usageMetric: '16.2k despliegues',
        permissions: 'Simulator CLI · Diff visual',
        description:
          'Inicia simuladores iOS y Android headless tras editar código móvil y valida flujos táctiles sin recortes.',
        sampleOutcome: '4 vistas verificadas sin fallos de contraste ni solapamientos.',
      },
    },
  },

  // 6. Skills Market
  {
    id: 'skill-owasp-audit',
    slug: '@birdcoder/skill-owasp-guard',
    category: 'skills',
    publisher: 'Birdcoder Security',
    version: 'v3.0.4',
    usageMetric: '38.2k activations',
    endpointOrPackage: 'skill://security/owasp-static-audit',
    installCmd: 'birdcoder skill add @birdcoder/skill-owasp-guard',
    permissions: 'Static AST Scan · Zero Outbound',
    latencySla: 'Policy Playbook',
    defaultRepo: 'acme/identity-gateway',
    defaultPrompt: 'Run strict JWT aud validation and SSRF audit across src/routes/',
    supportedLanguages: ['typescript', 'python', 'curl'],
    localized: {
      en: {
        name: 'OWASP & Auth Hardening Skill',
        publisher: 'Birdcoder Security',
        usageMetric: '38.2k activations',
        permissions: 'Static AST Scan · Auth & Secrets',
        description:
          'Composable SKILL.md playbook enforcing parameterized SQL, PKCE verifier checks, SSRF guards, and secret hygiene.',
        sampleOutcome: 'Applied security playbook: enforced timingSafeEqual & strict aud checks.',
      },
      'zh-CN': {
        name: 'OWASP 与认证加固技能 (SKILL.md)',
        publisher: 'Birdcoder 安全团队',
        usageMetric: '3.82万次激活',
        permissions: '静态 AST 规则 · 零外网依赖',
        description:
          '可组合的 SKILL.md 工程规范技能包，强制智能体执行参数化 SQL、PKCE 校验、SSRF 防护与密钥脱敏。',
        sampleOutcome: '已执行安全规范校验：注入常量时间签名校验与严格受众白名单。',
      },
      ja: {
        name: 'OWASP & 認証強化スキル (SKILL.md)',
        publisher: 'Birdcoder Security',
        usageMetric: '3.82万 適用',
        permissions: '静的 AST ルール · 外部通信なし',
        description:
          'SQLi 対策、PKCE 検証、SSRF 防御、シークレット監査をエージェントへ組み込む再利用可能スキル。',
        sampleOutcome: 'セキュリティ規約を適用：timingSafeEqual と厳格な aud 検証を追加。',
      },
      es: {
        name: 'Skill OWASP y Endurecimiento Auth',
        publisher: 'Birdcoder Security',
        usageMetric: '38.2k activaciones',
        permissions: 'Análisis AST · Reglas de seguridad',
        description:
          'Playbook SKILL.md reutilizable que exige SQL parametrizado, verificación PKCE, protección SSRF e higiene de secretos.',
        sampleOutcome: 'Playbook aplicado: validación estricta aud y comparación constante.',
      },
    },
  },
  {
    id: 'skill-zero-downtime-db',
    slug: '@birdcoder/skill-zero-downtime-ddl',
    category: 'skills',
    publisher: 'Birdcoder Data',
    version: 'v1.5.0',
    usageMetric: '26.4k activations',
    endpointOrPackage: 'skill://database/expand-contract-ddl',
    installCmd: 'birdcoder skill add @birdcoder/skill-zero-downtime-ddl',
    permissions: 'Migration Guard · Lock Timeout',
    latencySla: 'Schema Safety',
    defaultRepo: 'acme/core-api',
    defaultPrompt: 'Split column rename into zero-downtime expand/backfill/contract migrations',
    supportedLanguages: ['typescript', 'python'],
    localized: {
      en: {
        name: 'Zero-Downtime Postgres DDL Skill',
        publisher: 'Birdcoder Data',
        usageMetric: '26.4k activations',
        permissions: 'DDL Lock Check · Expand/Contract',
        description:
          'Guides Birdcoder agents to write non-blocking index creations, lock_timeout guards, and backward-safe migrations.',
        sampleOutcome: 'Generated 2-phase concurrent index + dual-write migration plan.',
      },
      'zh-CN': {
        name: '零停机数据库变更技能 (SKILL.md)',
        publisher: 'Birdcoder 数据工程',
        usageMetric: '2.64万次激活',
        permissions: 'DDL 锁表校验 · 两阶段扩展迁移',
        description:
          '指导智能体自动采用并发索引创建、lock_timeout 保护及向后兼容的平滑字段演进方案。',
        sampleOutcome: '已生成并发索引建立与双写平滑迁移方案，零锁表风险。',
      },
      ja: {
        name: '無停止 Postgres DDL スキル (SKILL.md)',
        publisher: 'Birdcoder Data',
        usageMetric: '2.64万 適用',
        permissions: 'DDL ロック検査 · Expand/Contract',
        description:
          'CONCURRENTLY インデックス作成や lock_timeout 設定を含む無停止マイグレーション手順を強制します。',
        sampleOutcome: '2 段階の無停止インデックス構築・バックフィル計画を生成しました。',
      },
      es: {
        name: 'Skill Migraciones Postgres Sin Corte',
        publisher: 'Birdcoder Data',
        usageMetric: '26.4k activaciones',
        permissions: 'Control de bloqueos DDL',
        description:
          'Asegura índices concurrentes, guardas de lock_timeout y migraciones seguras expand-and-contract.',
        sampleOutcome: 'Plan de migración concurrente en 2 fases generado sin bloqueos.',
      },
    },
  },
  {
    id: 'skill-react-a11y',
    slug: '@birdcoder/skill-ui-accessibility',
    category: 'skills',
    publisher: 'Design Systems',
    version: 'v2.0.2',
    usageMetric: '33.1k activations',
    endpointOrPackage: 'skill://frontend/wcag-focus-tailwind',
    installCmd: 'birdcoder skill add @birdcoder/skill-ui-accessibility',
    permissions: 'WCAG AA · Keyboard Focus Trap',
    latencySla: 'Frontend Audit',
    defaultRepo: 'acme/design-system',
    defaultPrompt: 'Ensure CommandPalette traps Tab focus and passes WCAG AA contrast in Dark Mode',
    supportedLanguages: ['typescript', 'curl'],
    localized: {
      en: {
        name: 'WCAG AA & Tailwind UI Craft Skill',
        publisher: 'Design Systems',
        usageMetric: '33.1k activations',
        permissions: 'ARIA Landmarks · Contrast >= 4.5:1',
        description:
          'Teaches agents responsive typography, keyboard focus restoration, dual-theme contrast pairs, and zero-pill visual discipline.',
        sampleOutcome: 'Verified 14/14 keyboard navigation & WCAG AA contrast assertions.',
      },
      'zh-CN': {
        name: 'WCAG 无障碍与 UI 规范技能 (SKILL.md)',
        publisher: 'Design Systems',
        usageMetric: '3.31万次激活',
        permissions: 'ARIA 语义 · 双主题对比度 >= 4.5:1',
        description:
          '赋能智能体自动落实响应式排版、键盘焦点回归、浅色/深色对比度配对与无边框扁平设计规范。',
        sampleOutcome: '已通过 14/14 键盘焦点循环与 WCAG AA 对比度校验。',
      },
      ja: {
        name: 'WCAG AA & Tailwind UI スキル (SKILL.md)',
        publisher: 'Design Systems',
        usageMetric: '3.31万 適用',
        permissions: 'ARIA ランドマーク · コントラスト 4.5:1+',
        description:
          'キーボードフォーカス復元、ライト/ダーク両対応コントラスト、レスポンシブ設計規約をエージェントへ適用。',
        sampleOutcome: '14/14 のアクセシビリティおよびキーボード操作テストに合格。',
      },
      es: {
        name: 'Skill Accesibilidad WCAG AA y UI',
        publisher: 'Design Systems',
        usageMetric: '33.1k activaciones',
        permissions: 'ARIA · Contraste >= 4.5:1',
        description:
          'Enseña a los agentes restauración de foco, contraste claro/oscuro AA y jerarquía visual limpia sin desbordamientos.',
        sampleOutcome: '14/14 comprobaciones de foco por teclado y contraste aprobadas.',
      },
    },
  },
];

export const API_REFERENCE_ENDPOINTS: ApiReferenceEndpoint[] = [
  {
    id: 'create-task',
    method: 'POST',
    path: '/v1/tasks',
    scope: 'tasks:write',
    rateLimit: '120 req/min',
    title: {
      en: 'Create Agent Task',
      'zh-CN': '创建编程智能体任务',
      ja: 'エージェントタスクを作成',
      es: 'Crear tarea de agente',
    },
    summary: {
      en: 'Queues a multi-file coding task on an isolated Git worktree or remote cloud container and returns a streamable run handle.',
      'zh-CN': '在隔离 Git Worktree 或云端容器中派发多文件研发任务，并返回可订阅流式进度的任务句柄。',
      ja: '隔離された Git Worktree またはクラウドコンテナで複数ファイル編集タスクを起動します。',
      es: 'Inicia una tarea de código multiarchivo en un worktree aislado o contenedor cloud.',
    },
    params: [
      {
        name: 'repo',
        type: 'string',
        required: true,
        defaultValue: 'acme/billing-service',
        description: {
          en: 'Target repository slug (owner/name) or workspace ID.',
          'zh-CN': '目标代码仓库标识（如 owner/name）或工作区 ID。',
          ja: '対象リポジトリ（owner/name）またはワークスペース ID。',
          es: 'Repositorio destino (owner/name) o ID de workspace.',
        },
      },
      {
        name: 'prompt',
        type: 'string',
        required: true,
        defaultValue: 'Add idempotent retry lock for Stripe invoice.paid webhook + unit tests',
        description: {
          en: 'Engineering specification, bug context, or acceptance criteria.',
          'zh-CN': '工程需求描述、故障上下文或验收测试标准。',
          ja: '実装要件、バグ状況、または受け入れ条件。',
          es: 'Especificación de ingeniería, contexto o criterios de aceptación.',
        },
      },
      {
        name: 'effort',
        type: '"low" | "medium" | "high" | "xhigh"',
        required: false,
        defaultValue: 'high',
        description: {
          en: 'Adaptive test-time reasoning depth budget.',
          'zh-CN': '测试时自适应推理深度档位。',
          ja: 'テスト時推論の思考深度レベル。',
          es: 'Nivel de profundidad de razonamiento adaptativo.',
        },
      },
      {
        name: 'sandbox_profile',
        type: '"workspace_write" | "cloud_isolated"',
        required: false,
        defaultValue: 'cloud_isolated',
        description: {
          en: 'Filesystem & network isolation boundary for execution.',
          'zh-CN': '任务运行的文件系统与网络隔离策略。',
          ja: 'ファイルシステムとネットワークの隔離境界。',
          es: 'Política de aislamiento de archivos y red.',
        },
      },
    ],
    responseFields: [
      {
        field: 'task_id',
        type: 'string',
        description: {
          en: 'Unique identifier for polling or SSE log streaming.',
          'zh-CN': '唯一任务 ID，用于状态查询或 SSE 流式订阅。',
          ja: 'ポーリングや SSE 購読に用いる一意のタスク ID。',
          es: 'Identificador único para consulta o streaming SSE.',
        },
      },
      {
        field: 'worktree_branch',
        type: 'string',
        description: {
          en: 'Isolated Git branch created without altering main.',
          'zh-CN': '自动隔离出的 Git 分支名称，零污染主分支。',
          ja: 'main に影響を与えず作成された隔離ブランチ名。',
          es: 'Rama Git aislada creada sin modificar main.',
        },
      },
      {
        field: 'checks_status',
        type: '"running" | "passed" | "review_ready"',
        description: {
          en: 'Deterministic test suite verification state.',
          'zh-CN': '沙箱自动化测试集确定性校验结果。',
          ja: '自動テストスイートの検証ステータス。',
          es: 'Estado de verificación de pruebas deterministas.',
        },
      },
    ],
  },
  {
    id: 'get-task',
    method: 'GET',
    path: '/v1/tasks/{task_id}',
    scope: 'tasks:read',
    rateLimit: '600 req/min',
    title: {
      en: 'Retrieve Task & Unified Diff',
      'zh-CN': '查询任务状态与代码 Diff',
      ja: 'タスク状態と差分を取得',
      es: 'Consultar tarea y diff unificado',
    },
    summary: {
      en: 'Fetches execution trace steps, verified test counts, and clean unified diff hunks for a running or completed task.',
      'zh-CN': '获取运行中或已完成任务的推理轨迹、测试通过数量及结构化 Unified Diff 代码块。',
      ja: '実行中・完了済みタスクのステップログ、テスト合格数、Unified Diff を取得します。',
      es: 'Obtiene pasos de traza, conteo de pruebas y bloques de diff unificado.',
    },
    params: [
      {
        name: 'task_id',
        type: 'string',
        required: true,
        defaultValue: 'tsk_bc_9f41a20e',
        description: {
          en: 'Task identifier returned by POST /v1/tasks.',
          'zh-CN': '由 POST /v1/tasks 返回的任务唯一 ID。',
          ja: 'POST /v1/tasks が返却したタスク ID。',
          es: 'ID de tarea devuelto por POST /v1/tasks.',
        },
      },
      {
        name: 'include_diff',
        type: 'boolean',
        required: false,
        defaultValue: 'true',
        description: {
          en: 'Include file-by-file hunk additions and deletions.',
          'zh-CN': '是否在响应中附带逐文件代码块增删 Diff。',
          ja: 'ファイル単位の追加・削除ハンクをレスポンスに含めるか。',
          es: 'Incluir bloques de adición y eliminación por archivo.',
        },
      },
    ],
    responseFields: [
      {
        field: 'status',
        type: 'string',
        description: {
          en: 'Current lifecycle state (queued, running, review_ready, merged).',
          'zh-CN': '当前任务生命周期状态（排队中 / 运行中 / 待审阅 / 已合并）。',
          ja: '現在のタスクライフサイクル状態。',
          es: 'Estado actual del ciclo de vida de la tarea.',
        },
      },
      {
        field: 'diff_summary',
        type: 'object',
        description: {
          en: 'Changed file paths, line deltas, and passing check ratio.',
          'zh-CN': '涉及变更的文件路径列表、代码行数统计与检查通过率。',
          ja: '変更ファイルパス、行数差分、テスト合格率。',
          es: 'Rutas modificadas, deltas de líneas y ratio de checks.',
        },
      },
    ],
  },
  {
    id: 'review-diff',
    method: 'POST',
    path: '/v1/reviews/diff',
    scope: 'reviews:write',
    rateLimit: '180 req/min',
    title: {
      en: 'Analyze PR Unified Diff',
      'zh-CN': '执行自动化 PR Diff 审查',
      ja: 'PR Unified Diff を解析',
      es: 'Analizar diff de Pull Request',
    },
    summary: {
      en: 'Runs static + semantic verification over a pull request diff to surface regressions, SQL N+1 loops, and concurrency risks.',
      'zh-CN': '对 Pull Request 变更差异执行静态与语义联合审查，精准识别逻辑回归、SQL N+1 与并发隐患。',
      ja: 'PR の差分に対して静的・意味解析を実行し、リグレッションや N+1 クエリを検出します。',
      es: 'Ejecuta análisis estático y semántico sobre diffs para detectar regresiones y riesgos.',
    },
    params: [
      {
        name: 'repo',
        type: 'string',
        required: true,
        defaultValue: 'acme/web-platform',
        description: {
          en: 'Repository context for symbol and dependency resolution.',
          'zh-CN': '用于符号索引与跨文件依赖分析的仓库名称。',
          ja: 'シンボル解決と依存解析に使用するリポジトリ名。',
          es: 'Repositorio para resolver símbolos y dependencias.',
        },
      },
      {
        name: 'prompt',
        type: 'string',
        required: true,
        defaultValue: 'Audit OAuth PKCE migration for backward compatibility and token reuse handling',
        description: {
          en: 'Focus checklist or custom security/architecture rule.',
          'zh-CN': '重点审查规则（如安全合规、数据库迁移、API 兼容性）。',
          ja: '重点チェック項目またはカスタム監査ルール。',
          es: 'Checklist focalizado o regla personalizada de arquitectura.',
        },
      },
    ],
    responseFields: [
      {
        field: 'findings',
        type: 'ReviewFinding[]',
        description: {
          en: 'Line-anchored severity findings with suggested patches.',
          'zh-CN': '精确到代码行号的隐患列表及一键修复建议。',
          ja: '行番号付きの指摘事項と修正パッチ候補。',
          es: 'Hallazgos anclados por línea con parches sugeridos.',
        },
      },
      {
        field: 'merge_readiness',
        type: '"approved" | "changes_requested"',
        description: {
          en: 'Overall automated gate decision.',
          'zh-CN': '自动化代码审查门禁结论（通过 / 需修复）。',
          ja: '自動レビューゲートの最終判定。',
          es: 'Decisión final de puerta automática.',
        },
      },
    ],
  },
  {
    id: 'sandbox-exec',
    method: 'POST',
    path: '/v1/sandboxes/exec',
    scope: 'sandbox:exec',
    rateLimit: '240 req/min',
    title: {
      en: 'Execute Zero-Network Sandbox Command',
      'zh-CN': '在断网沙箱中执行验证命令',
      ja: 'ネットワーク遮断サンドボックス実行',
      es: 'Ejecutar comando en sandbox sin red',
    },
    summary: {
      en: 'Runs unit tests, build pipelines, or migration smoke checks inside an ephemeral Ubuntu 24.04 container.',
      'zh-CN': '在一次性 Ubuntu 24.04 容器内确定性地运行单元测试、构建编译或迁移冒烟验证。',
      ja: '一時的な Ubuntu 24.04 コンテナ内でユニットテストやビルド検証を再現性高く実行します。',
      es: 'Ejecuta tests unitarios, builds o comprobaciones en contenedores Ubuntu 24.04 efímeros.',
    },
    params: [
      {
        name: 'repo',
        type: 'string',
        required: true,
        defaultValue: 'acme/analytics-api',
        description: {
          en: 'Workspace snapshot mounted read-write inside sandbox.',
          'zh-CN': '挂载进隔离容器的工作区代码快照。',
          ja: 'コンテナ内にマウントするワークスペーススナップショット。',
          es: 'Instantánea del workspace montada en el sandbox.',
        },
      },
      {
        name: 'prompt',
        type: 'string',
        required: true,
        defaultValue: 'npx tsx --test src/utils/*.test.ts && npm run build',
        description: {
          en: 'Shell verification command to execute inside container.',
          'zh-CN': '需要在隔离沙箱内部执行的命令行验证脚本。',
          ja: 'コンテナ内で実行する検証シェルコマンド。',
          es: 'Comando shell de verificación dentro del contenedor.',
        },
      },
    ],
    responseFields: [
      {
        field: 'exit_code',
        type: 'number',
        description: {
          en: 'Process exit status (0 indicates verified pass).',
          'zh-CN': '进程退出状态码（0 表示全量校验通过）。',
          ja: 'プロセス終了コード（0 で成功）。',
          es: 'Código de salida del proceso (0 indica éxito).',
        },
      },
      {
        field: 'duration_ms',
        type: 'number',
        description: {
          en: 'Measured wall-clock execution duration inside sandbox.',
          'zh-CN': '沙箱容器内实际耗时（毫秒）。',
          ja: 'サンドボックス内の実測実行時間（ミリ秒）。',
          es: 'Duración real de ejecución dentro del sandbox (ms).',
        },
      },
    ],
  },
];

export const SDK_REFERENCE_PACKAGES: SdkLanguageSpec[] = [
  {
    id: 'typescript',
    label: 'TypeScript / Node.js',
    packageName: '@birdcoder/sdk',
    version: 'v3.2.0',
    installCmd: 'npm install @birdcoder/sdk',
    initSnippet: `import { BirdcoderClient } from '@birdcoder/sdk';

const client = new BirdcoderClient({
  apiKey: process.env.BIRDCODER_API_KEY,
  defaultSandbox: 'cloud_isolated',
});`,
    methods: [
      {
        id: 'ts-tasks-create',
        signature: 'await client.tasks.create(input: CreateTaskParams): Promise<TaskRun>',
        returnType: 'Promise<TaskRun>',
        defaultRepo: 'acme/billing-service',
        defaultInput: 'Add idempotent Redis lock for Stripe invoice.paid webhook handler',
        title: {
          en: 'client.tasks.create()',
          'zh-CN': 'client.tasks.create() 创建任务',
          ja: 'client.tasks.create()',
          es: 'client.tasks.create()',
        },
        summary: {
          en: 'Creates an isolated worktree task and awaits deterministic unit test verification.',
          'zh-CN': '发起独立 Git Worktree 编程任务，并等待沙箱自动化测试通过。',
          ja: '独立 Worktree タスクを作成し、テスト検証の完了を待機します。',
          es: 'Crea una tarea en worktree aislado y espera la verificación de pruebas.',
        },
        params: [
          {
            name: 'repo',
            type: 'string',
            required: true,
            description: {
              en: 'Repository owner/slug.',
              'zh-CN': '仓库路径标识（owner/name）。',
              ja: 'リポジトリ識別子（owner/name）。',
              es: 'Identificador del repositorio.',
            },
          },
          {
            name: 'prompt',
            type: 'string',
            required: true,
            description: {
              en: 'Task prompt & expected checks.',
              'zh-CN': '任务需求说明与验证标准。',
              ja: '実装指示とテスト条件。',
              es: 'Instrucción de tarea y checks.',
            },
          },
          {
            name: 'effort',
            type: "'low' | 'medium' | 'high' | 'xhigh'",
            required: false,
            description: {
              en: 'Test-time reasoning effort.',
              'zh-CN': '推理计算预算等级。',
              ja: '推論深度レベル。',
              es: 'Nivel de esfuerzo de razonamiento.',
            },
          },
        ],
      },
      {
        id: 'ts-reviews-run',
        signature: 'await client.reviews.analyzeDiff(input: ReviewParams): Promise<ReviewReport>',
        returnType: 'Promise<ReviewReport>',
        defaultRepo: 'acme/web-platform',
        defaultInput: 'Check PR #491 checkout idempotency diff for concurrency safety',
        title: {
          en: 'client.reviews.analyzeDiff()',
          'zh-CN': 'client.reviews.analyzeDiff() 代码审查',
          ja: 'client.reviews.analyzeDiff()',
          es: 'client.reviews.analyzeDiff()',
        },
        summary: {
          en: 'Inspects a Git diff or PR for backward compatibility and race hazards.',
          'zh-CN': '分析 PR 代码变更并输出精确到代码行的安全与回归报告。',
          ja: 'Git 差分または PR の後方互換性と競合バグを検証します。',
          es: 'Analiza un diff Git o PR en busca de regresiones o condiciones de carrera.',
        },
        params: [
          {
            name: 'repo',
            type: 'string',
            required: true,
            description: {
              en: 'Repository context.',
              'zh-CN': '所属代码仓库。',
              ja: '対象リポジトリ。',
              es: 'Contexto del repositorio.',
            },
          },
          {
            name: 'prompt',
            type: 'string',
            required: true,
            description: {
              en: 'Audit rules & target scope.',
              'zh-CN': '审查规则与聚焦范围。',
              ja: '監査ルール・対象スコープ。',
              es: 'Reglas de auditoría y alcance.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'python',
    label: 'Python (Async / Sync)',
    packageName: 'birdcoder',
    version: 'v2.9.1',
    installCmd: 'pip install birdcoder',
    initSnippet: `import os
from birdcoder import Birdcoder

client = Birdcoder(api_key=os.environ["BIRDCODER_API_KEY"])`,
    methods: [
      {
        id: 'py-reviews-analyze',
        signature: 'client.reviews.analyze(repo: str, prompt: str) -> ReviewReport',
        returnType: 'ReviewReport (Pydantic v2)',
        defaultRepo: 'acme/ml-inference-api',
        defaultInput: 'Validate FastAPI response schema compatibility and async connection pooling',
        title: {
          en: 'client.reviews.analyze()',
          'zh-CN': 'client.reviews.analyze() 异步审查',
          ja: 'client.reviews.analyze()',
          es: 'client.reviews.analyze()',
        },
        summary: {
          en: 'Returns strongly typed Pydantic findings for Python backend repositories.',
          'zh-CN': '返回 Pydantic 强类型审查报告，无缝接入 pytest 与 CI 流水线。',
          ja: 'Python バックエンド向けに Pydantic 型付きの検証レポートを返します。',
          es: 'Devuelve hallazgos tipados en Pydantic para repositorios Python.',
        },
        params: [
          {
            name: 'repo',
            type: 'str',
            required: true,
            description: {
              en: 'Target repository slug.',
              'zh-CN': '目标仓库名称。',
              ja: '対象リポジトリ。',
              es: 'Slug del repositorio.',
            },
          },
          {
            name: 'prompt',
            type: 'str',
            required: true,
            description: {
              en: 'Review objective.',
              'zh-CN': '审查目标说明。',
              ja: 'レビュー観点。',
              es: 'Objetivo de revisión.',
            },
          },
        ],
      },
      {
        id: 'py-sandboxes-exec',
        signature: 'client.sandboxes.exec(repo: str, command: str) -> SandboxResult',
        returnType: 'SandboxResult',
        defaultRepo: 'acme/analytics-api',
        defaultInput: 'pytest tests/test_batching.py -v',
        title: {
          en: 'client.sandboxes.exec()',
          'zh-CN': 'client.sandboxes.exec() 沙箱执行',
          ja: 'client.sandboxes.exec()',
          es: 'client.sandboxes.exec()',
        },
        summary: {
          en: 'Executes pytest or migration scripts inside an isolated zero-network container.',
          'zh-CN': '在零外网出站的独立容器内执行 pytest 测试或数据库迁移检验。',
          ja: '外部通信遮断コンテナ内で pytest やマイグレーションを実行します。',
          es: 'Ejecuta pytest o scripts de migración en contenedor aislado sin red.',
        },
        params: [
          {
            name: 'repo',
            type: 'str',
            required: true,
            description: {
              en: 'Target workspace snapshot.',
              'zh-CN': '目标代码快照。',
              ja: '対象スナップショット。',
              es: 'Instantánea objetivo.',
            },
          },
          {
            name: 'command',
            type: 'str',
            required: true,
            description: {
              en: 'Command string to run.',
              'zh-CN': '要执行的测试指令。',
              ja: '実行するコマンド。',
              es: 'Comando a ejecutar.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'go',
    label: 'Go (birdcoder-go)',
    packageName: 'github.com/birdcoder/birdcoder-go',
    version: 'v1.7.4',
    installCmd: 'go get github.com/birdcoder/birdcoder-go',
    initSnippet: `package main

import "github.com/birdcoder/birdcoder-go"

client := birdcoder.NewClient(birdcoder.WithEnvAPIKey())`,
    methods: [
      {
        id: 'go-relay-dispatch',
        signature: 'client.Relay.Dispatch(ctx, &birdcoder.RelayRequest{Repo, Prompt}) (*RelayReceipt, error)',
        returnType: '(*birdcoder.RelayReceipt, error)',
        defaultRepo: 'acme/mobile-ios',
        defaultInput: 'Dispatch PR #491 diff summary to biometric mobile review queue',
        title: {
          en: 'client.Relay.Dispatch()',
          'zh-CN': 'client.Relay.Dispatch() 中继派发',
          ja: 'client.Relay.Dispatch()',
          es: 'client.Relay.Dispatch()',
        },
        summary: {
          en: 'Dispatches signed diffs and mobile approval cards over HTTP/2.',
          'zh-CN': '基于 HTTP/2 低延迟下发加密 Diff 摘要与移动端审批指令。',
          ja: 'HTTP/2 経由で署名付き差分とモバイル承認通知を高速配信します。',
          es: 'Envía diffs firmados y tarjetas de aprobación móvil vía HTTP/2.',
        },
        params: [
          {
            name: 'Repo',
            type: 'string',
            required: true,
            description: {
              en: 'Repository identifier.',
              'zh-CN': '代码仓库标识。',
              ja: 'リポジトリ識別子。',
              es: 'Identificador de repo.',
            },
          },
          {
            name: 'Prompt',
            type: 'string',
            required: true,
            description: {
              en: 'Relay payload summary.',
              'zh-CN': '中继载荷描述。',
              ja: '配信サマリー。',
              es: 'Resumen del payload.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'cli',
    label: 'CLI / Headless Exec',
    packageName: '@birdcoder/cli',
    version: 'v2.6.0',
    installCmd: 'npm install -g @birdcoder/cli',
    initSnippet: `# Authenticate once or pass BIRDCODER_API_KEY in CI
birdcoder login --sso`,
    methods: [
      {
        id: 'cli-exec-json',
        signature: 'birdcoder exec --json --sandbox cloud_isolated "<prompt>"',
        returnType: 'NDJSON Event Stream',
        defaultRepo: 'acme/web-platform',
        defaultInput: 'Verify all header & marketplace routes resolve with zero console errors',
        title: {
          en: 'birdcoder exec --json',
          'zh-CN': 'birdcoder exec --json 无头执行',
          ja: 'birdcoder exec --json',
          es: 'birdcoder exec --json',
        },
        summary: {
          en: 'Runs headless scripted coding and CI verification emitting structured NDJSON.',
          'zh-CN': '面向 CI/CD 的无头命令行模式，输出确定性 NDJSON 事件流与退出码。',
          ja: 'CI/CD 向けに構造化 NDJSON ストリームを出力するヘッドレス実行モード。',
          es: 'Ejecución headless para CI/CD con salida estructurada NDJSON.',
        },
        params: [
          {
            name: '--sandbox',
            type: 'string',
            required: false,
            description: {
              en: 'Sandbox profile (workspace_write | cloud_isolated).',
              'zh-CN': '沙箱策略配置文件。',
              ja: 'サンドボックスプロファイル。',
              es: 'Perfil de sandbox.',
            },
          },
          {
            name: 'prompt',
            type: 'string',
            required: true,
            description: {
              en: 'Quoted instruction for the terminal agent.',
              'zh-CN': '终端智能体执行指令。',
              ja: 'エージェントへの実行プロンプト。',
              es: 'Instrucción para el agente en terminal.',
            },
          },
        ],
      },
    ],
  },
];

export const MARKETPLACE_UI: Record<SupportedLocale, MarketplaceUiLocale> = {
  en: {
    kicker: 'Birdcoder Marketplace Ecosystem',
    headline: 'API, SDK, MCP, Plugins, Agent, and Skills marketplaces in one hub.',
    subhead:
      'Browse unified developer extensions, select any API endpoint or SDK method, customize payload parameters, and invoke live simulated responses right from the catalog.',
    searchPlaceholder: 'Search APIs, SDKs, MCP servers, Plugins, Agents, Skills...',
    installedCounter: '{count} connected to workspace',
    activeMarketSummary: '{shown} capabilities in view',
    emptyState: 'No matching entries found in this marketplace category. Try clearing filters.',
    permissionsLabel: 'Scope & Runtime',
    endpointLabel: 'Interface / Package',
    selectInvokeBtn: 'Select & Invoke',
    selectedActiveBtn: 'Selected in Console',
    installBtn: 'Connect',
    installedBtn: 'Connected',
    manifestBtn: 'CLI / Spec',
    hideManifestBtn: 'Hide',
    categories: {
      all: 'All Markets',
      api: 'API Market',
      sdk: 'SDK Market',
      mcp: 'MCP Market',
      plugins: 'Plugins Market',
      agent: 'Agent Market',
      skills: 'Skills Market',
    },
    categoryDescriptions: {
      all: 'Explore every Birdcoder API endpoint, multi-language SDK, MCP server, IDE/CI plugin, autonomous agent, and SKILL.md playbook.',
      api: 'REST & SSE endpoints for autonomous task dispatch, diff review, and isolated sandbox test execution.',
      sdk: 'Official typed clients for TypeScript, Python, Go, and Mobile Relay with built-in idempotency and streaming.',
      mcp: 'Model Context Protocol servers connecting Postgres EXPLAIN, Figma design tokens, and Playwright DOM inspection.',
      plugins: 'Editor, GitHub Actions CI/CD, and biometric mobile relay plugins wired directly into developer workflows.',
      agent: 'Specialized autonomous engineering agents for PR regression review, SQL performance tuning, and mobile simulator QA.',
      skills: 'Composable SKILL.md engineering playbooks encoding OWASP hardening, zero-downtime DDL, and WCAG AA design rules.',
    },
    workbench: {
      title: 'Interactive Developer Invocation Console',
      subtitle: 'Customize repository and request input below to generate runnable code and test live simulated responses.',
      targetRepoLabel: 'Target repository',
      inputPayloadLabel: 'Prompt / Query / Command input',
      clientLanguageLabel: 'Calling client / language',
      runCallBtn: 'Execute Call',
      runningBtn: 'Executing...',
      copyCodeBtn: 'Copy Snippet',
      copiedBtn: 'Copied',
      codeSnippetTab: 'Runnable Code',
      responseTab: 'Live Response JSON',
      traceTab: 'Execution Steps',
      statusLabel: 'Status',
      latencyLabel: 'Latency',
      traceIdLabel: 'Trace ID',
      readyHint: 'Click "Execute Call" to run a simulated invocation against the selected capability.',
    },
    apiReference: {
      endpointsHeading: 'REST Endpoints',
      authLabel: 'Required Scope',
      rateLimitLabel: 'Rate Limit',
      paramsHeading: 'Request Parameters',
      paramCol: 'Parameter',
      typeCol: 'Type',
      requiredCol: 'Required',
      descCol: 'Description',
      requiredYes: 'Required',
      requiredNo: 'Optional',
      responseSchemaHeading: 'Response Fields',
      tryCallHeading: 'Interactive API Call Tester',
      runTestBtn: 'Invoke Endpoint',
      openMarketBtn: 'Open API Marketplace',
    },
    sdkReference: {
      languagesHeading: 'Client Languages',
      installLabel: 'Installation',
      initLabel: 'Client Initialization',
      methodsHeading: 'SDK Methods',
      paramsHeading: 'Method Parameters',
      returnTypeLabel: 'Return Type',
      liveInvokeHeading: 'Interactive SDK Method Runner',
      runMethodBtn: 'Run SDK Method',
      openMarketBtn: 'Open SDK Marketplace',
    },
  },

  'zh-CN': {
    kicker: 'Birdcoder 全域开发者市场体系',
    headline: '涵盖 API、SDK、MCP、Plugins、Agent 与 Skills 的完整市场生态。',
    subhead:
      '开发者可在市场中自由浏览并选择任意 API 接口、多语言 SDK、MCP 服务、插件、智能体或技能包，自定义请求参数并实时发起在线选择调用与联调验证。',
    searchPlaceholder: '搜索 API 接口、SDK、MCP 服务、Plugins 插件、Agent、Skills...',
    installedCounter: '当前工作区已接入 {count} 项能力',
    activeMarketSummary: '当前展示 {shown} 项可调用能力',
    emptyState: '当前市场分类下暂无匹配条目，请尝试切换市场标签或清空关键词。',
    permissionsLabel: '权限与运行时',
    endpointLabel: '调用入口 / 包名',
    selectInvokeBtn: '选择调用',
    selectedActiveBtn: '已在调用台选中',
    installBtn: '接入工作区',
    installedBtn: '已接入',
    manifestBtn: 'CLI / 规范',
    hideManifestBtn: '收起',
    categories: {
      all: '全部市场',
      api: 'API 市场',
      sdk: 'SDK 市场',
      mcp: 'MCP 市场',
      plugins: 'Plugins 插件市场',
      agent: 'Agent 智能体市场',
      skills: 'Skills 技能市场',
    },
    categoryDescriptions: {
      all: '一站式汇总 Birdcoder REST API、多语言官方 SDK、MCP 上下文协议服务、IDE/CI 插件、专业智能体与 SKILL.md 技能包。',
      api: '提供任务派发、PR Diff 自动审查与断网沙箱命令执行等标准 REST/SSE 接口，支持开发者在线试调与全栈接入。',
      sdk: '覆盖 TypeScript、Python、Go 与移动端中继的强类型官方 SDK，内置流式事件订阅与自动幂等保护。',
      mcp: '标准 Model Context Protocol 工具服务，安全桥接 Postgres 性能分析、Figma 设计令牌与 Playwright 浏览器巡检。',
      plugins: '面向 VS Code / Cursor / JetBrains、GitHub Actions CI 门禁与移动端面容审批的工程扩展插件。',
      agent: '开箱即用的专业编程智能体，涵盖架构级 PR 审查、SQL N+1 性能调优与 iOS/Android 模拟器自动巡检。',
      skills: '可复用的 SKILL.md 工程规范包，将 OWASP 安全基线、零停机数据库演进与 WCAG 无障碍规范注入智能体。',
    },
    workbench: {
      title: '开发者在线选择调用工作台',
      subtitle: '调整目标仓库与请求入参即可实时生成多语言调用代码，并点击立即执行模拟真实接口返回。',
      targetRepoLabel: '目标仓库上下文',
      inputPayloadLabel: '请求 Prompt / 查询 / 命令参数',
      clientLanguageLabel: '选择调用语言 / 客户端',
      runCallBtn: '执行选择调用',
      runningBtn: '正在调用...',
      copyCodeBtn: '复制调用代码',
      copiedBtn: '已复制',
      codeSnippetTab: '调用代码示例',
      responseTab: '实时响应 JSON',
      traceTab: '执行链路追踪',
      statusLabel: '响应状态',
      latencyLabel: '调用耗时',
      traceIdLabel: '链路 Trace ID',
      readyHint: '点击上方“执行选择调用”即可对当前选中的市场能力发起模拟调用测试。',
    },
    apiReference: {
      endpointsHeading: 'REST 接口列表',
      authLabel: '所需权限 Scope',
      rateLimitLabel: '速率限制',
      paramsHeading: '请求参数定义',
      paramCol: '参数名',
      typeCol: '类型',
      requiredCol: '必填',
      descCol: '参数说明',
      requiredYes: '必填',
      requiredNo: '选填',
      responseSchemaHeading: '响应字段结构',
      tryCallHeading: '在线 API 调用调试台',
      runTestBtn: '立即调用测试',
      openMarketBtn: '前往 API 市场',
    },
    sdkReference: {
      languagesHeading: '支持开发语言',
      installLabel: '包安装方式',
      initLabel: '客户端初始化',
      methodsHeading: '核心 SDK 方法',
      paramsHeading: '方法入参定义',
      returnTypeLabel: '返回值类型',
      liveInvokeHeading: 'SDK 在线方法调用台',
      runMethodBtn: '运行 SDK 方法',
      openMarketBtn: '前往 SDK 市场',
    },
  },

  ja: {
    kicker: 'Birdcoder マーケットプレイス体系',
    headline: 'API・SDK・MCP・Plugins・Agent・Skills を統合した開発者マーケット。',
    subhead:
      'API エンドポイントや SDK メソッドを選択してパラメータを調整し、その場で呼び出しコード生成とライブ実行テストを行えます。',
    searchPlaceholder: 'API、SDK、MCP、Plugins、Agent、Skills を検索...',
    installedCounter: '{count} 件をワークスペースに連携済み',
    activeMarketSummary: '{shown} 件のマーケット機能を表示中',
    emptyState: '該当する項目が見つかりません。フィルタや検索語を変更してください。',
    permissionsLabel: '権限・ランタイム',
    endpointLabel: 'エンドポイント / パッケージ',
    selectInvokeBtn: '選択して呼び出す',
    selectedActiveBtn: 'コンソールで選択中',
    installBtn: '連携する',
    installedBtn: '連携済み',
    manifestBtn: 'CLI / 仕様',
    hideManifestBtn: '閉じる',
    categories: {
      all: '全マーケット',
      api: 'API マーケット',
      sdk: 'SDK マーケット',
      mcp: 'MCP マーケット',
      plugins: 'Plugins マーケット',
      agent: 'Agent マーケット',
      skills: 'Skills マーケット',
    },
    categoryDescriptions: {
      all: 'REST API、公式 SDK、MCP サーバー、IDE/CI プラグイン、自律エージェント、SKILL.md プレイブックを一元探索できます。',
      api: '自律タスク起動、PR 差分レビュー、隔離サンドボックス実行を行う高信頼 REST API 群。',
      sdk: 'TypeScript、Python、Go、モバイルリレー向けの型安全な公式 SDK。',
      mcp: 'Postgres 解析、Figma 変数同期、Playwright DOM 検査を接続する MCP サーバー群。',
      plugins: 'VS Code / JetBrains、GitHub Actions CI、モバイル生体承認向けの拡張プラグイン。',
      agent: 'PR 監査、SQL 高速化、モバイルシミュレータ QA に特化した自律エージェント。',
      skills: 'OWASP 監査、無停止 DDL 移行、WCAG AA UI 規約を定義する再利用可能スキル。',
    },
    workbench: {
      title: 'インタラクティブ呼び出しコンソール',
      subtitle: 'リポジトリと入力値を編集して、実行コードの生成とシミュレーション応答を確認できます。',
      targetRepoLabel: '対象リポジトリ',
      inputPayloadLabel: 'Prompt / クエリ / コマンド入力',
      clientLanguageLabel: '呼び出し言語',
      runCallBtn: '呼び出しを実行',
      runningBtn: '実行中...',
      copyCodeBtn: 'コードをコピー',
      copiedBtn: 'コピー済み',
      codeSnippetTab: '呼び出しコード',
      responseTab: 'レスポンス JSON',
      traceTab: '実行トレース',
      statusLabel: 'ステータス',
      latencyLabel: 'レイテンシ',
      traceIdLabel: 'Trace ID',
      readyHint: '「呼び出しを実行」をクリックすると選択中の機能をテスト実行します。',
    },
    apiReference: {
      endpointsHeading: 'REST エンドポイント',
      authLabel: '必要スコープ',
      rateLimitLabel: 'レート制限',
      paramsHeading: 'リクエストパラメータ',
      paramCol: 'パラメータ',
      typeCol: '型',
      requiredCol: '必須',
      descCol: '説明',
      requiredYes: '必須',
      requiredNo: '任意',
      responseSchemaHeading: 'レスポンス項目',
      tryCallHeading: 'API 呼び出しテスター',
      runTestBtn: 'API を実行テスト',
      openMarketBtn: 'API マーケットへ',
    },
    sdkReference: {
      languagesHeading: '対応言語',
      installLabel: 'インストール',
      initLabel: 'クライアント初期化',
      methodsHeading: 'SDK メソッド一覧',
      paramsHeading: 'メソッド引数',
      returnTypeLabel: '戻り値の型',
      liveInvokeHeading: 'SDK メソッド実行テスター',
      runMethodBtn: 'SDK メソッド実行',
      openMarketBtn: 'SDK マーケットへ',
    },
  },

  es: {
    kicker: 'Ecosistema Birdcoder Marketplace',
    headline: 'Mercados integrados de API, SDK, MCP, Plugins, Agent y Skills.',
    subhead:
      'Explora capacidades para desarrolladores, selecciona cualquier API o método SDK, ajusta sus parámetros y ejecuta llamadas simuladas al instante.',
    searchPlaceholder: 'Buscar APIs, SDKs, MCP, Plugins, Agentes, Skills...',
    installedCounter: '{count} conectados al workspace',
    activeMarketSummary: '{shown} capacidades visibles',
    emptyState: 'No hay elementos en esta categoría. Prueba limpiando los filtros.',
    permissionsLabel: 'Alcance y Entorno',
    endpointLabel: 'Endpoint / Paquete',
    selectInvokeBtn: 'Seleccionar e Invocar',
    selectedActiveBtn: 'Activo en Consola',
    installBtn: 'Conectar',
    installedBtn: 'Conectado',
    manifestBtn: 'CLI / Spec',
    hideManifestBtn: 'Ocultar',
    categories: {
      all: 'Todos',
      api: 'Mercado API',
      sdk: 'Mercado SDK',
      mcp: 'Mercado MCP',
      plugins: 'Mercado Plugins',
      agent: 'Mercado Agent',
      skills: 'Mercado Skills',
    },
    categoryDescriptions: {
      all: 'Descubre endpoints REST, SDKs oficiales, servidores MCP, plugins IDE/CI, agentes autónomos y playbooks SKILL.md.',
      api: 'Endpoints REST para lanzar tareas en worktrees, analizar diffs de PR y ejecutar suites en sandboxes sin red.',
      sdk: 'Clientes tipados oficiales para TypeScript, Python, Go y Relay Móvil con streaming integrado.',
      mcp: 'Servidores Model Context Protocol para Postgres EXPLAIN, variables Figma y verificación DOM con Playwright.',
      plugins: 'Plugins para VS Code / JetBrains, GitHub Actions CI y aprobaciones biométricas móviles.',
      agent: 'Agentes autónomos especializados en revisión de PRs, optimización SQL y QA en simuladores.',
      skills: 'Playbooks SKILL.md reutilizables para seguridad OWASP, DDL sin cortes y accesibilidad WCAG AA.',
    },
    workbench: {
      title: 'Consola Interactiva de Invocación',
      subtitle: 'Personaliza el repositorio y los parámetros para generar código listo y simular respuestas en vivo.',
      targetRepoLabel: 'Repositorio destino',
      inputPayloadLabel: 'Entrada Prompt / Consulta / Comando',
      clientLanguageLabel: 'Lenguaje / Cliente',
      runCallBtn: 'Ejecutar Llamada',
      runningBtn: 'Ejecutando...',
      copyCodeBtn: 'Copiar Código',
      copiedBtn: 'Copiado',
      codeSnippetTab: 'Código Ejecutable',
      responseTab: 'Respuesta JSON',
      traceTab: 'Traza de Ejecución',
      statusLabel: 'Estado',
      latencyLabel: 'Latencia',
      traceIdLabel: 'Trace ID',
      readyHint: 'Pulsa "Ejecutar Llamada" para probar la capacidad seleccionada.',
    },
    apiReference: {
      endpointsHeading: 'Endpoints REST',
      authLabel: 'Scope requerido',
      rateLimitLabel: 'Límite',
      paramsHeading: 'Parámetros de entrada',
      paramCol: 'Parámetro',
      typeCol: 'Tipo',
      requiredCol: 'Requerido',
      descCol: 'Descripción',
      requiredYes: 'Sí',
      requiredNo: 'Opcional',
      responseSchemaHeading: 'Campos de respuesta',
      tryCallHeading: 'Probador de API en vivo',
      runTestBtn: 'Invocar Endpoint',
      openMarketBtn: 'Ir al Mercado API',
    },
    sdkReference: {
      languagesHeading: 'Lenguajes SDK',
      installLabel: 'Instalación',
      initLabel: 'Inicialización',
      methodsHeading: 'Métodos del SDK',
      paramsHeading: 'Parámetros del método',
      returnTypeLabel: 'Tipo de retorno',
      liveInvokeHeading: 'Ejecutor de métodos SDK',
      runMethodBtn: 'Ejecutar Método',
      openMarketBtn: 'Ir al Mercado SDK',
    },
  },
};
