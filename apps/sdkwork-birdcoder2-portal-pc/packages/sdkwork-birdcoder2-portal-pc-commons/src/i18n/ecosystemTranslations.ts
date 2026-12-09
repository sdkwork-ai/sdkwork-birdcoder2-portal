import type { AppStoreCategory, ScaffoldModuleId, ScaffoldTemplateId } from '@sdkwork/birdcoder2-portal-pc-core';
import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export interface EcosystemLocaleCopy {
  mobileSurface: {
    iosLabel: string;
    androidLabel: string;
    miniProgramLabel: string;
    deviceSubhead: string;
    syncStatus: string;
    navTabs: { id: 'feed' | 'diff' | 'prompt'; label: string }[];
    feedHeading: string;
    prTaskTitle: string;
    prTaskMeta: string;
    approveBtn: string;
    approvedBadge: string;
    otherRuns: { repo: string; detail: string; status: string }[];
    diffTitle: string;
    diffFile: string;
    promptTitle: string;
    promptPlaceholder: string;
    promptSendBtn: string;
    promptQueuedPrefix: string;
    sideSummaryTitle: string;
    sideSummaryDesc: string;
    sideHighlights: { label: string; value: string }[];
  };
  mobileModal: {
    tabLabel: string;
    title: string;
    desc: string;
    iosBtn: string;
    androidBtn: string;
    copyPairBtn: string;
    copiedPair: string;
    prepared: string;
  };
  appStore: {
    kicker: string;
    headline: string;
    subhead: string;
    searchPlaceholder: string;
    categories: Record<AppStoreCategory, string>;
    installBtn: string;
    installedBtn: string;
    inspectBtn: string;
    hideInspectBtn: string;
    installedCounter: string;
    emptyState: string;
    permissionsLabel: string;
    installCmdLabel: string;
    itemOverrides: Record<
      string,
      {
        name: string;
        publisher: string;
        installs: string;
        permissions: string;
        description: string;
      }
    >;
  };
  scaffolding: {
    kicker: string;
    headline: string;
    subhead: string;
    projectLabel: string;
    templateLabel: string;
    modulesLabel: string;
    cliHeader: string;
    copyCmd: string;
    copiedCmd: string;
    launchBtn: string;
    launchedFeedback: string;
    fileTreeLabel: string;
    previewLabel: string;
    statsLabel: string;
    templates: Record<
      ScaffoldTemplateId,
      {
        name: string;
        stack: string;
        runtime: string;
      }
    >;
    modules: Record<ScaffoldModuleId, string>;
  };
  heroTarget: {
    label: string;
    surfaces: { id: string; short: string; label: string; repo: string }[];
  };
  automationPresets: {
    id: 'triage' | 'deps' | 'release';
    label: string;
    scheduleFlag: string;
    prompt: string;
  }[];
  enterpriseModal: {
    tabLabel: string;
    title: string;
    desc: string;
    emailLabel: string;
    emailPlaceholder: string;
    teamSizeLabel: string;
    teamSizes: string[];
    notesLabel: string;
    notesPlaceholder: string;
    submitBtn: string;
    emptyEmailError: string;
    invalidEmailError: string;
    successTitle: string;
    successDesc: string;
    sendAnotherBtn: string;
  };
  mobileDrawer: {
    quickLinksLabel: string;
    quickLinks: { label: string; href: string }[];
  };
  backToTop: {
    label: string;
    ariaLabel: string;
  };
}

export const ECOSYSTEM_TRANSLATIONS: Record<SupportedLocale, EcosystemLocaleCopy> = {
  en: {
    mobileSurface: {
      iosLabel: 'iOS',
      androidLabel: 'Android',
      miniProgramLabel: 'Mini Program',
      deviceSubhead: 'Birdcoder Pocket · Synced with Cloud',
      syncStatus: 'Biometric lock enabled',
      navTabs: [
        { id: 'feed', label: 'Feed' },
        { id: 'diff', label: 'Diff' },
        { id: 'prompt', label: 'Prompt' },
      ],
      feedHeading: 'Active Cloud Runs',
      prTaskTitle: 'PR #491 · Harden checkout idempotency',
      prTaskMeta: 'acme/storefront · 42/42 tests passed',
      approveBtn: 'Approve & Merge',
      approvedBadge: 'Merged to main',
      otherRuns: [
        { repo: 'acme/mobile-ios', detail: 'SwiftUI biometrics screen', status: 'Running 2m 10s' },
        { repo: 'acme/edge-router', detail: 'Zero-copy header parser', status: 'Review ready' },
      ],
      diffTitle: 'Hunk Review (1 of 2)',
      diffFile: 'src/checkout/idempotency.ts',
      promptTitle: 'Queue Task from Mobile',
      promptPlaceholder: 'Ask Birdcoder Cloud to fix or scaffold...',
      promptSendBtn: 'Dispatch to Cloud',
      promptQueuedPrefix: 'Queued on Cloud Sandbox:',
      sideSummaryTitle: 'Native iOS & Android Workspace Sync',
      sideSummaryDesc:
        'Stay unblocked away from your desk. Inspect git diffs cleanly on mobile, respond to agent confirmation prompts, or trigger a fresh sandbox run on the go.',
      sideHighlights: [
        { label: 'Platforms', value: 'iOS 17+ · Android 14+' },
        { label: 'Security', value: 'Passkey & Face ID / Biometrics' },
        { label: 'Relay latency', value: '< 180ms encrypted sync' },
      ],
    },
    mobileModal: {
      tabLabel: 'Mobile',
      title: 'Birdcoder Mobile for iOS & Android',
      desc: 'Monitor active cloud runs, review concise file diffs, send voice prompts, and merge verified pull requests from anywhere.',
      iosBtn: 'Download for iOS (App Store)',
      androidBtn: 'Get Android APK / Play',
      copyPairBtn: 'Copy mobile pairing link',
      copiedPair: 'Copied mobile link',
      prepared: 'Prepared mobile build package: {pkg}.',
    },
    appStore: {
      kicker: 'Birdcoder App Store',
      headline: 'Verified agents, MCP connectors, and mobile workflows.',
      subhead:
        'Extend Birdcoder in one click with curated code reviewers, database analyzers, design-to-code bridges, and mobile simulator runners.',
      searchPlaceholder: 'Search apps, MCP connectors, skills...',
      categories: {
        all: 'All Apps',
        agents: 'Coding Agents',
        connectors: 'MCP Connectors',
        mobile: 'Mobile & Review',
        security: 'Security & QA',
      },
      installBtn: 'Install',
      installedBtn: 'Installed',
      inspectBtn: 'Manifest',
      hideInspectBtn: 'Close',
      installedCounter: '{count} active in workspace',
      emptyState: 'No matching Birdcoder apps found. Try clearing your filter or search query.',
      permissionsLabel: 'Sandbox scope',
      installCmdLabel: 'CLI command',
      itemOverrides: {
        'pr-guardian': {
          name: 'PR Guardian',
          publisher: 'Birdcoder Official',
          installs: '42.8k installs',
          permissions: 'GitHub PR diff · Read-only checks',
          description:
            'Automated multi-file regression reviewer that catches migration drift, lockfile conflicts, and concurrency hazards before merge.',
        },
        'mobile-review-kit': {
          name: 'Mobile Push & Voice Review',
          publisher: 'Birdcoder Mobile',
          installs: '31.4k installs',
          permissions: 'Push Relay · Biometric Approval',
          description:
            'Streams sandbox test status, concise diff summaries, and one-tap merge approvals directly to Birdcoder iOS and Android.',
        },
        'postgres-mcp': {
          name: 'Postgres Explain MCP',
          publisher: 'Birdcoder Data',
          installs: '28.9k installs',
          permissions: 'EXPLAIN ANALYZE · Schema metadata only',
          description:
            'Inspects table indexes, detects N+1 query plans, and validates Drizzle or Prisma migrations against ephemeral branches.',
        },
        'figma-tokens-sync': {
          name: 'Figma Design-to-Code Bridge',
          publisher: 'Design Systems',
          installs: '24.1k installs',
          permissions: 'Figma Variables · Tailwind v4 tokens',
          description:
            'Translates Figma frames, color tokens, and spacing scales into accessible React and React Native components.',
        },
        'sec-audit-pack': {
          name: 'OWASP & Dependency Guard',
          publisher: 'Birdcoder Security',
          installs: '19.6k installs',
          permissions: 'Static AST scan · Zero outbound network',
          description:
            'Audits SSRF, SQL injection, leaked secrets, and vulnerable transitive dependencies inside every agent worktree.',
        },
        'expo-mobile-runner': {
          name: 'iOS & Android Simulator Runner',
          publisher: 'Mobile Guild',
          installs: '16.2k installs',
          permissions: 'Simulator CLI · Screenshot diffing',
          description:
            'Boots headless iOS Simulator and Android Emulator builds after mobile code edits and captures UI verification frames.',
        },
      },
    },
    scaffolding: {
      kicker: 'App Development Scaffolding',
      headline: 'Bootstrap production web, mobile, and agent apps in seconds.',
      subhead:
        'Pick a target architecture and stack modules. Birdcoder scaffolds a typed repository prewired with sandbox policies, CI, and mobile sync.',
      projectLabel: 'Project slug',
      templateLabel: 'Application architecture',
      modulesLabel: 'Included engineering modules',
      cliHeader: 'Generated scaffold command',
      copyCmd: 'Copy command',
      copiedCmd: 'Copied',
      launchBtn: 'Dispatch scaffold task',
      launchedFeedback: 'Dispatched {project} to Birdcoder workspace',
      fileTreeLabel: 'Generated files',
      previewLabel: 'Live file preview',
      statsLabel: '{files} files · {modules} modules',
      templates: {
        'web-fullstack': {
          name: 'Full-Stack Web App',
          stack: 'React 19 · Vite · Express · TypeScript',
          runtime: 'Node.js 22+',
        },
        'mobile-native': {
          name: 'Native Mobile App',
          stack: 'Expo SDK 53 · React Native · iOS & Android',
          runtime: 'iOS 17+ / Android 14+',
        },
        'ai-service': {
          name: 'Agent Microservice',
          stack: 'Fastify · @birdcoder/sdk · Docker',
          runtime: 'Linux / Cloud VM',
        },
        'cross-platform': {
          name: 'Cross-Platform App',
          stack: 'UniApp / Taro · Mini-Program & H5 + App',
          runtime: 'iOS · Android · Web',
        },
      },
      modules: {
        auth: 'Birdcoder Auth & RBAC',
        postgres: 'Postgres + Drizzle',
        i18n: 'i18n & Dark Mode',
        ci: 'GitHub Actions CI',
        e2e: 'Playwright / Detox E2E',
        'mobile-sync': 'Birdcoder Mobile Relay',
      },
    },
    heroTarget: {
      label: 'Target',
      surfaces: [
        { id: 'app', short: 'App', label: 'Birdcoder App', repo: 'acme/web-platform' },
        { id: 'cli', short: 'CLI', label: 'Birdcoder CLI', repo: 'acme/cli-runner' },
        { id: 'ide', short: 'IDE', label: 'Birdcoder IDE', repo: 'acme/design-system' },
        { id: 'cloud', short: 'Cloud', label: 'Birdcoder Cloud', repo: 'acme/core-api' },
        { id: 'mobile', short: 'Mobile', label: 'Birdcoder Mobile', repo: 'acme/mobile-ios' },
      ],
    },
    automationPresets: [
      {
        id: 'triage',
        label: 'CI Triage',
        scheduleFlag: '--cron "0 8 * * 1-5"',
        prompt: '"Triage new CI failures on main"',
      },
      {
        id: 'deps',
        label: 'Dep Audit',
        scheduleFlag: '--cron "0 6 * * 1"',
        prompt: '"Upgrade minor CVEs & run smoke suite"',
      },
      {
        id: 'release',
        label: 'Release Notes',
        scheduleFlag: '--on tag:v*',
        prompt: '"Summarize merged diffs since last tag"',
      },
    ],
    enterpriseModal: {
      tabLabel: 'Enterprise',
      title: 'Birdcoder Enterprise & Dedicated Cloud',
      desc: 'Request SAML SSO, zero data retention agreements, dedicated rate pools, or a custom security review with Birdcoder solutions engineers.',
      emailLabel: 'Work email',
      emailPlaceholder: 'eng-lead@company.com',
      teamSizeLabel: 'Engineering seats',
      teamSizes: ['10 – 50 seats', '50 – 250 seats', '250 – 1,000 seats', '1,000+ seats'],
      notesLabel: 'Deployment goals (optional)',
      notesPlaceholder: 'VPC peering, private cloud runners, SOC 2 pack...',
      submitBtn: 'Request enterprise onboarding',
      emptyEmailError: 'Please enter your work email address.',
      invalidEmailError: 'Please enter a valid work email address (e.g. name@company.com).',
      successTitle: 'Request received for {email}',
      successDesc: 'Your workspace brief ({teamSize}) has been queued for a Birdcoder solutions engineer.',
      sendAnotherBtn: 'Submit another inquiry',
    },
    mobileDrawer: {
      quickLinksLabel: 'Platform',
      quickLinks: [
        { label: 'App Store', href: '#/products/appstore' },
        { label: 'Scaffolding', href: '#/products/scaffolding' },
        { label: 'Pricing', href: '#/business/enterprise' },
      ],
    },
    backToTop: {
      label: 'Back to top',
      ariaLabel: 'Back to top',
    },
  },

  'zh-CN': {
    mobileSurface: {
      iosLabel: 'iOS',
      androidLabel: 'Android',
      miniProgramLabel: '小程序',
      deviceSubhead: 'Birdcoder 移动端 · 与云端沙箱实时同步',
      syncStatus: '已开启生物识别安全锁',
      navTabs: [
        { id: 'feed', label: '动态' },
        { id: 'diff', label: 'Diff 审阅' },
        { id: 'prompt', label: '语音/指令' },
      ],
      feedHeading: '运行中的云端任务',
      prTaskTitle: 'PR #491 · 加固结账幂等性校验',
      prTaskMeta: 'acme/storefront · 42/42 测试通过',
      approveBtn: '一键批准并合并',
      approvedBadge: '已合并至 main',
      otherRuns: [
        { repo: 'acme/mobile-ios', detail: 'SwiftUI 生物识别登录页', status: '运行中 2m 10s' },
        { repo: 'acme/edge-router', detail: '零拷贝请求头解析优化', status: '等待审阅' },
      ],
      diffTitle: '代码块审阅 (1 / 2)',
      diffFile: 'src/checkout/idempotency.ts',
      promptTitle: '在手机上发起云端任务',
      promptPlaceholder: '输入开发需求或语音指令派发至云端...',
      promptSendBtn: '派发至 Birdcoder Cloud',
      promptQueuedPrefix: '已进入云端沙箱队列：',
      sideSummaryTitle: '原生 iOS 与 Android 双端同步体验',
      sideSummaryDesc:
        '离开工位也不中断研发流。随时在手机端审阅精简 Diff、响应智能体权限确认、或通过文字/语音向云端沙箱派发新任务。',
      sideHighlights: [
        { label: '支持系统', value: 'iOS 17+ · Android 14+' },
        { label: '安全认证', value: 'Passkey 与面容/指纹审批' },
        { label: '同步延迟', value: '< 180ms 端到端加密同步' },
      ],
    },
    mobileModal: {
      tabLabel: '移动端',
      title: 'Birdcoder Mobile（iOS & Android 客户端）',
      desc: '随时随地追踪云端沙箱进度、逐块查看代码 Diff、语音下达需求并一键合并已验证的 Pull Request。',
      iosBtn: '下载 iOS 版 (App Store)',
      androidBtn: '获取 Android APK / Play',
      copyPairBtn: '复制移动端配对链接',
      copiedPair: '已复制移动端链接',
      prepared: '已准备移动端安装包：{pkg}。',
    },
    appStore: {
      kicker: 'Birdcoder App Store 应用市场',
      headline: '经过验证的编程智能体、MCP 连接器与移动端扩展。',
      subhead:
        '一键安装 Birdcoder 官方及社区精选的代码审查助手、数据库性能 MCP、设计稿转代码桥接器与移动端模拟器插件。',
      searchPlaceholder: '搜索应用、MCP 连接器、Skills...',
      categories: {
        all: '全部应用',
        agents: '编程智能体',
        connectors: 'MCP 连接器',
        mobile: '移动端与审阅',
        security: '安全与质量',
      },
      installBtn: '安装',
      installedBtn: '已安装',
      inspectBtn: '配置清单',
      hideInspectBtn: '收起',
      installedCounter: '当前工作区已安装 {count} 个应用',
      emptyState: '未找到匹配的 Birdcoder 应用，请尝试更换分类或搜索关键词。',
      permissionsLabel: '沙箱权限范围',
      installCmdLabel: 'CLI 安装命令',
      itemOverrides: {
        'pr-guardian': {
          name: 'PR Guardian 审查卫士',
          publisher: 'Birdcoder 官方',
          installs: '42.8k 次安装',
          permissions: 'GitHub PR Diff · 只读安全检查',
          description: '自动化的跨文件回归审查智能体，在合并前精准识别数据库迁移漂移、锁文件冲突与并发竞态隐患。',
        },
        'mobile-review-kit': {
          name: '移动端推送与语音审阅',
          publisher: 'Birdcoder Mobile',
          installs: '31.4k 次安装',
          permissions: '消息推送中继 · 生物识别审批',
          description: '将云端沙箱测试进度、高可读性 Diff 摘要与一键合并操作实时推送到 iOS 和 Android 客户端。',
        },
        'postgres-mcp': {
          name: 'Postgres Explain 调优 MCP',
          publisher: 'Birdcoder Data',
          installs: '28.9k 次安装',
          permissions: 'EXPLAIN ANALYZE · 仅读取表结构元数据',
          description: '自动分析表索引命中率、定位 N+1 查询瓶颈，并在临时分支中验证 Drizzle 或 Prisma 结构迁移。',
        },
        'figma-tokens-sync': {
          name: 'Figma 设计稿转代码桥接',
          publisher: 'Design Systems',
          installs: '24.1k 次安装',
          permissions: 'Figma Variables · Tailwind v4 设计令牌',
          description: '将 Figma 界面画板、色彩语义与间距规范高保真转译为无障碍 React 与 React Native 组件。',
        },
        'sec-audit-pack': {
          name: 'OWASP 与依赖安全卫士',
          publisher: 'Birdcoder Security',
          installs: '19.6k 次安装',
          permissions: '本地 AST 静态扫描 · 零外网出站',
          description: '在每个智能体工作树内实时审计 SSRF、SQL 注入、密钥泄露与高危传递依赖。',
        },
        'expo-mobile-runner': {
          name: 'iOS & Android 模拟器巡检',
          publisher: 'Mobile Guild',
          installs: '16.2k 次安装',
          permissions: '模拟器 CLI · UI 截图回归对比',
          description: '每次移动端代码改动后自动拉起无头 iOS 模拟器与 Android 仿真器构建，并截取界面进行渲染校验。',
        },
      },
    },
    scaffolding: {
      kicker: '应用开发脚手架中心',
      headline: '数秒内生成生产级 Web、移动应用与智能体后端骨架。',
      subhead:
        '选择目标架构与工程能力模块，Birdcoder 立即生成预配置类型安全、沙箱策略、CI 流水线与移动端同步的完整工程模板。',
      projectLabel: '项目名称',
      templateLabel: '选择应用架构模板',
      modulesLabel: '按需勾选工程模块',
      cliHeader: '实时生成的脚手架命令',
      copyCmd: '复制命令',
      copiedCmd: '已复制',
      launchBtn: '在工作区创建脚手架任务',
      launchedFeedback: '已将 {project} 脚手架任务派发至工作区',
      fileTreeLabel: '生成的项目文件树',
      previewLabel: '代码文件实时预览',
      statsLabel: '{files} 个文件 · {modules} 个模块',
      templates: {
        'web-fullstack': {
          name: '全栈 Web 应用',
          stack: 'React 19 · Vite · Express · TypeScript',
          runtime: 'Node.js 22+',
        },
        'mobile-native': {
          name: '原生移动应用',
          stack: 'Expo SDK 53 · React Native · iOS & Android',
          runtime: 'iOS 17+ / Android 14+',
        },
        'ai-service': {
          name: '智能体微服务',
          stack: 'Fastify · @birdcoder/sdk · Docker',
          runtime: 'Linux / 云端容器',
        },
        'cross-platform': {
          name: '多端跨平台应用',
          stack: 'UniApp / Taro · 小程序 · H5 与移动 App',
          runtime: 'iOS · Android · Web',
        },
      },
      modules: {
        auth: 'Birdcoder 认证与权限',
        postgres: 'Postgres + Drizzle ORM',
        i18n: '多语言与深色模式',
        ci: 'GitHub Actions CI',
        e2e: 'Playwright / Detox 端到端测试',
        'mobile-sync': 'Birdcoder 移动端联动',
      },
    },
    heroTarget: {
      label: '目标端',
      surfaces: [
        { id: 'app', short: '桌面', label: 'Birdcoder App', repo: 'acme/web-platform' },
        { id: 'cli', short: 'CLI', label: 'Birdcoder CLI', repo: 'acme/cli-runner' },
        { id: 'ide', short: 'IDE', label: 'Birdcoder IDE', repo: 'acme/design-system' },
        { id: 'cloud', short: '云端', label: 'Birdcoder Cloud', repo: 'acme/core-api' },
        { id: 'mobile', short: '移动', label: 'Birdcoder Mobile', repo: 'acme/mobile-ios' },
      ],
    },
    automationPresets: [
      {
        id: 'triage',
        label: 'CI 故障排查',
        scheduleFlag: '--cron "0 8 * * 1-5"',
        prompt: '"分类排查 main 分支最新 CI 失败用例"',
      },
      {
        id: 'deps',
        label: '依赖审计',
        scheduleFlag: '--cron "0 6 * * 1"',
        prompt: '"修复安全依赖升级并跑通回归测试"',
      },
      {
        id: 'release',
        label: '发布说明',
        scheduleFlag: '--on tag:v*',
        prompt: '"汇总自上个版本标签以来的全部合并 Diff"',
      },
    ],
    enterpriseModal: {
      tabLabel: '企业合作',
      title: 'Birdcoder 企业版与专属云端部署',
      desc: '预约 Birdcoder 解决方案架构师，了解 SAML SSO、零数据留存协议、组织专属算力池与私有网络集成。',
      emailLabel: '企业工作邮箱',
      emailPlaceholder: 'eng-lead@company.com',
      teamSizeLabel: '研发团队规模',
      teamSizes: ['10 – 50 席位', '50 – 250 席位', '250 – 1,000 席位', '1,000+ 席位'],
      notesLabel: '部署诉求（选填）',
      notesPlaceholder: '例如：VPC 专线接入、私有沙箱容器、SOC 2 合规材料...',
      submitBtn: '提交企业接入申请',
      emptyEmailError: '请输入您的企业工作邮箱。',
      invalidEmailError: '请输入有效的邮箱地址（例如 name@company.com）。',
      successTitle: '已收到 {email} 的接入申请',
      successDesc: '您的团队评估需求（{teamSize}）已分配至 Birdcoder 企业解决方案团队。',
      sendAnotherBtn: '提交另一条咨询',
    },
    mobileDrawer: {
      quickLinksLabel: '快捷直达',
      quickLinks: [
        { label: 'App Store', href: '#/products/appstore' },
        { label: '开发脚手架', href: '#/products/scaffolding' },
        { label: '定价方案', href: '#/business/enterprise' },
      ],
    },
    backToTop: {
      label: '返回顶部',
      ariaLabel: '返回顶部',
    },
  },

  ja: {
    mobileSurface: {
      iosLabel: 'iOS',
      androidLabel: 'Android',
      miniProgramLabel: 'ミニアプリ',
      deviceSubhead: 'Birdcoder モバイル · Cloud とリアルタイム同期',
      syncStatus: '生体認証ロック有効',
      navTabs: [
        { id: 'feed', label: 'フィード' },
        { id: 'diff', label: '差分レビュー' },
        { id: 'prompt', label: '指示送信' },
      ],
      feedHeading: '実行中のクラウドタスク',
      prTaskTitle: 'PR #491 · 決済冪等性チェックを強化',
      prTaskMeta: 'acme/storefront · 42/42 テスト合格',
      approveBtn: '承認してマージ',
      approvedBadge: 'main にマージ済み',
      otherRuns: [
        { repo: 'acme/mobile-ios', detail: 'SwiftUI 生体認証画面', status: '実行中 2分10秒' },
        { repo: 'acme/edge-router', detail: 'ゼロコピーヘッダ解析', status: 'レビュー待ち' },
      ],
      diffTitle: 'ハンク確認 (1 / 2)',
      diffFile: 'src/checkout/idempotency.ts',
      promptTitle: 'モバイルからクラウド実行',
      promptPlaceholder: '修正や新規スキャフォールドを指示...',
      promptSendBtn: 'Cloud へ送信',
      promptQueuedPrefix: 'Cloud サンドボックスへ登録:',
      sideSummaryTitle: 'iOS & Android ネイティブ連携クライアント',
      sideSummaryDesc:
        'デスクを離れても開発は止まりません。スマートフォンから差分レビュー、承認操作、新規クラウドタスクの起動まで完結します。',
      sideHighlights: [
        { label: '対応 OS', value: 'iOS 17+ · Android 14+' },
        { label: 'セキュリティ', value: 'パスキー・生体認証承認' },
        { label: '同期遅延', value: '< 180ms 暗号化リレー' },
      ],
    },
    mobileModal: {
      tabLabel: 'モバイル',
      title: 'Birdcoder Mobile（iOS & Android）',
      desc: '外出先でもクラウド実行ログの確認、差分レビュー、音声指示、検証済み PR のマージをシームレスに行えます。',
      iosBtn: 'iOS 版を入手 (App Store)',
      androidBtn: 'Android APK / Play を入手',
      copyPairBtn: 'モバイル連携リンクをコピー',
      copiedPair: 'リンクをコピーしました',
      prepared: 'モバイルビルドを準備しました: {pkg}',
    },
    appStore: {
      kicker: 'Birdcoder App Store',
      headline: '検証済みエージェント、MCP コネクタ、モバイル連携拡張。',
      subhead:
        'コードレビュー、DB クエリ解析 MCP、Figma トークン連携、モバイルシミュレータ実行環境をワンクリックで追加できます。',
      searchPlaceholder: 'アプリ、MCP、スキルを検索...',
      categories: {
        all: 'すべて',
        agents: '開発エージェント',
        connectors: 'MCP コネクタ',
        mobile: 'モバイル・レビュー',
        security: 'セキュリティ・QA',
      },
      installBtn: 'インストール',
      installedBtn: '導入済み',
      inspectBtn: 'マニフェスト',
      hideInspectBtn: '閉じる',
      installedCounter: '{count} 件をワークスペースに導入済み',
      emptyState: '該当する Birdcoder アプリが見つかりませんでした。',
      permissionsLabel: 'サンドボックス権限',
      installCmdLabel: 'CLI コマンド',
      itemOverrides: {
        'pr-guardian': {
          name: 'PR Guardian',
          publisher: 'Birdcoder 公式',
          installs: '42.8k 導入',
          permissions: 'GitHub PR 差分 · 読み取り専用チェック',
          description: 'マイグレーション漏れやロック競合をマージ前に自動検出するマルチファイルレビューエージェント。',
        },
        'mobile-review-kit': {
          name: 'モバイル通知 & 音声レビュー',
          publisher: 'Birdcoder Mobile',
          installs: '31.4k 導入',
          permissions: 'プッシュ通知 · 生体認証承認',
          description: 'クラウドテスト結果と要約差分を iOS / Android に配信し、ワンタップで PR マージを実行します。',
        },
        'postgres-mcp': {
          name: 'Postgres Explain MCP',
          publisher: 'Birdcoder Data',
          installs: '28.9k 導入',
          permissions: 'EXPLAIN ANALYZE · スキーマメタデータのみ',
          description: 'インデックス利用状況と N+1 クエリを検査し、Drizzle / Prisma マイグレーションを一時環境で検証。',
        },
        'figma-tokens-sync': {
          name: 'Figma Design-to-Code Bridge',
          publisher: 'Design Systems',
          installs: '24.1k 導入',
          permissions: 'Figma Variables · Tailwind v4 トークン',
          description: 'Figma フレームとデザイントークンをアクセシブルな React / React Native コンポーネントへ変換。',
        },
        'sec-audit-pack': {
          name: 'OWASP & 依存関係ガード',
          publisher: 'Birdcoder Security',
          installs: '19.6k 導入',
          permissions: '静的 AST 解析 · 外部通信なし',
          description: 'Worktree 内の SSRF、SQL インジェクション、シークレット漏洩、脆弱パッケージを自動監査します。',
        },
        'expo-mobile-runner': {
          name: 'iOS & Android シミュレータ連携',
          publisher: 'Mobile Guild',
          installs: '16.2k 導入',
          permissions: 'Simulator CLI · スクリーンショット差分',
          description: 'モバイル編集後にヘッドレス iOS/Android エミュレータを起動し、UI 崩れを自動検証します。',
        },
      },
    },
    scaffolding: {
      kicker: 'アプリ開発スキャフォールディング',
      headline: 'Web・モバイル・エージェント基盤を数秒で自動生成。',
      subhead:
        'アーキテクチャと必要なモジュールを選ぶだけで、サンドボックス設定・CI・モバイル連携を含む型安全なプロジェクトを生成します。',
      projectLabel: 'プロジェクト名',
      templateLabel: 'アプリケーション構成',
      modulesLabel: '組み込みモジュール',
      cliHeader: '生成された CLI コマンド',
      copyCmd: 'コマンドをコピー',
      copiedCmd: 'コピー済み',
      launchBtn: 'スキャフォールドタスクを起動',
      launchedFeedback: '{project} の構築タスクをワークスペースに送信しました',
      fileTreeLabel: '生成ファイル構成',
      previewLabel: 'コードプレビュー',
      statsLabel: '{files} ファイル · {modules} モジュール',
      templates: {
        'web-fullstack': {
          name: 'フルスタック Web アプリ',
          stack: 'React 19 · Vite · Express · TypeScript',
          runtime: 'Node.js 22+',
        },
        'mobile-native': {
          name: 'ネイティブモバイルアプリ',
          stack: 'Expo SDK 53 · React Native · iOS & Android',
          runtime: 'iOS 17+ / Android 14+',
        },
        'ai-service': {
          name: 'エージェントマイクロサービス',
          stack: 'Fastify · @birdcoder/sdk · Docker',
          runtime: 'Linux / Cloud VM',
        },
        'cross-platform': {
          name: 'クロスプラットフォームアプリ',
          stack: 'UniApp / Taro · ミニアプリ & Web & モバイル',
          runtime: 'iOS · Android · Web',
        },
      },
      modules: {
        auth: 'Birdcoder 認証 & RBAC',
        postgres: 'Postgres + Drizzle',
        i18n: '多言語 & ダークモード',
        ci: 'GitHub Actions CI',
        e2e: 'Playwright / Detox E2E',
        'mobile-sync': 'Birdcoder モバイル連携',
      },
    },
    heroTarget: {
      label: '送信先',
      surfaces: [
        { id: 'app', short: 'App', label: 'Birdcoder App', repo: 'acme/web-platform' },
        { id: 'cli', short: 'CLI', label: 'Birdcoder CLI', repo: 'acme/cli-runner' },
        { id: 'ide', short: 'IDE', label: 'Birdcoder IDE', repo: 'acme/design-system' },
        { id: 'cloud', short: 'Cloud', label: 'Birdcoder Cloud', repo: 'acme/core-api' },
        { id: 'mobile', short: 'Mobile', label: 'Birdcoder Mobile', repo: 'acme/mobile-ios' },
      ],
    },
    automationPresets: [
      {
        id: 'triage',
        label: 'CI トリアージ',
        scheduleFlag: '--cron "0 8 * * 1-5"',
        prompt: '"main ブランチの新規 CI 失敗をトリアージ"',
      },
      {
        id: 'deps',
        label: '依存関係監査',
        scheduleFlag: '--cron "0 6 * * 1"',
        prompt: '"CVE 脆弱性パッチ適用とスモークテスト実行"',
      },
      {
        id: 'release',
        label: 'リリースノート',
        scheduleFlag: '--on tag:v*',
        prompt: '"前回タグ以降の全マージ差分を自動要約"',
      },
    ],
    enterpriseModal: {
      tabLabel: '法人導入',
      title: 'Birdcoder Enterprise & 専用クラウド',
      desc: 'SAML SSO、データ保持ゼロ契約、専用スループット帯域、セキュリティレビューについてソリューションチームへご相談いただけます。',
      emailLabel: '法人メールアドレス',
      emailPlaceholder: 'eng-lead@company.com',
      teamSizeLabel: '開発チーム規模',
      teamSizes: ['10 – 50 シート', '50 – 250 シート', '250 – 1,000 シート', '1,000+ シート'],
      notesLabel: 'ご要望・構成メモ（任意）',
      notesPlaceholder: 'VPC 接続、専用クラウドランナー、SOC 2 資料希望など',
      submitBtn: '導入相談をリクエスト',
      emptyEmailError: '法人メールアドレスを入力してください。',
      invalidEmailError: '有効なメールアドレス形式（例: name@company.com）で入力してください。',
      successTitle: '{email} 宛のリクエストを受け付けました',
      successDesc: 'ご選択いただいたチーム規模（{teamSize}）の要件を Birdcoder 担当チームへ連携しました。',
      sendAnotherBtn: '別のお問い合わせを送る',
    },
    mobileDrawer: {
      quickLinksLabel: 'プラットフォーム',
      quickLinks: [
        { label: 'App Store', href: '#/products/appstore' },
        { label: 'スキャフォールド', href: '#/products/scaffolding' },
        { label: '料金プラン', href: '#/business/enterprise' },
      ],
    },
    backToTop: {
      label: 'トップへ戻る',
      ariaLabel: 'トップへ戻る',
    },
  },

  es: {
    mobileSurface: {
      iosLabel: 'iOS',
      androidLabel: 'Android',
      miniProgramLabel: 'Mini App',
      deviceSubhead: 'Birdcoder Móvil · Sincronizado con Cloud',
      syncStatus: 'Bloqueo biométrico activo',
      navTabs: [
        { id: 'feed', label: 'Actividad' },
        { id: 'diff', label: 'Diff' },
        { id: 'prompt', label: 'Prompt' },
      ],
      feedHeading: 'Ejecuciones Cloud activas',
      prTaskTitle: 'PR #491 · Idempotencia en checkout',
      prTaskMeta: 'acme/storefront · 42/42 pruebas OK',
      approveBtn: 'Aprobar y fusionar',
      approvedBadge: 'Fusionado en main',
      otherRuns: [
        { repo: 'acme/mobile-ios', detail: 'Pantalla biométrica SwiftUI', status: 'Ejecutando 2m 10s' },
        { repo: 'acme/edge-router', detail: 'Parser de cabeceras zero-copy', status: 'Listo para revisar' },
      ],
      diffTitle: 'Revisión de bloque (1 de 2)',
      diffFile: 'src/checkout/idempotency.ts',
      promptTitle: 'Enviar tarea desde el móvil',
      promptPlaceholder: 'Pide a Birdcoder Cloud corregir o crear...',
      promptSendBtn: 'Enviar a Cloud',
      promptQueuedPrefix: 'En cola de Sandbox Cloud:',
      sideSummaryTitle: 'Sincronización nativa iOS y Android',
      sideSummaryDesc:
        'Mantén el ritmo lejos de tu escritorio. Revisa diffs bloque a bloque en el móvil, aprueba cambios con biometría o lanza sandboxes en segundos.',
      sideHighlights: [
        { label: 'Plataformas', value: 'iOS 17+ · Android 14+' },
        { label: 'Seguridad', value: 'Passkey y Face ID / Biometría' },
        { label: 'Latencia de sync', value: '< 180ms cifrado extremo a extremo' },
      ],
    },
    mobileModal: {
      tabLabel: 'Móvil',
      title: 'Birdcoder Mobile para iOS y Android',
      desc: 'Supervisa sandboxes activos, revisa diffs resumidos, dicta prompts por voz y fusiona PRs verificados desde tu teléfono.',
      iosBtn: 'Descargar para iOS (App Store)',
      androidBtn: 'Obtener Android APK / Play',
      copyPairBtn: 'Copiar enlace de vinculación móvil',
      copiedPair: 'Enlace copiado',
      prepared: 'Paquete móvil preparado: {pkg}.',
    },
    appStore: {
      kicker: 'Birdcoder App Store',
      headline: 'Agentes verificados, conectores MCP y flujos móviles.',
      subhead:
        'Amplía Birdcoder con un clic usando revisores de código, analizadores SQL MCP, puentes de Figma y ejecutores de simuladores móviles.',
      searchPlaceholder: 'Buscar apps, conectores MCP, skills...',
      categories: {
        all: 'Todas',
        agents: 'Agentes',
        connectors: 'Conectores MCP',
        mobile: 'Móvil y Revisión',
        security: 'Seguridad y QA',
      },
      installBtn: 'Instalar',
      installedBtn: 'Instalado',
      inspectBtn: 'Manifiesto',
      hideInspectBtn: 'Cerrar',
      installedCounter: '{count} activas en el espacio de trabajo',
      emptyState: 'No se encontraron aplicaciones coincidentes en Birdcoder App Store.',
      permissionsLabel: 'Alcance del sandbox',
      installCmdLabel: 'Comando CLI',
      itemOverrides: {
        'pr-guardian': {
          name: 'PR Guardian',
          publisher: 'Birdcoder Oficial',
          installs: '42.8k instalaciones',
          permissions: 'Diff PR GitHub · Checks de solo lectura',
          description: 'Revisor automático multiarchivo que detecta fallos de migración y condiciones de carrera antes de fusionar.',
        },
        'mobile-review-kit': {
          name: 'Push Móvil y Revisión por Voz',
          publisher: 'Birdcoder Mobile',
          installs: '31.4k instalaciones',
          permissions: 'Push Relay · Aprobación biométrica',
          description: 'Envía resultados de pruebas, resúmenes de diffs y aprobaciones en un toque a iOS y Android.',
        },
        'postgres-mcp': {
          name: 'Postgres Explain MCP',
          publisher: 'Birdcoder Data',
          installs: '28.9k instalaciones',
          permissions: 'EXPLAIN ANALYZE · Solo metadatos',
          description: 'Inspecciona índices, detecta consultas N+1 y valida migraciones Drizzle o Prisma.',
        },
        'figma-tokens-sync': {
          name: 'Puente Figma a Código',
          publisher: 'Design Systems',
          installs: '24.1k instalaciones',
          permissions: 'Figma Variables · Tokens Tailwind v4',
          description: 'Traduce marcos y tokens de Figma en componentes React y React Native accesibles.',
        },
        'sec-audit-pack': {
          name: 'Guardián OWASP y Dependencias',
          publisher: 'Birdcoder Security',
          installs: '19.6k instalaciones',
          permissions: 'Análisis AST estático · Sin red saliente',
          description: 'Audita SSRF, inyección SQL, secretos expuestos y dependencias vulnerables en cada worktree.',
        },
        'expo-mobile-runner': {
          name: 'Simulador iOS y Android',
          publisher: 'Mobile Guild',
          installs: '16.2k instalaciones',
          permissions: 'CLI Simulador · Captura visual',
          description: 'Arranca compilaciones en simulador iOS y emulador Android tras editar código móvil.',
        },
      },
    },
    scaffolding: {
      kicker: 'Scaffolding de Aplicaciones',
      headline: 'Genera apps web, móviles y servicios de agentes en segundos.',
      subhead:
        'Elige una arquitectura y los módulos de tu stack. Birdcoder genera el repositorio tipado con políticas sandbox, CI y sincronización móvil.',
      projectLabel: 'Nombre del proyecto',
      templateLabel: 'Arquitectura de aplicación',
      modulesLabel: 'Módulos de ingeniería',
      cliHeader: 'Comando de scaffolding generado',
      copyCmd: 'Copiar comando',
      copiedCmd: 'Copiado',
      launchBtn: 'Iniciar scaffolding en workspace',
      launchedFeedback: 'Scaffolding de {project} enviado al workspace',
      fileTreeLabel: 'Archivos generados',
      previewLabel: 'Vista previa de código',
      statsLabel: '{files} archivos · {modules} módulos',
      templates: {
        'web-fullstack': {
          name: 'App Web Full-Stack',
          stack: 'React 19 · Vite · Express · TypeScript',
          runtime: 'Node.js 22+',
        },
        'mobile-native': {
          name: 'App Móvil Nativa',
          stack: 'Expo SDK 53 · React Native · iOS y Android',
          runtime: 'iOS 17+ / Android 14+',
        },
        'ai-service': {
          name: 'Microservicio de Agentes',
          stack: 'Fastify · @birdcoder/sdk · Docker',
          runtime: 'Linux / Cloud VM',
        },
        'cross-platform': {
          name: 'App Multiplataforma',
          stack: 'UniApp / Taro · Mini-App, Web y Móvil',
          runtime: 'iOS · Android · Web',
        },
      },
      modules: {
        auth: 'Auth Birdcoder y RBAC',
        postgres: 'Postgres + Drizzle',
        i18n: 'i18n y Modo Oscuro',
        ci: 'GitHub Actions CI',
        e2e: 'Pruebas E2E Playwright / Detox',
        'mobile-sync': 'Relay Móvil Birdcoder',
      },
    },
    heroTarget: {
      label: 'Destino',
      surfaces: [
        { id: 'app', short: 'App', label: 'Birdcoder App', repo: 'acme/web-platform' },
        { id: 'cli', short: 'CLI', label: 'Birdcoder CLI', repo: 'acme/cli-runner' },
        { id: 'ide', short: 'IDE', label: 'Birdcoder IDE', repo: 'acme/design-system' },
        { id: 'cloud', short: 'Cloud', label: 'Birdcoder Cloud', repo: 'acme/core-api' },
        { id: 'mobile', short: 'Móvil', label: 'Birdcoder Mobile', repo: 'acme/mobile-ios' },
      ],
    },
    automationPresets: [
      {
        id: 'triage',
        label: 'Triaje CI',
        scheduleFlag: '--cron "0 8 * * 1-5"',
        prompt: '"Clasificar nuevos fallos CI en main"',
      },
      {
        id: 'deps',
        label: 'Auditoría Deps',
        scheduleFlag: '--cron "0 6 * * 1"',
        prompt: '"Actualizar CVE menores y ejecutar pruebas"',
      },
      {
        id: 'release',
        label: 'Notas Versión',
        scheduleFlag: '--on tag:v*',
        prompt: '"Resumir diffs fusionados desde último tag"',
      },
    ],
    enterpriseModal: {
      tabLabel: 'Empresas',
      title: 'Birdcoder Enterprise y Nube Dedicada',
      desc: 'Solicita SAML SSO, acuerdos de retención cero de datos, capacidad dedicada o revisión de seguridad con ingenieros de Birdcoder.',
      emailLabel: 'Correo corporativo',
      emailPlaceholder: 'eng-lead@company.com',
      teamSizeLabel: 'Licencias de ingeniería',
      teamSizes: ['10 – 50 usuarios', '50 – 250 usuarios', '250 – 1,000 usuarios', '1,000+ usuarios'],
      notesLabel: 'Objetivos de despliegue (opcional)',
      notesPlaceholder: 'Conexión VPC, runners privados, paquete SOC 2...',
      submitBtn: 'Solicitar contacto empresarial',
      emptyEmailError: 'Introduce tu correo electrónico corporativo.',
      invalidEmailError: 'Introduce un correo válido (ej. nombre@empresa.com).',
      successTitle: 'Solicitud registrada para {email}',
      successDesc: 'Hemos asignado tu perfil ({teamSize}) al equipo de soluciones de Birdcoder.',
      sendAnotherBtn: 'Enviar otra consulta',
    },
    mobileDrawer: {
      quickLinksLabel: 'Plataforma',
      quickLinks: [
        { label: 'App Store', href: '#/products/appstore' },
        { label: 'Scaffolding', href: '#/products/scaffolding' },
        { label: 'Precios', href: '#/business/enterprise' },
      ],
    },
    backToTop: {
      label: 'Volver arriba',
      ariaLabel: 'Volver arriba',
    },
  },
};
