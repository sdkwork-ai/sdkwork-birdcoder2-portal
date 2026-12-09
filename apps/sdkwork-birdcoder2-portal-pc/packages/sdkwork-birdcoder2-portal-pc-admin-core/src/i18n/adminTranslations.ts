import type { AdminSubPage, SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export interface AdminLocaleCopy {
  surfaceTitle: string;
  surfaceSubtitle: string;
  operatorBadge: string;
  backToApp: string;
  navAria: string;
  tabs: Record<AdminSubPage, { label: string; description: string }>;
  operations: {
    heading: string;
    healthStatusLabel: string;
    healthyBadge: string;
    readinessLabel: string;
    latencyLabel: string;
    nodesLabel: string;
    probeBtn: string;
    exportBtn: string;
    exportedMsg: string;
    auditHeading: string;
    regionsHeading: string;
    auditSearchPlaceholder: string;
    auditFilterAll: string;
    auditFilterGateway: string;
    auditFilterModeration: string;
    auditFilterTenant: string;
    lastCheckedPrefix: string;
  };
  moderation: {
    heading: string;
    pendingCountLabel: string;
    approveBtn: string;
    rejectBtn: string;
    statusLabels: {
      pending: string;
      approved: string;
      rejected: string;
    };
    riskLabel: string;
    filterAll: string;
    searchPlaceholder: string;
    scopesLabel: string;
    emptyFiltered: string;
  };
  tenants: {
    heading: string;
    samlLabel: string;
    zdrLabel: string;
    enabledLabel: string;
    disabledLabel: string;
    seatsLabel: string;
    searchPlaceholder: string;
    filterAllPlans: string;
    adjustSeatsMinus: string;
    adjustSeatsPlus: string;
    emptyFiltered: string;
  };
}

export const ADMIN_TRANSLATIONS: Record<SupportedLocale, AdminLocaleCopy> = {
  en: {
    surfaceTitle: 'Birdcoder Operations Admin',
    surfaceSubtitle: 'Isolated internal governance plane over /backend/v3/api',
    operatorBadge: 'Staff Operator',
    backToApp: 'Return to App',
    navAria: 'Backend Admin sections',
    tabs: {
      'admin/operations': {
        label: 'Gateway & Operations',
        description: 'Live /healthz readiness, cluster latency, and audit log',
      },
      'admin/moderation': {
        label: 'Marketplace Moderation',
        description: 'Review submitted MCP servers, agents, skills, and plugins',
      },
      'admin/tenants': {
        label: 'Tenant Governance',
        description: 'SAML SSO enforcement, Zero-Data Retention, and seat capacity',
      },
    },
    operations: {
      heading: 'Control Gateway Health & Readiness',
      healthStatusLabel: 'Gateway /healthz',
      healthyBadge: 'Healthy & Ready',
      readinessLabel: 'Cluster Readiness',
      latencyLabel: 'P95 API Latency',
      nodesLabel: 'Active Inference Nodes',
      probeBtn: 'Run Health Probe',
      exportBtn: 'Export Diagnostics (.json)',
      exportedMsg: 'Diagnostics snapshot saved without credentials.',
      auditHeading: 'Immutable Operator Audit Stream',
      regionsHeading: 'Regional Gateway Edge Clusters',
      auditSearchPlaceholder: 'Search audit action, actor, or target...',
      auditFilterAll: 'All',
      auditFilterGateway: 'Gateway',
      auditFilterModeration: 'Moderation',
      auditFilterTenant: 'Tenant',
      lastCheckedPrefix: 'Last probe',
    },
    moderation: {
      heading: 'Marketplace Submission Queue',
      pendingCountLabel: 'Pending Review',
      approveBtn: 'Approve',
      rejectBtn: 'Reject',
      statusLabels: {
        pending: 'Pending',
        approved: 'Approved',
        rejected: 'Rejected',
      },
      riskLabel: 'Security Risk',
      filterAll: 'All',
      searchPlaceholder: 'Filter by package name or publisher...',
      scopesLabel: 'Declared Scopes',
      emptyFiltered: 'No marketplace submissions match this filter.',
    },
    tenants: {
      heading: 'Enterprise Tenant Security Controls',
      samlLabel: 'SAML SSO Enforcement',
      zdrLabel: 'Zero-Data Retention (ZDR)',
      enabledLabel: 'Enabled',
      disabledLabel: 'Off',
      seatsLabel: 'Seats',
      searchPlaceholder: 'Filter organizations by name...',
      filterAllPlans: 'All Plans',
      adjustSeatsMinus: '-10 Seats',
      adjustSeatsPlus: '+10 Seats',
      emptyFiltered: 'No tenants match the current filter.',
    },
  },
  'zh-CN': {
    surfaceTitle: 'Birdcoder 内部运营管理后台',
    surfaceSubtitle: '仅限运营专员访问的隔离治理平面 (/backend/v3/api)',
    operatorBadge: '内部运营专员',
    backToApp: '返回应用主页',
    navAria: '运营后台导航',
    tabs: {
      'admin/operations': {
        label: '网关健康与运维',
        description: '/healthz 探活、集群就绪度与不可变审计日志',
      },
      'admin/moderation': {
        label: '生态市场上架审核',
        description: '审核开发者提交的 MCP 服务、智能体、技能与 IDE 插件',
      },
      'admin/tenants': {
        label: '多租户安全治理',
        description: '企业 SAML 单点登录、零数据留存策略与席位容量控制',
      },
    },
    operations: {
      heading: '控制网关健康度与就绪检测',
      healthStatusLabel: '网关状态 /healthz',
      healthyBadge: '健康且就绪',
      readinessLabel: '集群可用率',
      latencyLabel: 'P95 接口延迟',
      nodesLabel: '在线调度节点',
      probeBtn: '执行探活检查',
      exportBtn: '导出脱敏诊断包',
      exportedMsg: '已导出安全诊断快照（无任何敏感密钥）。',
      auditHeading: '运营操作审计流水',
      regionsHeading: '多地域边缘网关节点健康度',
      auditSearchPlaceholder: '搜索操作动作、操作人或目标对象...',
      auditFilterAll: '全部日志',
      auditFilterGateway: '网关巡检',
      auditFilterModeration: '市场审核',
      auditFilterTenant: '租户治理',
      lastCheckedPrefix: '最近探活',
    },
    moderation: {
      heading: '生态市场提交审批队列',
      pendingCountLabel: '待审批',
      approveBtn: '批准上架',
      rejectBtn: '驳回',
      statusLabels: {
        pending: '待审核',
        approved: '已批准',
        rejected: '已驳回',
      },
      riskLabel: '安全等级',
      filterAll: '全部',
      searchPlaceholder: '搜索能力名称或提交发布方...',
      scopesLabel: '声明权限范围',
      emptyFiltered: '当前筛选条件下暂无待审或历史条目。',
    },
    tenants: {
      heading: '企业租户合规与策略控制',
      samlLabel: '强制 SAML SSO',
      zdrLabel: '零数据留存 (ZDR)',
      enabledLabel: '已开启',
      disabledLabel: '已关闭',
      seatsLabel: '已分配席位',
      searchPlaceholder: '搜索组织名称...',
      filterAllPlans: '全部套餐',
      adjustSeatsMinus: '-10 席位',
      adjustSeatsPlus: '+10 席位',
      emptyFiltered: '没有符合筛选条件的租户组织。',
    },
  },
  ja: {
    surfaceTitle: 'Birdcoder 社内運営管理コンソール',
    surfaceSubtitle: '/backend/v3/api を利用する隔離された内部ガバナンス面',
    operatorBadge: '社内オペレーター',
    backToApp: 'アプリへ戻る',
    navAria: '管理コンソールメニュー',
    tabs: {
      'admin/operations': {
        label: 'ゲートウェイ & 運用',
        description: '/healthz 状態、クラスターレイテンシ、監査ログ',
      },
      'admin/moderation': {
        label: 'マーケット審査',
        description: 'MCP・エージェント・スキル・プラグイン公開申請の審査',
      },
      'admin/tenants': {
        label: 'テナント統制',
        description: 'SAML SSO 強制、Zero-Data Retention (ZDR)、シート管理',
      },
    },
    operations: {
      heading: 'コントロールゲートウェイ稼働状態',
      healthStatusLabel: 'ゲートウェイ /healthz',
      healthyBadge: '正常・稼働中',
      readinessLabel: '可用性',
      latencyLabel: 'P95 レイテンシ',
      nodesLabel: '稼働ノード数',
      probeBtn: 'ヘルスチェック実行',
      exportBtn: '診断バンドル出力',
      exportedMsg: '秘密情報を含まない診断 JSON を出力しました。',
      auditHeading: '不変オペレーター監査ログ',
      regionsHeading: 'リージョン別エッジゲートウェイ',
      auditSearchPlaceholder: 'アクション、実行者、対象を検索...',
      auditFilterAll: 'すべて',
      auditFilterGateway: 'ゲートウェイ',
      auditFilterModeration: '審査',
      auditFilterTenant: 'テナント',
      lastCheckedPrefix: '最終計測',
    },
    moderation: {
      heading: 'マーケット公開審査キュー',
      pendingCountLabel: '承認待ち',
      approveBtn: '承認',
      rejectBtn: '却下',
      statusLabels: {
        pending: '審査中',
        approved: '承認済み',
        rejected: '却下',
      },
      riskLabel: 'リスク評価',
      filterAll: 'すべて',
      searchPlaceholder: 'アイテム名または公開元で検索...',
      scopesLabel: '要求スコープ',
      emptyFiltered: '条件に一致する申請がありません。',
    },
    tenants: {
      heading: 'エンタープライズ テナント統制',
      samlLabel: 'SAML SSO 強制',
      zdrLabel: 'Zero-Data Retention',
      enabledLabel: '有効',
      disabledLabel: '無効',
      seatsLabel: 'シート数',
      searchPlaceholder: '組織名で検索...',
      filterAllPlans: '全プラン',
      adjustSeatsMinus: '-10 シート',
      adjustSeatsPlus: '+10 シート',
      emptyFiltered: '一致するテナントがありません。',
    },
  },
  es: {
    surfaceTitle: 'Administración Interna Birdcoder',
    surfaceSubtitle: 'Plano interno aislado sobre /backend/v3/api',
    operatorBadge: 'Operador Interno',
    backToApp: 'Volver a la App',
    navAria: 'Secciones de Administración',
    tabs: {
      'admin/operations': {
        label: 'Pasarela y Operaciones',
        description: 'Sonda /healthz, latencia de clúster y registro de auditoría',
      },
      'admin/moderation': {
        label: 'Moderación del Mercado',
        description: 'Aprobar o rechazar servidores MCP, agentes, skills y plugins',
      },
      'admin/tenants': {
        label: 'Gobernanza de Tenants',
        description: 'Políticas SAML SSO, retención cero ZDR y control de asientos',
      },
    },
    operations: {
      heading: 'Estado y Disponibilidad de Pasarela',
      healthStatusLabel: 'Estado /healthz',
      healthyBadge: 'Saludable y Listo',
      readinessLabel: 'Disponibilidad',
      latencyLabel: 'Latencia P95',
      nodesLabel: 'Nodos Activos',
      probeBtn: 'Ejecutar Sonda',
      exportBtn: 'Exportar Diagnóstico',
      exportedMsg: 'Paquete JSON guardado sin credenciales.',
      auditHeading: 'Flujo Inmutable de Auditoría',
      regionsHeading: 'Nodos Regionales de Pasarela',
      auditSearchPlaceholder: 'Buscar acción, operador o destino...',
      auditFilterAll: 'Todos',
      auditFilterGateway: 'Pasarela',
      auditFilterModeration: 'Moderación',
      auditFilterTenant: 'Tenants',
      lastCheckedPrefix: 'Última sonda',
    },
    moderation: {
      heading: 'Cola de Moderación del Marketplace',
      pendingCountLabel: 'Pendientes',
      approveBtn: 'Aprobar',
      rejectBtn: 'Rechazar',
      statusLabels: {
        pending: 'Pendiente',
        approved: 'Aprobado',
        rejected: 'Rechazado',
      },
      riskLabel: 'Riesgo',
      filterAll: 'Todos',
      searchPlaceholder: 'Buscar por paquete o publicador...',
      scopesLabel: 'Permisos solicitados',
      emptyFiltered: 'No hay envíos que coincidan con el filtro.',
    },
    tenants: {
      heading: 'Controles de Seguridad por Tenant',
      samlLabel: 'Exigir SAML SSO',
      zdrLabel: 'Retención Cero (ZDR)',
      enabledLabel: 'Activo',
      disabledLabel: 'Desactivado',
      seatsLabel: 'Asientos',
      searchPlaceholder: 'Filtrar organizaciones...',
      filterAllPlans: 'Todos los planes',
      adjustSeatsMinus: '-10 Asientos',
      adjustSeatsPlus: '+10 Asientos',
      emptyFiltered: 'Ningún tenant coincide con la búsqueda.',
    },
  },
};
