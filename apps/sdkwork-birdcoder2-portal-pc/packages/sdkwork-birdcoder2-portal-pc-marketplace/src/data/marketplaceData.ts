import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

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

export type ApiMarketCategoryId =
  | 'all'
  | 'ai-agents'
  | 'devtools-ci'
  | 'payments-fintech'
  | 'data-db'
  | 'auth-security'
  | 'cloud-infra'
  | 'communication';

export type SpecificApiMarketCategoryId = Exclude<ApiMarketCategoryId, 'all'>;

export type SdkMarketCategoryId =
  | 'all'
  | 'official-core'
  | 'agent-bridges'
  | 'ide-cli'
  | 'frameworks';

export type SpecificSdkMarketCategoryId = Exclude<SdkMarketCategoryId, 'all'>;

export type ApiMarketSortOption = 'popular' | 'latency' | 'updated';

export type SdkMarketSortOption = 'popular' | 'forks' | 'name';

export interface ApiMarketCategoryMeta {
  id: ApiMarketCategoryId;
  labels: Record<SupportedLocale, string>;
  descriptions: Record<SupportedLocale, string>;
}

export interface SdkMarketCategoryMeta {
  id: SdkMarketCategoryId;
  labels: Record<SupportedLocale, string>;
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
  collectionId?: string;
  category?: SpecificApiMarketCategoryId;
  method: 'POST' | 'GET' | 'PUT' | 'DELETE';
  path: string;
  scope: string;
  rateLimit: string;
  title: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  params: ApiParamSpec[];
  responseFields: { field: string; type: string; description: Record<SupportedLocale, string> }[];
}

export interface ApiMarketplaceCollection {
  id: string;
  slug: string;
  category: SpecificApiMarketCategoryId;
  publisher: string;
  verified: boolean;
  authScheme: 'Bearer' | 'OAuth 2.0' | 'HMAC-SHA256' | 'API Key';
  openApiVersion: string;
  baseUrl: string;
  forksCount: number;
  watchersCount: number;
  latencyMs: number;
  uptimePct: number;
  updatedOrder: number;
  updatedAgo: Record<SupportedLocale, string>;
  tags: string[];
  name: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  environments: {
    id: 'production' | 'staging' | 'mock';
    label: Record<SupportedLocale, string>;
    baseUrl: string;
  }[];
  defaultHeaders: Record<string, string>;
  sampleAssertions: {
    id: string;
    script: string;
    label: Record<SupportedLocale, string>;
  }[];
  endpointIds: string[];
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
  id: string;
  label: string;
  category: SpecificSdkMarketCategoryId;
  registry: 'npm' | 'PyPI' | 'Go Modules' | 'CLI' | 'Crates.io' | 'Maven';
  publisher: string;
  verifiedPublisher: boolean;
  weeklyInstalls: string;
  license: string;
  starsCount: number;
  forksCount: number;
  typeSafeBadge: string;
  packageName: string;
  version: string;
  installCmd: string;
  initSnippet: string;
  summary: Record<SupportedLocale, string>;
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
  clearFiltersBtn: string;
  manifestDetailsHeading: string;
  manifestPermissionLabel: string;
  manifestSlaLabel: string;
  openApiWorkbenchBtn: string;
  openSdkWorkbenchBtn: string;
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
  apiMarket: {
    badgeTitle: string;
    subtitle: string;
    searchPlaceholder: string;
    verifiedOnlyLabel: string;
    verifiedBadge: string;
    sortLabel: string;
    sortOptions: Record<ApiMarketSortOption, string>;
    collectionsHeading: string;
    collectionMetaEndpoints: string;
    forksLabel: string;
    watchersLabel: string;
    forkAction: string;
    forkedAction: string;
    watchAction: string;
    watchingAction: string;
    exportPostmanBtn: string;
    exportedPostmanMsg: string;
    environmentLabel: string;
    authSchemeLabel: string;
    requestTabs: {
      params: string;
      headers: string;
      body: string;
      auth: string;
      tests: string;
    };
    responseTabs: {
      body: string;
      headers: string;
      cookies: string;
      tests: string;
      codegen: string;
    };
    explorerTabs: {
      collections: string;
      environments: string;
      history: string;
    };
    responseViewModes: {
      pretty: string;
      raw: string;
      preview: string;
    };
    beautifyJsonBtn: string;
    validJsonLabel: string;
    invalidJsonLabel: string;
    keyCol: string;
    valueCol: string;
    codeDrawerBtn: string;
    copyResponseBtn: string;
    clearHistoryBtn: string;
    emptyHistory: string;
    envVarHeading: string;
    authTokenLabel: string;
    authHeaderPreviewLabel: string;
    collectionOverviewBtn: string;
    cookiesCols: {
      name: string;
      value: string;
      domain: string;
      path: string;
      flags: string;
    };
    sendRequestBtn: string;
    payloadSizeLabel: string;
    assertionsSummary: string;
    emptyCollections: string;
    addHeaderBtn: string;
    addVariableBtn: string;
    headerKeyPlaceholder: string;
    headerValPlaceholder: string;
    viewCardsBtn: string;
    viewWorkbenchBtn: string;
    openCollectionBtn: string;
    backToCardsBtn: string;
    moreEndpointsLabel: string;
    endpointsIncludedLabel: string;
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
  sdkMarket: {
    badgeTitle: string;
    subtitle: string;
    searchPlaceholder: string;
    verifiedOnlyLabel: string;
    verifiedBadge: string;
    sortLabel: string;
    sortOptions: Record<SdkMarketSortOption, string>;
    registryLabel: string;
    licenseLabel: string;
    weeklyInstallsLabel: string;
    starBtn: string;
    starredBtn: string;
    forkBtn: string;
    forkedBtn: string;
    emptyPackages: string;
    viewCardsBtn: string;
    viewWorkbenchBtn: string;
    openPackageBtn: string;
    backToCardsBtn: string;
    moreMethodsLabel: string;
    methodsIncludedLabel: string;
    explorerTabs: {
      packages: string;
      history: string;
    };
    inspectorTabs: {
      output: string;
      trace: string;
      types: string;
      codegen: string;
    };
    clearHistoryBtn: string;
    emptyHistory: string;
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
    collectionId: 'col-birdcoder-agents',
    category: 'ai-agents',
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
    collectionId: 'col-birdcoder-agents',
    category: 'ai-agents',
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
    collectionId: 'col-birdcoder-agents',
    category: 'ai-agents',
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
    collectionId: 'col-birdcoder-agents',
    category: 'ai-agents',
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
  {
    id: 'openai-responses-create',
    collectionId: 'col-openai-responses',
    category: 'ai-agents',
    method: 'POST',
    path: '/v1/responses',
    scope: 'model.responses:write',
    rateLimit: '500 req/min',
    title: {
      en: 'Create Reasoning Response',
      'zh-CN': '创建多步推理响应',
      ja: '推論レスポンスを作成',
      es: 'Crear respuesta de razonamiento',
    },
    summary: {
      en: 'Generates structured agentic tool calls and code patches with deterministic JSON schema output.',
      'zh-CN': '调用多模态推理模型生成结构化 JSON Schema 响应与工具执行指令。',
      ja: '構造化 JSON スキーマでエージェントツール呼び出しとコードパッチを生成します。',
      es: 'Genera llamadas a herramientas y parches de código con esquema JSON determinista.',
    },
    params: [
      {
        name: 'model',
        type: 'string',
        required: true,
        defaultValue: 'gpt-5.3-codex',
        description: {
          en: 'Model identifier for code reasoning.',
          'zh-CN': '用于代码推理的模型标识。',
          ja: 'コード推論用モデル識別子。',
          es: 'Identificador del modelo de razonamiento.',
        },
      },
      {
        name: 'input',
        type: 'string',
        required: true,
        defaultValue: 'Generate OpenAPI 3.1 validation middleware for Express routes',
        description: {
          en: 'User or agent prompt payload.',
          'zh-CN': '输入提示词或工程上下文。',
          ja: '入力プロンプトまたはエンジニアリング文脈。',
          es: 'Prompt de entrada o contexto de ingeniería.',
        },
      },
    ],
    responseFields: [
      {
        field: 'response_id',
        type: 'string',
        description: {
          en: 'Unique response handle.',
          'zh-CN': '响应唯一追踪 ID。',
          ja: 'レスポンス一意 ID。',
          es: 'Identificador único de respuesta.',
        },
      },
      {
        field: 'usage',
        type: 'object',
        description: {
          en: 'Prompt, cached, and reasoning token metrics.',
          'zh-CN': '输入、缓存命中与推理 Token 消耗明细。',
          ja: '入力・キャッシュ・推論トークン使用量。',
          es: 'Métricas de tokens de entrada, caché y razonamiento.',
        },
      },
    ],
  },
  {
    id: 'github-pr-files',
    collectionId: 'col-github-rest',
    category: 'devtools-ci',
    method: 'GET',
    path: '/repos/{owner}/{repo}/pulls/{pull_number}/files',
    scope: 'pull_requests:read',
    rateLimit: '5,000 req/hr',
    title: {
      en: 'List Pull Request Changed Files',
      'zh-CN': '获取 Pull Request 变更文件列表',
      ja: 'PR の変更ファイル一覧を取得',
      es: 'Listar archivos modificados del PR',
    },
    summary: {
      en: 'Retrieves unified patch hunks, additions, and deletion line counts for automated CI code review.',
      'zh-CN': '拉取 PR 涉及的所有代码文件、增删行数及 Patch 片段以供 CI 自动审查。',
      ja: 'CI 自動レビュー向けにパッチハンクと追加/削除行数を取得します。',
      es: 'Obtiene bloques de parche y conteos de líneas para revisión automática en CI.',
    },
    params: [
      {
        name: 'repo',
        type: 'string',
        required: true,
        defaultValue: 'acme/web-platform',
        description: {
          en: 'GitHub repository owner/name.',
          'zh-CN': 'GitHub 仓库路径（owner/name）。',
          ja: 'GitHub リポジトリ (owner/name)。',
          es: 'Repositorio GitHub (owner/name).',
        },
      },
      {
        name: 'pull_number',
        type: 'number',
        required: true,
        defaultValue: '491',
        description: {
          en: 'Pull request number.',
          'zh-CN': 'Pull Request 编号。',
          ja: 'プルリクエスト番号。',
          es: 'Número de Pull Request.',
        },
      },
    ],
    responseFields: [
      {
        field: 'files',
        type: 'PullRequestFile[]',
        description: {
          en: 'Array of modified files with patch text.',
          'zh-CN': '包含代码补丁片段的文件变更集合。',
          ja: 'パッチを含む変更ファイル一覧。',
          es: 'Lista de archivos modificados con sus parches.',
        },
      },
    ],
  },
  {
    id: 'github-actions-dispatch',
    collectionId: 'col-github-rest',
    category: 'devtools-ci',
    method: 'POST',
    path: '/repos/{owner}/{repo}/actions/workflows/{workflow_id}/dispatches',
    scope: 'actions:write',
    rateLimit: '1,000 req/hr',
    title: {
      en: 'Dispatch CI Verification Workflow',
      'zh-CN': '触发 GitHub Actions 流水线',
      ja: 'GitHub Actions ワークフローを起動',
      es: 'Disparar flujo de GitHub Actions',
    },
    summary: {
      en: 'Triggers a headless test and release gate workflow on a target Git branch or worktree.',
      'zh-CN': '在指定 Git 分支或工作树上触发无头自动化测试与发布门禁流水线。',
      ja: '指定ブランチでヘッドレステストとリリースゲートを起動します。',
      es: 'Lanza un flujo de pruebas headless y validación en la rama objetivo.',
    },
    params: [
      {
        name: 'repo',
        type: 'string',
        required: true,
        defaultValue: 'acme/core-api',
        description: {
          en: 'Target GitHub repository.',
          'zh-CN': '目标 GitHub 仓库。',
          ja: '対象 GitHub リポジトリ。',
          es: 'Repositorio GitHub destino.',
        },
      },
      {
        name: 'ref',
        type: 'string',
        required: true,
        defaultValue: 'birdcoder/idempotent-webhooks',
        description: {
          en: 'Git branch or tag reference.',
          'zh-CN': 'Git 分支或标签引用。',
          ja: 'Git ブランチまたはタグ。',
          es: 'Referencia de rama o etiqueta Git.',
        },
      },
    ],
    responseFields: [
      {
        field: 'workflow_run_id',
        type: 'string',
        description: {
          en: 'Dispatched Actions workflow run ID.',
          'zh-CN': '已触发的流水线运行实例 ID。',
          ja: '起動されたワークフロー実行 ID。',
          es: 'ID de ejecución del flujo lanzado.',
        },
      },
    ],
  },
  {
    id: 'stripe-payment-intent',
    collectionId: 'col-stripe-payments',
    category: 'payments-fintech',
    method: 'POST',
    path: '/v1/payment_intents',
    scope: 'payments:write',
    rateLimit: '100 req/sec',
    title: {
      en: 'Create Idempotent PaymentIntent',
      'zh-CN': '创建幂等支付意向单 (PaymentIntent)',
      ja: 'べき等 PaymentIntent を作成',
      es: 'Crear PaymentIntent idempotente',
    },
    summary: {
      en: 'Creates a PCI-compliant PaymentIntent with deterministic idempotency keys and currency validation.',
      'zh-CN': '通过标准幂等键与币种校验创建符合 PCI 规范的在线支付意向单。',
      ja: 'べき等キーと通貨検証付きで PCI 準拠の PaymentIntent を作成します。',
      es: 'Crea un PaymentIntent compatible con PCI con claves de idempotencia.',
    },
    params: [
      {
        name: 'amount',
        type: 'integer',
        required: true,
        defaultValue: '2000',
        description: {
          en: 'Positive amount in minor currency units (e.g., 2000 = $20.00).',
          'zh-CN': '最小货币单位金额（例如 2000 表示 $20.00）。',
          ja: '最小通貨単位の金額（例: 2000 = $20.00）。',
          es: 'Importe entero en unidad mínima (p. ej., 2000 = $20.00).',
        },
      },
      {
        name: 'currency',
        type: 'string',
        required: true,
        defaultValue: 'usd',
        description: {
          en: 'Three-letter ISO currency code.',
          'zh-CN': '三位 ISO 货币代码。',
          ja: '3 文字の ISO 通貨コード。',
          es: 'Código de moneda ISO de tres letras.',
        },
      },
    ],
    responseFields: [
      {
        field: 'client_secret',
        type: 'string',
        description: {
          en: 'Scoped secret for client-side confirmation.',
          'zh-CN': '用于前端安全确认的受限客户端密钥。',
          ja: 'クライアント確認用シークレット。',
          es: 'Secreto delimitado para confirmación en cliente.',
        },
      },
    ],
  },
  {
    id: 'wechat-native-order',
    collectionId: 'col-wechat-pay',
    category: 'payments-fintech',
    method: 'POST',
    path: '/v3/pay/transactions/native',
    scope: 'pay.native:write',
    rateLimit: '300 req/sec',
    title: {
      en: 'Create WeChat Pay v3 Native QR Order',
      'zh-CN': '微信支付 v3 Native 扫码下单',
      ja: 'WeChat Pay v3 Native QR 決済作成',
      es: 'Crear orden QR Native WeChat Pay v3',
    },
    summary: {
      en: 'Generates an HMAC-SHA256 signed Native code_url for instant desktop & mini-program checkout.',
      'zh-CN': '生成支持微信扫码与小程序拉起收银台的签名支付二维码链接。',
      ja: 'デスクトップとミニアプリ決済向けの署名済み code_url を発行します。',
      es: 'Genera un code_url firmado para pago instantáneo en escritorio o mini-app.',
    },
    params: [
      {
        name: 'out_trade_no',
        type: 'string',
        required: true,
        defaultValue: 'BC202612060001',
        description: {
          en: 'Merchant unique order ID.',
          'zh-CN': '商户系统内部唯一订单号。',
          ja: '加盟店一意の注文番号。',
          es: 'ID único de pedido del comercio.',
        },
      },
      {
        name: 'description',
        type: 'string',
        required: true,
        defaultValue: 'Birdcoder Pro Workspace Subscription',
        description: {
          en: 'Order description rendered in checkout.',
          'zh-CN': '收银台展示的商品描述。',
          ja: '決済画面に表示される商品名。',
          es: 'Descripción mostrada en el cobro.',
        },
      },
    ],
    responseFields: [
      {
        field: 'code_url',
        type: 'string',
        description: {
          en: 'Scannable WeChat Pay QR URI.',
          'zh-CN': '微信扫码支付协议链接。',
          ja: 'スキャン用 WeChat Pay URI。',
          es: 'URI QR escaneable de WeChat Pay.',
        },
      },
    ],
  },
  {
    id: 'supabase-rpc-query',
    collectionId: 'col-supabase-db',
    category: 'data-db',
    method: 'POST',
    path: '/rest/v1/rpc/explain_index_plan',
    scope: 'db.metadata:read',
    rateLimit: '1,200 req/min',
    title: {
      en: 'Inspect Postgres EXPLAIN Index Plan',
      'zh-CN': '执行 Postgres 索引计划分析',
      ja: 'Postgres インデックス計画を解析',
      es: 'Inspeccionar plan de índices Postgres',
    },
    summary: {
      en: 'Runs a read-only EXPLAIN ANALYZE plan inspection against branching Postgres schemas without exposing row data.',
      'zh-CN': '在不读取真实行数据的前提下检查分支数据库执行计划并定位缺失索引。',
      ja: '実データを開示せずブランチ DB の EXPLAIN ANALYZE とインデックス効率を検査します。',
      es: 'Analiza planes EXPLAIN ANALYZE en ramas Postgres sin exponer datos de filas.',
    },
    params: [
      {
        name: 'schema',
        type: 'string',
        required: true,
        defaultValue: 'public',
        description: {
          en: 'Target Postgres schema.',
          'zh-CN': '目标数据库 Schema。',
          ja: '対象 Postgres スキーマ。',
          es: 'Esquema Postgres destino.',
        },
      },
      {
        name: 'query_digest',
        type: 'string',
        required: true,
        defaultValue: 'SELECT id, status FROM agent_runs WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT 20',
        description: {
          en: 'Parameterized SQL statement to profile.',
          'zh-CN': '待分析的参数化 SQL 查询语句。',
          ja: 'プロファイル対象のパラメータ化 SQL。',
          es: 'Consulta SQL parametrizada a perfilar.',
        },
      },
    ],
    responseFields: [
      {
        field: 'index_hit_ratio',
        type: 'number',
        description: {
          en: 'Estimated planner index usage ratio.',
          'zh-CN': '查询优化器索引命中率。',
          ja: 'プランナのインデックス使用率。',
          es: 'Ratio de uso de índices del planificador.',
        },
      },
    ],
  },
  {
    id: 'iam-token-exchange',
    collectionId: 'col-auth-iam',
    category: 'auth-security',
    method: 'POST',
    path: '/app/v3/api/iam/token/exchange',
    scope: 'iam.session:write',
    rateLimit: '300 req/min',
    title: {
      en: 'Exchange Scoped IAM Workspace Token',
      'zh-CN': '换取受限工作区 IAM 令牌',
      ja: 'スコープ付き IAM トークン交換',
      es: 'Intercambiar token IAM delimitado',
    },
    summary: {
      en: 'Issues short-lived RBAC tokens bound to an organization tenant and verified passkey or OAuth identity.',
      'zh-CN': '依据组织租户与通行密钥/OAuth 身份签发短期 RBAC 访问令牌。',
      ja: '組織テナントとパスキー/OAuth 認証に基づく短期 RBAC トークンを発行します。',
      es: 'Emite tokens RBAC de corta duración vinculados al tenant y sesión verificada.',
    },
    params: [
      {
        name: 'tenant_id',
        type: 'string',
        required: true,
        defaultValue: 'org-birdcoder-core',
        description: {
          en: 'Target organization tenant identifier.',
          'zh-CN': '目标组织租户 ID。',
          ja: '対象組織テナント ID。',
          es: 'Identificador del tenant organizativo.',
        },
      },
      {
        name: 'scope',
        type: 'string',
        required: true,
        defaultValue: 'app:read console:keys',
        description: {
          en: 'Space-delimited permission scopes.',
          'zh-CN': '空格分隔的权限作用域清单。',
          ja: 'スペース区切りの権限スコープ。',
          es: 'Scopes de permiso separados por espacios.',
        },
      },
    ],
    responseFields: [
      {
        field: 'expires_in',
        type: 'number',
        description: {
          en: 'Token validity duration in seconds.',
          'zh-CN': '令牌有效期（秒）。',
          ja: 'トークン有効期間（秒）。',
          es: 'Validez del token en segundos.',
        },
      },
    ],
  },
  {
    id: 'cf-workers-deploy',
    collectionId: 'col-cloudflare-edge',
    category: 'cloud-infra',
    method: 'PUT',
    path: '/client/v4/accounts/{account_id}/workers/scripts/{script_name}',
    scope: 'workers.scripts:write',
    rateLimit: '200 req/min',
    title: {
      en: 'Deploy Edge Worker Bundle',
      'zh-CN': '部署全球边缘 Worker 脚本',
      ja: 'エッジ Worker バンドルを配備',
      es: 'Desplegar bundle de Edge Worker',
    },
    summary: {
      en: 'Uploads a zero-cold-start ESM Worker bundle with immutable compatibility dates across 300+ PoPs.',
      'zh-CN': '将零冷启动 ESM Worker 脚本打包发布至全球边缘节点并锁定运行时兼容版本。',
      ja: 'コールドスタートゼロの ESM Worker バンドルをグローバルエッジへ配備します。',
      es: 'Publica un Worker ESM sin arranque en frío en más de 300 nodos PoP.',
    },
    params: [
      {
        name: 'script_name',
        type: 'string',
        required: true,
        defaultValue: 'birdcoder-webhook-edge-proxy',
        description: {
          en: 'Target Worker script slug.',
          'zh-CN': '目标 Worker 服务名称。',
          ja: '対象 Worker スクリプト名。',
          es: 'Nombre del script Worker destino.',
        },
      },
      {
        name: 'compatibility_date',
        type: 'string',
        required: true,
        defaultValue: '2026-12-01',
        description: {
          en: 'Locked runtime compatibility snapshot.',
          'zh-CN': '运行时 API 兼容锁定期。',
          ja: 'ランタイム互換性基準日。',
          es: 'Fecha de compatibilidad fijada.',
        },
      },
    ],
    responseFields: [
      {
        field: 'deployment_id',
        type: 'string',
        description: {
          en: 'Global edge rollout revision ID.',
          'zh-CN': '全球边缘灰度发布版本号。',
          ja: 'グローバルエッジ配信バージョン ID。',
          es: 'ID de revisión desplegada en el borde.',
        },
      },
    ],
  },
  {
    id: 'slack-post-review-card',
    collectionId: 'col-slack-webhooks',
    category: 'communication',
    method: 'POST',
    path: '/api/chat.postMessage',
    scope: 'chat:write',
    rateLimit: '1 req/sec per channel',
    title: {
      en: 'Post Interactive Diff Approval Card',
      'zh-CN': '发送交互式 PR 审批消息卡片',
      ja: '対話型 PR 承認カードを送信',
      es: 'Enviar tarjeta interactiva de aprobación',
    },
    summary: {
      en: 'Delivers structured Block Kit notifications summarizing test checks and diff stats with 1-click merge actions.',
      'zh-CN': '向工程频道推送包含测试通过数与 Diff 摘要的 Block Kit 卡片，支持一键批准合并。',
      ja: 'テスト結果と差分要約を含む Block Kit 通知カードを開発チャンネルへ送信します。',
      es: 'Envía notificaciones Block Kit con resumen de tests, diffs y botón de aprobación.',
    },
    params: [
      {
        name: 'channel',
        type: 'string',
        required: true,
        defaultValue: '#eng-platform-releases',
        description: {
          en: 'Slack channel ID or name.',
          'zh-CN': 'Slack 频道 ID 或名称。',
          ja: 'Slack チャンネル名または ID。',
          es: 'ID o nombre del canal de Slack.',
        },
      },
      {
        name: 'summary',
        type: 'string',
        required: true,
        defaultValue: 'PR #491 verified (18/18 tests passed) — ready for biometric/Slack sign-off',
        description: {
          en: 'Status summary payload.',
          'zh-CN': '审批卡片状态摘要文本。',
          ja: '承認カードのステータス要約。',
          es: 'Resumen de estado para la tarjeta.',
        },
      },
    ],
    responseFields: [
      {
        field: 'ts',
        type: 'string',
        description: {
          en: 'Slack thread timestamp identifier.',
          'zh-CN': 'Slack 会话消息时间戳标识。',
          ja: 'Slack メッセージタイムスタンプ ID。',
          es: 'Marca temporal del mensaje en Slack.',
        },
      },
    ],
  },
  {
    id: 'stripe-subscription-retrieve',
    collectionId: 'col-stripe-payments',
    category: 'payments-fintech',
    method: 'GET',
    path: '/v1/subscriptions/{subscription_id}',
    scope: 'subscriptions:read',
    rateLimit: '100 req/sec',
    title: {
      en: 'Retrieve Customer Subscription',
      'zh-CN': '查询客户订阅与账单周期状态',
      ja: '顧客サブスクリプション状態を取得',
      es: 'Consultar suscripción de cliente',
    },
    summary: {
      en: 'Fetches active billing cycle, seat entitlement quotas, and proration metadata for a subscription.',
      'zh-CN': '拉取客户订阅的当前计费周期、席位配额与按天折算账单状态。',
      ja: '契約中の課金サイクル、シート上限、日割り請求情報を取得します。',
      es: 'Obtiene el ciclo de facturación activo, cuotas de asientos y prorrateo.',
    },
    params: [
      {
        name: 'subscription_id',
        type: 'string',
        required: true,
        defaultValue: 'sub_bc_enterprise_2026',
        description: {
          en: 'Stripe subscription identifier.',
          'zh-CN': 'Stripe 订阅唯一标识 ID。',
          ja: 'Stripe サブスクリプション ID。',
          es: 'Identificador de suscripción Stripe.',
        },
      },
    ],
    responseFields: [
      {
        field: 'status',
        type: 'string',
        description: {
          en: 'Subscription billing state (active, trialing, past_due).',
          'zh-CN': '订阅计费状态（active、trialing、past_due）。',
          ja: '契約ステータス。',
          es: 'Estado de facturación de la suscripción.',
        },
      },
    ],
  },
  {
    id: 'openai-embeddings-create',
    collectionId: 'col-openai-responses',
    category: 'ai-agents',
    method: 'POST',
    path: '/v1/embeddings',
    scope: 'model.embeddings:write',
    rateLimit: '1,500 req/min',
    title: {
      en: 'Create Codebase Vector Embeddings',
      'zh-CN': '生成代码库语义向量 (Embeddings)',
      ja: 'コードベース埋め込みベクトル生成',
      es: 'Generar embeddings semánticos de código',
    },
    summary: {
      en: 'Encodes repository AST chunks and API specs into dense semantic vectors for hybrid RAG retrieval.',
      'zh-CN': '将仓库 AST 代码片段与接口文档编码为高维语义向量，支撑混合检索增强生成。',
      ja: 'リポジトリの AST チャンクと API 仕様をハイブリッド RAG 用ベクトルへ変換します。',
      es: 'Codifica fragmentos AST y especificaciones API en vectores densos para RAG híbrido.',
    },
    params: [
      {
        name: 'model',
        type: 'string',
        required: true,
        defaultValue: 'text-embedding-3-large',
        description: {
          en: 'Embedding model identifier.',
          'zh-CN': '向量编码模型名称。',
          ja: '埋め込みモデル識別子。',
          es: 'Identificador del modelo de embeddings.',
        },
      },
      {
        name: 'input',
        type: 'string',
        required: true,
        defaultValue: 'Verify JWT RS256 rotation handler in auth middleware',
        description: {
          en: 'Text or code snippet to vectorize.',
          'zh-CN': '待向量化的文本或代码片段。',
          ja: 'ベクトル化対象のテキストまたはコード。',
          es: 'Texto o fragmento de código a vectorizar.',
        },
      },
    ],
    responseFields: [
      {
        field: 'dimensions',
        type: 'number',
        description: {
          en: 'Returned embedding vector dimension count.',
          'zh-CN': '输出向量维度数量。',
          ja: '返却ベクトルの次元数。',
          es: 'Dimensión del vector devuelto.',
        },
      },
    ],
  },
  {
    id: 'supabase-vector-match',
    collectionId: 'col-supabase-db',
    category: 'data-db',
    method: 'POST',
    path: '/rest/v1/rpc/match_code_chunks',
    scope: 'db.vectors:read',
    rateLimit: '1,200 req/min',
    title: {
      en: 'Hybrid pgvector Similarity Search',
      'zh-CN': 'pgvector 混合向量语义检索',
      ja: 'pgvector ハイブリッド類似検索',
      es: 'Búsqueda vectorial híbrida pgvector',
    },
    summary: {
      en: 'Queries HNSW pgvector indexes filtered by tenant metadata and cosine similarity threshold.',
      'zh-CN': '基于 HNSW 索引与租户元数据过滤条件执行高精度余弦相似度代码检索。',
      ja: 'テナント条件付きで HNSW pgvector インデックスのコサイン類似度検索を実行します。',
      es: 'Consulta índices HNSW pgvector filtrados por metadatos del tenant y umbral de similitud.',
    },
    params: [
      {
        name: 'match_threshold',
        type: 'number',
        required: true,
        defaultValue: '0.82',
        description: {
          en: 'Minimum cosine similarity threshold.',
          'zh-CN': '最小余弦相似度阈值。',
          ja: '最小コサイン類似度しきい値。',
          es: 'Umbral mínimo de similitud coseno.',
        },
      },
      {
        name: 'match_count',
        type: 'integer',
        required: true,
        defaultValue: '12',
        description: {
          en: 'Maximum matched chunks to return.',
          'zh-CN': '返回的最大匹配片段数。',
          ja: '返却する最大チャンク数。',
          es: 'Número máximo de fragmentos devueltos.',
        },
      },
    ],
    responseFields: [
      {
        field: 'matches',
        type: 'VectorMatch[]',
        description: {
          en: 'Ranked repository chunks with similarity scores.',
          'zh-CN': '按相似度排序的仓库代码块列表。',
          ja: '類似度スコア付きコードチャンク一覧。',
          es: 'Fragmentos ordenados con puntuación de similitud.',
        },
      },
    ],
  },
  {
    id: 'cf-purge-cache',
    collectionId: 'col-cloudflare-edge',
    category: 'cloud-infra',
    method: 'POST',
    path: '/client/v4/zones/{zone_id}/purge_cache',
    scope: 'cache_purge:write',
    rateLimit: '120 req/min',
    title: {
      en: 'Purge Global Edge Cache by Tag',
      'zh-CN': '按 Cache-Tag 全球边缘缓存刷新',
      ja: 'Cache-Tag 指定でエッジキャッシュ削除',
      es: 'Purgar caché global en el borde por etiqueta',
    },
    summary: {
      en: 'Invalidates stale CDN assets and OpenAPI schema manifests worldwide in under 150ms.',
      'zh-CN': '在 150ms 内完成全球 CDN 节点指定标签资产与 OpenAPI 文档缓存失效。',
      ja: '世界中の CDN キャッシュを 150ms 未満でタグ単位無効化します。',
      es: 'Invalida activos CDN y manifiestos OpenAPI obsoletos globalmente en menos de 150 ms.',
    },
    params: [
      {
        name: 'zone_id',
        type: 'string',
        required: true,
        defaultValue: 'zn_birdcoder_prod_01',
        description: {
          en: 'Cloudflare zone identifier.',
          'zh-CN': 'Cloudflare 域名 Zone ID。',
          ja: 'Cloudflare ゾーン ID。',
          es: 'Identificador de zona Cloudflare.',
        },
      },
      {
        name: 'tags',
        type: 'string',
        required: true,
        defaultValue: 'api-market,openapi-v3',
        description: {
          en: 'Comma-separated cache tags to purge.',
          'zh-CN': '需刷新的缓存标签（逗号分隔）。',
          ja: '削除対象のキャッシュタグ。',
          es: 'Etiquetas de caché separadas por coma.',
        },
      },
    ],
    responseFields: [
      {
        field: 'purged',
        type: 'boolean',
        description: {
          en: 'Confirmation flag for edge invalidation.',
          'zh-CN': '全球边缘节点失效确认标识。',
          ja: 'キャッシュ無効化完了フラグ。',
          es: 'Confirmación de purga completada.',
        },
      },
    ],
  },
  {
    id: 'wechat-order-query',
    collectionId: 'col-wechat-pay',
    category: 'payments-fintech',
    method: 'GET',
    path: '/v3/pay/transactions/out-trade-no/{out_trade_no}',
    scope: 'pay.transactions:read',
    rateLimit: '300 req/sec',
    title: {
      en: 'Query Merchant Order Status',
      'zh-CN': '查询微信支付商户订单状态',
      ja: '加盟店注文ステータス照会',
      es: 'Consultar estado de orden WeChat Pay',
    },
    summary: {
      en: 'Reconciles real-time transaction state, payer openid, and settlement currency by merchant trade ID.',
      'zh-CN': '按商户订单号实时对账支付状态、结算币种及微信流水交易单号。',
      ja: '加盟店注文番号から決済状態と取引番号をリアルタイム照会します。',
      es: 'Concilia en tiempo real el estado de transacción y divisa por orden comercial.',
    },
    params: [
      {
        name: 'out_trade_no',
        type: 'string',
        required: true,
        defaultValue: 'BC202612060001',
        description: {
          en: 'Merchant unique trade number.',
          'zh-CN': '商户侧唯一订单号。',
          ja: '加盟店一意の注文番号。',
          es: 'Número de pedido único del comercio.',
        },
      },
    ],
    responseFields: [
      {
        field: 'trade_state',
        type: 'string',
        description: {
          en: 'Settlement transaction status (SUCCESS, NOTPAY, CLOSED).',
          'zh-CN': '交易支付状态（SUCCESS / NOTPAY / CLOSED）。',
          ja: '取引状態コード。',
          es: 'Estado de liquidación de la transacción.',
        },
      },
    ],
  },
  {
    id: 'slack-thread-history',
    collectionId: 'col-slack-webhooks',
    category: 'communication',
    method: 'GET',
    path: '/api/conversations.replies',
    scope: 'channels:history',
    rateLimit: '50 req/min',
    title: {
      en: 'Fetch PR Approval Thread Replies',
      'zh-CN': '拉取 PR 审批讨论串回复记录',
      ja: 'PR 承認スレッドの返信を取得',
      es: 'Obtener respuestas del hilo de aprobación',
    },
    summary: {
      en: 'Collects engineering sign-off comments and reviewer decisions attached to a release thread.',
      'zh-CN': '拉取研发发布审批讨论串中的架构师评审意见与合并确认记录。',
      ja: 'リリース承認スレッド上のレビューコメントと承認判定を収集します。',
      es: 'Recopila comentarios de revisión y aprobaciones en el hilo de lanzamiento.',
    },
    params: [
      {
        name: 'channel',
        type: 'string',
        required: true,
        defaultValue: 'C08ENGRELEASE',
        description: {
          en: 'Slack channel identifier.',
          'zh-CN': 'Slack 频道 ID。',
          ja: 'Slack チャンネル ID。',
          es: 'Identificador del canal Slack.',
        },
      },
      {
        name: 'ts',
        type: 'string',
        required: true,
        defaultValue: '1765089200.412900',
        description: {
          en: 'Parent message timestamp.',
          'zh-CN': '父消息时间戳 ID。',
          ja: '親メッセージのタイムスタンプ。',
          es: 'Marca temporal del mensaje padre.',
        },
      },
    ],
    responseFields: [
      {
        field: 'messages',
        type: 'SlackMessage[]',
        description: {
          en: 'Ordered replies inside the approval thread.',
          'zh-CN': '按时间排序的讨论串回复集合。',
          ja: '時系列の返信メッセージ一覧。',
          es: 'Lista ordenada de respuestas en el hilo.',
        },
      },
    ],
  },
  {
    id: 'iam-key-revoke',
    collectionId: 'col-auth-iam',
    category: 'auth-security',
    method: 'DELETE',
    path: '/app/v3/api/iam/tokens/{token_id}',
    scope: 'iam.session:revoke',
    rateLimit: '120 req/min',
    title: {
      en: 'Revoke Scoped Workspace Token',
      'zh-CN': '吊销受限工作区访问令牌',
      ja: 'スコープ付きトークンを失効',
      es: 'Revocar token delimitado de workspace',
    },
    summary: {
      en: 'Immediately invalidates a workspace API or CI token across all regional verification caches.',
      'zh-CN': '即时全局吊销指定工作区 API 或 CI 令牌，确保全区域节点毫秒级生效。',
      ja: 'ワークスペースの API/CI トークンを全リージョンで即座に無効化します。',
      es: 'Invalida inmediatamente un token de API o CI en todas las regiones.',
    },
    params: [
      {
        name: 'token_id',
        type: 'string',
        required: true,
        defaultValue: 'tok_bc_9401a8',
        description: {
          en: 'Target token ID to revoke.',
          'zh-CN': '待吊销的令牌 ID。',
          ja: '失効対象のトークン ID。',
          es: 'ID del token a revocar.',
        },
      },
    ],
    responseFields: [
      {
        field: 'revoked',
        type: 'boolean',
        description: {
          en: 'Whether token invalidation propagated globally.',
          'zh-CN': '全局吊销生效确认标记。',
          ja: 'グローバル失効完了フラグ。',
          es: 'Indica si la revocación se propagó globalmente.',
        },
      },
    ],
  },
  {
    id: 'bailian-qwen-chat',
    collectionId: 'col-alibaba-bailian',
    category: 'ai-agents',
    method: 'POST',
    path: '/compatible-mode/v1/chat/completions',
    scope: 'bailian.inference:write',
    rateLimit: '600 req/min',
    title: {
      en: 'Run Qwen-Coder Model Completion',
      'zh-CN': '调用通义千问 Qwen-Coder 代码生成',
      ja: 'Qwen-Coder コード補完を実行',
      es: 'Ejecutar completado Qwen-Coder',
    },
    summary: {
      en: 'Executes OpenAI-compatible repository refactoring and bilingual unit-test synthesis via Alibaba Cloud Bailian.',
      'zh-CN': '通过阿里云百炼兼容协议调用 Qwen-Coder 执行跨文件重构与单元测试生成。',
      ja: 'Alibaba Cloud Bailian 経由で Qwen-Coder によるリファクタとテスト生成を行います。',
      es: 'Ejecuta refactorización y generación de tests con Qwen-Coder vía Alibaba Cloud Bailian.',
    },
    params: [
      {
        name: 'model',
        type: 'string',
        required: true,
        defaultValue: 'qwen3-coder-plus',
        description: {
          en: 'Bailian model ID.',
          'zh-CN': '百炼平台模型标识。',
          ja: 'Bailian モデル ID。',
          es: 'Identificador del modelo Bailian.',
        },
      },
      {
        name: 'prompt',
        type: 'string',
        required: true,
        defaultValue: 'Generate idempotent Redis distributed lock wrapper in TypeScript',
        description: {
          en: 'Coding instruction prompt.',
          'zh-CN': '代码生成或重构指令。',
          ja: 'コード生成指示プロンプト。',
          es: 'Instrucción de generación de código.',
        },
      },
    ],
    responseFields: [
      {
        field: 'choices',
        type: 'CompletionChoice[]',
        description: {
          en: 'Generated code patches and reasoning traces.',
          'zh-CN': '模型返回的代码补丁与推理内容。',
          ja: '生成されたコード候補一覧。',
          es: 'Opciones de código generado.',
        },
      },
    ],
  },
  {
    id: 'bailian-text-rerank',
    collectionId: 'col-alibaba-bailian',
    category: 'ai-agents',
    method: 'POST',
    path: '/api/v1/services/rerank/text-rerank/rerank',
    scope: 'bailian.rerank:read',
    rateLimit: '1,000 req/min',
    title: {
      en: 'Rerank Codebase Retrieval Context',
      'zh-CN': '代码上下文重排序 (Text Rerank)',
      ja: 'コード検索結果リランク実行',
      es: 'Reordenar contexto de recuperación de código',
    },
    summary: {
      en: 'Scores candidate symbol definitions and architecture docs by semantic relevance before prompt injection.',
      'zh-CN': '在注入大模型上下文前对候选符号定义与架构文档执行高精度语义重排。',
      ja: 'プロンプト投入前に候補シンボルと設計ドキュメントを関連度で再評価します。',
      es: 'Puntúa símbolos y documentos arquitectónicos por relevancia antes de inyectar al prompt.',
    },
    params: [
      {
        name: 'model',
        type: 'string',
        required: true,
        defaultValue: 'gte-rerank-v2',
        description: {
          en: 'Rerank model version.',
          'zh-CN': '重排序模型版本。',
          ja: 'リランクモデル名。',
          es: 'Versión del modelo rerank.',
        },
      },
      {
        name: 'query',
        type: 'string',
        required: true,
        defaultValue: 'OAuth PKCE refresh token rotation policy',
        description: {
          en: 'Semantic search query.',
          'zh-CN': '语义检索查询词。',
          ja: '検索クエリ。',
          es: 'Consulta de búsqueda semántica.',
        },
      },
    ],
    responseFields: [
      {
        field: 'results',
        type: 'RerankScore[]',
        description: {
          en: 'Top-ranked contextual snippets with relevance score.',
          'zh-CN': '带相关性得分的 Top 排序上下文列表。',
          ja: 'スコア順のコンテキスト一覧。',
          es: 'Fragmentos ordenados por relevancia.',
        },
      },
    ],
  },
  {
    id: 'vercel-create-deployment',
    collectionId: 'col-vercel-cloud',
    category: 'cloud-infra',
    method: 'POST',
    path: '/v13/deployments',
    scope: 'deployments:write',
    rateLimit: '120 req/min',
    title: {
      en: 'Trigger Preview or Production Deployment',
      'zh-CN': '触发预览或生产环境构建部署',
      ja: 'プレビュー/本番デプロイを実行',
      es: 'Lanzar despliegue Preview o Producción',
    },
    summary: {
      en: 'Creates an immutable preview deployment tied to a verified Birdcoder Git commit and environment preset.',
      'zh-CN': '基于已验证的 Git 提交与环境变量模板创建不可变预览或生产部署实例。',
      ja: '検証済みコミットに紐づく不変のプレビューまたは本番デプロイを生成します。',
      es: 'Crea un despliegue inmutable vinculado a un commit verificado y entorno definido.',
    },
    params: [
      {
        name: 'name',
        type: 'string',
        required: true,
        defaultValue: 'birdcoder-web-portal',
        description: {
          en: 'Vercel project slug.',
          'zh-CN': 'Vercel 项目名称标识。',
          ja: 'Vercel プロジェクト名。',
          es: 'Slug del proyecto en Vercel.',
        },
      },
      {
        name: 'target',
        type: 'string',
        required: false,
        defaultValue: 'preview',
        description: {
          en: 'Target environment (preview or production).',
          'zh-CN': '目标环境（preview 或 production）。',
          ja: '対象環境（preview または production）。',
          es: 'Entorno destino (preview o production).',
        },
      },
    ],
    responseFields: [
      {
        field: 'inspectorUrl',
        type: 'string',
        description: {
          en: 'Live build inspection and preview URL.',
          'zh-CN': '实时构建日志与预览访问地址。',
          ja: 'ビルド詳細およびプレビュー URL。',
          es: 'URL de inspección y vista previa en vivo.',
        },
      },
    ],
  },
  {
    id: 'vercel-project-domains',
    collectionId: 'col-vercel-cloud',
    category: 'cloud-infra',
    method: 'GET',
    path: '/v9/projects/{idOrName}/domains',
    scope: 'domains:read',
    rateLimit: '300 req/min',
    title: {
      en: 'Inspect Project Custom Domains & TLS',
      'zh-CN': '查询项目自定义域名与 TLS 证书',
      ja: 'カスタムドメインと TLS 状態を照会',
      es: 'Consultar dominios y certificados TLS',
    },
    summary: {
      en: 'Lists verified custom domains, DNS verification records, and edge TLS certificate renewal status.',
      'zh-CN': '查看项目绑定的自定义域名、DNS 验证记录与边缘 TLS 证书自动续期状态。',
      ja: '検証済みカスタムドメイン、DNS 設定、TLS 証明書更新状態を取得します。',
      es: 'Lista dominios verificados, registros DNS y estado de renovación TLS.',
    },
    params: [
      {
        name: 'idOrName',
        type: 'string',
        required: true,
        defaultValue: 'birdcoder-web-portal',
        description: {
          en: 'Project ID or slug name.',
          'zh-CN': '项目 ID 或 Slug 名称。',
          ja: 'プロジェクト ID または名前。',
          es: 'ID o nombre del proyecto.',
        },
      },
    ],
    responseFields: [
      {
        field: 'domains',
        type: 'DomainRecord[]',
        description: {
          en: 'Configured domains and verification state.',
          'zh-CN': '已配置域名及校验状态清单。',
          ja: '設定済みドメインと検証結果。',
          es: 'Dominios configurados y estado de verificación.',
        },
      },
    ],
  },
  {
    id: 'resend-send-email',
    collectionId: 'col-resend-email',
    category: 'communication',
    method: 'POST',
    path: '/emails',
    scope: 'emails:send',
    rateLimit: '100 req/sec',
    title: {
      en: 'Send Transactional Release Email',
      'zh-CN': '发送事务型研发通知邮件',
      ja: 'トランザクション通知メール送信',
      es: 'Enviar correo transaccional de despliegue',
    },
    summary: {
      en: 'Dispatches signed DKIM transactional emails for deployment receipts, magic links, and security alerts.',
      'zh-CN': '发送带 DKIM 签名的事务型邮件，覆盖发布回执、登录魔链与安全审计告警。',
      ja: 'デプロイ通知やマジックリンク向けに DKIM 署名済みメールを送信します。',
      es: 'Envía correos transaccionales firmados DKIM para despliegues y alertas de seguridad.',
    },
    params: [
      {
        name: 'to',
        type: 'string',
        required: true,
        defaultValue: 'release-ops@birdcoder.dev',
        description: {
          en: 'Recipient email address.',
          'zh-CN': '收件人邮箱地址。',
          ja: '宛先メールアドレス。',
          es: 'Dirección de correo destinatario.',
        },
      },
      {
        name: 'subject',
        type: 'string',
        required: true,
        defaultValue: '[Birdcoder] Release v3.2.0 passed sandbox regression',
        description: {
          en: 'Email subject line.',
          'zh-CN': '邮件主题标题。',
          ja: 'メール件名。',
          es: 'Asunto del correo.',
        },
      },
    ],
    responseFields: [
      {
        field: 'id',
        type: 'string',
        description: {
          en: 'Queued transactional email message ID.',
          'zh-CN': '入队投递的邮件唯一 ID。',
          ja: '送信キューのメール ID。',
          es: 'ID del correo encolado.',
        },
      },
    ],
  },
  {
    id: 'resend-verify-domain',
    collectionId: 'col-resend-email',
    category: 'communication',
    method: 'GET',
    path: '/domains/{domain_id}',
    scope: 'domains:read',
    rateLimit: '120 req/min',
    title: {
      en: 'Inspect Sending Domain SPF & DKIM',
      'zh-CN': '核验发信域名 SPF 与 DKIM 状态',
      ja: '送信ドメイン SPF/DKIM 検証',
      es: 'Verificar dominio emisor SPF y DKIM',
    },
    summary: {
      en: 'Checks DNS propagation status for DKIM, SPF, and bounce tracking records on a custom sender domain.',
      'zh-CN': '检查自定义发信域名的 DKIM、SPF 及退信追踪 DNS 记录传播与验证状态。',
      ja: '送信元ドメインの DKIM/SPF/バウンス DNS レコード状態を確認します。',
      es: 'Comprueba la propagación DNS de registros DKIM, SPF y rebotes del dominio.',
    },
    params: [
      {
        name: 'domain_id',
        type: 'string',
        required: true,
        defaultValue: 'dom_birdcoder_mail_01',
        description: {
          en: 'Resend sending domain ID.',
          'zh-CN': 'Resend 发信域名标识 ID。',
          ja: 'Resend ドメイン ID。',
          es: 'ID del dominio en Resend.',
        },
      },
    ],
    responseFields: [
      {
        field: 'status',
        type: 'string',
        description: {
          en: 'DNS verification status (verified, pending).',
          'zh-CN': 'DNS 校验状态（verified / pending）。',
          ja: 'DNS 検証ステータス。',
          es: 'Estado de verificación DNS.',
        },
      },
    ],
  },
];

export const API_MARKET_CATEGORIES: ApiMarketCategoryMeta[] = [
  {
    id: 'all',
    labels: {
      en: 'All APIs',
      'zh-CN': '全部 API 分类',
      ja: 'すべての API',
      es: 'Todas las APIs',
    },
    descriptions: {
      en: 'Curated, Postman-compatible API collections across AI Agents, DevTools, Payments, Data, Security, Cloud, and Messaging.',
      'zh-CN': '对齐 Postman API Network 标准，汇聚 AI 智能体、研发运维、支付结算、数据库、认证安全与云原生全分类 API 集合。',
      ja: 'AI エージェント、開発ツール、決済、DB、認証、クラウド分野の検証済み API コレクション。',
      es: 'Colecciones API verificadas compatibles con Postman en IA, DevTools, Pagos, Datos, Seguridad y Cloud.',
    },
  },
  {
    id: 'ai-agents',
    labels: {
      en: 'AI & Agents',
      'zh-CN': 'AI 与智能体',
      ja: 'AI・エージェント',
      es: 'IA y Agentes',
    },
    descriptions: {
      en: 'Autonomous coding task execution, isolated sandbox runs, and structured reasoning endpoints.',
      'zh-CN': '智能体任务派发、代码 Diff 审查、断网沙箱运行与大模型结构化推理接口。',
      ja: '自律タスク投入、サンドボックス検証、推論レスポンス API。',
      es: 'Ejecución autónoma de tareas, sandboxes aislados y razonamiento estructurado.',
    },
  },
  {
    id: 'devtools-ci',
    labels: {
      en: 'DevTools & CI/CD',
      'zh-CN': '研发工具与 CI/CD',
      ja: '開発ツール・CI/CD',
      es: 'DevTools y CI/CD',
    },
    descriptions: {
      en: 'Git repository diffs, pull request gates, and automated CI pipeline triggers.',
      'zh-CN': '代码仓库变更拉取、PR 审查门禁与自动化流水线调度接口。',
      ja: 'リポジトリ差分取得、PR ゲート、CI パイプライン起動 API。',
      es: 'Diffs de repositorio, revisiones PR y disparadores de pipelines CI.',
    },
  },
  {
    id: 'payments-fintech',
    labels: {
      en: 'Payments & Fintech',
      'zh-CN': '支付与金融结算',
      ja: '決済・フィンテック',
      es: 'Pagos y Fintech',
    },
    descriptions: {
      en: 'Global card billing, PaymentIntents, and WeChat Pay v3 merchant checkout APIs.',
      'zh-CN': '面向出海与本土商业化的 Stripe 结算与微信支付 v3 商户下单接口。',
      ja: 'グローバルカード決済および WeChat Pay v3 加盟店決済 API。',
      es: 'Cobros globales, PaymentIntents y pasarela comercial WeChat Pay v3.',
    },
  },
  {
    id: 'data-db',
    labels: {
      en: 'Data & Databases',
      'zh-CN': '数据库与向量检索',
      ja: 'データ・DB',
      es: 'Datos y Bases de Datos',
    },
    descriptions: {
      en: 'Branching Postgres REST RPC, EXPLAIN index profiling, and vector query endpoints.',
      'zh-CN': 'Postgres 分支数据库 RPC、索引执行计划分析与向量检索接口。',
      ja: 'ブランチ Postgres RPC、EXPLAIN プラン解析、ベクトル検索 API。',
      es: 'Postgres RPC con ramas, perfilado de índices y consultas vectoriales.',
    },
  },
  {
    id: 'auth-security',
    labels: {
      en: 'Auth & Security',
      'zh-CN': '身份认证与安全',
      ja: '認証・セキュリティ',
      es: 'Auth y Seguridad',
    },
    descriptions: {
      en: 'Scoped RBAC token exchange, passkey verification, and organization IAM policies.',
      'zh-CN': '多租户 IAM 令牌换取、通行密钥核验与企业权限合规策略接口。',
      ja: 'スコープ付き RBAC トークン交換と組織 IAM ポリシー API。',
      es: 'Intercambio de tokens RBAC, verificación passkey y políticas IAM.',
    },
  },
  {
    id: 'cloud-infra',
    labels: {
      en: 'Cloud & Edge Infra',
      'zh-CN': '云原生与边缘计算',
      ja: 'クラウド・エッジ基盤',
      es: 'Cloud e Infraestructura',
    },
    descriptions: {
      en: 'Serverless edge Worker deployments, container orchestration, and PoP telemetry.',
      'zh-CN': '边缘无服务器脚本部署、容器编排与全球节点运行时监控接口。',
      ja: 'エッジ Worker 配備とクラウドコンテナ基盤 API。',
      es: 'Despliegue de Workers en el borde y orquestación cloud.',
    },
  },
  {
    id: 'communication',
    labels: {
      en: 'Messaging & Collaboration',
      'zh-CN': '消息推送与协作',
      ja: '通知・コラボレーション',
      es: 'Mensajería y Colaboración',
    },
    descriptions: {
      en: 'Real-time release approval cards, engineering channel alerts, and team webhooks.',
      'zh-CN': '工程审批卡片推送、发布事件通知与团队协作 Webhook 接口。',
      ja: 'リリース承認カード通知とチーム連携 Webhook API。',
      es: 'Tarjetas de aprobación en tiempo real y webhooks de equipo.',
    },
  },
];

export const API_MARKETPLACE_COLLECTIONS: ApiMarketplaceCollection[] = [
  {
    id: 'col-birdcoder-agents',
    slug: 'birdcoder/core-agent-api',
    category: 'ai-agents',
    publisher: 'Birdcoder Platform',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.birdcoder.dev',
    forksCount: 2480,
    watchersCount: 1190,
    latencyMs: 78,
    uptimePct: 99.98,
    updatedOrder: 1,
    updatedAgo: { en: '2h ago', 'zh-CN': '2小时前', ja: '2時間前', es: 'Hace 2h' },
    tags: ['OpenAPI 3.1', 'Worktrees', 'Sandbox'],
    name: {
      en: 'Birdcoder Agent & Sandbox Collection',
      'zh-CN': 'Birdcoder 智能体与云沙箱 API 集合',
      ja: 'Birdcoder エージェント & サンドボックス API',
      es: 'Colección Birdcoder Agent y Sandbox',
    },
    description: {
      en: 'Complete REST collection for dispatching isolated Git worktree tasks, inspecting unified diffs, and running zero-network test containers.',
      'zh-CN': '官方核心工程智能体集合，涵盖隔离 Worktree 任务派发、Diff 智能审查与断网沙箱回归执行。',
      ja: 'Git Worktree タスク投入、差分レビュー、サンドボックス検証を網羅する公式コレクション。',
      es: 'Colección REST oficial para tareas en worktrees, revisión de diffs y sandboxes sin red.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Production', 'zh-CN': '生产环境', ja: '本番環境', es: 'Producción' },
        baseUrl: 'https://api.birdcoder.dev',
      },
      {
        id: 'staging',
        label: { en: 'Staging', 'zh-CN': '预发环境', ja: 'ステージング', es: 'Staging' },
        baseUrl: 'https://staging-api.birdcoder.dev',
      },
      {
        id: 'mock',
        label: { en: 'Postman Mock', 'zh-CN': 'Mock 沙箱', ja: 'モックサーバー', es: 'Mock Sandbox' },
        baseUrl: 'https://mock.birdcoder.dev',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      'X-Birdcoder-Client': 'api-marketplace-runner',
      'X-Idempotency-Key': 'idem_bc_20261206',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Status code is 2xx", () => pm.expect(pm.response.code).to.be.within(200, 299));',
        label: { en: 'HTTP Status 2xx', 'zh-CN': '状态码为 2xx 成功', ja: 'HTTP ステータス 2xx', es: 'Código HTTP 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Response time < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Latency < 400ms SLA', 'zh-CN': '响应耗时低于 400ms', ja: 'レイテンシ 400ms 未満', es: 'Latencia < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'JSON schema includes trace_id', 'zh-CN': '响应体包含链路 trace_id', ja: 'trace_id フィールド存在確認', es: 'El JSON incluye trace_id' },
      },
    ],
    endpointIds: ['create-task', 'get-task', 'review-diff', 'sandbox-exec'],
  },
  {
    id: 'col-stripe-payments',
    slug: 'stripe/payments-billing-v1',
    category: 'payments-fintech',
    publisher: 'Stripe Inc.',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.stripe.com',
    forksCount: 21650,
    watchersCount: 11400,
    latencyMs: 88,
    uptimePct: 99.99,
    updatedOrder: 2,
    updatedAgo: { en: '5h ago', 'zh-CN': '5小时前', ja: '5時間前', es: 'Hace 5h' },
    tags: ['Fintech', 'Idempotency', 'Webhooks'],
    name: {
      en: 'Stripe Payments & Billing API',
      'zh-CN': 'Stripe 全球支付与订阅结算 API',
      ja: 'Stripe 決済 & 請求 API',
      es: 'API de Pagos y Facturación Stripe',
    },
    description: {
      en: 'Production PaymentIntents, subscription checkout, and webhook verification endpoints ready for sandbox testing.',
      'zh-CN': '支持全球信用卡收单、幂等重试锁定与 SaaS 订阅计费的标准支付接口集合。',
      ja: 'PaymentIntents やサブスクリプション課金を検証できる標準決済コレクション。',
      es: 'PaymentIntents, cobro por suscripción y verificación de webhooks listos para pruebas.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Live Gateway', 'zh-CN': '正式网关', ja: '本番', es: 'Producción' },
        baseUrl: 'https://api.stripe.com',
      },
      {
        id: 'staging',
        label: { en: 'Test Mode', 'zh-CN': '测试模式', ja: 'テストモード', es: 'Modo Pruebas' },
        baseUrl: 'https://sandbox.stripe.com',
      },
      {
        id: 'mock',
        label: { en: 'Mock Sandbox', 'zh-CN': 'Mock 沙箱', ja: 'モック', es: 'Mock Sandbox' },
        baseUrl: 'https://mock.birdcoder.dev/stripe',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      'Stripe-Version': '2025-10-29.acacia',
      'Idempotency-Key': 'pi_idem_94021',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Payment endpoint succeeds", () => pm.response.to.be.success);',
        label: { en: 'HTTP Status 2xx', 'zh-CN': '支付接口响应 2xx', ja: 'HTTP 2xx 応答', es: 'Respuesta HTTP 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Gateway latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Gateway SLA < 400ms', 'zh-CN': '网关 SLA 低于 400ms', ja: 'ゲートウェイ SLA < 400ms', es: 'SLA Pasarela < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace handle attached", () => pm.expect(pm.response.json().trace_id).to.exist);',
        label: { en: 'Idempotent trace_id verified', 'zh-CN': '幂等流水 trace_id 已核验', ja: 'べき等 trace_id 確認', es: 'trace_id idempotente verificado' },
      },
    ],
    endpointIds: ['stripe-payment-intent', 'stripe-subscription-retrieve'],
  },
  {
    id: 'col-openai-responses',
    slug: 'openai/responses-reasoning',
    category: 'ai-agents',
    publisher: 'OpenAI Developers',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.openai.com',
    forksCount: 18420,
    watchersCount: 9310,
    latencyMs: 112,
    uptimePct: 99.95,
    updatedOrder: 3,
    updatedAgo: { en: '1d ago', 'zh-CN': '1天前', ja: '1日前', es: 'Hace 1d' },
    tags: ['LLM', 'Structured Output', 'Tools'],
    name: {
      en: 'OpenAI Responses & Reasoning API',
      'zh-CN': 'OpenAI Responses 推理模型 API',
      ja: 'OpenAI Responses & 推論 API',
      es: 'API OpenAI Responses y Razonamiento',
    },
    description: {
      en: 'Unified text, tool calling, and structured coding response generation with caching telemetry.',
      'zh-CN': '统一大模型推理、结构化 JSON 输出与工程工具函数调用接口集合。',
      ja: 'ツール呼び出しと構造化出力を備えた統合推論 API コレクション。',
      es: 'Generación unificada de texto, llamadas a herramientas y salidas estructuradas.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Production', 'zh-CN': '生产环境', ja: '本番環境', es: 'Producción' },
        baseUrl: 'https://api.openai.com',
      },
      {
        id: 'mock',
        label: { en: 'Local Relay Mock', 'zh-CN': '本地中继 Mock', ja: 'ローカルモック', es: 'Relay Mock' },
        baseUrl: 'https://mock.birdcoder.dev/openai',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      'X-Client-Surface': 'birdcoder-market',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Inference status 2xx", () => pm.response.to.be.success);',
        label: { en: 'HTTP Status 2xx', 'zh-CN': '推理请求成功 2xx', ja: '推論成功 2xx', es: 'Estado 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("ACK within 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Stream ACK < 400ms', 'zh-CN': '首包确认低于 400ms', ja: '初回 ACK < 400ms', es: 'ACK < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID issued", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Response trace_id valid', 'zh-CN': '返回有效 trace_id', ja: 'trace_id 検証済み', es: 'trace_id válido' },
      },
    ],
    endpointIds: ['openai-responses-create', 'openai-embeddings-create'],
  },
  {
    id: 'col-github-rest',
    slug: 'github/prs-and-actions',
    category: 'devtools-ci',
    publisher: 'GitHub Verified',
    verified: true,
    authScheme: 'OAuth 2.0',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.github.com',
    forksCount: 14900,
    watchersCount: 7640,
    latencyMs: 64,
    uptimePct: 99.99,
    updatedOrder: 4,
    updatedAgo: { en: '6h ago', 'zh-CN': '6小时前', ja: '6時間前', es: 'Hace 6h' },
    tags: ['Git', 'Pull Requests', 'CI/CD'],
    name: {
      en: 'GitHub Pull Requests & Actions API',
      'zh-CN': 'GitHub PR 审查与 Actions CI 集合',
      ja: 'GitHub Pull Requests & Actions API',
      es: 'API GitHub Pull Requests y Actions',
    },
    description: {
      en: 'Inspect pull request file diffs and dispatch automated CI release gates programmatically.',
      'zh-CN': '程序化读取 PR 文件变更 Diff 并调度 GitHub Actions 自动化门禁构建。',
      ja: 'PR の変更ファイル取得と GitHub Actions ワークフロー起動を行う公式 API。',
      es: 'Inspecciona diffs de pull requests y dispara flujos CI automatizados.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'GitHub Cloud', 'zh-CN': 'GitHub 云端', ja: 'GitHub クラウド', es: 'GitHub Cloud' },
        baseUrl: 'https://api.github.com',
      },
      {
        id: 'staging',
        label: { en: 'Enterprise Server', 'zh-CN': '企业私服', ja: 'Enterprise', es: 'Enterprise Server' },
        baseUrl: 'https://ghe.internal.birdcoder.dev/api/v3',
      },
    ],
    defaultHeaders: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("GitHub API 2xx", () => pm.response.to.be.success);',
        label: { en: 'HTTP Status 2xx', 'zh-CN': 'GitHub API 响应 2xx', ja: 'GitHub API 2xx', es: 'GitHub API 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Latency < 400ms', 'zh-CN': '延迟低于 400ms', ja: 'レイテンシ < 400ms', es: 'Latencia < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Audit trace_id attached', 'zh-CN': '审计 trace_id 已附带', ja: '監査 trace_id 確認', es: 'trace_id de auditoría adjunto' },
      },
    ],
    endpointIds: ['github-pr-files', 'github-actions-dispatch'],
  },
  {
    id: 'col-supabase-db',
    slug: 'supabase/postgres-rpc-rest',
    category: 'data-db',
    publisher: 'Supabase',
    verified: true,
    authScheme: 'API Key',
    openApiVersion: '3.0.3',
    baseUrl: 'https://db.birdcoder.dev',
    forksCount: 9150,
    watchersCount: 4820,
    latencyMs: 42,
    uptimePct: 99.97,
    updatedOrder: 5,
    updatedAgo: { en: '1d ago', 'zh-CN': '1天前', ja: '1日前', es: 'Hace 1d' },
    tags: ['Postgres', 'PostgREST', 'EXPLAIN'],
    name: {
      en: 'Supabase Postgres & EXPLAIN API',
      'zh-CN': 'Supabase Postgres 与性能剖析 API',
      ja: 'Supabase Postgres & EXPLAIN API',
      es: 'API Supabase Postgres y EXPLAIN',
    },
    description: {
      en: 'Profile Postgres execution plans, index coverage, and typed RPC functions safely across ephemeral branches.',
      'zh-CN': '安全剖析临时分支数据库的 SQL 执行计划、索引覆盖率与强类型 RPC 接口。',
      ja: '一時ブランチ DB の SQL 実行計画とインデックス網羅率を安全に解析します。',
      es: 'Perfila planes SQL, cobertura de índices y RPC tipados en ramas efímeras.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Primary Pool', 'zh-CN': '主连接池', ja: 'プライマリ', es: 'Pool Principal' },
        baseUrl: 'https://db.birdcoder.dev',
      },
      {
        id: 'staging',
        label: { en: 'Preview Branch', 'zh-CN': '预览分支库', ja: 'プレビューブランチ', es: 'Rama Preview' },
        baseUrl: 'https://branch-db.birdcoder.dev',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("RPC OK", () => pm.response.to.be.success);',
        label: { en: 'RPC returns 2xx', 'zh-CN': 'RPC 返回 2xx 成功', ja: 'RPC 2xx 成功', es: 'RPC devuelve 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Plan inspection < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Query inspection < 400ms', 'zh-CN': '执行计划分析 < 400ms', ja: '解析 < 400ms', es: 'Análisis < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Query trace_id logged', 'zh-CN': '查询链路 trace_id 已记录', ja: 'trace_id 記録済み', es: 'trace_id registrado' },
      },
    ],
    endpointIds: ['supabase-rpc-query', 'supabase-vector-match'],
  },
  {
    id: 'col-cloudflare-edge',
    slug: 'cloudflare/workers-edge-v4',
    category: 'cloud-infra',
    publisher: 'Cloudflare',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.cloudflare.com',
    forksCount: 7410,
    watchersCount: 3610,
    latencyMs: 35,
    uptimePct: 99.99,
    updatedOrder: 6,
    updatedAgo: { en: '3d ago', 'zh-CN': '3天前', ja: '3日前', es: 'Hace 3d' },
    tags: ['Edge', 'Workers', 'Global PoP'],
    name: {
      en: 'Cloudflare Workers & Edge Deploy API',
      'zh-CN': 'Cloudflare 边缘 Worker 部署 API',
      ja: 'Cloudflare Workers エッジ配備 API',
      es: 'API Cloudflare Workers y Borde',
    },
    description: {
      en: 'Deploy zero-cold-start edge scripts and inspect global PoP routing rollouts.',
      'zh-CN': '部署零冷启动边缘计算脚本并管理全球节点灰度路由。',
      ja: 'コールドスタートゼロの Workers スクリプトを世界エッジノードへ配信します。',
      es: 'Despliega scripts edge sin arranque en frío en toda la red PoP.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Global PoPs', 'zh-CN': '全球边缘节点', ja: 'グローバル PoP', es: 'PoPs Globales' },
        baseUrl: 'https://api.cloudflare.com',
      },
      {
        id: 'mock',
        label: { en: 'Local Miniflare', 'zh-CN': '本地模拟器', ja: 'ローカル検証', es: 'Miniflare Local' },
        baseUrl: 'https://mock.birdcoder.dev/cf',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Deploy 2xx", () => pm.response.to.be.success);',
        label: { en: 'Edge rollout 2xx', 'zh-CN': '边缘发布成功 2xx', ja: 'エッジ配備 2xx', es: 'Despliegue 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Edge response < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Control plane < 400ms', 'zh-CN': '控制面延迟 < 400ms', ja: 'コントロール面 < 400ms', es: 'Plano control < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Deployment trace_id valid', 'zh-CN': '发布 trace_id 有效', ja: '配備 trace_id 確認', es: 'trace_id válido' },
      },
    ],
    endpointIds: ['cf-workers-deploy', 'cf-purge-cache'],
  },
  {
    id: 'col-wechat-pay',
    slug: 'wechatpay/merchant-v3',
    category: 'payments-fintech',
    publisher: 'WeChat Pay Open',
    verified: true,
    authScheme: 'HMAC-SHA256',
    openApiVersion: '3.0.2',
    baseUrl: 'https://api.mch.weixin.qq.com',
    forksCount: 6840,
    watchersCount: 3290,
    latencyMs: 59,
    uptimePct: 99.99,
    updatedOrder: 7,
    updatedAgo: { en: '4d ago', 'zh-CN': '4天前', ja: '4日前', es: 'Hace 4d' },
    tags: ['WeChat Pay v3', 'Native QR', 'Mini Program'],
    name: {
      en: 'WeChat Pay v3 Merchant Collection',
      'zh-CN': '微信支付 v3 商户收单 API 集合',
      ja: 'WeChat Pay v3 加盟店決済コレクション',
      es: 'Colección Comercio WeChat Pay v3',
    },
    description: {
      en: 'Official v3 Native QR order creation and signed merchant notification APIs.',
      'zh-CN': '支持 Native 扫码收单与小程序支付的微信支付 v3 官方标准接口集合。',
      ja: 'Native QR 決済と署名通知に対応した WeChat Pay v3 公式コレクション。',
      es: 'Creación de órdenes QR Native y notificaciones firmadas WeChat Pay v3.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Mainland Gateway', 'zh-CN': '中国大陆主网关', ja: '中国本土本番', es: 'Gateway Principal' },
        baseUrl: 'https://api.mch.weixin.qq.com',
      },
      {
        id: 'mock',
        label: { en: 'Sandbox Mock', 'zh-CN': '商户沙箱', ja: 'サンドボックス', es: 'Sandbox Mock' },
        baseUrl: 'https://mock.birdcoder.dev/wechatpay',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Order accepted", () => pm.response.to.be.success);',
        label: { en: 'Order endpoint 2xx', 'zh-CN': '下单接口响应 2xx', ja: '注文 2xx 応答', es: 'Orden HTTP 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Payment ACK < 400ms', 'zh-CN': '支付网关响应 < 400ms', ja: '決済 ACK < 400ms', es: 'Pago ACK < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Signature trace_id ok', 'zh-CN': '签名链路 trace_id 通过', ja: '署名 trace_id 確認', es: 'trace_id verificado' },
      },
    ],
    endpointIds: ['wechat-native-order', 'wechat-order-query'],
  },
  {
    id: 'col-slack-webhooks',
    slug: 'slack/engineering-alerts',
    category: 'communication',
    publisher: 'Slack Platform',
    verified: true,
    authScheme: 'OAuth 2.0',
    openApiVersion: '3.0.3',
    baseUrl: 'https://slack.com',
    forksCount: 5320,
    watchersCount: 2410,
    latencyMs: 74,
    uptimePct: 99.96,
    updatedOrder: 8,
    updatedAgo: { en: '5d ago', 'zh-CN': '5天前', ja: '5日前', es: 'Hace 5d' },
    tags: ['Block Kit', 'ChatOps', 'Approvals'],
    name: {
      en: 'Slack Block Kit & Review Alerts API',
      'zh-CN': 'Slack 研发协同与审批消息 API',
      ja: 'Slack Block Kit & 承認通知 API',
      es: 'API Slack Block Kit y Alertas PR',
    },
    description: {
      en: 'Deliver interactive PR review summaries and release approval buttons to engineering channels.',
      'zh-CN': '向研发协作频道实时发送可交互的 PR 审查报告与合并审批卡片。',
      ja: 'エンジニアチャンネルへ対話的な PR レビュー通知を配信します。',
      es: 'Envía tarjetas interactivas de revisión de PR a canales de ingeniería.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Slack Web API', 'zh-CN': 'Slack 正式服务', ja: 'Slack Web API', es: 'Slack Web API' },
        baseUrl: 'https://slack.com',
      },
      {
        id: 'mock',
        label: { en: 'Channel Mock', 'zh-CN': '模拟频道', ja: 'チャンネルモック', es: 'Mock Canal' },
        baseUrl: 'https://mock.birdcoder.dev/slack',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Message queued", () => pm.response.to.be.success);',
        label: { en: 'Slack API 2xx', 'zh-CN': '消息发送成功 2xx', ja: 'Slack API 2xx', es: 'Slack API 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Delivery < 400ms', 'zh-CN': '投递耗时 < 400ms', ja: '配信 < 400ms', es: 'Entrega < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Event trace_id issued', 'zh-CN': '事件 trace_id 已签发', ja: 'イベント trace_id 発行', es: 'trace_id emitido' },
      },
    ],
    endpointIds: ['slack-post-review-card', 'slack-thread-history'],
  },
  {
    id: 'col-auth-iam',
    slug: 'birdcoder/appbase-iam-v3',
    category: 'auth-security',
    publisher: 'Birdcoder Security',
    verified: true,
    authScheme: 'OAuth 2.0',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.birdcoder.dev',
    forksCount: 3920,
    watchersCount: 1850,
    latencyMs: 48,
    uptimePct: 99.99,
    updatedOrder: 9,
    updatedAgo: { en: '1d ago', 'zh-CN': '1天前', ja: '1日前', es: 'Hace 1d' },
    tags: ['IAM', 'RBAC', 'Passkeys'],
    name: {
      en: 'Appbase IAM & Scoped Token API',
      'zh-CN': 'Appbase 企业 IAM 与 RBAC 鉴权 API',
      ja: 'Appbase IAM & RBAC 認証 API',
      es: 'API Appbase IAM y Tokens RBAC',
    },
    description: {
      en: 'Tenant-isolated token exchange, customer console auth, and audit policy controls.',
      'zh-CN': '多租户组织鉴权、客户控制台令牌签发与零留存企业安全审计接口。',
      ja: 'テナント分離トークン交換とエンタープライズ監査制御 API。',
      es: 'Intercambio de tokens por tenant, consola cliente y políticas de auditoría.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'IAM Cloud', 'zh-CN': 'IAM 云端', ja: 'IAM 本番', es: 'IAM Cloud' },
        baseUrl: 'https://api.birdcoder.dev',
      },
      {
        id: 'staging',
        label: { en: 'Standalone Local', 'zh-CN': '单机本地模式', ja: 'スタンドアロン', es: 'Standalone' },
        baseUrl: 'http://127.0.0.1:3000',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      'X-Appbase-Surface': 'app',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("IAM exchange 2xx", () => pm.response.to.be.success);',
        label: { en: 'IAM Token 2xx', 'zh-CN': '令牌换取 2xx', ja: 'IAM トークン 2xx', es: 'Token IAM 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Auth latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Auth verify < 400ms', 'zh-CN': '鉴权核验 < 400ms', ja: '認証検証 < 400ms', es: 'Verificación < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Audit trace_id logged', 'zh-CN': '审计 trace_id 已记录', ja: '監査 trace_id 記録', es: 'trace_id auditado' },
      },
    ],
    endpointIds: ['iam-token-exchange', 'iam-key-revoke'],
  },
  {
    id: 'col-alibaba-bailian',
    slug: 'alibabacloud/bailian-qwen-api',
    category: 'ai-agents',
    publisher: 'Alibaba Cloud Bailian',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://dashscope.aliyuncs.com',
    forksCount: 6180,
    watchersCount: 2940,
    latencyMs: 82,
    uptimePct: 99.96,
    updatedOrder: 10,
    updatedAgo: { en: '8h ago', 'zh-CN': '8小时前', ja: '8時間前', es: 'Hace 8h' },
    tags: ['Qwen-Coder', 'Rerank', 'OpenAI Compatible'],
    name: {
      en: 'Alibaba Cloud Bailian Qwen & Rerank API',
      'zh-CN': '阿里云百炼 Qwen 与重排序 API 集合',
      ja: 'Alibaba Cloud Bailian Qwen & Rerank API',
      es: 'API Alibaba Cloud Bailian Qwen y Rerank',
    },
    description: {
      en: 'High-throughput Qwen-Coder completions and semantic context reranking collection for enterprise RAG pipelines.',
      'zh-CN': '企业级通义千问 Qwen-Coder 编程推理与语义检索重排序（Rerank）官方服务集。',
      ja: 'Qwen-Coder 補完と意味的コンテキスト再ランクを提供する企業向けコレクション。',
      es: 'Colección empresarial para inferencia Qwen-Coder y reordenamiento semántico RAG.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'DashScope CN', 'zh-CN': '百炼北京生产网关', ja: 'DashScope 本番', es: 'DashScope CN' },
        baseUrl: 'https://dashscope.aliyuncs.com',
      },
      {
        id: 'staging',
        label: { en: 'Singapore Intl', 'zh-CN': '新加坡国际网关', ja: 'シンガポール', es: 'Singapur Intl' },
        baseUrl: 'https://dashscope-intl.aliyuncs.com',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
      'X-DashScope-Async': 'disable',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Bailian API 2xx", () => pm.response.to.be.success);',
        label: { en: 'HTTP Status 2xx', 'zh-CN': '百炼接口响应 2xx', ja: 'Bailian API 2xx', es: 'Bailian API 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Gateway ACK < 400ms', 'zh-CN': '网关确认 < 400ms', ja: 'ゲートウェイ < 400ms', es: 'Latencia < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Request trace_id attached', 'zh-CN': '链路 trace_id 已附带', ja: 'trace_id 確認', es: 'trace_id incluido' },
      },
    ],
    endpointIds: ['bailian-qwen-chat', 'bailian-text-rerank'],
  },
  {
    id: 'col-vercel-cloud',
    slug: 'vercel/deployments-domains-v13',
    category: 'cloud-infra',
    publisher: 'Vercel Platform',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.vercel.com',
    forksCount: 8290,
    watchersCount: 4120,
    latencyMs: 54,
    uptimePct: 99.98,
    updatedOrder: 11,
    updatedAgo: { en: '12h ago', 'zh-CN': '12小时前', ja: '12時間前', es: 'Hace 12h' },
    tags: ['Deployments', 'Edge DNS', 'Previews'],
    name: {
      en: 'Vercel Deployments & Domains API',
      'zh-CN': 'Vercel 预览发布与边缘域名 API',
      ja: 'Vercel デプロイ & ドメイン API',
      es: 'API Vercel Despliegues y Dominios',
    },
    description: {
      en: 'Create immutable preview deployments per PR branch and verify custom domains with automated TLS.',
      'zh-CN': '按 PR 分支自动化触发不可变预览部署并校验自定义域名 TLS 证书状态。',
      ja: 'PR ブランチごとのプレビュー配信とカスタムドメイン TLS 検証を行います。',
      es: 'Crea despliegues preview inmutables por rama PR y verifica dominios con TLS automático.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Vercel Edge API', 'zh-CN': 'Vercel 生产网关', ja: 'Vercel 本番', es: 'Vercel Edge API' },
        baseUrl: 'https://api.vercel.com',
      },
      {
        id: 'mock',
        label: { en: 'Local Mock', 'zh-CN': '本地沙箱 Mock', ja: 'ローカルモック', es: 'Mock Local' },
        baseUrl: 'https://mock.birdcoder.dev/vercel',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Vercel API 2xx", () => pm.response.to.be.success);',
        label: { en: 'Deployment API 2xx', 'zh-CN': '部署接口响应 2xx', ja: 'Vercel API 2xx', es: 'Vercel API 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Control plane < 400ms', 'zh-CN': '控制面耗时 < 400ms', ja: '応答 < 400ms', es: 'Latencia < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Deployment trace_id ok', 'zh-CN': '部署 trace_id 有效', ja: 'trace_id 確認', es: 'trace_id válido' },
      },
    ],
    endpointIds: ['vercel-create-deployment', 'vercel-project-domains'],
  },
  {
    id: 'col-resend-email',
    slug: 'resend/transactional-email-v1',
    category: 'communication',
    publisher: 'Resend',
    verified: true,
    authScheme: 'Bearer',
    openApiVersion: '3.1.0',
    baseUrl: 'https://api.resend.com',
    forksCount: 4460,
    watchersCount: 2050,
    latencyMs: 51,
    uptimePct: 99.98,
    updatedOrder: 12,
    updatedAgo: { en: '2d ago', 'zh-CN': '2天前', ja: '2日前', es: 'Hace 2d' },
    tags: ['DKIM', 'Transactional', 'Webhooks'],
    name: {
      en: 'Resend Transactional Email & DNS API',
      'zh-CN': 'Resend 事务邮件与发信域名 API',
      ja: 'Resend トランザクションメール & DNS API',
      es: 'API Resend Email Transaccional y DNS',
    },
    description: {
      en: 'Developer-first transactional email delivery and automated DKIM/SPF domain verification endpoints.',
      'zh-CN': '面向开发者的事务型邮件投递与自动化 DKIM/SPF 发信域名校验接口集合。',
      ja: '開発者向けトランザクションメール送信と DKIM/SPF 検証 API。',
      es: 'Entrega de correo transaccional y verificación automática de dominios DKIM/SPF.',
    },
    environments: [
      {
        id: 'production',
        label: { en: 'Resend Cloud', 'zh-CN': 'Resend 云端网关', ja: 'Resend 本番', es: 'Resend Cloud' },
        baseUrl: 'https://api.resend.com',
      },
      {
        id: 'mock',
        label: { en: 'Sandbox Sink', 'zh-CN': '测试沙箱收件箱', ja: 'テスト受信箱', es: 'Sandbox Sink' },
        baseUrl: 'https://mock.birdcoder.dev/resend',
      },
    ],
    defaultHeaders: {
      'Content-Type': 'application/json',
    },
    sampleAssertions: [
      {
        id: 'status-2xx',
        script: 'pm.test("Email API 2xx", () => pm.response.to.be.success);',
        label: { en: 'Delivery API 2xx', 'zh-CN': '邮件接口响应 2xx', ja: 'メール API 2xx', es: 'Email API 2xx' },
      },
      {
        id: 'latency-sla',
        script: 'pm.test("Latency < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));',
        label: { en: 'Queue latency < 400ms', 'zh-CN': '入队耗时 < 400ms', ja: 'キュー応答 < 400ms', es: 'Cola < 400ms' },
      },
      {
        id: 'trace-present',
        script: 'pm.test("Trace ID present", () => pm.expect(pm.response.json().trace_id).to.be.a("string"));',
        label: { en: 'Delivery trace_id ok', 'zh-CN': '投递 trace_id 已签发', ja: 'trace_id 確認', es: 'trace_id válido' },
      },
    ],
    endpointIds: ['resend-send-email', 'resend-verify-domain'],
  },
];

export const SDK_MARKET_CATEGORIES: SdkMarketCategoryMeta[] = [
  {
    id: 'all',
    labels: {
      en: 'All SDKs',
      'zh-CN': '全部 SDK',
      ja: 'すべての SDK',
      es: 'Todos los SDKs',
    },
  },
  {
    id: 'official-core',
    labels: {
      en: 'Official Core SDKs',
      'zh-CN': '官方核心 SDK',
      ja: '公式コア SDK',
      es: 'SDKs Oficiales',
    },
  },
  {
    id: 'agent-bridges',
    labels: {
      en: 'Agent & Relay Bridges',
      'zh-CN': '智能体与移动中继',
      ja: 'リレー・ブリッジ',
      es: 'Puentes de Agentes',
    },
  },
  {
    id: 'ide-cli',
    labels: {
      en: 'CLI & Headless Tools',
      'zh-CN': 'CLI 与无头工具链',
      ja: 'CLI・ヘッドレス',
      es: 'CLI y Headless',
    },
  },
  {
    id: 'frameworks',
    labels: {
      en: 'Systems & Enterprise',
      'zh-CN': '系统级与企业框架',
      ja: 'システム・企業向け',
      es: 'Sistemas y Enterprise',
    },
  },
];

export const SDK_REFERENCE_PACKAGES: SdkLanguageSpec[] = [
  {
    id: 'typescript',
    label: 'TypeScript / Node.js',
    category: 'official-core',
    registry: 'npm',
    publisher: 'Birdcoder Official',
    verifiedPublisher: true,
    weeklyInstalls: '148k/wk',
    license: 'MIT',
    starsCount: 4820,
    forksCount: 640,
    typeSafeBadge: 'TypeScript 5.6 Strict',
    packageName: '@birdcoder/sdk',
    version: 'v3.2.0',
    installCmd: 'npm install @birdcoder/sdk',
    initSnippet: `import { BirdcoderClient } from '@birdcoder/sdk';

const client = new BirdcoderClient({
  apiKey: process.env.BIRDCODER_API_KEY,
  defaultSandbox: 'cloud_isolated',
});`,
    summary: {
      en: 'Zero-dependency official TypeScript SDK with streaming task runs, Zod validation, and automatic idempotency keys.',
      'zh-CN': '零依赖官方 TypeScript SDK，内置流式任务响应、Zod 强类型校验与自动幂等保护。',
      ja: 'ゼロ依存の公式 TypeScript SDK。ストリーミング実行と型検証を備えます。',
      es: 'SDK oficial TypeScript sin dependencias con streaming tipado y claves de idempotencia.',
    },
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
    category: 'official-core',
    registry: 'PyPI',
    publisher: 'Birdcoder Official',
    verifiedPublisher: true,
    weeklyInstalls: '96k/wk',
    license: 'MIT',
    starsCount: 3640,
    forksCount: 412,
    typeSafeBadge: 'Pydantic v2 · Python 3.10+',
    packageName: 'birdcoder',
    version: 'v2.9.1',
    installCmd: 'pip install birdcoder',
    initSnippet: `import os
from birdcoder import Birdcoder

client = Birdcoder(api_key=os.environ["BIRDCODER_API_KEY"])`,
    summary: {
      en: 'AsyncIO and synchronous Python SDK built for FastAPI pipelines, AI agents, and automated pytest gates.',
      'zh-CN': '为 FastAPI 服务、AI 智能体与 pytest 回归测试打造的同步/异步 Python SDK。',
      ja: 'FastAPI 連携や自動 pytest 検証向けに最適化された同期/非同期 Python SDK。',
      es: 'SDK Python síncrono y AsyncIO para FastAPI, agentes IA y pipelines pytest.',
    },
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
    category: 'agent-bridges',
    registry: 'Go Modules',
    publisher: 'Birdcoder Systems',
    verifiedPublisher: true,
    weeklyInstalls: '54k/wk',
    license: 'Apache-2.0',
    starsCount: 2190,
    forksCount: 285,
    typeSafeBadge: 'Go 1.22+ · HTTP/2',
    packageName: 'github.com/birdcoder/birdcoder-go',
    version: 'v1.7.4',
    installCmd: 'go get github.com/birdcoder/birdcoder-go',
    initSnippet: `package main

import "github.com/birdcoder/birdcoder-go"

client := birdcoder.NewClient(birdcoder.WithEnvAPIKey())`,
    summary: {
      en: 'High-concurrency Go SDK and mobile push relay module for low-latency orchestration backends.',
      'zh-CN': '高并发后端调度与移动端生物审批中继 Go 模块，原生支持 HTTP/2 多路复用。',
      ja: '高並列バックエンドとモバイル承認リレー向けの軽量 Go モジュール。',
      es: 'Módulo Go de alta concurrencia y relay móvil HTTP/2 de baja latencia.',
    },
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
      {
        id: 'go-sandbox-stream',
        signature: 'client.Sandboxes.StreamLogs(ctx, &birdcoder.StreamOpts{Repo, Command}) (<-chan LogFrame, error)',
        returnType: '<-chan birdcoder.LogFrame',
        defaultRepo: 'acme/edge-gateway',
        defaultInput: 'go test ./... -race -count=1',
        title: {
          en: 'client.Sandboxes.StreamLogs()',
          'zh-CN': 'client.Sandboxes.StreamLogs() 流式日志',
          ja: 'client.Sandboxes.StreamLogs()',
          es: 'client.Sandboxes.StreamLogs()',
        },
        summary: {
          en: 'Streams Go test race-detector frames over gRPC/HTTP2 with context cancellation.',
          'zh-CN': '通过 HTTP/2 实时流式拉取沙箱编译与竞态检测日志帧，原生支持 Context 超时取消。',
          ja: 'HTTP/2 経由でテストと競合検出ログをリアルタイムストリーミングします。',
          es: 'Transmite logs de pruebas y detector de carreras vía HTTP/2 con cancelación por Context.',
        },
        params: [
          {
            name: 'Repo',
            type: 'string',
            required: true,
            description: {
              en: 'Repository workspace identifier.',
              'zh-CN': '目标仓库标识。',
              ja: '対象リポジトリ。',
              es: 'Identificador del repositorio.',
            },
          },
          {
            name: 'Command',
            type: 'string',
            required: true,
            description: {
              en: 'Test or build command.',
              'zh-CN': '待流式执行的测试指令。',
              ja: '実行コマンド。',
              es: 'Comando a ejecutar.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'cli',
    label: 'CLI / Headless Exec',
    category: 'ide-cli',
    registry: 'CLI',
    publisher: 'Birdcoder Official',
    verifiedPublisher: true,
    weeklyInstalls: '112k/wk',
    license: 'Apache-2.0',
    starsCount: 5410,
    forksCount: 730,
    typeSafeBadge: 'NDJSON Schema · Rust Core',
    packageName: '@birdcoder/cli',
    version: 'v2.6.0',
    installCmd: 'npm install -g @birdcoder/cli',
    initSnippet: `# Authenticate once or pass BIRDCODER_API_KEY in CI
birdcoder login --sso`,
    summary: {
      en: 'Open-source Rust CLI with interactive TUI, MCP server host, and CI headless NDJSON streaming.',
      'zh-CN': '开源 Rust 命令行智能体，支持本地 Git Worktree、MCP 协议挂载与 CI 无头流式输出。',
      ja: 'ローカル Worktree、MCP 連携、CI ヘッドレス実行を備えたオープンソース CLI。',
      es: 'CLI Rust de código abierto con TUI interactivo, host MCP y streaming NDJSON para CI.',
    },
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
      {
        id: 'cli-mcp-serve',
        signature: 'birdcoder mcp serve --transport stdio --read-only',
        returnType: 'JSON-RPC 2.0 Stream',
        defaultRepo: 'acme/platform-infra',
        defaultInput: 'Expose read-only git_diff and test_runner tools to IDE client',
        title: {
          en: 'birdcoder mcp serve',
          'zh-CN': 'birdcoder mcp serve MCP 宿主',
          ja: 'birdcoder mcp serve',
          es: 'birdcoder mcp serve',
        },
        summary: {
          en: 'Starts a local MCP stdio or SSE bridge exposing sandboxed repo tools to any IDE.',
          'zh-CN': '拉起本地 MCP 协议服务，把受控的 Git Diff 与测试运行工具暴露给任意 IDE。',
          ja: 'ローカル MCP サーバーを起動し、安全なリポジトリツールを IDE へ提供します。',
          es: 'Inicia un puente MCP stdio local exponiendo herramientas seguras al IDE.',
        },
        params: [
          {
            name: '--transport',
            type: "'stdio' | 'sse'",
            required: false,
            description: {
              en: 'MCP transport binding.',
              'zh-CN': 'MCP 传输通道类型。',
              ja: 'MCP トランスポート種別。',
              es: 'Tipo de transporte MCP.',
            },
          },
          {
            name: 'scope',
            type: 'string',
            required: true,
            description: {
              en: 'Tool capability scope.',
              'zh-CN': '工具暴露权限范围。',
              ja: 'ツール公開スコープ。',
              es: 'Alcance de capacidades.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'rust',
    label: 'Rust (birdcoder-rs)',
    category: 'frameworks',
    registry: 'Crates.io',
    publisher: 'Birdcoder Systems',
    verifiedPublisher: true,
    weeklyInstalls: '29k/wk',
    license: 'Apache-2.0',
    starsCount: 1840,
    forksCount: 195,
    typeSafeBadge: 'Tokio · Serde Zero-Copy',
    packageName: 'birdcoder-sdk',
    version: 'v1.4.0',
    installCmd: 'cargo add birdcoder-sdk --features tokio-tls',
    initSnippet: `use birdcoder_sdk::Client;

let client = Client::from_env()?;`,
    summary: {
      en: 'High-throughput Rust crate for custom desktop Tauri shells, sandboxes, and embedded agent runtimes.',
      'zh-CN': '面向 Tauri 桌面宿主、沙箱容器引擎与超低延迟代理节点的零拷贝 Rust SDK。',
      ja: 'Tauri デスクトップや組込みエージェント基盤向けの高速 Rust SDK。',
      es: 'Crate Rust de alto rendimiento para shells Tauri, sandboxes y agentes embebidos.',
    },
    methods: [
      {
        id: 'rust-sandbox-spawn',
        signature: 'client.sandboxes().spawn(SpawnConfig { repo, command }).await?',
        returnType: 'Result<SandboxExit, SdkError>',
        defaultRepo: 'acme/desktop-tauri',
        defaultInput: 'cargo test --workspace --locked',
        title: {
          en: 'client.sandboxes().spawn()',
          'zh-CN': 'client.sandboxes().spawn() 沙箱拉起',
          ja: 'client.sandboxes().spawn()',
          es: 'client.sandboxes().spawn()',
        },
        summary: {
          en: 'Spawns an OS-isolated seatbelt or container sandbox via Rust async traits.',
          'zh-CN': '基于异步 Rust 调度操作系统级安全隔离容器或 Seatbelt 沙箱。',
          ja: '非同期 Rust 経由で OS レベルの隔離サンドボックスを起動します。',
          es: 'Inicia un sandbox aislado por sistema operativo mediante Tokio async.',
        },
        params: [
          {
            name: 'repo',
            type: 'String',
            required: true,
            description: {
              en: 'Repository workspace identifier.',
              'zh-CN': '工作区仓库标识。',
              ja: 'ワークスペースリポジトリ。',
              es: 'Identificador del repositorio.',
            },
          },
          {
            name: 'command',
            type: 'String',
            required: true,
            description: {
              en: 'Command to verify inside sandbox.',
              'zh-CN': '沙箱内执行验证命令。',
              ja: '検証コマンド。',
              es: 'Comando a verificar.',
            },
          },
        ],
      },
      {
        id: 'rust-worktree-diff',
        signature: 'client.worktrees().inspect_diff(DiffQuery { repo, base_ref }).await?',
        returnType: 'Result<Vec<HunkPatch>, SdkError>',
        defaultRepo: 'acme/core-engine',
        defaultInput: 'Compare origin/main against feat/tokio-pool for unsafe blocks',
        title: {
          en: 'client.worktrees().inspect_diff()',
          'zh-CN': 'client.worktrees().inspect_diff() 差分扫描',
          ja: 'client.worktrees().inspect_diff()',
          es: 'client.worktrees().inspect_diff()',
        },
        summary: {
          en: 'Zero-copy git worktree diff parser returning typed hunk patches and safety hints.',
          'zh-CN': '零拷贝解析 Git Worktree 变更块，检测 unsafe 边界与并发锁风险。',
          ja: 'Worktree の差分をゼロコピーで解析し、安全性ヒントを返します。',
          es: 'Analizador zero-copy de diffs en worktrees con detección de riesgos.',
        },
        params: [
          {
            name: 'repo',
            type: 'String',
            required: true,
            description: {
              en: 'Repository slug.',
              'zh-CN': '仓库路径标识。',
              ja: 'リポジトリ識別子。',
              es: 'Slug del repositorio.',
            },
          },
          {
            name: 'base_ref',
            type: 'String',
            required: true,
            description: {
              en: 'Target Git branch or commit SHA.',
              'zh-CN': '基线分支或提交哈希。',
              ja: '比較元ブランチまたは SHA。',
              es: 'Rama o SHA base.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'java',
    label: 'Java 21 (Maven)',
    category: 'official-core',
    registry: 'Maven',
    publisher: 'Birdcoder Official',
    verifiedPublisher: true,
    weeklyInstalls: '42k/wk',
    license: 'Apache-2.0',
    starsCount: 1960,
    forksCount: 235,
    typeSafeBadge: 'Java 21 Records · Spring Boot 3',
    packageName: 'com.birdcoder:birdcoder-sdk',
    version: 'v2.3.0',
    installCmd: 'mvn dependency:get -Dartifact=com.birdcoder:birdcoder-sdk:2.3.0',
    initSnippet: `import com.birdcoder.sdk.BirdcoderClient;

var client = BirdcoderClient.builder()
    .apiKey(System.getenv("BIRDCODER_API_KEY"))
    .build();`,
    summary: {
      en: 'Enterprise Java 21 SDK with Spring Boot 3 starter, Virtual Threads support, and Maven/Gradle BOM.',
      'zh-CN': '面向企业级 Spring Boot 3 与 Java 21 虚拟线程的官方 Maven SDK，内置完整 BOM 依赖管理。',
      ja: 'Spring Boot 3 と仮想スレッドに対応したエンタープライズ Java 21 SDK。',
      es: 'SDK empresarial Java 21 con starter Spring Boot 3 e hilos virtuales.',
    },
    methods: [
      {
        id: 'java-tasks-submit',
        signature: 'client.tasks().submit(TaskRequest.of(repo, prompt)): TaskRun',
        returnType: 'com.birdcoder.sdk.model.TaskRun',
        defaultRepo: 'acme/spring-ledger',
        defaultInput: 'Migrate JDBC batch writer to Spring Data JPA 3.4 with Flyway guard',
        title: {
          en: 'client.tasks().submit()',
          'zh-CN': 'client.tasks().submit() 任务提交',
          ja: 'client.tasks().submit()',
          es: 'client.tasks().submit()',
        },
        summary: {
          en: 'Submits Maven/Gradle build and JUnit 5 verification tasks via Virtual Threads.',
          'zh-CN': '通过 Java 虚拟线程提交 Maven/Gradle 构建与 JUnit 5 回归验证任务。',
          ja: '仮想スレッド経由で Maven/JUnit 5 検証タスクを実行します。',
          es: 'Envía tareas Maven/Gradle y pruebas JUnit 5 mediante hilos virtuales.',
        },
        params: [
          {
            name: 'repo',
            type: 'String',
            required: true,
            description: {
              en: 'Target JVM repository slug.',
              'zh-CN': '目标 JVM 工程仓库。',
              ja: '対象 JVM リポジトリ。',
              es: 'Repositorio JVM destino.',
            },
          },
          {
            name: 'prompt',
            type: 'String',
            required: true,
            description: {
              en: 'Refactoring and JUnit expectation.',
              'zh-CN': '重构描述与 JUnit 验收条件。',
              ja: 'リファクタ指示と JUnit 条件。',
              es: 'Instrucción de refactor y expectativas JUnit.',
            },
          },
        ],
      },
      {
        id: 'java-reviews-verify',
        signature: 'client.reviews().verifyBinaryCompat(CompatCheck.of(repo, target)): CompatReport',
        returnType: 'com.birdcoder.sdk.model.CompatReport',
        defaultRepo: 'acme/payments-jvm',
        defaultInput: 'Verify public API binary compatibility across v2.x minor release',
        title: {
          en: 'client.reviews().verifyBinaryCompat()',
          'zh-CN': 'client.reviews().verifyBinaryCompat() 兼容校验',
          ja: 'client.reviews().verifyBinaryCompat()',
          es: 'client.reviews().verifyBinaryCompat()',
        },
        summary: {
          en: 'Audits bytecode and Spring controller contracts for breaking binary changes.',
          'zh-CN': '检查字节码与 Spring 接口契约，防止次版本升级引入二进制不兼容破坏。',
          ja: 'バイトコードと Spring API 契約の破壊的変更を検出します。',
          es: 'Audita bytecode y contratos Spring frente a cambios incompatibles.',
        },
        params: [
          {
            name: 'repo',
            type: 'String',
            required: true,
            description: {
              en: 'Artifact repository.',
              'zh-CN': '组件仓库名。',
              ja: '対象リポジトリ。',
              es: 'Repositorio del artefacto.',
            },
          },
          {
            name: 'target',
            type: 'String',
            required: true,
            description: {
              en: 'Compatibility baseline specification.',
              'zh-CN': '兼容性比对基线要求。',
              ja: '互換性チェック条件。',
              es: 'Especificación base de compatibilidad.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'openai-node',
    label: 'OpenAI Agents SDK',
    category: 'agent-bridges',
    registry: 'npm',
    publisher: 'OpenAI Platform',
    verifiedPublisher: true,
    weeklyInstalls: '1.4M/wk',
    license: 'MIT',
    starsCount: 9420,
    forksCount: 1340,
    typeSafeBadge: 'ESM + CJS · Zod Structured',
    packageName: 'openai',
    version: 'v4.86.0',
    installCmd: 'npm install openai',
    initSnippet: `import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});`,
    summary: {
      en: 'Official OpenAI TypeScript/Node SDK for Responses API, tool calling, structured outputs, and Realtime streams.',
      'zh-CN': 'OpenAI 官方 TypeScript/Node 套件，原生支持 Responses API、工具调用、结构化 JSON 输出与 Realtime 流。',
      ja: 'Responses API、ツール呼び出し、構造化出力に対応した OpenAI 公式 Node SDK。',
      es: 'SDK oficial OpenAI para Responses API, function calling, salidas estructuradas y Realtime.',
    },
    methods: [
      {
        id: 'openai-responses-create',
        signature: 'await openai.responses.create({ model, input, tools }): Promise<Response>',
        returnType: 'Promise<OpenAI.Responses.Response>',
        defaultRepo: 'acme/agent-router',
        defaultInput: 'Plan multi-step tool call using reasoning effort=high with JSON Schema output',
        title: {
          en: 'openai.responses.create()',
          'zh-CN': 'openai.responses.create() 智能体响应',
          ja: 'openai.responses.create()',
          es: 'openai.responses.create()',
        },
        summary: {
          en: 'Invokes stateful Responses API with built-in tool loops and strict JSON schemas.',
          'zh-CN': '发起带工具闭环与严格 JSON Schema 约束的状态化 Responses API 推理调用。',
          ja: 'ツール実行ループと厳格 JSON スキーマを備えた Responses API を呼び出します。',
          es: 'Invoca la API Responses con bucles de herramientas y esquema JSON estricto.',
        },
        params: [
          {
            name: 'model',
            type: 'string',
            required: true,
            description: {
              en: 'Reasoning or multimodal model identifier.',
              'zh-CN': '推理或多模态模型标识。',
              ja: '推論またはマルチモーダルモデル ID。',
              es: 'Identificador del modelo.',
            },
          },
          {
            name: 'input',
            type: 'string',
            required: true,
            description: {
              en: 'User or agent turn prompt.',
              'zh-CN': '对话或任务指令内容。',
              ja: 'プロンプト入力。',
              es: 'Prompt de entrada.',
            },
          },
        ],
      },
      {
        id: 'openai-embeddings-create',
        signature: 'await openai.embeddings.create({ model, input, dimensions }): Promise<CreateEmbeddingResponse>',
        returnType: 'Promise<CreateEmbeddingResponse>',
        defaultRepo: 'acme/semantic-index',
        defaultInput: 'Embed repository symbol docs with text-embedding-3-large (1536 dims)',
        title: {
          en: 'openai.embeddings.create()',
          'zh-CN': 'openai.embeddings.create() 向量索引',
          ja: 'openai.embeddings.create()',
          es: 'openai.embeddings.create()',
        },
        summary: {
          en: 'Generates high-dimensional code & documentation vectors for RAG retrieval.',
          'zh-CN': '生成代码符号与技术文档的高精度语义向量，适配 pgvector 检索。',
          ja: 'RAG 検索向けにコードとドキュメントの高精度埋め込みベクトルを生成します。',
          es: 'Genera vectores semánticos para código y documentación RAG.',
        },
        params: [
          {
            name: 'model',
            type: 'string',
            required: true,
            description: {
              en: 'Embedding model name.',
              'zh-CN': '向量模型名称。',
              ja: '埋め込みモデル名。',
              es: 'Nombre del modelo de embedding.',
            },
          },
          {
            name: 'input',
            type: 'string | string[]',
            required: true,
            description: {
              en: 'Source text chunks to vectorize.',
              'zh-CN': '待向量化文本分片。',
              ja: 'ベクトル化対象テキスト。',
              es: 'Fragmentos de texto a vectorizar.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'bailian-sdk',
    label: 'Alibaba Cloud Bailian (DashScope)',
    category: 'agent-bridges',
    registry: 'PyPI',
    publisher: 'Alibaba Cloud Bailian',
    verifiedPublisher: true,
    weeklyInstalls: '185k/wk',
    license: 'Apache-2.0',
    starsCount: 3180,
    forksCount: 420,
    typeSafeBadge: 'Python 3.9+ · Qwen3-Coder',
    packageName: 'dashscope',
    version: 'v1.22.4',
    installCmd: 'pip install dashscope',
    initSnippet: `import os
import dashscope

dashscope.api_key = os.environ["DASHSCOPE_API_KEY"]`,
    summary: {
      en: 'Official Alibaba Cloud Model Studio (Bailian) Python SDK for Qwen3-Coder, tool-use agents, and enterprise RAG reranking.',
      'zh-CN': '阿里云百炼平台官方 Python SDK，面向 Qwen3-Coder 代码大模型、Agent 工具协同与知识库重排。',
      ja: 'Qwen3-Coder やエージェント連携、RAG リランキング向け阿里雲公式 Python SDK。',
      es: 'SDK oficial Alibaba Cloud Bailian para Qwen3-Coder, agentes y reranking RAG.',
    },
    methods: [
      {
        id: 'bailian-qwen-code',
        signature: 'Generation.call(model="qwen3-coder-plus", messages=msgs, result_format="message")',
        returnType: 'GenerationResponse',
        defaultRepo: 'acme/cloud-order-service',
        defaultInput: 'Refactor Dubbo RPC consumer retry policy with exponential backoff',
        title: {
          en: 'Generation.call(qwen3-coder)',
          'zh-CN': 'Generation.call() 代码生成',
          ja: 'Generation.call(qwen3-coder)',
          es: 'Generation.call(qwen3-coder)',
        },
        summary: {
          en: 'Executes repository-scale code synthesis and Patch generation on Qwen3-Coder.',
          'zh-CN': '调用通义千问 Qwen3-Coder 模型执行仓库级代码重构与补丁生成。',
          ja: 'Qwen3-Coder でリポジトリ規模のコード生成とパッチ作成を行います。',
          es: 'Sintetiza parches de código a escala de repositorio con Qwen3-Coder.',
        },
        params: [
          {
            name: 'model',
            type: 'str',
            required: true,
            description: {
              en: 'Model ID such as qwen3-coder-plus.',
              'zh-CN': '百炼模型标识（如 qwen3-coder-plus）。',
              ja: 'モデル ID（例: qwen3-coder-plus）。',
              es: 'ID del modelo en Bailian.',
            },
          },
          {
            name: 'messages',
            type: 'list[dict]',
            required: true,
            description: {
              en: 'Conversation context & code diff.',
              'zh-CN': '上下文消息与代码片段。',
              ja: 'コンテキストメッセージ。',
              es: 'Mensajes de contexto.',
            },
          },
        ],
      },
      {
        id: 'bailian-rerank',
        signature: 'TextReRank.call(model="gte-rerank-v2", query=q, documents=docs, top_n=5)',
        returnType: 'TextReRankResponse',
        defaultRepo: 'acme/enterprise-kb',
        defaultInput: 'Rank top 5 architecture spec passages matching OAuth PKCE migration',
        title: {
          en: 'TextReRank.call()',
          'zh-CN': 'TextReRank.call() 知识库重排',
          ja: 'TextReRank.call()',
          es: 'TextReRank.call()',
        },
        summary: {
          en: 'Cross-encoder reranking across technical specs, runbooks, and API docs.',
          'zh-CN': '针对架构文档、运维手册与 API 规范执行高精度 Cross-Encoder 语义重排。',
          ja: '技術文書や API 仕様に対する高精度リランキングを実行します。',
          es: 'Reclasificación semántica cross-encoder para documentación técnica.',
        },
        params: [
          {
            name: 'query',
            type: 'str',
            required: true,
            description: {
              en: 'Search query string.',
              'zh-CN': '检索查询语句。',
              ja: '検索クエリ。',
              es: 'Consulta de búsqueda.',
            },
          },
          {
            name: 'documents',
            type: 'list[str]',
            required: true,
            description: {
              en: 'Candidate passages to score.',
              'zh-CN': '待评分候选文本列表。',
              ja: '候補ドキュメント配列。',
              es: 'Lista de documentos candidatos.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'playwright-sdk',
    label: 'Playwright Automation SDK',
    category: 'ide-cli',
    registry: 'npm',
    publisher: 'Microsoft Playwright',
    verifiedPublisher: true,
    weeklyInstalls: '890k/wk',
    license: 'Apache-2.0',
    starsCount: 6840,
    forksCount: 910,
    typeSafeBadge: 'Chromium · WebKit · Firefox',
    packageName: '@playwright/test',
    version: 'v1.51.1',
    installCmd: 'npm install -D @playwright/test',
    initSnippet: `import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });`,
    summary: {
      en: 'Cross-browser end-to-end testing and agentic DOM verification SDK with deterministic trace viewer.',
      'zh-CN': '微软官方跨浏览器自动化与 DOM 巡检 SDK，内置快照断言、无障碍树读取与 Trace 录像回放。',
      ja: 'マルチブラウザ自動テストとトレース検証を提供する公式 Playwright SDK。',
      es: 'SDK oficial de automatización multi-navegador y verificación DOM con trazas.',
    },
    methods: [
      {
        id: 'pw-browser-verify',
        signature: 'await page.goto(url); await expect(page.getByRole("main")).toBeVisible()',
        returnType: 'Promise<VerificationReport>',
        defaultRepo: 'acme/web-storefront',
        defaultInput: 'Verify 1440x900 desktop & 390x844 mobile viewports have zero console errors',
        title: {
          en: 'page.verifyViewport()',
          'zh-CN': 'page.verifyViewport() 视口巡检',
          ja: 'page.verifyViewport()',
          es: 'page.verifyViewport()',
        },
        summary: {
          en: 'Auto-waits for hydration, validates accessibility roles, and checks overflow bounds.',
          'zh-CN': '自动等待渲染水合，校验可访问性角色与桌面/移动端横向溢出边界。',
          ja: 'ハイドレーション待機後にアクセシビリティとレイアウト溢れを検証します。',
          es: 'Espera hidratación, valida roles de accesibilidad y comprueba desbordamiento.',
        },
        params: [
          {
            name: 'url',
            type: 'string',
            required: true,
            description: {
              en: 'Target web application URL.',
              'zh-CN': '目标站点访问地址。',
              ja: '検証対象 URL。',
              es: 'URL de la aplicación objetivo.',
            },
          },
          {
            name: 'viewport',
            type: '{ width: number; height: number }',
            required: false,
            description: {
              en: 'Viewport dimensions.',
              'zh-CN': '视口宽高尺寸。',
              ja: 'ビューポートサイズ。',
              es: 'Dimensiones del viewport.',
            },
          },
        ],
      },
      {
        id: 'pw-trace-capture',
        signature: 'await context.tracing.stop({ path: "trace.zip" })',
        returnType: 'Promise<TraceArchive>',
        defaultRepo: 'acme/checkout-e2e',
        defaultInput: 'Capture DOM snapshots + network HAR for flaky payment dialog regression',
        title: {
          en: 'context.tracing.stop()',
          'zh-CN': 'context.tracing.stop() 录制归档',
          ja: 'context.tracing.stop()',
          es: 'context.tracing.stop()',
        },
        summary: {
          en: 'Saves compressed DOM timelines, screenshots, and console telemetry for debugging.',
          'zh-CN': '导出完整 DOM 时间轴、网络 HAR 与控制台帧快照用于缺陷溯源。',
          ja: 'DOM タイムラインやネットワーク HAR を圧縮アーカイブとして保存します。',
          es: 'Guarda líneas temporales DOM, capturas y telemetría para depuración.',
        },
        params: [
          {
            name: 'path',
            type: 'string',
            required: true,
            description: {
              en: 'Output trace zip archive path.',
              'zh-CN': '输出 Trace 压缩包路径。',
              ja: '出力アーカイブパス。',
              es: 'Ruta de archivo trace.',
            },
          },
          {
            name: 'snapshots',
            type: 'boolean',
            required: false,
            description: {
              en: 'Include frame-by-frame DOM snapshots.',
              'zh-CN': '是否包含逐帧 DOM 快照。',
              ja: 'フレーム別スナップショットの記録有無。',
              es: 'Incluir instantáneas DOM cuadro a cuadro.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'vercel-ai-sdk',
    label: 'Vercel AI SDK',
    category: 'ide-cli',
    registry: 'npm',
    publisher: 'Vercel AI',
    verifiedPublisher: true,
    weeklyInstalls: '620k/wk',
    license: 'Apache-2.0',
    starsCount: 7120,
    forksCount: 880,
    typeSafeBadge: 'Zod Schema · Edge Streaming',
    packageName: 'ai',
    version: 'v4.2.3',
    installCmd: 'npm install ai',
    initSnippet: `import { generateObject, streamText } from 'ai';
import { openai } from '@ai-sdk/openai';`,
    summary: {
      en: 'Unified provider-agnostic TypeScript toolkit for streaming text, structured Zod objects, and agent tool steps.',
      'zh-CN': '跨模型统一接口的 TypeScript AI 套件，内置边缘流式传输、Zod 结构化生成与多步工具编排。',
      ja: 'ストリーミング応答と Zod 構造化出力を統合するプロバイダ非依存 AI SDK。',
      es: 'Toolkit TypeScript agnóstico de proveedor para streaming y objetos Zod estructurados.',
    },
    methods: [
      {
        id: 'ai-stream-text',
        signature: 'const result = streamText({ model, prompt, maxSteps: 5 })',
        returnType: 'StreamTextResult<TOOLS>',
        defaultRepo: 'acme/nextjs-portal',
        defaultInput: 'Stream incremental changelog summary with 5-step tool verification',
        title: {
          en: 'streamText()',
          'zh-CN': 'streamText() 流式输出',
          ja: 'streamText()',
          es: 'streamText()',
        },
        summary: {
          en: 'Streams token deltas and multi-step server tool executions over Edge Runtime.',
          'zh-CN': '在 Edge Runtime 与服务端流式推送 Token 增量及多步工具执行回执。',
          ja: 'Edge Runtime 上でトークンとツール実行結果をストリーミング配信します。',
          es: 'Transmite tokens y pasos de herramientas multi-etapa en Edge Runtime.',
        },
        params: [
          {
            name: 'model',
            type: 'LanguageModel',
            required: true,
            description: {
              en: 'Unified provider model adapter.',
              'zh-CN': '统一模型适配器实例。',
              ja: 'モデルアダプタ。',
              es: 'Adaptador de modelo.',
            },
          },
          {
            name: 'prompt',
            type: 'string',
            required: true,
            description: {
              en: 'Generation prompt string.',
              'zh-CN': '生成提示词。',
              ja: 'プロンプト文字列。',
              es: 'Prompt de generación.',
            },
          },
        ],
      },
      {
        id: 'ai-generate-object',
        signature: 'const { object } = await generateObject({ model, schema, prompt })',
        returnType: 'Promise<GenerateObjectResult<T>>',
        defaultRepo: 'acme/schema-extractor',
        defaultInput: 'Extract typed OpenAPI parameter definitions into validated Zod object',
        title: {
          en: 'generateObject()',
          'zh-CN': 'generateObject() 类型生成',
          ja: 'generateObject()',
          es: 'generateObject()',
        },
        summary: {
          en: 'Guarantees type-safe JSON object extraction backed by Zod schema validation.',
          'zh-CN': '结合 Zod Schema 强制约束模型输出，确保返回严格类型安全的业务 JSON 对象。',
          ja: 'Zod スキーマによる型安全な構造化オブジェクト抽出を保証します。',
          es: 'Garantiza extracción JSON tipada respaldada por esquemas Zod.',
        },
        params: [
          {
            name: 'schema',
            type: 'ZodSchema<T>',
            required: true,
            description: {
              en: 'Target TypeScript Zod schema.',
              'zh-CN': '目标 Zod 数据校验结构。',
              ja: '対象 Zod スキーマ。',
              es: 'Esquema Zod destino.',
            },
          },
          {
            name: 'prompt',
            type: 'string',
            required: true,
            description: {
              en: 'Extraction instruction.',
              'zh-CN': '结构化提取指令。',
              ja: '抽出指示プロンプト。',
              es: 'Instrucción de extracción.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'stripe-node',
    label: 'Stripe Payments SDK',
    category: 'frameworks',
    registry: 'npm',
    publisher: 'Stripe Inc.',
    verifiedPublisher: true,
    weeklyInstalls: '950k/wk',
    license: 'MIT',
    starsCount: 5290,
    forksCount: 790,
    typeSafeBadge: 'TypeScript · Idempotent Retries',
    packageName: 'stripe',
    version: 'v17.7.0',
    installCmd: 'npm install stripe',
    initSnippet: `import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);`,
    summary: {
      en: 'Official Stripe Node.js & TypeScript SDK with strict PaymentIntent types, automatic retries, and webhook HMAC verification.',
      'zh-CN': 'Stripe 官方 TypeScript/Node 支付套件，内置幂等重传、订阅账单模型与 Webhook HMAC 验签器。',
      ja: 'PaymentIntent 型定義・自動リトライ・Webhook 署名検証を備えた Stripe 公式 Node SDK。',
      es: 'SDK oficial Stripe con tipado estricto de PaymentIntent, reintentos y verificación webhook.',
    },
    methods: [
      {
        id: 'stripe-payment-intents',
        signature: 'await stripe.paymentIntents.create(params, { idempotencyKey })',
        returnType: 'Promise<Stripe.PaymentIntent>',
        defaultRepo: 'acme/billing-checkout',
        defaultInput: 'Create $49.00 USD seat upgrade PaymentIntent with idempotency lock',
        title: {
          en: 'stripe.paymentIntents.create()',
          'zh-CN': 'stripe.paymentIntents.create() 支付单',
          ja: 'stripe.paymentIntents.create()',
          es: 'stripe.paymentIntents.create()',
        },
        summary: {
          en: 'Creates an idempotent payment intent with 3DS / multi-currency support.',
          'zh-CN': '发起带幂等锁保护的多币种支付意向单，原生适配 3DS 安全验证流程。',
          ja: '冪等キー保護付きのマルチ通貨 PaymentIntent を作成します。',
          es: 'Crea un PaymentIntent idempotente con soporte multidivisa y 3DS.',
        },
        params: [
          {
            name: 'amount',
            type: 'number',
            required: true,
            description: {
              en: 'Amount in smallest currency unit (cents).',
              'zh-CN': '最小货币单位金额（如美分）。',
              ja: '最小通貨単位での金額。',
              es: 'Importe en la unidad mínima de moneda.',
            },
          },
          {
            name: 'currency',
            type: 'string',
            required: true,
            description: {
              en: 'Three-letter ISO currency code.',
              'zh-CN': '三位 ISO 货币代码。',
              ja: '3文字 ISO 通貨コード。',
              es: 'Código ISO de moneda.',
            },
          },
        ],
      },
      {
        id: 'stripe-webhook-construct',
        signature: 'stripe.webhooks.constructEvent(rawBody, sigHeader, endpointSecret)',
        returnType: 'Stripe.Event',
        defaultRepo: 'acme/webhook-worker',
        defaultInput: 'Verify invoice.paid HMAC-SHA256 signature within 300s tolerance',
        title: {
          en: 'stripe.webhooks.constructEvent()',
          'zh-CN': 'stripe.webhooks.constructEvent() 验签',
          ja: 'stripe.webhooks.constructEvent()',
          es: 'stripe.webhooks.constructEvent()',
        },
        summary: {
          en: 'Verifies Stripe-Signature HMAC digests and prevents webhook replay attacks.',
          'zh-CN': '验证 Stripe-Signature 请求头摘要并拦截超时重放攻击，返回强类型 Event 对象。',
          ja: 'Stripe-Signature HMAC 署名を検証してリプレイ攻撃を防止します。',
          es: 'Verifica firmas HMAC Stripe-Signature y previene ataques replay.',
        },
        params: [
          {
            name: 'payload',
            type: 'string | Buffer',
            required: true,
            description: {
              en: 'Unparsed raw HTTP request body.',
              'zh-CN': '未经 JSON 解析的原始请求体。',
              ja: '未パースの生リクエストボディ。',
              es: 'Cuerpo HTTP sin parsear.',
            },
          },
          {
            name: 'header',
            type: 'string',
            required: true,
            description: {
              en: 'Stripe-Signature header value.',
              'zh-CN': 'Stripe-Signature 请求头。',
              ja: 'Stripe-Signature ヘッダー値。',
              es: 'Valor de cabecera Stripe-Signature.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'supabase-js',
    label: 'Supabase Client SDK',
    category: 'frameworks',
    registry: 'npm',
    publisher: 'Supabase Inc.',
    verifiedPublisher: false,
    weeklyInstalls: '710k/wk',
    license: 'MIT',
    starsCount: 4630,
    forksCount: 540,
    typeSafeBadge: 'Database<T> Generics · RLS Ready',
    packageName: '@supabase/supabase-js',
    version: 'v2.49.1',
    installCmd: 'npm install @supabase/supabase-js',
    initSnippet: `import { createClient } from '@supabase/supabase-js';

const supabase = createClient<Database>(url, anonKey);`,
    summary: {
      en: 'Isomorphic TypeScript client for Postgres queries, Row-Level Security auth sessions, and Realtime channels.',
      'zh-CN': '同构 TypeScript 客户端，支持强类型 Postgres 查询、行级安全 RLS 认证与 Realtime 实时订阅通道。',
      ja: '型付き Postgres クエリ、RLS 認証、Realtime 購読を統合した同型 SDK。',
      es: 'Cliente TypeScript isomórfico para Postgres, sesiones RLS y canales Realtime.',
    },
    methods: [
      {
        id: 'supabase-pg-query',
        signature: 'await supabase.from("deployments").select("id,status").eq("org_id", orgId)',
        returnType: 'Promise<PostgrestResponse<Deployment[]>>',
        defaultRepo: 'acme/tenant-portal',
        defaultInput: 'Query active deployments scoped by tenant RLS org_id claim',
        title: {
          en: 'supabase.from().select()',
          'zh-CN': 'supabase.from().select() 强类型查询',
          ja: 'supabase.from().select()',
          es: 'supabase.from().select()',
        },
        summary: {
          en: 'Executes RLS-enforced PostgREST queries with generated TypeScript table types.',
          'zh-CN': '基于自动生成的 Database 泛型执行受 Postgres 行级安全策略保护的联表查询。',
          ja: 'Database 型定義と RLS に基づく安全な PostgREST クエリを実行します。',
          es: 'Ejecuta consultas PostgREST tipadas protegidas por Row-Level Security.',
        },
        params: [
          {
            name: 'table',
            type: 'keyof Database["public"]["Tables"]',
            required: true,
            description: {
              en: 'Target Postgres table or view.',
              'zh-CN': '目标 Postgres 表或视图。',
              ja: '対象テーブル名。',
              es: 'Tabla o vista Postgres.',
            },
          },
          {
            name: 'columns',
            type: 'string',
            required: true,
            description: {
              en: 'Column & nested relation projection.',
              'zh-CN': '查询字段与嵌套关联投影。',
              ja: '取得カラムとリレーション。',
              es: 'Proyección de columnas.',
            },
          },
        ],
      },
      {
        id: 'supabase-auth-getuser',
        signature: 'await supabase.auth.getUser(jwtToken)',
        returnType: 'Promise<UserResponse>',
        defaultRepo: 'acme/edge-middleware',
        defaultInput: 'Validate bearer JWT session against GoTrue auth server',
        title: {
          en: 'supabase.auth.getUser()',
          'zh-CN': 'supabase.auth.getUser() 会话鉴权',
          ja: 'supabase.auth.getUser()',
          es: 'supabase.auth.getUser()',
        },
        summary: {
          en: 'Validates JWT session tokens directly with Auth server before sensitive writes.',
          'zh-CN': '在执行敏感变更前直连 Auth 服务端校验 JWT 令牌有效性与租户权限。',
          ja: '重要な更新前に Auth サーバーで JWT セッションを検証します。',
          es: 'Valida sesiones JWT directamente contra el servidor Auth.',
        },
        params: [
          {
            name: 'jwt',
            type: 'string',
            required: false,
            description: {
              en: 'Optional bearer access token override.',
              'zh-CN': '可选的 Bearer 访问令牌。',
              ja: '任意の Bearer トークン。',
              es: 'Token Bearer opcional.',
            },
          },
          {
            name: 'scope',
            type: 'string',
            required: false,
            description: {
              en: 'Expected tenant role claim.',
              'zh-CN': '期望校验证书角色声明。',
              ja: '期待するロールクレーム。',
              es: 'Rol esperado en el token.',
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
    clearFiltersBtn: 'Clear Filters',
    manifestDetailsHeading: 'Runtime Manifest & SLA',
    manifestPermissionLabel: 'Granted Scope',
    manifestSlaLabel: 'Latency Target',
    openApiWorkbenchBtn: 'Open in API Workbench',
    openSdkWorkbenchBtn: 'Open in SDK Workbench',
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
      endpointsHeading: 'API Market Collections',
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
      tryCallHeading: 'API Market Request Runner',
      runTestBtn: 'Send Request',
      openMarketBtn: 'Explore All Markets',
    },
    apiMarket: {
      badgeTitle: 'API Marketplace · Public Network',
      subtitle: 'Discover verified OpenAPI collections, switch environments, fork workspaces, run assertions, and export Postman v2.1 JSON.',
      searchPlaceholder: 'Search API collections, endpoints, publishers, tags...',
      verifiedOnlyLabel: 'Verified Publishers',
      verifiedBadge: 'Verified',
      sortLabel: 'Sort',
      sortOptions: {
        popular: 'Most Forked',
        latency: 'Lowest Latency',
        updated: 'Recently Updated',
      },
      collectionsHeading: 'API Collections',
      collectionMetaEndpoints: 'endpoints',
      forksLabel: 'Forks',
      watchersLabel: 'Watchers',
      forkAction: 'Fork Collection',
      forkedAction: 'Forked',
      watchAction: 'Watch',
      watchingAction: 'Watching',
      exportPostmanBtn: 'Export Postman JSON',
      exportedPostmanMsg: 'Exported Postman Collection v2.1 JSON',
      environmentLabel: 'Environment',
      authSchemeLabel: 'Auth',
      requestTabs: {
        params: 'Params',
        headers: 'Headers',
        body: 'Body (JSON)',
        auth: 'Auth',
        tests: 'Tests',
      },
      responseTabs: {
        body: 'Body',
        headers: 'Headers',
        cookies: 'Cookies',
        tests: 'Test Results',
        codegen: 'Code',
      },
      explorerTabs: {
        collections: 'Collections',
        environments: 'Environments',
        history: 'History',
      },
      responseViewModes: {
        pretty: 'Pretty',
        raw: 'Raw',
        preview: 'Preview',
      },
      beautifyJsonBtn: 'Beautify',
      validJsonLabel: 'Valid JSON',
      invalidJsonLabel: 'Invalid JSON syntax',
      keyCol: 'Key',
      valueCol: 'Value',
      codeDrawerBtn: 'Code',
      copyResponseBtn: 'Copy Body',
      clearHistoryBtn: 'Clear',
      emptyHistory: 'Send any request to record replayable history.',
      envVarHeading: 'Environment Variables',
      authTokenLabel: 'Credential / Token Value',
      authHeaderPreviewLabel: 'Injected Header Preview',
      collectionOverviewBtn: 'Overview',
      cookiesCols: {
        name: 'Name',
        value: 'Value',
        domain: 'Domain',
        path: 'Path',
        flags: 'Flags',
      },
      sendRequestBtn: 'Send Request',
      payloadSizeLabel: 'Size',
      assertionsSummary: '{passed}/{total} assertions passed',
      emptyCollections: 'No API collections match this category or filter.',
      addHeaderBtn: 'Add Header',
      addVariableBtn: 'Add Variable',
      headerKeyPlaceholder: 'Header key',
      headerValPlaceholder: 'Header value',
      viewCardsBtn: 'Vendor Market',
      viewWorkbenchBtn: 'API Workbench',
      openCollectionBtn: 'Explore & Test APIs',
      backToCardsBtn: 'All Vendor Collections',
      moreEndpointsLabel: '+{count} more endpoints',
      endpointsIncludedLabel: 'Collection Endpoints',
    },
    sdkReference: {
      languagesHeading: 'SDK Marketplace Packages',
      installLabel: 'Installation',
      initLabel: 'Client Initialization',
      methodsHeading: 'SDK Market Methods',
      paramsHeading: 'Method Parameters',
      returnTypeLabel: 'Return Type',
      liveInvokeHeading: 'Interactive SDK Method Runner',
      runMethodBtn: 'Run SDK Method',
      openMarketBtn: 'Explore All Markets',
    },
    sdkMarket: {
      badgeTitle: 'SDK Marketplace · Typed Clients',
      subtitle: 'Browse verified multi-language SDKs by registry, inspect type-safe signatures, star packages, and execute live methods.',
      searchPlaceholder: 'Search SDK packages, publishers, registries, methods...',
      verifiedOnlyLabel: 'Verified Publishers',
      verifiedBadge: 'Verified Publisher',
      sortLabel: 'Sort',
      sortOptions: {
        popular: 'Most Starred',
        forks: 'Most Forked',
        name: 'Package A-Z',
      },
      registryLabel: 'Registry',
      licenseLabel: 'License',
      weeklyInstallsLabel: 'Weekly Installs',
      starBtn: 'Star',
      starredBtn: 'Starred',
      forkBtn: 'Fork SDK',
      forkedBtn: 'Forked',
      emptyPackages: 'No SDK packages match your filter criteria.',
      viewCardsBtn: 'Vendor Market',
      viewWorkbenchBtn: 'SDK Workbench',
      openPackageBtn: 'Explore & Test SDK',
      backToCardsBtn: 'All SDK Vendors',
      moreMethodsLabel: '+{count} more methods',
      methodsIncludedLabel: 'SDK Methods',
      explorerTabs: {
        packages: 'Packages',
        history: 'History',
      },
      inspectorTabs: {
        output: 'Output JSON',
        trace: 'Trace & Runtime',
        types: 'Types & Schema',
        codegen: 'Usage Snippet',
      },
      clearHistoryBtn: 'Clear',
      emptyHistory: 'Run any SDK method to log replayable history.',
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
    clearFiltersBtn: '清空筛选条件',
    manifestDetailsHeading: '运行时清单与 SLA',
    manifestPermissionLabel: '授权作用域',
    manifestSlaLabel: 'SLA 延迟基准',
    openApiWorkbenchBtn: '在 API 调试台打开',
    openSdkWorkbenchBtn: '在 SDK 调试台打开',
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
      endpointsHeading: 'API 市场集合与接口',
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
      tryCallHeading: 'API 市场在线请求调试台',
      runTestBtn: '发送请求 (Send)',
      openMarketBtn: '浏览全域能力市场',
    },
    apiMarket: {
      badgeTitle: 'API 市场 · 公共开放网络',
      subtitle: '对齐 Postman API 市场体验：按行业分类探索认证集合、切换环境变量、Fork 集合、断言验证并导出 Postman v2.1 JSON。',
      searchPlaceholder: '搜索 API 集合、接口路径、发布方或标签...',
      verifiedOnlyLabel: '仅看官方认证',
      verifiedBadge: '官方认证',
      sortLabel: '排序',
      sortOptions: {
        popular: '最多 Fork',
        latency: '最低延迟',
        updated: '最近更新',
      },
      collectionsHeading: 'API 集合目录',
      collectionMetaEndpoints: '个接口',
      forksLabel: 'Fork 数',
      watchersLabel: '关注数',
      forkAction: 'Fork 集合',
      forkedAction: '已 Fork',
      watchAction: '关注',
      watchingAction: '已关注',
      exportPostmanBtn: '导出 Postman JSON',
      exportedPostmanMsg: '已导出 Postman Collection v2.1 JSON',
      environmentLabel: '运行环境',
      authSchemeLabel: '鉴权方式',
      requestTabs: {
        params: 'Params 参数',
        headers: 'Headers 请求头',
        body: 'Body (JSON)',
        auth: 'Auth 鉴权',
        tests: 'Tests 断言',
      },
      responseTabs: {
        body: 'Body 响应体',
        headers: 'Headers 响应头',
        cookies: 'Cookies',
        tests: 'Tests 断言结果',
        codegen: '多语言代码',
      },
      explorerTabs: {
        collections: '集合树 Collections',
        environments: '环境变量 Env',
        history: '历史记录 History',
      },
      responseViewModes: {
        pretty: 'Pretty 格式化',
        raw: 'Raw 原始',
        preview: 'Preview 视图',
      },
      beautifyJsonBtn: '格式化 JSON',
      validJsonLabel: 'JSON 语法有效',
      invalidJsonLabel: 'JSON 语法错误',
      keyCol: '键 Key',
      valueCol: '值 Value',
      codeDrawerBtn: '代码片段',
      copyResponseBtn: '复制响应体',
      clearHistoryBtn: '清空',
      emptyHistory: '发送任意请求后将在此记录可一键重放的调试历史。',
      envVarHeading: '当前环境变量表',
      authTokenLabel: '凭证 / Token 取值',
      authHeaderPreviewLabel: '实际注入请求头预览',
      collectionOverviewBtn: '集合文档概览',
      cookiesCols: {
        name: 'Cookie 名称',
        value: '取值',
        domain: '作用域',
        path: '路径',
        flags: '安全属性',
      },
      sendRequestBtn: '发送请求',
      payloadSizeLabel: '体积',
      assertionsSummary: '已通过 {passed}/{total} 项断言校验',
      emptyCollections: '当前分类或搜索条件下暂无匹配的 API 集合。',
      addHeaderBtn: '新增 Header',
      addVariableBtn: '新增变量',
      headerKeyPlaceholder: 'Header 键名',
      headerValPlaceholder: 'Header 取值',
      viewCardsBtn: '供应商卡片市场',
      viewWorkbenchBtn: 'Postman 调试台',
      openCollectionBtn: '进入集合调试',
      backToCardsBtn: '返回供应商卡片市场',
      moreEndpointsLabel: '另有 {count} 个接口',
      endpointsIncludedLabel: '集合内置接口',
    },
    sdkReference: {
      languagesHeading: 'SDK 市场开发套件',
      installLabel: '包安装方式',
      initLabel: '客户端初始化',
      methodsHeading: 'SDK 市场方法',
      paramsHeading: '方法入参定义',
      returnTypeLabel: '返回值类型',
      liveInvokeHeading: 'SDK 市场在线方法调试台',
      runMethodBtn: '运行 SDK 方法',
      openMarketBtn: '浏览全域能力市场',
    },
    sdkMarket: {
      badgeTitle: 'SDK 市场 · 官方强类型套件',
      subtitle: '对齐供应商卡片市场体验：按语言、分发源与认证发布方探索 SDK 套件，收藏 Fork 并在线联调核心方法。',
      searchPlaceholder: '搜索 SDK 包名、发布方、分发源或方法名...',
      verifiedOnlyLabel: '仅看官方认证',
      verifiedBadge: '认证发布方',
      sortLabel: '排序',
      sortOptions: {
        popular: '最多 Star',
        forks: '最多 Fork',
        name: '包名 A-Z',
      },
      registryLabel: '分发源',
      licenseLabel: '开源协议',
      weeklyInstallsLabel: '周安装量',
      starBtn: '收藏 Star',
      starredBtn: '已收藏',
      forkBtn: 'Fork SDK',
      forkedBtn: '已 Fork',
      emptyPackages: '暂无符合筛选条件的 SDK 套件。',
      viewCardsBtn: '供应商卡片市场',
      viewWorkbenchBtn: 'SDK 调试台',
      openPackageBtn: '进入 SDK 调试',
      backToCardsBtn: '返回供应商卡片市场',
      moreMethodsLabel: '另有 {count} 个方法',
      methodsIncludedLabel: '内置 SDK 方法',
      explorerTabs: {
        packages: '套件树 Packages',
        history: '调用历史 History',
      },
      inspectorTabs: {
        output: '返回 JSON',
        trace: '链路与运行时',
        types: '类型与参数定义',
        codegen: '调用代码示例',
      },
      clearHistoryBtn: '清空',
      emptyHistory: '运行任意 SDK 方法后将自动记录在此便于重放。',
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
    clearFiltersBtn: 'フィルタを解除',
    manifestDetailsHeading: 'ランタイムマニフェスト & SLA',
    manifestPermissionLabel: '許可スコープ',
    manifestSlaLabel: 'レイテンシ目標',
    openApiWorkbenchBtn: 'API テスト台で開く',
    openSdkWorkbenchBtn: 'SDK テスト台で開く',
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
      endpointsHeading: 'API マーケットコレクション',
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
      tryCallHeading: 'API マーケット実行テスター',
      runTestBtn: 'リクエスト送信',
      openMarketBtn: '全マーケットを見る',
    },
    apiMarket: {
      badgeTitle: 'API マーケット · 公開ネットワーク',
      subtitle: 'カテゴリ別の API コレクション検索、環境切替、Fork、テストアサーション、Postman v2.1 エクスポートに対応。',
      searchPlaceholder: 'API コレクション、パス、提供元を検索...',
      verifiedOnlyLabel: '認証済みのみ',
      verifiedBadge: '公式認証',
      sortLabel: '並び替え',
      sortOptions: {
        popular: 'Fork 数順',
        latency: '低レイテンシ順',
        updated: '更新順',
      },
      collectionsHeading: 'API コレクション一覧',
      collectionMetaEndpoints: '件のエンドポイント',
      forksLabel: 'Forks',
      watchersLabel: 'Watch',
      forkAction: 'コレクションを Fork',
      forkedAction: 'Fork 済み',
      watchAction: 'Watch',
      watchingAction: 'Watch 中',
      exportPostmanBtn: 'Postman JSON 書出',
      exportedPostmanMsg: 'Postman Collection v2.1 JSON を出力しました',
      environmentLabel: '環境',
      authSchemeLabel: '認証方式',
      requestTabs: {
        params: 'Params',
        headers: 'Headers',
        body: 'Body (JSON)',
        auth: 'Auth',
        tests: 'Tests',
      },
      responseTabs: {
        body: 'Body',
        headers: 'Headers',
        cookies: 'Cookies',
        tests: 'テスト結果',
        codegen: '生成コード',
      },
      explorerTabs: {
        collections: 'Collections',
        environments: 'Environments',
        history: 'History',
      },
      responseViewModes: {
        pretty: 'Pretty',
        raw: 'Raw',
        preview: 'Preview',
      },
      beautifyJsonBtn: '整形',
      validJsonLabel: '有効な JSON',
      invalidJsonLabel: 'JSON 構文エラー',
      keyCol: 'キー',
      valueCol: '値',
      codeDrawerBtn: 'コード',
      copyResponseBtn: '応答をコピー',
      clearHistoryBtn: 'クリア',
      emptyHistory: 'リクエストを送信すると履歴がここに記録されます。',
      envVarHeading: '環境変数',
      authTokenLabel: 'トークン / 認証キー',
      authHeaderPreviewLabel: '付与されるヘッダープレビュー',
      collectionOverviewBtn: '概要',
      cookiesCols: {
        name: '名前',
        value: '値',
        domain: 'ドメイン',
        path: 'パス',
        flags: '属性',
      },
      sendRequestBtn: '送信する',
      payloadSizeLabel: 'サイズ',
      assertionsSummary: '{passed}/{total} アサーション合格',
      emptyCollections: '条件に一致する API コレクションがありません。',
      addHeaderBtn: 'Header 追加',
      addVariableBtn: '変数を追加',
      headerKeyPlaceholder: 'Header キー',
      headerValPlaceholder: 'Header 値',
      viewCardsBtn: 'ベンダー一覧',
      viewWorkbenchBtn: 'API テスト台',
      openCollectionBtn: 'コレクションを開く',
      backToCardsBtn: 'ベンダー一覧に戻る',
      moreEndpointsLabel: '他 {count} 件のエンドポイント',
      endpointsIncludedLabel: '収録エンドポイント',
    },
    sdkReference: {
      languagesHeading: 'SDK マーケットパッケージ',
      installLabel: 'インストール',
      initLabel: 'クライアント初期化',
      methodsHeading: 'SDK マーケットメソッド',
      paramsHeading: 'メソッド引数',
      returnTypeLabel: '戻り値の型',
      liveInvokeHeading: 'SDK メソッド実行テスター',
      runMethodBtn: 'SDK メソッド実行',
      openMarketBtn: '全マーケットを見る',
    },
    sdkMarket: {
      badgeTitle: 'SDK マーケット · 型安全クライアント',
      subtitle: 'レジストリ別・ベンダー別に認証済み SDK パッケージを閲覧し、Star・Fork やメソッドテストを実行できます。',
      searchPlaceholder: 'SDK パッケージ・提供元・メソッドを検索...',
      verifiedOnlyLabel: '認証済みのみ',
      verifiedBadge: '認証パブリッシャー',
      sortLabel: '並び替え',
      sortOptions: {
        popular: 'Star 数順',
        forks: 'Fork 数順',
        name: 'パッケージ名順',
      },
      registryLabel: 'レジストリ',
      licenseLabel: 'ライセンス',
      weeklyInstallsLabel: '週間 DL',
      starBtn: 'Star',
      starredBtn: 'Star 済み',
      forkBtn: 'SDK を Fork',
      forkedBtn: 'Fork 済み',
      emptyPackages: '条件に一致する SDK パッケージがありません。',
      viewCardsBtn: 'ベンダー一覧',
      viewWorkbenchBtn: 'SDK テスト台',
      openPackageBtn: 'SDK を開く',
      backToCardsBtn: 'ベンダー一覧に戻る',
      moreMethodsLabel: '他 {count} 件のメソッド',
      methodsIncludedLabel: '収録メソッド',
      explorerTabs: {
        packages: 'Packages',
        history: 'History',
      },
      inspectorTabs: {
        output: 'Output JSON',
        trace: 'トレース',
        types: '型定義',
        codegen: 'コード',
      },
      clearHistoryBtn: 'クリア',
      emptyHistory: 'メソッドを実行すると履歴がここに記録されます。',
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
    clearFiltersBtn: 'Limpiar Filtros',
    manifestDetailsHeading: 'Manifiesto Runtime y SLA',
    manifestPermissionLabel: 'Alcance Concedido',
    manifestSlaLabel: 'Latencia Objetivo',
    openApiWorkbenchBtn: 'Abrir en Consola API',
    openSdkWorkbenchBtn: 'Abrir en Consola SDK',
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
      endpointsHeading: 'Colecciones del Mercado API',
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
      tryCallHeading: 'Ejecutor del Mercado API',
      runTestBtn: 'Enviar petición',
      openMarketBtn: 'Explorar Mercados',
    },
    apiMarket: {
      badgeTitle: 'Mercado API · Red Pública',
      subtitle: 'Explora colecciones clasificadas por dominio, cambia entornos, haz Fork, valida aserciones y exporta Postman v2.1 JSON.',
      searchPlaceholder: 'Buscar colecciones API, rutas, publicadores...',
      verifiedOnlyLabel: 'Solo verificados',
      verifiedBadge: 'Verificado',
      sortLabel: 'Ordenar',
      sortOptions: {
        popular: 'Más Forkeados',
        latency: 'Menor latencia',
        updated: 'Recientes',
      },
      collectionsHeading: 'Colecciones API',
      collectionMetaEndpoints: 'endpoints',
      forksLabel: 'Forks',
      watchersLabel: 'Seguidores',
      forkAction: 'Fork Colección',
      forkedAction: 'Forkeada',
      watchAction: 'Seguir',
      watchingAction: 'Siguiendo',
      exportPostmanBtn: 'Exportar Postman JSON',
      exportedPostmanMsg: 'Colección Postman v2.1 JSON exportada',
      environmentLabel: 'Entorno',
      authSchemeLabel: 'Auth',
      requestTabs: {
        params: 'Params',
        headers: 'Headers',
        body: 'Body (JSON)',
        auth: 'Auth',
        tests: 'Tests',
      },
      responseTabs: {
        body: 'Body',
        headers: 'Headers',
        cookies: 'Cookies',
        tests: 'Resultados Test',
        codegen: 'Código',
      },
      explorerTabs: {
        collections: 'Colecciones',
        environments: 'Entornos',
        history: 'Historial',
      },
      responseViewModes: {
        pretty: 'Pretty',
        raw: 'Raw',
        preview: 'Preview',
      },
      beautifyJsonBtn: 'Formatear',
      validJsonLabel: 'JSON válido',
      invalidJsonLabel: 'JSON inválido',
      keyCol: 'Clave',
      valueCol: 'Valor',
      codeDrawerBtn: 'Código',
      copyResponseBtn: 'Copiar Body',
      clearHistoryBtn: 'Limpiar',
      emptyHistory: 'Envía una petición para guardar el historial.',
      envVarHeading: 'Variables de entorno',
      authTokenLabel: 'Token / Credencial',
      authHeaderPreviewLabel: 'Vista previa de cabecera',
      collectionOverviewBtn: 'Resumen',
      cookiesCols: {
        name: 'Nombre',
        value: 'Valor',
        domain: 'Dominio',
        path: 'Ruta',
        flags: 'Atributos',
      },
      sendRequestBtn: 'Enviar petición',
      payloadSizeLabel: 'Tamaño',
      assertionsSummary: '{passed}/{total} aserciones aprobadas',
      emptyCollections: 'No hay colecciones API para este filtro.',
      addHeaderBtn: 'Añadir Header',
      addVariableBtn: 'Añadir Variable',
      headerKeyPlaceholder: 'Clave Header',
      headerValPlaceholder: 'Valor Header',
      viewCardsBtn: 'Tarjetas Proveedor',
      viewWorkbenchBtn: 'Consola API',
      openCollectionBtn: 'Explorar y Probar',
      backToCardsBtn: 'Volver a Proveedores',
      moreEndpointsLabel: '+{count} endpoints más',
      endpointsIncludedLabel: 'Endpoints incluidos',
    },
    sdkReference: {
      languagesHeading: 'Paquetes del Mercado SDK',
      installLabel: 'Instalación',
      initLabel: 'Inicialización',
      methodsHeading: 'Métodos del Mercado SDK',
      paramsHeading: 'Parámetros del método',
      returnTypeLabel: 'Tipo de retorno',
      liveInvokeHeading: 'Ejecutor de métodos SDK',
      runMethodBtn: 'Ejecutar Método',
      openMarketBtn: 'Explorar Mercados',
    },
    sdkMarket: {
      badgeTitle: 'Mercado SDK · Clientes Tipados',
      subtitle: 'Explora paquetes SDK por proveedor y registro, consulta tipos, marca favoritos y ejecuta métodos en vivo.',
      searchPlaceholder: 'Buscar paquetes SDK, publicadores, registros o métodos...',
      verifiedOnlyLabel: 'Solo verificados',
      verifiedBadge: 'Publicador verificado',
      sortLabel: 'Ordenar',
      sortOptions: {
        popular: 'Más Star',
        forks: 'Más Fork',
        name: 'Nombre A-Z',
      },
      registryLabel: 'Registro',
      licenseLabel: 'Licencia',
      weeklyInstallsLabel: 'Descargas/sem',
      starBtn: 'Destacar',
      starredBtn: 'Destacado',
      forkBtn: 'Fork SDK',
      forkedBtn: 'Forkeado',
      emptyPackages: 'No hay paquetes SDK para este filtro.',
      viewCardsBtn: 'Tarjetas Proveedor',
      viewWorkbenchBtn: 'Consola SDK',
      openPackageBtn: 'Explorar y Probar',
      backToCardsBtn: 'Volver a Proveedores',
      moreMethodsLabel: '+{count} métodos más',
      methodsIncludedLabel: 'Métodos incluidos',
      explorerTabs: {
        packages: 'Paquetes',
        history: 'Historial',
      },
      inspectorTabs: {
        output: 'Salida JSON',
        trace: 'Traza y Runtime',
        types: 'Tipos y Parámetros',
        codegen: 'Código',
      },
      clearHistoryBtn: 'Limpiar',
      emptyHistory: 'Ejecuta un método SDK para registrar el historial.',
    },
  },
};
