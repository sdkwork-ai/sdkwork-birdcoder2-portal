import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export interface PostmanStudioLocaleCopy {
  studioTitle: string;
  apiModeLabel: string;
  sdkModeLabel: string;
  backToApiMarket: string;
  backToSdkMarket: string;
  searchPlaceholder: string;
  sdkSearchPlaceholder: string;
  searchShortcutLabel: string;
  explorerToggleLabel: string;
  closeExplorerLabel: string;
  closeDrawerLabel: string;
  overviewBtn: string;
  environmentLabel: string;
  envQuickLookLabel: string;
  resetEnvBtn: string;
  forkAction: string;
  forkedAction: string;
  watchAction: string;
  watchingAction: string;
  starAction: string;
  starredAction: string;
  exportPostmanBtn: string;
  exportedPostmanMsg: string;
  importBtn: string;
  runCollectionBtn: string;
  newRequestBtn: string;
  newRequestTitle: string;
  saveBtn: string;
  savedBtn: string;
  unsavedLabel: string;
  closeOtherTabsBtn: string;
  explorerTabs: {
    collections: string;
    packages: string;
    environments: string;
    history: string;
  };
  emptyCollections: string;
  emptyPackages: string;
  emptyHistory: string;
  clearHistoryBtn: string;
  envVarHeading: string;
  addVariableBtn: string;
  openTabsAria: string;
  closeTabAria: string;
  sendRequestBtn: string;
  cancelRequestBtn: string;
  sendingStatus: string;
  executionModeLabel: string;
  modeSandbox: string;
  modeLive: string;
  copySnippetBtn: string;
  copiedBtn: string;
  codeDrawerBtn: string;
  codeSnippetsTitle: string;
  authLabel: string;
  rateLimitLabel: string;
  urlPlaceholder: string;
  requestTabs: {
    params: string;
    headers: string;
    body: string;
    auth: string;
    tests: string;
    schema: string;
  };
  bodyModes: {
    none: string;
    'form-data': string;
    urlencoded: string;
    raw: string;
    binary: string;
  };
  rawBodyNoneHint: string;
  addFormFieldBtn: string;
  formFieldTypeText: string;
  formFieldTypeFile: string;
  queryParamsHeading: string;
  pathVariablesHeading: string;
  autoHeadersHeading: string;
  addPresetHeaderLabel: string;
  scriptSubtabs: {
    preRequest: string;
    tests: string;
  };
  scriptSnippetsLabel: string;
  scriptResetBtn: string;
  preRequestPlaceholder: string;
  postTestsPlaceholder: string;
  responseTabs: {
    body: string;
    headers: string;
    cookies: string;
    tests: string;
    codegen: string;
  };
  responseViewModes: {
    pretty: string;
    raw: string;
    preview: string;
  };
  responseSearchPlaceholder: string;
  downloadResponseBtn: string;
  expandResponseBtn: string;
  restoreSplitBtn: string;
  timingBreakdownLabel: string;
  keyCol: string;
  valueCol: string;
  typeCol: string;
  requiredCol: string;
  descCol: string;
  requiredYes: string;
  requiredNo: string;
  addParamBtn: string;
  addHeaderBtn: string;
  headerKeyPlaceholder: string;
  headerValPlaceholder: string;
  paramKeyPlaceholder: string;
  paramValPlaceholder: string;
  validJsonLabel: string;
  invalidJsonLabel: string;
  beautifyJsonBtn: string;
  authSchemeLabel: string;
  authTokenLabel: string;
  authUsernameLabel: string;
  authPasswordLabel: string;
  authApiKeyNameLabel: string;
  authApiKeyPlacementLabel: string;
  authPlacementHeader: string;
  authPlacementQuery: string;
  authHeaderPreviewLabel: string;
  assertionsSummary: string;
  copyResponseBtn: string;
  responseStatusLabel: string;
  responseTimeLabel: string;
  responseSizeLabel: string;
  toggleItemAria: string;
  removeItemAria: string;
  cookiesCols: {
    name: string;
    value: string;
    domain: string;
    path: string;
    flags: string;
  };
  importModal: {
    title: string;
    subtitle: string;
    placeholder: string;
    sampleCurlBtn: string;
    sampleCollectionBtn: string;
    uploadJsonBtn: string;
    submitBtn: string;
    invalidError: string;
  };
  runnerModal: {
    title: string;
    subtitle: string;
    runAllBtn: string;
    stopBtn: string;
    runningLabel: string;
    summaryRequests: string;
    summaryPassed: string;
    summaryFailed: string;
    summaryDuration: string;
    selectAllLabel: string;
    statusPending: string;
  };
  sdkInstallLabel: string;
  sdkInitLabel: string;
  sdkTargetRepoLabel: string;
  sdkInputPayloadLabel: string;
  sdkRunMethodBtn: string;
  sdkReturnTypeLabel: string;
  sdkInspectorTabs: {
    output: string;
    trace: string;
    types: string;
    codegen: string;
  };
  themeLightLabel: string;
  themeDarkLabel: string;
  workspaceMenuLabel: string;
}

export const POSTMAN_STUDIO_UI: Record<SupportedLocale, PostmanStudioLocaleCopy> = {
  en: {
    studioTitle: 'API & SDK Studio',
    apiModeLabel: 'API Workbench',
    sdkModeLabel: 'SDK Workbench',
    backToApiMarket: 'API Market',
    backToSdkMarket: 'SDK Market',
    searchPlaceholder: 'Filter collections, method or path...',
    sdkSearchPlaceholder: 'Filter SDKs, methods...',
    searchShortcutLabel: 'Search...',
    explorerToggleLabel: 'Explorer',
    closeExplorerLabel: 'Close explorer',
    closeDrawerLabel: 'Close code panel',
    overviewBtn: 'Docs',
    environmentLabel: 'Environment',
    envQuickLookLabel: 'Inspect variables',
    resetEnvBtn: 'Reset',
    forkAction: 'Fork',
    forkedAction: 'Forked',
    watchAction: 'Watch',
    watchingAction: 'Watching',
    starAction: 'Star',
    starredAction: 'Starred',
    exportPostmanBtn: 'Export v2.1',
    exportedPostmanMsg: 'Exported',
    importBtn: 'Import',
    runCollectionBtn: 'Run',
    newRequestBtn: 'New',
    newRequestTitle: 'Untitled Request',
    saveBtn: 'Save',
    savedBtn: 'Saved',
    unsavedLabel: 'Unsaved changes',
    closeOtherTabsBtn: 'Close Others',
    explorerTabs: {
      collections: 'Collections',
      packages: 'Packages',
      environments: 'Environments',
      history: 'History',
    },
    emptyCollections: 'No API collections match the current filter.',
    emptyPackages: 'No SDK packages match the current filter.',
    emptyHistory: 'No requests sent yet. Execute an endpoint to inspect replay history.',
    clearHistoryBtn: 'Clear',
    envVarHeading: 'Environment Variables',
    addVariableBtn: 'Add Variable',
    openTabsAria: 'Open request tabs',
    closeTabAria: 'Close tab',
    sendRequestBtn: 'Send',
    cancelRequestBtn: 'Cancel',
    sendingStatus: 'Sending',
    executionModeLabel: 'Execution engine',
    modeSandbox: 'Sandbox',
    modeLive: 'Live HTTP',
    copySnippetBtn: 'Copy',
    copiedBtn: 'Copied',
    codeDrawerBtn: 'Code',
    codeSnippetsTitle: 'Code Snippet',
    authLabel: 'Scope',
    rateLimitLabel: 'Rate Limit',
    urlPlaceholder: 'Enter request URL or paste endpoint path...',
    requestTabs: {
      params: 'Params',
      headers: 'Headers',
      body: 'Body',
      auth: 'Authorization',
      tests: 'Scripts',
      schema: 'Schema',
    },
    bodyModes: {
      none: 'none',
      'form-data': 'form-data',
      urlencoded: 'x-www-form-urlencoded',
      raw: 'raw',
      binary: 'binary',
    },
    rawBodyNoneHint: 'This request does not send a body payload.',
    addFormFieldBtn: 'Add Field',
    formFieldTypeText: 'Text',
    formFieldTypeFile: 'File',
    queryParamsHeading: 'Query Params (synced with URL)',
    pathVariablesHeading: 'Path Variables',
    autoHeadersHeading: 'Generated Headers',
    addPresetHeaderLabel: 'Preset Header',
    scriptSubtabs: {
      preRequest: 'Pre-request',
      tests: 'Post-response (Tests)',
    },
    scriptSnippetsLabel: 'Snippets:',
    scriptResetBtn: 'Reset Script',
    preRequestPlaceholder: '// pm.environment.set("trace_nonce", "demo_01");',
    postTestsPlaceholder: '// pm.test("Status is 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
    responseTabs: {
      body: 'Body',
      headers: 'Headers',
      cookies: 'Cookies',
      tests: 'Test Results',
      codegen: 'Snippet',
    },
    responseViewModes: {
      pretty: 'Pretty',
      raw: 'Raw',
      preview: 'Preview',
    },
    responseSearchPlaceholder: 'Search response...',
    downloadResponseBtn: 'Download',
    expandResponseBtn: 'Maximize response pane',
    restoreSplitBtn: 'Restore split layout',
    timingBreakdownLabel: 'Timing',
    keyCol: 'Key',
    valueCol: 'Value',
    typeCol: 'Type',
    requiredCol: 'Required',
    descCol: 'Description',
    requiredYes: 'Required',
    requiredNo: 'Optional',
    addParamBtn: 'Add Query Param',
    addHeaderBtn: 'Add Header',
    headerKeyPlaceholder: 'Header key',
    headerValPlaceholder: 'Header value',
    paramKeyPlaceholder: 'Param key',
    paramValPlaceholder: 'Param value',
    validJsonLabel: 'Valid JSON',
    invalidJsonLabel: 'Invalid JSON syntax',
    beautifyJsonBtn: 'Beautify',
    authSchemeLabel: 'Auth Type',
    authTokenLabel: 'Token / Secret Template',
    authUsernameLabel: 'Username',
    authPasswordLabel: 'Password',
    authApiKeyNameLabel: 'Key Name',
    authApiKeyPlacementLabel: 'Add to',
    authPlacementHeader: 'Header',
    authPlacementQuery: 'Query Params',
    authHeaderPreviewLabel: 'Resolved Auth',
    assertionsSummary: '{passed}/{total} assertions passed',
    copyResponseBtn: 'Copy',
    responseStatusLabel: 'Status',
    responseTimeLabel: 'Time',
    responseSizeLabel: 'Size',
    toggleItemAria: 'Toggle item',
    removeItemAria: 'Remove item',
    cookiesCols: {
      name: 'Name',
      value: 'Value',
      domain: 'Domain',
      path: 'Path',
      flags: 'Flags',
    },
    importModal: {
      title: 'Import cURL or Postman Collection v2.1',
      subtitle: 'Paste a cURL command or Postman v2.1 JSON to open directly inside the workbench.',
      placeholder: 'curl -X POST "https://api.birdcoder.dev/v1/tasks" -H "Authorization: Bearer ..." -d \'{"repo":"acme/web"}\'',
      sampleCurlBtn: 'Fill Sample cURL',
      sampleCollectionBtn: 'Fill Sample v2.1 JSON',
      uploadJsonBtn: 'Choose .json file',
      submitBtn: 'Import to Workbench',
      invalidError: 'Could not recognize a valid cURL command or Postman Collection v2.1 JSON.',
    },
    runnerModal: {
      title: 'Collection Runner',
      subtitle: 'Run endpoints sequentially and verify every assertion script.',
      runAllBtn: 'Run Collection',
      stopBtn: 'Stop',
      runningLabel: 'Running',
      summaryRequests: 'Requests',
      summaryPassed: 'Passed',
      summaryFailed: 'Failed',
      summaryDuration: 'Total Time',
      selectAllLabel: 'Toggle all requests',
      statusPending: 'Ready',
    },
    sdkInstallLabel: 'Package Install',
    sdkInitLabel: 'Client Initialization',
    sdkTargetRepoLabel: 'Target Repository',
    sdkInputPayloadLabel: 'Input Payload',
    sdkRunMethodBtn: 'Run Method',
    sdkReturnTypeLabel: 'Return Type',
    sdkInspectorTabs: {
      output: 'Output',
      trace: 'Execution Trace',
      types: 'Type Signatures',
      codegen: 'Code',
    },
    themeLightLabel: 'Light theme',
    themeDarkLabel: 'Dark theme',
    workspaceMenuLabel: 'Workspace preferences',
  },
  'zh-CN': {
    studioTitle: 'API & SDK 调试工作台',
    apiModeLabel: 'API 工作台',
    sdkModeLabel: 'SDK 工作台',
    backToApiMarket: '返回市场',
    backToSdkMarket: '返回市场',
    searchPlaceholder: '搜索集合、Method 或接口路径...',
    sdkSearchPlaceholder: '搜索 SDK 包或方法签名...',
    searchShortcutLabel: '全局搜索...',
    explorerToggleLabel: '目录栏',
    closeExplorerLabel: '收起目录栏',
    closeDrawerLabel: '关闭代码面板',
    overviewBtn: '文档',
    environmentLabel: '运行环境',
    envQuickLookLabel: '快速查看变量',
    resetEnvBtn: '重置默认',
    forkAction: 'Fork',
    forkedAction: '已 Fork',
    watchAction: '关注',
    watchingAction: '已关注',
    starAction: '标星',
    starredAction: '已标星',
    exportPostmanBtn: '导出 v2.1',
    exportedPostmanMsg: '已导出',
    importBtn: '导入',
    runCollectionBtn: '批量运行',
    newRequestBtn: '新建',
    newRequestTitle: '未命名请求',
    saveBtn: '保存',
    savedBtn: '已保存',
    unsavedLabel: '有未保存修改',
    closeOtherTabsBtn: '关闭其他标签',
    explorerTabs: {
      collections: '集合目录',
      packages: 'SDK 包',
      environments: '环境变量',
      history: '调用历史',
    },
    emptyCollections: '没有符合筛选条件的 API 集合。',
    emptyPackages: '没有符合筛选条件的 SDK 工具包。',
    emptyHistory: '暂未发送请求，点击右侧发送按钮即可记录历史以便回放。',
    clearHistoryBtn: '清空',
    envVarHeading: '环境变量管理',
    addVariableBtn: '添加变量',
    openTabsAria: '已打开的调试标签页',
    closeTabAria: '关闭标签页',
    sendRequestBtn: '发送',
    cancelRequestBtn: '取消',
    sendingStatus: '请求中',
    executionModeLabel: '执行模式',
    modeSandbox: '沙箱模拟',
    modeLive: '真实 HTTP',
    copySnippetBtn: '复制',
    copiedBtn: '已复制',
    codeDrawerBtn: '代码',
    codeSnippetsTitle: '请求代码片段',
    authLabel: '权限范围',
    rateLimitLabel: '限流策略',
    urlPlaceholder: '输入请求 URL，支持 {{环境变量}} 与 ?查询参数 双向同步...',
    requestTabs: {
      params: 'Params 参数',
      headers: 'Headers 请求头',
      body: 'Body 请求体',
      auth: 'Authorization 鉴权',
      tests: 'Scripts 脚本',
      schema: '接口规范',
    },
    bodyModes: {
      none: 'none',
      'form-data': 'form-data',
      urlencoded: 'x-www-form-urlencoded',
      raw: 'raw',
      binary: 'binary',
    },
    rawBodyNoneHint: '当前请求不发送 Body 请求体载荷。',
    addFormFieldBtn: '添加字段',
    formFieldTypeText: '文本',
    formFieldTypeFile: '文件',
    queryParamsHeading: 'Query 查询参数（与地址栏双向同步）',
    pathVariablesHeading: 'Path 路径变量',
    autoHeadersHeading: '自动注入请求头',
    addPresetHeaderLabel: '常用请求头',
    scriptSubtabs: {
      preRequest: 'Pre-request 前置脚本',
      tests: 'Post-response 断言测试',
    },
    scriptSnippetsLabel: '快捷模板：',
    scriptResetBtn: '恢复默认脚本',
    preRequestPlaceholder: '// pm.environment.set("trace_nonce", "demo_01");',
    postTestsPlaceholder: '// pm.test("状态码为 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
    responseTabs: {
      body: '响应体',
      headers: '响应头',
      cookies: 'Cookies',
      tests: '测试结果',
      codegen: '代码片段',
    },
    responseViewModes: {
      pretty: '格式化',
      raw: '原始文本',
      preview: '键值预览',
    },
    responseSearchPlaceholder: '搜索响应内容...',
    downloadResponseBtn: '下载',
    expandResponseBtn: '最大化响应面板',
    restoreSplitBtn: '恢复分栏布局',
    timingBreakdownLabel: '耗时明细',
    keyCol: '字段 Key',
    valueCol: '值 Value',
    typeCol: '类型',
    requiredCol: '必填',
    descCol: '说明',
    requiredYes: '必填',
    requiredNo: '可选',
    addParamBtn: '添加参数',
    addHeaderBtn: '添加请求头',
    headerKeyPlaceholder: 'Header 名称',
    headerValPlaceholder: 'Header 值',
    paramKeyPlaceholder: '参数名',
    paramValPlaceholder: '参数值',
    validJsonLabel: 'JSON 格式校验通过',
    invalidJsonLabel: 'JSON 语法格式有误',
    beautifyJsonBtn: '格式化 JSON',
    authSchemeLabel: '鉴权方案',
    authTokenLabel: '凭证或变量模板',
    authUsernameLabel: '用户名',
    authPasswordLabel: '密码',
    authApiKeyNameLabel: '键名 Key',
    authApiKeyPlacementLabel: '添加到',
    authPlacementHeader: 'Header 请求头',
    authPlacementQuery: 'Query 查询参数',
    authHeaderPreviewLabel: '实际注入鉴权',
    assertionsSummary: '已通过 {passed}/{total} 项断言',
    copyResponseBtn: '复制',
    responseStatusLabel: '状态',
    responseTimeLabel: '耗时',
    responseSizeLabel: '大小',
    toggleItemAria: '启用/禁用该项',
    removeItemAria: '删除该项',
    cookiesCols: {
      name: '名称',
      value: '值',
      domain: '域名',
      path: '路径',
      flags: '安全标志',
    },
    importModal: {
      title: '导入 cURL 或 Postman Collection v2.1',
      subtitle: '粘贴 cURL 命令或 Postman v2.1 JSON 文件，立即在工作台打开并调试。',
      placeholder: 'curl -X POST "https://api.birdcoder.dev/v1/tasks" -H "Authorization: Bearer ..." -d \'{"repo":"acme/web"}\'',
      sampleCurlBtn: '填入 cURL 示例',
      sampleCollectionBtn: '填入 v2.1 集合示例',
      uploadJsonBtn: '选择本地 .json',
      submitBtn: '解析并导入',
      invalidError: '未能识别有效的 cURL 命令或 Postman v2.1 JSON 格式，请检查后重试。',
    },
    runnerModal: {
      title: '集合批量运行器 (Collection Runner)',
      subtitle: '按顺序执行集合内接口，并汇总每个接口的状态码、耗时与断言结果。',
      runAllBtn: '开始运行集合',
      stopBtn: '停止',
      runningLabel: '运行中',
      summaryRequests: '已执行接口',
      summaryPassed: '断言通过',
      summaryFailed: '断言失败',
      summaryDuration: '总耗时',
      selectAllLabel: '全选 / 取消全选',
      statusPending: '待运行',
    },
    sdkInstallLabel: '包安装命令',
    sdkInitLabel: '客户端初始化',
    sdkTargetRepoLabel: '目标仓库',
    sdkInputPayloadLabel: '调用参数输入',
    sdkRunMethodBtn: '运行方法',
    sdkReturnTypeLabel: '返回类型',
    sdkInspectorTabs: {
      output: '返回输出',
      trace: '执行链路',
      types: '类型定义',
      codegen: '调用示例',
    },
    themeLightLabel: '切换浅色',
    themeDarkLabel: '切换深色',
    workspaceMenuLabel: '工作台偏好与账号',
  },
  ja: {
    studioTitle: 'API & SDK スタジオ',
    apiModeLabel: 'API ワークベンチ',
    sdkModeLabel: 'SDK ワークベンチ',
    backToApiMarket: 'API マーケット',
    backToSdkMarket: 'SDK マーケット',
    searchPlaceholder: 'コレクション・メソッド・パス検索...',
    sdkSearchPlaceholder: 'SDK パッケージ・メソッド検索...',
    searchShortcutLabel: '検索...',
    explorerToggleLabel: 'エクスプローラー',
    closeExplorerLabel: '閉じる',
    closeDrawerLabel: 'コードパネルを閉じる',
    overviewBtn: 'ドキュメント',
    environmentLabel: '環境',
    envQuickLookLabel: '変数クイック確認',
    resetEnvBtn: 'リセット',
    forkAction: 'Fork',
    forkedAction: 'Fork 済み',
    watchAction: 'ウォッチ',
    watchingAction: '監視中',
    starAction: 'スター',
    starredAction: 'スター済み',
    exportPostmanBtn: 'v2.1 書出',
    exportedPostmanMsg: '書出完了',
    importBtn: 'インポート',
    runCollectionBtn: '一括実行',
    newRequestBtn: '新規',
    newRequestTitle: '無題のリクエスト',
    saveBtn: '保存',
    savedBtn: '保存済み',
    unsavedLabel: '未保存の変更',
    closeOtherTabsBtn: '他を閉じる',
    explorerTabs: {
      collections: 'コレクション',
      packages: 'パッケージ',
      environments: '環境変数',
      history: '履歴',
    },
    emptyCollections: '一致する API コレクションはありません。',
    emptyPackages: '一致する SDK パッケージはありません。',
    emptyHistory: '送信履歴はまだありません。送信を実行して再生履歴を確認してください。',
    clearHistoryBtn: 'クリア',
    envVarHeading: '環境変数セット',
    addVariableBtn: '変数を追加',
    openTabsAria: '開いているリクエストタブ',
    closeTabAria: 'タブを閉じる',
    sendRequestBtn: '送信',
    cancelRequestBtn: 'キャンセル',
    sendingStatus: '送信中',
    executionModeLabel: '実行モード',
    modeSandbox: 'サンドボックス',
    modeLive: 'Live HTTP',
    copySnippetBtn: 'コピー',
    copiedBtn: 'コピー済み',
    codeDrawerBtn: 'コード',
    codeSnippetsTitle: 'コードスニペット',
    authLabel: 'スコープ',
    rateLimitLabel: 'レート制限',
    urlPlaceholder: 'URL を入力（{{環境変数}} や ?クエリ と双方向同期）...',
    requestTabs: {
      params: 'Params',
      headers: 'Headers',
      body: 'Body',
      auth: 'Auth',
      tests: 'Scripts',
      schema: 'スキーマ',
    },
    bodyModes: {
      none: 'none',
      'form-data': 'form-data',
      urlencoded: 'x-www-form-urlencoded',
      raw: 'raw',
      binary: 'binary',
    },
    rawBodyNoneHint: 'このリクエストはボディを送信しません。',
    addFormFieldBtn: 'フィールド追加',
    formFieldTypeText: 'テキスト',
    formFieldTypeFile: 'ファイル',
    queryParamsHeading: 'Query パラメータ（URL と同期）',
    pathVariablesHeading: 'Path パラメータ',
    autoHeadersHeading: '自動生成ヘッダー',
    addPresetHeaderLabel: 'プリセットヘッダー',
    scriptSubtabs: {
      preRequest: 'Pre-request',
      tests: 'Post-response (Tests)',
    },
    scriptSnippetsLabel: 'スニペット:',
    scriptResetBtn: 'スクリプト初期化',
    preRequestPlaceholder: '// pm.environment.set("trace_nonce", "demo_01");',
    postTestsPlaceholder: '// pm.test("Status is 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
    responseTabs: {
      body: 'Body',
      headers: 'Headers',
      cookies: 'Cookies',
      tests: 'テスト結果',
      codegen: 'コード',
    },
    responseViewModes: {
      pretty: '整形',
      raw: '生テキスト',
      preview: 'プレビュー',
    },
    responseSearchPlaceholder: 'レスポンス内検索...',
    downloadResponseBtn: '保存',
    expandResponseBtn: 'レスポンス領域を拡大',
    restoreSplitBtn: '分割表示に戻す',
    timingBreakdownLabel: '内訳',
    keyCol: 'キー',
    valueCol: '値',
    typeCol: '型',
    requiredCol: '必須',
    descCol: '説明',
    requiredYes: '必須',
    requiredNo: '任意',
    addParamBtn: 'パラメータ追加',
    addHeaderBtn: 'Header を追加',
    headerKeyPlaceholder: 'Header キー',
    headerValPlaceholder: 'Header 値',
    paramKeyPlaceholder: 'パラメータキー',
    paramValPlaceholder: 'パラメータ値',
    validJsonLabel: '有効な JSON',
    invalidJsonLabel: 'JSON 構文エラー',
    beautifyJsonBtn: 'JSON 整形',
    authSchemeLabel: '認証スキーム',
    authTokenLabel: 'トークン変数テンプレート',
    authUsernameLabel: 'ユーザー名',
    authPasswordLabel: 'パスワード',
    authApiKeyNameLabel: 'キー名',
    authApiKeyPlacementLabel: '追加先',
    authPlacementHeader: 'Header',
    authPlacementQuery: 'Query パラメータ',
    authHeaderPreviewLabel: '解決済み認証プレビュー',
    assertionsSummary: '{passed}/{total} アサーション通過',
    copyResponseBtn: 'コピー',
    responseStatusLabel: 'ステータス',
    responseTimeLabel: '時間',
    responseSizeLabel: 'サイズ',
    toggleItemAria: '項目を切替',
    removeItemAria: '項目を削除',
    cookiesCols: {
      name: '名前',
      value: '値',
      domain: 'ドメイン',
      path: 'パス',
      flags: '属性',
    },
    importModal: {
      title: 'cURL または Postman v2.1 をインポート',
      subtitle: 'cURL コマンドや Postman Collection JSON を貼り付けて即座に検証できます。',
      placeholder: 'curl -X POST "https://api.birdcoder.dev/v1/tasks" -H "Authorization: Bearer ..."',
      sampleCurlBtn: 'cURL 例を入力',
      sampleCollectionBtn: 'v2.1 JSON 例を入力',
      uploadJsonBtn: '.json ファイル選択',
      submitBtn: 'ワークベンチへインポート',
      invalidError: '有効な cURL または Postman Collection v2.1 JSON として認識できませんでした。',
    },
    runnerModal: {
      title: 'Collection Runner',
      subtitle: 'コレクション内の全リクエストを順番に実行してアサーションを検証します。',
      runAllBtn: '一括実行を開始',
      stopBtn: '停止',
      runningLabel: '実行中',
      summaryRequests: '実行済み',
      summaryPassed: '合格',
      summaryFailed: '失敗',
      summaryDuration: '合計時間',
      selectAllLabel: 'すべて選択 / 解除',
      statusPending: '待機中',
    },
    sdkInstallLabel: 'インストール',
    sdkInitLabel: '初期化コード',
    sdkTargetRepoLabel: '対象リポジトリ',
    sdkInputPayloadLabel: '入力パラメータ',
    sdkRunMethodBtn: '実行',
    sdkReturnTypeLabel: '戻り値型',
    sdkInspectorTabs: {
      output: '出力結果',
      trace: '実行トレース',
      types: '型定義',
      codegen: 'コード',
    },
    themeLightLabel: 'ライト',
    themeDarkLabel: 'ダーク',
    workspaceMenuLabel: 'ワークスペース設定',
  },
  es: {
    studioTitle: 'Estudio API y SDK',
    apiModeLabel: 'Banco API',
    sdkModeLabel: 'Banco SDK',
    backToApiMarket: 'Mercado API',
    backToSdkMarket: 'Mercado SDK',
    searchPlaceholder: 'Filtrar colecciones, método o ruta...',
    sdkSearchPlaceholder: 'Filtrar paquetes SDK o métodos...',
    searchShortcutLabel: 'Buscar...',
    explorerToggleLabel: 'Explorador',
    closeExplorerLabel: 'Cerrar explorador',
    closeDrawerLabel: 'Cerrar panel de código',
    overviewBtn: 'Docs',
    environmentLabel: 'Entorno',
    envQuickLookLabel: 'Ver variables',
    resetEnvBtn: 'Restablecer',
    forkAction: 'Fork',
    forkedAction: 'Forked',
    watchAction: 'Seguir',
    watchingAction: 'Siguiendo',
    starAction: 'Destacar',
    starredAction: 'Destacado',
    exportPostmanBtn: 'Exportar v2.1',
    exportedPostmanMsg: 'Exportado',
    importBtn: 'Importar',
    runCollectionBtn: 'Ejecutar',
    newRequestBtn: 'Nueva',
    newRequestTitle: 'Petición sin título',
    saveBtn: 'Guardar',
    savedBtn: 'Guardado',
    unsavedLabel: 'Cambios sin guardar',
    closeOtherTabsBtn: 'Cerrar otras',
    explorerTabs: {
      collections: 'Colecciones',
      packages: 'Paquetes',
      environments: 'Entornos',
      history: 'Historial',
    },
    emptyCollections: 'Ninguna colección coincide con el filtro actual.',
    emptyPackages: 'Ningún paquete SDK coincide con el filtro actual.',
    emptyHistory: 'Aún no hay envíos. Ejecuta una petición para registrar el historial.',
    clearHistoryBtn: 'Limpiar',
    envVarHeading: 'Variables de entorno',
    addVariableBtn: 'Añadir variable',
    openTabsAria: 'Pestañas de petición abiertas',
    closeTabAria: 'Cerrar pestaña',
    sendRequestBtn: 'Enviar',
    cancelRequestBtn: 'Cancelar',
    sendingStatus: 'Enviando',
    executionModeLabel: 'Modo de ejecución',
    modeSandbox: 'Sandbox',
    modeLive: 'HTTP Real',
    copySnippetBtn: 'Copiar',
    copiedBtn: 'Copiado',
    codeDrawerBtn: 'Código',
    codeSnippetsTitle: 'Fragmento de código',
    authLabel: 'Ámbito',
    rateLimitLabel: 'Límite',
    urlPlaceholder: 'Introduce URL o ruta con {{variables}} y ?parámetros...',
    requestTabs: {
      params: 'Params',
      headers: 'Headers',
      body: 'Body',
      auth: 'Auth',
      tests: 'Scripts',
      schema: 'Esquema',
    },
    bodyModes: {
      none: 'none',
      'form-data': 'form-data',
      urlencoded: 'x-www-form-urlencoded',
      raw: 'raw',
      binary: 'binary',
    },
    rawBodyNoneHint: 'Esta petición no envía cuerpo de solicitud.',
    addFormFieldBtn: 'Añadir campo',
    formFieldTypeText: 'Texto',
    formFieldTypeFile: 'Archivo',
    queryParamsHeading: 'Parámetros Query (sincronizados con URL)',
    pathVariablesHeading: 'Variables de ruta',
    autoHeadersHeading: 'Cabeceras automáticas',
    addPresetHeaderLabel: 'Cabecera rápida',
    scriptSubtabs: {
      preRequest: 'Pre-request',
      tests: 'Post-response (Tests)',
    },
    scriptSnippetsLabel: 'Plantillas:',
    scriptResetBtn: 'Restablecer script',
    preRequestPlaceholder: '// pm.environment.set("trace_nonce", "demo_01");',
    postTestsPlaceholder: '// pm.test("Status 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
    responseTabs: {
      body: 'Body',
      headers: 'Headers',
      cookies: 'Cookies',
      tests: 'Resultados',
      codegen: 'Código',
    },
    responseViewModes: {
      pretty: 'Formateado',
      raw: 'Sin formato',
      preview: 'Vista previa',
    },
    responseSearchPlaceholder: 'Buscar en respuesta...',
    downloadResponseBtn: 'Descargar',
    expandResponseBtn: 'Maximizar panel de respuesta',
    restoreSplitBtn: 'Restaurar vista dividida',
    timingBreakdownLabel: 'Tiempos',
    keyCol: 'Clave',
    valueCol: 'Valor',
    typeCol: 'Tipo',
    requiredCol: 'Requerido',
    descCol: 'Descripción',
    requiredYes: 'Requerido',
    requiredNo: 'Opcional',
    addParamBtn: 'Añadir parámetro',
    addHeaderBtn: 'Añadir cabecera',
    headerKeyPlaceholder: 'Clave cabecera',
    headerValPlaceholder: 'Valor cabecera',
    paramKeyPlaceholder: 'Clave parámetro',
    paramValPlaceholder: 'Valor parámetro',
    validJsonLabel: 'JSON válido',
    invalidJsonLabel: 'Sintaxis JSON inválida',
    beautifyJsonBtn: 'Formatear',
    authSchemeLabel: 'Esquema Auth',
    authTokenLabel: 'Plantilla de token',
    authUsernameLabel: 'Usuario',
    authPasswordLabel: 'Contraseña',
    authApiKeyNameLabel: 'Nombre clave',
    authApiKeyPlacementLabel: 'Añadir en',
    authPlacementHeader: 'Header',
    authPlacementQuery: 'Query Params',
    authHeaderPreviewLabel: 'Autenticación resuelta',
    assertionsSummary: '{passed}/{total} pruebas aprobadas',
    copyResponseBtn: 'Copiar',
    responseStatusLabel: 'Estado',
    responseTimeLabel: 'Tiempo',
    responseSizeLabel: 'Tamaño',
    toggleItemAria: 'Alternar elemento',
    removeItemAria: 'Eliminar elemento',
    cookiesCols: {
      name: 'Nombre',
      value: 'Valor',
      domain: 'Dominio',
      path: 'Ruta',
      flags: 'Banderas',
    },
    importModal: {
      title: 'Importar cURL o Postman Collection v2.1',
      subtitle: 'Pega un comando cURL o JSON v2.1 para abrirlo y depurarlo al instante.',
      placeholder: 'curl -X POST "https://api.birdcoder.dev/v1/tasks" -H "Authorization: Bearer ..."',
      sampleCurlBtn: 'Ejemplo cURL',
      sampleCollectionBtn: 'Ejemplo v2.1 JSON',
      uploadJsonBtn: 'Elegir .json',
      submitBtn: 'Importar al banco',
      invalidError: 'No se pudo reconocer un comando cURL o JSON Postman v2.1 válido.',
    },
    runnerModal: {
      title: 'Ejecutor de colección',
      subtitle: 'Ejecuta los endpoints secuencialmente y verifica sus aserciones.',
      runAllBtn: 'Ejecutar colección',
      stopBtn: 'Detener',
      runningLabel: 'Ejecutando',
      summaryRequests: 'Peticiones',
      summaryPassed: 'Aprobadas',
      summaryFailed: 'Fallidas',
      summaryDuration: 'Tiempo total',
      selectAllLabel: 'Seleccionar todo',
      statusPending: 'Listo',
    },
    sdkInstallLabel: 'Instalación',
    sdkInitLabel: 'Inicialización de cliente',
    sdkTargetRepoLabel: 'Repositorio objetivo',
    sdkInputPayloadLabel: 'Entrada / Payload',
    sdkRunMethodBtn: 'Ejecutar',
    sdkReturnTypeLabel: 'Tipo de retorno',
    sdkInspectorTabs: {
      output: 'Salida',
      trace: 'Traza',
      types: 'Tipos',
      codegen: 'Código',
    },
    themeLightLabel: 'Tema claro',
    themeDarkLabel: 'Tema oscuro',
    workspaceMenuLabel: 'Preferencias del espacio',
  },
};
