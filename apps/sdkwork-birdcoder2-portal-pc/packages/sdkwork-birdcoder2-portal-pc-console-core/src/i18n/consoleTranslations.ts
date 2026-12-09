import type { ConsoleSubPage, SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export interface ConsoleLocaleCopy {
  surfaceTitle: string;
  surfaceSubtitle: string;
  backToApp: string;
  tenantLabel: string;
  navAria: string;
  tabs: Record<ConsoleSubPage, { label: string; description: string }>;
  worktrees: {
    heading: string;
    repoLabel: string;
    repoPlaceholder: string;
    runtimeLabel: string;
    createBtn: string;
    statusActive: string;
    statusPaused: string;
    togglePause: string;
    toggleResume: string;
    branchLabel: string;
    emptyError: string;
    filterAll: string;
    filterActive: string;
    filterPaused: string;
    searchPlaceholder: string;
    archiveBtn: string;
    copyBranchAria: string;
    copiedBranch: string;
    emptyFiltered: string;
  };
  keys: {
    heading: string;
    nameLabel: string;
    namePlaceholder: string;
    scopeLabel: string;
    createBtn: string;
    copyBtn: string;
    copiedBtn: string;
    revokeBtn: string;
    revokedLabel: string;
    createdPrefix: string;
    lastUsedPrefix: string;
    emptyError: string;
    filterAll: string;
    filterActive: string;
    filterRevoked: string;
    secretRevealTitle: string;
    secretRevealHint: string;
    copyFullSecretBtn: string;
    dismissBtn: string;
    usageSnippetHeading: string;
  };
  usage: {
    heading: string;
    runsLabel: string;
    cacheSavingsLabel: string;
    quotaRemainingLabel: string;
    byokStatusLabel: string;
    byokHealthy: string;
    sdkBaseLabel: string;
    refreshBtn: string;
    quotaProgressLabel: string;
    dailyChartHeading: string;
    runtimeTableHeading: string;
    runtimeCol: string;
    runsCol: string;
    latencyCol: string;
    cacheHitCol: string;
  };
}

export const CONSOLE_TRANSLATIONS: Record<SupportedLocale, ConsoleLocaleCopy> = {
  en: {
    surfaceTitle: 'Birdcoder User Console',
    surfaceSubtitle: 'Self-service customer control plane over /app/v3/api',
    backToApp: 'Return to App',
    tenantLabel: 'Organization',
    navAria: 'User Console sections',
    tabs: {
      'console/workspace': {
        label: 'Worktrees & Sandboxes',
        description: 'Isolated parallel Git worktrees and runtime containers',
      },
      'console/keys': {
        label: 'SDK Keys & BYOK',
        description: 'Scoped API tokens with prefix copy and instant revocation',
      },
      'console/usage': {
        label: 'Usage & Quotas',
        description: 'Prompt cache savings, parallel task volume, and billing meter',
      },
    },
    worktrees: {
      heading: 'Parallel Worktree Sandboxes',
      repoLabel: 'Repository',
      repoPlaceholder: 'acme/checkout-service',
      runtimeLabel: 'Agent Runtime',
      createBtn: 'Create Worktree',
      statusActive: 'Active',
      statusPaused: 'Paused',
      togglePause: 'Pause Sandbox',
      toggleResume: 'Resume Sandbox',
      branchLabel: 'Branch',
      emptyError: 'Enter a repository slug before creating a worktree.',
      filterAll: 'All',
      filterActive: 'Active',
      filterPaused: 'Paused',
      searchPlaceholder: 'Filter by repository, branch, or runtime...',
      archiveBtn: 'Archive',
      copyBranchAria: 'Copy branch name',
      copiedBranch: 'Copied',
      emptyFiltered: 'No worktrees match the current filter.',
    },
    keys: {
      heading: 'Scoped SDK API Keys',
      nameLabel: 'Key Name',
      namePlaceholder: 'ci-runner-production',
      scopeLabel: 'Permission Scope',
      createBtn: 'Generate Key',
      copyBtn: 'Copy Prefix',
      copiedBtn: 'Copied',
      revokeBtn: 'Revoke',
      revokedLabel: 'Revoked',
      createdPrefix: 'Created',
      lastUsedPrefix: 'Last used',
      emptyError: 'Enter a descriptive name for the API key.',
      filterAll: 'All',
      filterActive: 'Active',
      filterRevoked: 'Revoked',
      secretRevealTitle: 'New API key generated — copy it now',
      secretRevealHint: 'For your security, the full credential will not be shown again after you leave or dismiss.',
      copyFullSecretBtn: 'Copy Full Key',
      dismissBtn: 'Dismiss',
      usageSnippetHeading: 'SDK & CLI Header Quickstart',
    },
    usage: {
      heading: 'Workspace Quota & Cache Telemetry',
      runsLabel: 'Parallel Runs (30d)',
      cacheSavingsLabel: 'Prompt Cache Hit Rate',
      quotaRemainingLabel: 'Monthly Credits Left',
      byokStatusLabel: 'BYOK Gateway',
      byokHealthy: 'Verified & Encrypted',
      sdkBaseLabel: 'Bound App SDK Endpoint',
      refreshBtn: 'Refresh Metrics',
      quotaProgressLabel: 'Monthly Quota Utilization',
      dailyChartHeading: '7-Day Parallel Runs & Cache Efficiency',
      runtimeTableHeading: 'Execution Breakdown by Agent Runtime',
      runtimeCol: 'Agent Runtime',
      runsCol: 'Completed Runs',
      latencyCol: 'Avg Latency',
      cacheHitCol: 'Cache Hit',
    },
  },
  'zh-CN': {
    surfaceTitle: 'Birdcoder 客户控制台',
    surfaceSubtitle: '基于 /app/v3/api 的租户自助控制面',
    backToApp: '返回应用主页',
    tenantLabel: '所属组织',
    navAria: '客户控制台导航',
    tabs: {
      'console/workspace': {
        label: 'Worktree 与沙箱',
        description: '并行隔离 Git 工作树与容器运行时生命周期管理',
      },
      'console/keys': {
        label: 'SDK 密钥与 BYOK',
        description: '按作用域签发 API 密钥、脱敏复制与即时吊销',
      },
      'console/usage': {
        label: '用量与配额',
        description: '提示词缓存命中率、并行执行量与月度账单额度',
      },
    },
    worktrees: {
      heading: '并行 Worktree 隔离沙箱',
      repoLabel: '代码仓库',
      repoPlaceholder: 'acme/checkout-service',
      runtimeLabel: '智能体内核',
      createBtn: '新建工作树',
      statusActive: '运行中',
      statusPaused: '已暂停',
      togglePause: '暂停沙箱',
      toggleResume: '恢复沙箱',
      branchLabel: '分支',
      emptyError: '请先输入仓库标识（例如 owner/repo）。',
      filterAll: '全部',
      filterActive: '运行中',
      filterPaused: '已暂停',
      searchPlaceholder: '按仓库、分支或智能体内核筛选...',
      archiveBtn: '归档清理',
      copyBranchAria: '复制分支名称',
      copiedBranch: '已复制',
      emptyFiltered: '当前筛选条件下暂无匹配的 Worktree 沙箱。',
    },
    keys: {
      heading: 'Scoped SDK API 密钥管理',
      nameLabel: '密钥名称',
      namePlaceholder: 'ci-runner-production',
      scopeLabel: '权限作用域',
      createBtn: '生成新密钥',
      copyBtn: '复制前缀',
      copiedBtn: '已复制',
      revokeBtn: '吊销',
      revokedLabel: '已吊销',
      createdPrefix: '创建时间',
      lastUsedPrefix: '最近使用',
      emptyError: '请输入用于识别密钥的名称。',
      filterAll: '全部密钥',
      filterActive: '生效中',
      filterRevoked: '已吊销',
      secretRevealTitle: '新密钥已生成，请立即妥善保存完整凭证',
      secretRevealHint: '出于安全原因，关闭提示或离开页面后将仅显示脱敏前缀。',
      copyFullSecretBtn: '复制完整密钥',
      dismissBtn: '收起',
      usageSnippetHeading: 'CLI / SDK 鉴权接入示例',
    },
    usage: {
      heading: '工作区配额与缓存节省概览',
      runsLabel: '本月并行任务数',
      cacheSavingsLabel: '上下文缓存节省率',
      quotaRemainingLabel: '本月剩余额度',
      byokStatusLabel: 'BYOK 加密网关',
      byokHealthy: '校验通过（AES-GCM）',
      sdkBaseLabel: '绑定 App SDK 网关路径',
      refreshBtn: '刷新指标',
      quotaProgressLabel: '月度并行额度使用率',
      dailyChartHeading: '近 7 天并行任务趋势与缓存效率',
      runtimeTableHeading: '多智能体内核运行明细',
      runtimeCol: '智能体内核',
      runsCol: '已完成任务',
      latencyCol: '平均耗时',
      cacheHitCol: '缓存命中率',
    },
  },
  ja: {
    surfaceTitle: 'Birdcoder ユーザーコンソール',
    surfaceSubtitle: '/app/v3/api を利用したセルフサービス管理面',
    backToApp: 'アプリへ戻る',
    tenantLabel: '組織',
    navAria: 'ユーザーコンソールメニュー',
    tabs: {
      'console/workspace': {
        label: 'Worktree とサンドボックス',
        description: '隔離された並列 Git Worktree とコンテナ実行環境',
      },
      'console/keys': {
        label: 'SDK キー & BYOK',
        description: 'スコープ付き API キーの発行・プレフィックスコピー・失効',
      },
      'console/usage': {
        label: '使用量・クォータ',
        description: 'キャッシュ削減率、並列タスク数、月額クレジット残高',
      },
    },
    worktrees: {
      heading: '並列 Worktree サンドボックス',
      repoLabel: 'リポジトリ',
      repoPlaceholder: 'acme/checkout-service',
      runtimeLabel: 'エージェントランタイム',
      createBtn: 'Worktree を作成',
      statusActive: '稼働中',
      statusPaused: '一時停止',
      togglePause: '一時停止',
      toggleResume: '再開',
      branchLabel: 'ブランチ',
      emptyError: '作成するリポジトリ名を入力してください。',
      filterAll: 'すべて',
      filterActive: '稼働中',
      filterPaused: '停止中',
      searchPlaceholder: 'リポジトリ・ブランチ・ランタイムで絞り込み...',
      archiveBtn: '削除',
      copyBranchAria: 'ブランチ名をコピー',
      copiedBranch: 'コピー済み',
      emptyFiltered: '条件に一致する Worktree がありません。',
    },
    keys: {
      heading: 'スコープ付き SDK API キー',
      nameLabel: 'キー名',
      namePlaceholder: 'ci-runner-production',
      scopeLabel: '権限スコープ',
      createBtn: 'キーを生成',
      copyBtn: 'プレフィックスをコピー',
      copiedBtn: 'コピー済み',
      revokeBtn: '失効',
      revokedLabel: '失効済み',
      createdPrefix: '作成日',
      lastUsedPrefix: '最終使用',
      emptyError: 'API キーの名前を入力してください。',
      filterAll: 'すべて',
      filterActive: '有効',
      filterRevoked: '失効済み',
      secretRevealTitle: '新しい API キーが発行されました',
      secretRevealHint: 'セキュリティ保護のため、閉じると完全なシークレットは再表示されません。',
      copyFullSecretBtn: '完全なキーをコピー',
      dismissBtn: '閉じる',
      usageSnippetHeading: 'CLI / SDK 認証設定例',
    },
    usage: {
      heading: 'クォータ・キャッシュテレメトリ',
      runsLabel: '30日間の並列実行数',
      cacheSavingsLabel: 'プロンプトキャッシュ削減率',
      quotaRemainingLabel: '今月の残クレジット',
      byokStatusLabel: 'BYOK ゲートウェイ',
      byokHealthy: '検証済み・暗号化有効',
      sdkBaseLabel: '接続 App SDK エンドポイント',
      refreshBtn: '指標を更新',
      quotaProgressLabel: '月間クォータ消化率',
      dailyChartHeading: '過去 7 日間の並列実行推移',
      runtimeTableHeading: 'ランタイム別の実行内訳',
      runtimeCol: 'ランタイム',
      runsCol: '完了数',
      latencyCol: '平均時間',
      cacheHitCol: 'キャッシュ率',
    },
  },
  es: {
    surfaceTitle: 'Consola de Usuario Birdcoder',
    surfaceSubtitle: 'Plano de control de autoservicio sobre /app/v3/api',
    backToApp: 'Volver a la App',
    tenantLabel: 'Organización',
    navAria: 'Secciones de la consola',
    tabs: {
      'console/workspace': {
        label: 'Worktrees y Sandboxes',
        description: 'Worktrees Git paralelos aislados y contenedores de runtime',
      },
      'console/keys': {
        label: 'Claves SDK y BYOK',
        description: 'Tokens con alcance limitado, copia segura y revocación inmediata',
      },
      'console/usage': {
        label: 'Uso y Cuotas',
        description: 'Ahorro por caché, volumen paralelo y créditos mensuales',
      },
    },
    worktrees: {
      heading: 'Sandboxes Worktree Paralelos',
      repoLabel: 'Repositorio',
      repoPlaceholder: 'acme/checkout-service',
      runtimeLabel: 'Runtime de Agente',
      createBtn: 'Crear Worktree',
      statusActive: 'Activo',
      statusPaused: 'Pausado',
      togglePause: 'Pausar Sandbox',
      toggleResume: 'Reanudar Sandbox',
      branchLabel: 'Rama',
      emptyError: 'Introduce un repositorio antes de crear el worktree.',
      filterAll: 'Todos',
      filterActive: 'Activos',
      filterPaused: 'Pausados',
      searchPlaceholder: 'Filtrar por repositorio, rama o runtime...',
      archiveBtn: 'Archivar',
      copyBranchAria: 'Copiar rama',
      copiedBranch: 'Copiada',
      emptyFiltered: 'Ningún worktree coincide con el filtro.',
    },
    keys: {
      heading: 'Claves API SDK con Alcance',
      nameLabel: 'Nombre de clave',
      namePlaceholder: 'ci-runner-production',
      scopeLabel: 'Alcance de permisos',
      createBtn: 'Generar clave',
      copyBtn: 'Copiar prefijo',
      copiedBtn: 'Copiado',
      revokeBtn: 'Revocar',
      revokedLabel: 'Revocada',
      createdPrefix: 'Creada',
      lastUsedPrefix: 'Último uso',
      emptyError: 'Introduce un nombre descriptivo para la clave API.',
      filterAll: 'Todas',
      filterActive: 'Activas',
      filterRevoked: 'Revocadas',
      secretRevealTitle: 'Nueva clave generada — cópiala ahora',
      secretRevealHint: 'Por seguridad, la credencial completa no volverá a mostrarse al cerrarla.',
      copyFullSecretBtn: 'Copiar clave completa',
      dismissBtn: 'Ocultar',
      usageSnippetHeading: 'Ejemplo rápido SDK y CLI',
    },
    usage: {
      heading: 'Cuota del Espacio y Telemetría',
      runsLabel: 'Ejecuciones Paralelas (30d)',
      cacheSavingsLabel: 'Tasa de Ahorro en Caché',
      quotaRemainingLabel: 'Créditos Mensuales Restantes',
      byokStatusLabel: 'Pasarela BYOK',
      byokHealthy: 'Verificada y Cifrada',
      sdkBaseLabel: 'Endpoint App SDK Enlazado',
      refreshBtn: 'Actualizar Métricas',
      quotaProgressLabel: 'Uso de cuota mensual',
      dailyChartHeading: 'Ejecuciones paralelas últimos 7 días',
      runtimeTableHeading: 'Desglose por runtime de agente',
      runtimeCol: 'Runtime',
      runsCol: 'Ejecuciones',
      latencyCol: 'Latencia Media',
      cacheHitCol: 'Caché Hit',
    },
  },
};
