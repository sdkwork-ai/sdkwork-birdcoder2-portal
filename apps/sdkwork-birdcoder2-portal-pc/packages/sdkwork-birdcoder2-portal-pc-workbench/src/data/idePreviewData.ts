import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export interface IdeWorkspaceFolder {
  id: string;
  name: string;
  path: string;
  threads: {
    id: string;
    title: string;
    time: string;
    unread?: boolean;
  }[];
  moreCountLabel?: string;
}

export interface IdeTerminalBlock {
  id: string;
  title: string;
  shell: string;
  lines: string[];
  previewUrl?: string;
  note: string;
}

export interface IdeComparisonRow {
  combo: string;
  comboNote?: string;
  result: string;
}

export interface IdeBackgroundTaskItem {
  id: string;
  cmd: string;
  duration: string;
}

export interface IdeTimelineTaskItem {
  id: string;
  title: string;
  detail: string;
  status: 'completed' | 'blocked';
  percent: string;
}

export interface IdeTimelineReportItem {
  id: string;
  title: string;
  time: string;
  summary: string;
  badge: string;
}

export interface IdeVisualCopy {
  menuApp: string;
  menuEdit: string;
  versionTag: string;
  quickActions: {
    newChat: string;
    scheduled: string;
    assistants: string;
    ecosystem: string;
  };
  workspacesLabel: string;
  modeLabel: string;
  chatTab: string;
  traceTab: string;
  branchName: string;
  activeTitle: string;
  gatewayHealthIntro: string;
  launchSectionHeading: string;
  terminalBlocks: IdeTerminalBlock[];
  openLabel: string;
  comparisonHeading: string;
  colCombo: string;
  colResult: string;
  comparisonRows: IdeComparisonRow[];
  progressTitle: string;
  progressPercent: string;
  composerPlaceholder: string;
  permissionLabel: string;
  modelLabel: string;
  tierLabel: string;
  statusTelemetry: string;
  envHeading: string;
  bgTasksHeading: string;
  bgFinishedLabel: string;
  bgMoreFinishedLabel: string;
  bgEmptyLabel: string;
  clearLabel: string;
  bgTasks: IdeBackgroundTaskItem[];
  folders: IdeWorkspaceFolder[];
  replyQueuedPrefix: string;
  timeline: {
    tabTitle: string;
    heading: string;
    subtitle: string;
    taskTreeTab: string;
    reportsTab: string;
    goalTitle: string;
    progressLabel: string;
    blockedBadge: string;
    completedSummary: string;
    elapsedLabel: string;
    statusCompletedLabel: string;
    statusBlockedLabel: string;
    tasks: IdeTimelineTaskItem[];
    reports: IdeTimelineReportItem[];
  };
}

export const IDE_VISUAL_COPY: Record<SupportedLocale, IdeVisualCopy> = {
  'zh-CN': {
    menuApp: '应用',
    menuEdit: '编辑',
    versionTag: '0.2.3-alpha.3-1a7614a',
    quickActions: {
      newChat: '新对话',
      scheduled: '定时任务',
      assistants: '助理',
      ecosystem: '插件·专家·技能·连接器',
    },
    workspacesLabel: '工作区',
    modeLabel: '标准模式',
    chatTab: '对话',
    traceTab: '轨迹',
    branchName: 'main',
    activeTitle: '修复租户级管理员登录失败问题',
    gatewayHealthIntro:
      "http://127.0.0.1:3900/healthz ；实测 resolveWorkspaceHealthCheckUrls({ runtimeMode: 'client' }) 返回该 URL。网关未就绪时会 fail-closed，因此必须先启动 birdcoder-api-cloud-gateway。",
    launchSectionHeading: '当前应执行的启动方式',
    terminalBlocks: [
      {
        id: 'term-a',
        title: '终端 A：单独启动平台网关（本仓库不启动任何本地 API 进程）',
        shell: 'powershell',
        lines: [
          'cd D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
          "$env:CARGO_HOME = 'D:\\birdcoder-space\\_tools\\cargo'",
          'pnpm dev          # = dev:standalone, 配置 etc/birdcoder-api-cloud-gateway.development.toml, bind 127.0.0.1:3900',
        ],
        note: '启动成功的判定：curl http://127.0.0.1:3900/healthz 返回 200；日志末尾显示 PostgreSQL ready 与监听 3900。',
      },
      {
        id: 'term-b',
        title: '终端 B：启动当前应用（cloud 客户端开发面）',
        shell: 'powershell',
        lines: ['cd D:\\birdcoder-space\\birdcoder-cloudrouter', 'pnpm dev:cloud'],
        previewUrl: 'http://127.0.0.1:4734',
        note: '（自适应入口，桌面走 PC 渲染器，移动走 H5）；API 前缀 /app/v3/api、/marketplace/v3/api、/openapi.json 会以同源方式转发到本地 3900 网关。',
      },
    ],
    openLabel: '打开',
    comparisonHeading: '为什么不能用这些组合',
    colCombo: '组合',
    colResult: '结果',
    comparisonRows: [
      {
        combo: 'pnpm dev',
        comboNote: '（本仓库, standalone）',
        result: '不对：会自己起 standalone 网关和本地 API (3905)，不是“只跑 cloud-gateway”。',
      },
      {
        combo: 'pnpm dev:browser:cloud',
        result: '不行：仍会按浏览器配置写入 https://api-dev.birdcoder.dev（云端域名），绕开本地网关。',
      },
      {
        combo: '在网关执行 pnpm dev:cloud',
        result: '不行：该脚本只打印远端 profile 后退出，云端 profile 不允许本地起进程。',
      },
    ],
    progressTitle: '修复多租户登录上...',
    progressPercent: '77.78%',
    composerPlaceholder: '发消息或创建任务，/ 调用指令，@ 文件或对话',
    permissionLabel: '完全权限',
    modelLabel: 'DeepSeek: DeepSeek V4.1 Flash',
    tierLabel: '默认',
    statusTelemetry: '3 轮 404 步 · 239 tok/s · 99.3M tok · 缓存命中 99.6% · 36%',
    envHeading: '环境',
    bgTasksHeading: '后台任务',
    bgFinishedLabel: '已结束 12',
    bgMoreFinishedLabel: '显示其余 7 个已结束',
    bgEmptyLabel: '暂无运行中后台任务',
    clearLabel: '清空',
    bgTasks: [
      { id: 'bg1', cmd: 'cd D:\\birdcoder-space\\birdcoder-i...', duration: '4秒' },
      { id: 'bg2', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '3秒' },
      { id: 'bg3', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '2秒' },
      { id: 'bg4', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '20秒' },
      { id: 'bg5', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '10秒' },
    ],
    replyQueuedPrefix: '已派发 IDE 指令：',
    folders: [
      {
        id: 'agents',
        name: 'birdcoder-agents',
        path: 'D:\\birdcoder-space\\birdcoder-agents',
        threads: [{ id: 'ag1', title: '升级 Rig 至最新版本', time: '8天' }],
      },
      {
        id: 'gateway',
        name: 'birdcoder-api-cloud-gateway',
        path: 'D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
        threads: [
          { id: 'gw1', title: '修复网关上游调用 400 错误', time: '29分钟', unread: true },
          { id: 'gw2', title: '修复部门列表 400 校验错误', time: '12小时' },
          { id: 'gw3', title: '修复管理后台 CORS 403 报错', time: '21小时' },
        ],
        moreCountLabel: '展开其余 18 个会话',
      },
      {
        id: 'mall',
        name: 'birdcoder-mall',
        path: 'D:\\birdcoder-space\\birdcoder-mall',
        threads: [{ id: 'ml1', title: '核对商品库存与结算回调链路', time: '4天' }],
      },
      {
        id: 'webserver',
        name: 'birdcoder-webserver',
        path: 'D:\\birdcoder-space\\birdcoder-webserver',
        threads: [{ id: 'ws1', title: '完善域名证书访问处理', time: '7天' }],
      },
      {
        id: 'cloudrouter',
        name: 'birdcoder-cloudrouter',
        path: 'D:\\birdcoder-space\\birdcoder-cloudrouter',
        threads: [
          { id: 't1', title: '修复租户级管理员登录失败...', time: '13分钟' },
          { id: 't2', title: '完善供应商分组与路由设计', time: '30分钟' },
          { id: 't3', title: '组织超级管理员设置功能', time: '11小时' },
          { id: 't4', title: '优化管理后台仪表盘加载...', time: '21小时' },
        ],
      },
    ],
    timeline: {
      tabTitle: '时间线',
      heading: '时间线',
      subtitle: '任务树与定时报告',
      taskTreeTab: '任务树',
      reportsTab: '报告',
      goalTitle: '修复多租户上下文选择',
      progressLabel: '进度',
      blockedBadge: '已阻塞',
      completedSummary: '7/9 项任务已完成',
      elapsedLabel: '已用时间: 24m',
      statusCompletedLabel: '已完成',
      statusBlockedLabel: '已阻塞',
      tasks: [
        {
          id: 'tk1',
          title: '复现并定位 400 错误根因',
          detail: '生产日志确认请求体剥离为仅 continuationToken+loginScope',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk2',
          title: '后端: continuation 不丢失、组织选项带 id...',
          detail: '上下文交接: continuation 归还、options 带 id、租户目录读取',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk3',
          title: '前端: 登录上下文容错与组织架构入口',
          detail: 'contracts 新增容错 helper; 弹窗新增“租户管理”入口与 i18n',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk4',
          title: '回归测试',
          detail: '新增 3 个路由集成用例 + 2 个契约单测 + 1 个页面用例',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk5',
          title: '生产发布与线上验证',
          detail: '待用户确认生产镜像构建与部署 (bin/docker-image.sh)',
          status: 'blocked',
          percent: '0.00%',
        },
        {
          id: 'tk6',
          title: '后端: continuation 取舍后校验失败自动归还',
          detail: 'ephemeral::release_login_continuation + 校验拆分逻辑回归',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk7',
          title: '后端: 组织选项携带组织 id',
          detail: 'options 逐组织携带 organizationId/displayName',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk8',
          title: '后端: 租户管理员目录权限',
          detail: 'resolve_session_scopes 为活跃 iam_tenant_member 追加权限',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk9',
          title: '本地集成库漂移阻塞回归验证',
          detail: '本地集成库迁移历史与仓库文件存在漂移，待清理重建后重跑',
          status: 'blocked',
          percent: '0.00%',
        },
      ],
      reports: [
        {
          id: 'rp1',
          title: '网关 3900 健康检查与同源代理验证报告',
          time: '4分钟前',
          summary: 'GET /healthz 连续 12 次返回 200 OK，/app/v3/api 与 /marketplace/v3/api 同源转发 P99 为 14ms。',
          badge: '通过',
        },
        {
          id: 'rp2',
          title: '多租户登录续传回归快照',
          time: '11分钟前',
          summary: '7 项前后端单元测试全部绿灯；剩余 2 项受限于生产确认与本地测试库漂移重置。',
          badge: '待处理 2',
        },
      ],
    },
  },
  en: {
    menuApp: 'App',
    menuEdit: 'Edit',
    versionTag: '0.2.3-alpha.3-1a7614a',
    quickActions: {
      newChat: 'New Chat',
      scheduled: 'Scheduled',
      assistants: 'Assistants',
      ecosystem: 'Plugins · Agents · Skills · MCP',
    },
    workspacesLabel: 'Workspaces',
    modeLabel: 'Standard',
    chatTab: 'Chat',
    traceTab: 'Trace',
    branchName: 'main',
    activeTitle: 'Fix Tenant Admin Login Failure',
    gatewayHealthIntro:
      "http://127.0.0.1:3900/healthz — resolveWorkspaceHealthCheckUrls({ runtimeMode: 'client' }) targets this URL directly. Calls fail-closed until birdcoder-api-cloud-gateway is running.",
    launchSectionHeading: 'Required Local Launch Sequence',
    terminalBlocks: [
      {
        id: 'term-a',
        title: 'Terminal A: Start Platform Gateway Standalone (no local API sidecars)',
        shell: 'powershell',
        lines: [
          'cd D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
          "$env:CARGO_HOME = 'D:\\birdcoder-space\\_tools\\cargo'",
          'pnpm dev          # = dev:standalone, reads etc/birdcoder-api-cloud-gateway.development.toml, bind 127.0.0.1:3900',
        ],
        note: 'Health check: curl http://127.0.0.1:3900/healthz returns 200; logs end with PostgreSQL ready on port 3900.',
      },
      {
        id: 'term-b',
        title: 'Terminal B: Launch Active Cloud Client Surface',
        shell: 'powershell',
        lines: ['cd D:\\birdcoder-space\\birdcoder-cloudrouter', 'pnpm dev:cloud'],
        previewUrl: 'http://127.0.0.1:4734',
        note: '(Adaptive entry: desktop renderer on PC, H5 on mobile); /app/v3/api, /marketplace/v3/api, and /openapi.json proxy same-origin to gateway 3900.',
      },
    ],
    openLabel: 'Open',
    comparisonHeading: 'Why Other Launch Combinations Fail',
    colCombo: 'Command',
    colResult: 'Outcome',
    comparisonRows: [
      {
        combo: 'pnpm dev',
        comboNote: '(this repo, standalone)',
        result: 'Wrong: spawns a local standalone gateway & API (3905) instead of attaching to cloud-gateway.',
      },
      {
        combo: 'pnpm dev:browser:cloud',
        result: 'Invalid: points browser traffic to https://api-dev.birdcoder.dev and bypasses the local gateway.',
      },
      {
        combo: 'pnpm dev:cloud in gateway',
        result: 'Invalid: exits after printing remote profile (remote cloud profile disallows local daemons).',
      },
    ],
    progressTitle: 'Fix multi-tenant login...',
    progressPercent: '77.78%',
    composerPlaceholder: 'Message or queue task, / for commands, @ file or thread',
    permissionLabel: 'Full Access',
    modelLabel: 'DeepSeek: DeepSeek V4.1 Flash',
    tierLabel: 'Default',
    statusTelemetry: '3 turns · 404 steps · 239 tok/s · 99.3M tok · 99.6% cache · 36%',
    envHeading: 'Environment',
    bgTasksHeading: 'Background Tasks',
    bgFinishedLabel: 'Completed 12',
    bgMoreFinishedLabel: 'Show 7 more completed',
    bgEmptyLabel: 'No background tasks running',
    clearLabel: 'Clear',
    bgTasks: [
      { id: 'bg1', cmd: 'cd D:\\birdcoder-space\\birdcoder-i...', duration: '4s' },
      { id: 'bg2', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '3s' },
      { id: 'bg3', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '2s' },
      { id: 'bg4', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '20s' },
      { id: 'bg5', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '10s' },
    ],
    replyQueuedPrefix: 'Queued IDE action:',
    folders: [
      {
        id: 'agents',
        name: 'birdcoder-agents',
        path: 'D:\\birdcoder-space\\birdcoder-agents',
        threads: [{ id: 'ag1', title: 'Upgrade Rig runtime to latest', time: '8d' }],
      },
      {
        id: 'gateway',
        name: 'birdcoder-api-cloud-gateway',
        path: 'D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
        threads: [
          { id: 'gw1', title: 'Fix upstream gateway 400 error', time: '29m', unread: true },
          { id: 'gw2', title: 'Fix department list validation', time: '12h' },
          { id: 'gw3', title: 'Admin CORS 403 error fix', time: '21h' },
        ],
        moreCountLabel: 'Show 18 more threads',
      },
      {
        id: 'mall',
        name: 'birdcoder-mall',
        path: 'D:\\birdcoder-space\\birdcoder-mall',
        threads: [{ id: 'ml1', title: 'Verify checkout callback signature', time: '4d' }],
      },
      {
        id: 'webserver',
        name: 'birdcoder-webserver',
        path: 'D:\\birdcoder-space\\birdcoder-webserver',
        threads: [{ id: 'ws1', title: 'Harden TLS domain certificate routing', time: '7d' }],
      },
      {
        id: 'cloudrouter',
        name: 'birdcoder-cloudrouter',
        path: 'D:\\birdcoder-space\\birdcoder-cloudrouter',
        threads: [
          { id: 't1', title: 'Fix Tenant Admin Login Failure', time: '13m' },
          { id: 't2', title: 'Refine Provider Grouping & Routing', time: '30m' },
          { id: 't3', title: 'Org Super-Admin Settings Panel', time: '11h' },
          { id: 't4', title: 'Optimize Admin Dashboard Load...', time: '21h' },
        ],
      },
    ],
    timeline: {
      tabTitle: 'Timeline',
      heading: 'Timeline',
      subtitle: 'Task tree & scheduled reports',
      taskTreeTab: 'Task Tree',
      reportsTab: 'Reports',
      goalTitle: 'Fix Multi-Tenant Context Selection',
      progressLabel: 'Progress',
      blockedBadge: 'Blocked',
      completedSummary: '7/9 tasks completed',
      elapsedLabel: 'Elapsed: 24m',
      statusCompletedLabel: 'Completed',
      statusBlockedLabel: 'Blocked',
      tasks: [
        {
          id: 'tk1',
          title: 'Reproduce & isolate HTTP 400 root cause',
          detail: 'Confirmed stripped payload containing only continuationToken + loginScope',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk2',
          title: 'Backend: preserve continuation & org option ids',
          detail: 'Restore continuation rollback & attach organizationId to options',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk3',
          title: 'Frontend: login context guard & org directory entry',
          detail: 'Added contract fallback helper + tenant portal i18n links',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk4',
          title: 'Regression test suite',
          detail: 'Added 3 route integration suites + 2 contract unit tests + 1 E2E check',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk5',
          title: 'Production rollout & live verification',
          detail: 'Awaiting release approval for image build (bin/docker-image.sh)',
          status: 'blocked',
          percent: '0.00%',
        },
        {
          id: 'tk6',
          title: 'Backend: auto-return continuation on validation error',
          detail: 'ephemeral::release_login_continuation rollback verified',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk7',
          title: 'Backend: attach organization id in selector options',
          detail: 'Includes organizationId & displayName across workspace scopes',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk8',
          title: 'Backend: tenant admin directory permissions',
          detail: 'resolve_session_scopes grants tenant directory scope for active members',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk9',
          title: 'Local integration DB schema drift cleanup',
          detail: 'Migration history drift requires resetting local fixture DB before final pass',
          status: 'blocked',
          percent: '0.00%',
        },
      ],
      reports: [
        {
          id: 'rp1',
          title: 'Gateway 3900 Health & Same-Origin Proxy Audit',
          time: '4m ago',
          summary: '12 consecutive 200 OK checks on /healthz; 14ms P99 proxy overhead across /app/v3/api.',
          badge: 'Passed',
        },
        {
          id: 'rp2',
          title: 'Multi-Tenant Continuation Snapshot',
          time: '11m ago',
          summary: '7 frontend & backend verification tasks passed; 2 gated on DB reset & release sign-off.',
          badge: '2 Gated',
        },
      ],
    },
  },
  ja: {
    menuApp: 'アプリ',
    menuEdit: '編集',
    versionTag: '0.2.3-alpha.3-1a7614a',
    quickActions: {
      newChat: '新対話',
      scheduled: '定期タスク',
      assistants: 'アシスタント',
      ecosystem: 'Plugin·Agent·Skill·MCP',
    },
    workspacesLabel: 'ワークスペース',
    modeLabel: '標準モード',
    chatTab: '会話',
    traceTab: 'トレース',
    branchName: 'main',
    activeTitle: 'テナント管理者ログイン失敗の修正',
    gatewayHealthIntro:
      "http://127.0.0.1:3900/healthz — resolveWorkspaceHealthCheckUrls({ runtimeMode: 'client' }) はこの URL を参照します。先に birdcoder-api-cloud-gateway を起動してください。",
    launchSectionHeading: '現在の起動手順',
    terminalBlocks: [
      {
        id: 'term-a',
        title: 'ターミナル A：プラットフォームゲートウェイ単体起動',
        shell: 'powershell',
        lines: [
          'cd D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
          "$env:CARGO_HOME = 'D:\\birdcoder-space\\_tools\\cargo'",
          'pnpm dev          # = dev:standalone, etc/birdcoder-api-cloud-gateway.development.toml, bind 127.0.0.1:3900',
        ],
        note: '確認：curl http://127.0.0.1:3900/healthz が 200 を返し、ログ末尾に PostgreSQL ready が表示されます。',
      },
      {
        id: 'term-b',
        title: 'ターミナル B：cloud クライアント開発面の起動',
        shell: 'powershell',
        lines: ['cd D:\\birdcoder-space\\birdcoder-cloudrouter', 'pnpm dev:cloud'],
        previewUrl: 'http://127.0.0.1:4734',
        note: '（PC / H5 自動判定エントリ）；/app/v3/api、/marketplace/v3/api、/openapi.json は同一オリジンで 3900 番へ転送されます。',
      },
    ],
    openLabel: '開く',
    comparisonHeading: '利用できない起動構成',
    colCombo: '構成',
    colResult: '結果',
    comparisonRows: [
      {
        combo: 'pnpm dev',
        comboNote: '（本リポジトリ, standalone）',
        result: '不可：ローカル API (3905) も同時起動するため、cloud-gateway 単体接続になりません。',
      },
      {
        combo: 'pnpm dev:browser:cloud',
        result: '不可：https://api-dev.birdcoder.dev へ直接接続しローカルゲートウェイを迂回します。',
      },
      {
        combo: 'gateway で pnpm dev:cloud',
        result: '不可：リモート profile のみ出力して終了します。',
      },
    ],
    progressTitle: 'マルチテナント認証修正...',
    progressPercent: '77.78%',
    composerPlaceholder: 'メッセージ送信またはタスク作成、/ コマンド、@ ファイル参照',
    permissionLabel: '完全権限',
    modelLabel: 'DeepSeek: DeepSeek V4.1 Flash',
    tierLabel: '標準',
    statusTelemetry: '3 ターン 404 ステップ · 239 tok/s · 99.3M tok · キャッシュ 99.6% · 36%',
    envHeading: '環境',
    bgTasksHeading: 'バックグラウンドタスク',
    bgFinishedLabel: '完了 12',
    bgMoreFinishedLabel: '他 7 件を表示',
    bgEmptyLabel: '実行中のタスクはありません',
    clearLabel: 'クリア',
    bgTasks: [
      { id: 'bg1', cmd: 'cd D:\\birdcoder-space\\birdcoder-i...', duration: '4秒' },
      { id: 'bg2', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '3秒' },
      { id: 'bg3', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '2秒' },
      { id: 'bg4', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '20秒' },
      { id: 'bg5', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '10秒' },
    ],
    replyQueuedPrefix: 'IDE タスクを登録:',
    folders: [
      {
        id: 'agents',
        name: 'birdcoder-agents',
        path: 'D:\\birdcoder-space\\birdcoder-agents',
        threads: [{ id: 'ag1', title: 'Rig ランタイムを最新版へ更新', time: '8日' }],
      },
      {
        id: 'gateway',
        name: 'birdcoder-api-cloud-gateway',
        path: 'D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
        threads: [
          { id: 'gw1', title: 'ゲートウェイ上流 400 エラー修正', time: '29分', unread: true },
          { id: 'gw2', title: '部署一覧 400 バリデーション修正', time: '12時間' },
          { id: 'gw3', title: '管理画面 CORS 403 エラー修正', time: '21時間' },
        ],
        moreCountLabel: '他 18 件のスレッドを表示',
      },
      {
        id: 'mall',
        name: 'birdcoder-mall',
        path: 'D:\\birdcoder-space\\birdcoder-mall',
        threads: [{ id: 'ml1', title: '在庫引当と決済コールバック検証', time: '4日' }],
      },
      {
        id: 'webserver',
        name: 'birdcoder-webserver',
        path: 'D:\\birdcoder-space\\birdcoder-webserver',
        threads: [{ id: 'ws1', title: 'TLS ドメイン証明書ルーティング強化', time: '7日' }],
      },
      {
        id: 'cloudrouter',
        name: 'birdcoder-cloudrouter',
        path: 'D:\\birdcoder-space\\birdcoder-cloudrouter',
        threads: [
          { id: 't1', title: 'テナント管理者ログイン失敗修正', time: '13分' },
          { id: 't2', title: 'プロバイダールーティング設計改善', time: '30分' },
          { id: 't3', title: '組織特権管理者設定機能', time: '11時間' },
          { id: 't4', title: '管理ダッシュボード初期表示を最適化', time: '21時間' },
        ],
      },
    ],
    timeline: {
      tabTitle: 'タイムライン',
      heading: 'タイムライン',
      subtitle: 'タスクツリーと定期レポート',
      taskTreeTab: 'タスクツリー',
      reportsTab: 'レポート',
      goalTitle: 'マルチテナントコンテキスト修正',
      progressLabel: '進捗',
      blockedBadge: 'ブロック中',
      completedSummary: '7/9 件完了',
      elapsedLabel: '経過: 24m',
      statusCompletedLabel: '完了',
      statusBlockedLabel: 'ブロック中',
      tasks: [
        {
          id: 'tk1',
          title: '400 エラーの再現と根本原因特定',
          detail: 'continuationToken + loginScope のみの送信を特定',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk2',
          title: 'Backend: continuation 保持と組織 ID 付与',
          detail: '失敗時ロールバックおよび options への organizationId 付与',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk3',
          title: 'Frontend: ログインフォールバックと組織管理導線',
          detail: 'contracts ヘルパーと i18n モーダル導線を追加',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk4',
          title: '回帰テストスイート',
          detail: '統合テスト 3 件 + コントラクト単体 2 件 + UI 1 件合格',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk5',
          title: '本番リリースと検証',
          detail: 'コンテナビルド確認待ち (bin/docker-image.sh)',
          status: 'blocked',
          percent: '0.00%',
        },
        {
          id: 'tk6',
          title: 'Backend: 検証エラー時の自動返却',
          detail: 'ephemeral::release_login_continuation 回帰完了',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk7',
          title: 'Backend: 組織選択オプション ID 付与',
          detail: 'organizationId / displayName を各項目へ追加',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk8',
          title: 'Backend: テナント管理者権限スコープ',
          detail: 'iam_tenant_member のアクセス権を検証済み',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk9',
          title: 'ローカル統合 DB スキーマドリフト修復',
          detail: 'ローカル環境のマイグレーション履歴再同期待ち',
          status: 'blocked',
          percent: '0.00%',
        },
      ],
      reports: [
        {
          id: 'rp1',
          title: 'ゲートウェイ 3900 ヘルス検証レポート',
          time: '4分前',
          summary: '/healthz 連続 12 回 200 OK、同一オリジン転送 P99 14ms を確認。',
          badge: '合格',
        },
        {
          id: 'rp2',
          title: 'マルチテナント認証スナップショット',
          time: '11分前',
          summary: '7 件のユニット・統合チェック完了。残り 2 件は承認・DB 初期化待ち。',
          badge: '保留 2',
        },
      ],
    },
  },
  es: {
    menuApp: 'App',
    menuEdit: 'Editar',
    versionTag: '0.2.3-alpha.3-1a7614a',
    quickActions: {
      newChat: 'Nuevo chat',
      scheduled: 'Programadas',
      assistants: 'Asistentes',
      ecosystem: 'Plugins · Agentes · Skills · MCP',
    },
    workspacesLabel: 'Espacios',
    modeLabel: 'Estándar',
    chatTab: 'Chat',
    traceTab: 'Traza',
    branchName: 'main',
    activeTitle: 'Corregir fallo de inicio de sesión multi-tenant',
    gatewayHealthIntro:
      "http://127.0.0.1:3900/healthz — resolveWorkspaceHealthCheckUrls({ runtimeMode: 'client' }) apunta a esta URL. Inicia birdcoder-api-cloud-gateway primero.",
    launchSectionHeading: 'Secuencia de arranque requerida',
    terminalBlocks: [
      {
        id: 'term-a',
        title: 'Terminal A: Iniciar Gateway de plataforma aislado',
        shell: 'powershell',
        lines: [
          'cd D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
          "$env:CARGO_HOME = 'D:\\birdcoder-space\\_tools\\cargo'",
          'pnpm dev          # = dev:standalone, etc/birdcoder-api-cloud-gateway.development.toml, bind 127.0.0.1:3900',
        ],
        note: 'Verificación: curl http://127.0.0.1:3900/healthz devuelve 200 con PostgreSQL ready en puerto 3900.',
      },
      {
        id: 'term-b',
        title: 'Terminal B: Iniciar cliente Cloud local',
        shell: 'powershell',
        lines: ['cd D:\\birdcoder-space\\birdcoder-cloudrouter', 'pnpm dev:cloud'],
        previewUrl: 'http://127.0.0.1:4734',
        note: '(Entrada adaptativa PC/H5); /app/v3/api, /marketplace/v3/api y /openapi.json reenvían al puerto local 3900.',
      },
    ],
    openLabel: 'Abrir',
    comparisonHeading: 'Por qué fallan otras combinaciones',
    colCombo: 'Comando',
    colResult: 'Resultado',
    comparisonRows: [
      {
        combo: 'pnpm dev',
        comboNote: '(repo standalone)',
        result: 'Error: levanta una API local en 3905 en lugar de usar cloud-gateway.',
      },
      {
        combo: 'pnpm dev:browser:cloud',
        result: 'Inválido: apunta a https://api-dev.birdcoder.dev omitiendo el gateway local.',
      },
      {
        combo: 'pnpm dev:cloud en gateway',
        result: 'Inválido: solo imprime el perfil remoto y sale sin levantar procesos locales.',
      },
    ],
    progressTitle: 'Contexto login multi-tenant...',
    progressPercent: '77.78%',
    composerPlaceholder: 'Mensaje o tarea, / comandos, @ archivo o hilo',
    permissionLabel: 'Acceso total',
    modelLabel: 'DeepSeek: DeepSeek V4.1 Flash',
    tierLabel: 'Estándar',
    statusTelemetry: '3 turnos · 404 pasos · 239 tok/s · 99.3M tok · 99.6% caché · 36%',
    envHeading: 'Entorno',
    bgTasksHeading: 'Tareas en segundo plano',
    bgFinishedLabel: 'Finalizadas 12',
    bgMoreFinishedLabel: 'Mostrar 7 más',
    bgEmptyLabel: 'Sin tareas activas',
    clearLabel: 'Limpiar',
    bgTasks: [
      { id: 'bg1', cmd: 'cd D:\\birdcoder-space\\birdcoder-i...', duration: '4s' },
      { id: 'bg2', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '3s' },
      { id: 'bg3', cmd: 'cd D:\\birdcoder-space\\_tmp\\iam...', duration: '2s' },
      { id: 'bg4', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '20s' },
      { id: 'bg5', cmd: 'cd D:\\birdcoder-space\\birdcoder...', duration: '10s' },
    ],
    replyQueuedPrefix: 'Acción IDE en cola:',
    folders: [
      {
        id: 'agents',
        name: 'birdcoder-agents',
        path: 'D:\\birdcoder-space\\birdcoder-agents',
        threads: [{ id: 'ag1', title: 'Actualizar runtime Rig a última versión', time: '8d' }],
      },
      {
        id: 'gateway',
        name: 'birdcoder-api-cloud-gateway',
        path: 'D:\\birdcoder-space\\birdcoder-api-cloud-gateway',
        threads: [
          { id: 'gw1', title: 'Corregir error 400 upstream gateway', time: '29m', unread: true },
          { id: 'gw2', title: 'Validación 400 de departamentos', time: '12h' },
          { id: 'gw3', title: 'Corregir error CORS 403 en admin', time: '21h' },
        ],
        moreCountLabel: 'Ver 18 hilos más',
      },
      {
        id: 'mall',
        name: 'birdcoder-mall',
        path: 'D:\\birdcoder-space\\birdcoder-mall',
        threads: [{ id: 'ml1', title: 'Verificar firma de callback de pago', time: '4d' }],
      },
      {
        id: 'webserver',
        name: 'birdcoder-webserver',
        path: 'D:\\birdcoder-space\\birdcoder-webserver',
        threads: [{ id: 'ws1', title: 'Reforzar enrutamiento TLS de dominios', time: '7d' }],
      },
      {
        id: 'cloudrouter',
        name: 'birdcoder-cloudrouter',
        path: 'D:\\birdcoder-space\\birdcoder-cloudrouter',
        threads: [
          { id: 't1', title: 'Corregir fallo login admin tenant', time: '13m' },
          { id: 't2', title: 'Diseño de enrutamiento y grupos', time: '30m' },
          { id: 't3', title: 'Ajustes super-admin organización', time: '11h' },
          { id: 't4', title: 'Optimizar carga del panel admin', time: '21h' },
        ],
      },
    ],
    timeline: {
      tabTitle: 'Línea temporal',
      heading: 'Línea temporal',
      subtitle: 'Árbol de tareas e informes',
      taskTreeTab: 'Árbol de tareas',
      reportsTab: 'Informes',
      goalTitle: 'Selección de contexto multi-tenant',
      progressLabel: 'Progreso',
      blockedBadge: 'Bloqueado',
      completedSummary: '7/9 tareas completadas',
      elapsedLabel: 'Tiempo: 24m',
      statusCompletedLabel: 'Completado',
      statusBlockedLabel: 'Bloqueado',
      tasks: [
        {
          id: 'tk1',
          title: 'Reproducir y aislar causa raíz HTTP 400',
          detail: 'Confirmado recorte a continuationToken + loginScope',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk2',
          title: 'Backend: conservar continuation y org id',
          detail: 'Reversión segura e inclusión de organizationId en options',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk3',
          title: 'Frontend: tolerancia en contexto de acceso',
          detail: 'Helper de contrato y acceso directo a directorio tenant',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk4',
          title: 'Pruebas de regresión',
          detail: '3 suites de integración + 2 unitarias + 1 prueba de página',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk5',
          title: 'Despliegue en producción y verificación',
          detail: 'Esperando confirmación de imagen (bin/docker-image.sh)',
          status: 'blocked',
          percent: '0.00%',
        },
        {
          id: 'tk6',
          title: 'Backend: retorno automático tras error',
          detail: 'Verificado release_login_continuation',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk7',
          title: 'Backend: adjuntar organizationId en opciones',
          detail: 'Opciones con organizationId y displayName',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk8',
          title: 'Backend: permisos de directorio de tenant',
          detail: 'resolve_session_scopes habilitado para iam_tenant_member',
          status: 'completed',
          percent: '100.00%',
        },
        {
          id: 'tk9',
          title: 'Desfase local de migraciones de BD',
          detail: 'Requiere reiniciar esquema local antes de revalidar',
          status: 'blocked',
          percent: '0.00%',
        },
      ],
      reports: [
        {
          id: 'rp1',
          title: 'Auditoría proxy local y /healthz 3900',
          time: 'Hace 4m',
          summary: '12 comprobaciones 200 OK seguidas; latencia P99 de 14ms.',
          badge: 'Aprobado',
        },
        {
          id: 'rp2',
          title: 'Resumen de regresión multi-tenant',
          time: 'Hace 11m',
          summary: '7 verificaciones en verde; 2 pendientes de esquema local y despliegue.',
          badge: '2 Pend.',
        },
      ],
    },
  },
};
