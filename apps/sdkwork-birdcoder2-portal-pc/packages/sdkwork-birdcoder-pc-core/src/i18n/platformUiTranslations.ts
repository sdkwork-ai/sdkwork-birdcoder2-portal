import type { SupportedLocale } from '../utils/preferences';

export interface PlatformUiCopy {
  workspaceButton: string;
  workspaceButtonSignedIn: string;
  signInTitle: string;
  signInSubtitle: string;
  consoleGateTitle: string;
  consoleGateDesc: string;
  adminGateTitle: string;
  adminGateDesc: string;
  emailLabel: string;
  emailPlaceholder: string;
  signInSubmit: string;
  demoCustomerLogin: string;
  demoOperatorLogin: string;
  backToApp: string;
  signOutBtn: string;
  refreshTokenBtn: string;
  switchTenantLabel: string;
  runtimeProfileLabel: string;
  standaloneLabel: string;
  cloudLabel: string;
  surfaceNavTitle: string;
  appSurfaceLink: string;
  consoleSurfaceLink: string;
  adminSurfaceLink: string;
  diagnosticsTitle: string;
  diagnosticsSubtitle: string;
  exportDiagnosticsBtn: string;
  diagnosticsExported: string;
  offlineBanner: string;
  onlineStatus: string;
  hostArchLabel: string;
  jobsHeading: string;
  noJobsText: string;
  pauseJob: string;
  resumeJob: string;
  cancelJob: string;
  roleCustomer: string;
  roleOperator: string;
  roleGuest: string;
  headerMenuAria: string;
  headerMenuWorkspaceSection: string;
  headerMenuLanguageSection: string;
  headerMenuAppearanceSection: string;
  headerMenuOemAction: string;
  headerDownloadLabel: string;
  headerConsoleLabel: string;
  headerSearchPlaceholder: string;
}

export const PLATFORM_UI_COPY: Record<SupportedLocale, PlatformUiCopy> = {
  en: {
    workspaceButton: 'Workspace',
    workspaceButtonSignedIn: 'Session',
    signInTitle: 'Birdcoder Appbase IAM Session',
    signInSubtitle: 'Authenticate to manage worktrees, scoped SDK keys, or internal operations.',
    consoleGateTitle: 'Workspace Console Sign-In Required',
    consoleGateDesc: 'Self-service worktrees, BYOK keys, and usage quotas belong to the Customer Console surface (/console/*). Sign in with your workspace account.',
    adminGateTitle: 'Internal Operator Access Required',
    adminGateDesc: 'Moderation queues, tenant governance, and audit logs run on the isolated Backend Admin surface (/admin/*). Sign in with an internal operator session.',
    emailLabel: 'Work Email',
    emailPlaceholder: 'builder@birdcoder.dev',
    signInSubmit: 'Sign In',
    demoCustomerLogin: 'Quick Demo: Tenant Owner',
    demoOperatorLogin: 'Quick Demo: Staff Operator',
    backToApp: 'Return to App',
    signOutBtn: 'Sign Out',
    refreshTokenBtn: 'Refresh Token',
    switchTenantLabel: 'Active Organization',
    runtimeProfileLabel: 'Deployment Profile',
    standaloneLabel: 'Standalone',
    cloudLabel: 'Cloud',
    surfaceNavTitle: 'PC Architecture Surfaces',
    appSurfaceLink: 'App Surface',
    consoleSurfaceLink: 'User Console',
    adminSurfaceLink: 'Backend Admin',
    diagnosticsTitle: 'Runtime & Diagnostics',
    diagnosticsSubtitle: 'Environment profile, host adapter, session token state, and background queue.',
    exportDiagnosticsBtn: 'Export Diagnostics Bundle',
    diagnosticsExported: 'Exported JSON bundle (redacted, zero secrets)',
    offlineBanner: 'Offline mode active — cached workspace views and local artifacts remain accessible.',
    onlineStatus: 'Connected',
    hostArchLabel: 'Host Architecture',
    jobsHeading: 'Background Queue',
    noJobsText: 'No queued background tasks.',
    pauseJob: 'Pause',
    resumeJob: 'Resume',
    cancelJob: 'Cancel',
    roleCustomer: 'Tenant Owner',
    roleOperator: 'Staff Operator',
    roleGuest: 'Guest',
    headerMenuAria: 'Workspace & preferences menu',
    headerMenuWorkspaceSection: 'Workspace & Platform',
    headerMenuLanguageSection: 'Interface Language',
    headerMenuAppearanceSection: 'Appearance & Brand',
    headerMenuOemAction: 'Theme Colors & OEM',
    headerDownloadLabel: 'Download',
    headerConsoleLabel: 'Open Console',
    headerSearchPlaceholder: 'Search...',
  },
  'zh-CN': {
    workspaceButton: '工作台会话',
    workspaceButtonSignedIn: '已登录会话',
    signInTitle: 'Birdcoder Appbase IAM 统一身份认证',
    signInSubtitle: '登录后可访问客户工作台控制面，管理隔离工作树、API 密钥与运维审批。',
    consoleGateTitle: '进入客户工作台需登录验证',
    consoleGateDesc: '并行 Worktree 调度、BYOK 密钥管理与配额账单属于客户控制面 (/console/*)，请先登录工作区账号。',
    adminGateTitle: '进入内部运营后台需运营专员权限',
    adminGateDesc: '插件上架审核、多租户策略与审计日志运行在隔离的后台管理面 (/admin/*)，需内部运营角色鉴权。',
    emailLabel: '工作邮箱',
    emailPlaceholder: 'builder@birdcoder.dev',
    signInSubmit: '登录会话',
    demoCustomerLogin: '一键体验：租户所有者登录',
    demoOperatorLogin: '一键体验：内部运营专员登录',
    backToApp: '返回应用主页',
    signOutBtn: '退出并清理会话',
    refreshTokenBtn: '刷新令牌',
    switchTenantLabel: '当前所属组织',
    runtimeProfileLabel: '部署形态与环境',
    standaloneLabel: '单机版 Standalone',
    cloudLabel: '云原生版 Cloud',
    surfaceNavTitle: 'PC 三端分离架构入口',
    appSurfaceLink: '应用工作区 App',
    consoleSurfaceLink: '客户控制台 Console',
    adminSurfaceLink: '内部运营后台 Admin',
    diagnosticsTitle: '运行时配置与安全诊断',
    diagnosticsSubtitle: '环境配置隔离状态、宿主适配器、全局 TokenManager 与后台队列监控。',
    exportDiagnosticsBtn: '导出脱敏诊断包 (.json)',
    diagnosticsExported: '已导出安全诊断包（不含任何密钥与令牌）',
    offlineBanner: '当前处于离线状态 — 已自动切换本地缓存策略，现有工作区视图与队列可继续浏览。',
    onlineStatus: '运行正常',
    hostArchLabel: '当前宿主架构',
    jobsHeading: '后台任务队列',
    noJobsText: '暂无后台排队任务。',
    pauseJob: '暂停',
    resumeJob: '继续',
    cancelJob: '取消',
    roleCustomer: '租户管理员',
    roleOperator: '内部运营专员',
    roleGuest: '访客模式',
    headerMenuAria: '工作台与偏好设置菜单',
    headerMenuWorkspaceSection: '工作台与开放平台',
    headerMenuLanguageSection: '界面语言',
    headerMenuAppearanceSection: '显示模式与品牌配色',
    headerMenuOemAction: '主题配色与 OEM 定制',
    headerDownloadLabel: '立即下载',
    headerConsoleLabel: '进入控制台',
    headerSearchPlaceholder: '搜索...',
  },
  ja: {
    workspaceButton: 'ワークスペース',
    workspaceButtonSignedIn: 'セッション中',
    signInTitle: 'Birdcoder Appbase IAM セッション',
    signInSubtitle: 'サインインして Worktree、API キー、または社内管理キューを操作します。',
    consoleGateTitle: 'ユーザーコンソールにはサインインが必要です',
    consoleGateDesc: 'Worktree 管理や API キー発行はユーザー管理面 (/console/*) で提供されます。',
    adminGateTitle: '社内オペレーター権限が必要です',
    adminGateDesc: 'マーケット審査・テナント統制は分離された Backend Admin 面 (/admin/*) で実行されます。',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'builder@birdcoder.dev',
    signInSubmit: 'サインイン',
    demoCustomerLogin: 'デモログイン：テナント管理者',
    demoOperatorLogin: 'デモログイン：社内オペレーター',
    backToApp: 'アプリへ戻る',
    signOutBtn: 'サインアウト',
    refreshTokenBtn: 'トークン更新',
    switchTenantLabel: '組織の切り替え',
    runtimeProfileLabel: 'デプロイプロファイル',
    standaloneLabel: 'Standalone',
    cloudLabel: 'Cloud',
    surfaceNavTitle: 'PC アーキテクチャ画面切替',
    appSurfaceLink: 'App ワークスペース',
    consoleSurfaceLink: 'ユーザーコンソール',
    adminSurfaceLink: '社内 Admin',
    diagnosticsTitle: 'ランタイム診断・状態',
    diagnosticsSubtitle: '環境分離設定、ホスト適応層、TokenManager およびバックグラウンドキュー。',
    exportDiagnosticsBtn: '診断バンドルをエクスポート',
    diagnosticsExported: '診断 JSON を出力しました（シークレット除外）',
    offlineBanner: 'オフラインモード：ローカルキャッシュと保存済みワークスペースが利用可能です。',
    onlineStatus: '接続済み',
    hostArchLabel: 'ホストアーキテクチャ',
    jobsHeading: 'バックグラウンドキュー',
    noJobsText: '待機中のタスクはありません。',
    pauseJob: '一時停止',
    resumeJob: '再開',
    cancelJob: 'キャンセル',
    roleCustomer: 'テナント管理者',
    roleOperator: '社内オペレーター',
    roleGuest: 'ゲスト',
    headerMenuAria: 'ワークスペース・設定メニュー',
    headerMenuWorkspaceSection: 'ワークスペース・プラットフォーム',
    headerMenuLanguageSection: '表示言語',
    headerMenuAppearanceSection: '外観とブランド配色',
    headerMenuOemAction: 'テーマカラー・OEM設定',
    headerDownloadLabel: 'ダウンロード',
    headerConsoleLabel: 'コンソールへ',
    headerSearchPlaceholder: '検索...',
  },
  es: {
    workspaceButton: 'Espacio',
    workspaceButtonSignedIn: 'Sesión activa',
    signInTitle: 'Sesión IAM Appbase de Birdcoder',
    signInSubtitle: 'Inicia sesión para gestionar worktrees, claves SDK o colas internas.',
    consoleGateTitle: 'Acceso a Consola requiere inicio de sesión',
    consoleGateDesc: 'La gestión de worktrees, claves BYOK y cuotas pertenece a la superficie Consola (/console/*).',
    adminGateTitle: 'Acceso exclusivo para operadores internos',
    adminGateDesc: 'La moderación, gobernanza de tenants y auditoría operan en Backend Admin (/admin/*).',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'builder@birdcoder.dev',
    signInSubmit: 'Iniciar sesión',
    demoCustomerLogin: 'Demo rápido: Propietario de Tenant',
    demoOperatorLogin: 'Demo rápido: Operador Interno',
    backToApp: 'Volver a la App',
    signOutBtn: 'Cerrar sesión',
    refreshTokenBtn: 'Renovar token',
    switchTenantLabel: 'Organización activa',
    runtimeProfileLabel: 'Perfil de despliegue',
    standaloneLabel: 'Standalone',
    cloudLabel: 'Cloud',
    surfaceNavTitle: 'Superficies Arquitectura PC',
    appSurfaceLink: 'Superficie App',
    consoleSurfaceLink: 'Consola de Usuario',
    adminSurfaceLink: 'Admin Interno',
    diagnosticsTitle: 'Diagnóstico y Runtime',
    diagnosticsSubtitle: 'Entorno, adaptador de host, TokenManager y cola en segundo plano.',
    exportDiagnosticsBtn: 'Exportar paquete de diagnóstico',
    diagnosticsExported: 'Paquete JSON exportado sin secretos',
    offlineBanner: 'Modo sin conexión activo: vistas en caché y artefactos locales disponibles.',
    onlineStatus: 'Conectado',
    hostArchLabel: 'Arquitectura del host',
    jobsHeading: 'Cola en segundo plano',
    noJobsText: 'Sin tareas en cola.',
    pauseJob: 'Pausar',
    resumeJob: 'Reanudar',
    cancelJob: 'Cancelar',
    roleCustomer: 'Propietario',
    roleOperator: 'Operador',
    roleGuest: 'Invitado',
    headerMenuAria: 'Menú de espacio y preferencias',
    headerMenuWorkspaceSection: 'Espacio y Plataforma',
    headerMenuLanguageSection: 'Idioma de interfaz',
    headerMenuAppearanceSection: 'Apariencia y Marca',
    headerMenuOemAction: 'Colores de tema y OEM',
    headerDownloadLabel: 'Descargar',
    headerConsoleLabel: 'Ir a Consola',
    headerSearchPlaceholder: 'Buscar...',
  },
};
