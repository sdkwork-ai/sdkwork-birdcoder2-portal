import { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';
import { PlatformOsId } from '@sdkwork/birdcoder2-portal-pc-core';

export interface DownloadOsMeta {
  rowLabel: string;
  shortName: string;
  defaultNote?: string;
}

export interface DownloadTranslationBundle {
  desktopHeading: string;
  mobileHeading: string;
  currentDeviceTag: string;
  detectedPrefix: string;
  defaultCtaTemplate: string;
  allPlatformsTriggerAria: string;
  archSubmenuTitle: string;
  selectArchHint: string;
  mobileSubmenuTitle: string;
  mobileSubmenuHint: string;
  channelSelectLabel: string;
  deviceFormFilter: {
    all: string;
    phone: string;
    tablet: string;
  };
  deviceFormBadges: {
    all: string;
    phone: string;
    tablet: string;
  };
  scanToMobileTitle: string;
  scanToMobileHint: string;
  toggleQrBtn: string;
  hideQrBtn: string;
  copyInstallLinkBtn: string;
  copiedInstallLinkBtn: string;
  storeOpenBtn: string;
  apkDirectBtn: string;
  packageReadyText: string;
  shaLabel: string;
  saveReceiptBtn: string;
  allOptionsBtn: string;
  dismissToastAria: string;
  linuxStoreNote: string;
  osRows: Record<PlatformOsId, DownloadOsMeta>;
  artifactLabels: Record<string, { label: string; sublabel: string }>;
  modalOsTabs: {
    harmonyos: string;
    linux: string;
  };
  modalHarmony: {
    title: string;
    desc: string;
    pcBtn: string;
    mobileBtn: string;
  };
  modalLinux: {
    title: string;
    desc: string;
    storeNotice: string;
  };
  archSelectLabel: string;
  archPillLabels: {
    arm64: string;
    x64: string;
    universal: string;
  };
  miniProgramQr: {
    directScanTitle: string;
    wechatTab: string;
    alipayTab: string;
    wechatAppName: string;
    alipayAppName: string;
    wechatScanTip: string;
    alipayScanTip: string;
    instantBadge: string;
    copyMpLink: string;
    copiedMpLink: string;
  };
  comingSoon: {
    badgeLabel: string;
    shortTag: string;
    ctaTemplate: string;
    panelTitleTemplate: string;
    panelDescTemplate: string;
    roadmapNote: string;
    waitlistLabel: string;
    waitlistPlaceholder: string;
    waitlistSubmitBtn: string;
    waitlistSuccessTitleTemplate: string;
    waitlistSuccessDesc: string;
    waitlistAnotherBtn: string;
    emptyEmailError: string;
    invalidEmailError: string;
    availableAltHeading: string;
    switchToCliBtn: string;
  };
}

export const DOWNLOAD_TRANSLATIONS: Record<SupportedLocale, DownloadTranslationBundle> = {
  en: {
    desktopHeading: 'Desktop',
    mobileHeading: 'Mobile',
    currentDeviceTag: 'Current device',
    detectedPrefix: 'Auto-detected',
    defaultCtaTemplate: 'Download for {os} ({arch})',
    allPlatformsTriggerAria: 'Choose operating system, device type, or CPU architecture',
    archSubmenuTitle: 'Select CPU architecture',
    selectArchHint: 'Default matches your browser',
    mobileSubmenuTitle: 'Device & install channel',
    mobileSubmenuHint: 'Phone, Tablet HD, app stores & QR install',
    channelSelectLabel: 'Install channel & device type',
    deviceFormFilter: {
      all: 'All devices',
      phone: 'Phone',
      tablet: 'Tablet HD',
    },
    deviceFormBadges: {
      all: 'Phone & Tablet',
      phone: 'Phone',
      tablet: 'Tablet HD',
    },
    scanToMobileTitle: 'Scan on Phone or Tablet',
    scanToMobileHint: 'Scan with your phone or tablet camera to open this build or store listing.',
    toggleQrBtn: 'Scan QR',
    hideQrBtn: 'Channels',
    copyInstallLinkBtn: 'Copy install link',
    copiedInstallLinkBtn: 'Copied',
    storeOpenBtn: 'Save Store Link & Receipt',
    apkDirectBtn: 'Download Package Receipt',
    packageReadyText: 'Prepared {pkg} for direct installation.',
    shaLabel: 'SHA-256',
    saveReceiptBtn: 'Save checksum manifest',
    allOptionsBtn: 'CLI, IDE & all builds',
    dismissToastAria: 'Dismiss download notification',
    linuxStoreNote: 'UOS / Kylin OS:\nInstall from your system App Store',
    osRows: {
      macos: { rowLabel: 'Mac', shortName: 'macOS' },
      windows: { rowLabel: 'Windows x64 (ARM64 compatible)', shortName: 'Windows' },
      harmonyos_pc: { rowLabel: 'HarmonyOS PC', shortName: 'HarmonyOS PC' },
      linux: { rowLabel: 'Linux', shortName: 'Linux' },
      ios: { rowLabel: 'iOS / iPadOS', shortName: 'iOS / iPadOS' },
      android: { rowLabel: 'Android Phone & Tablet', shortName: 'Android' },
      harmonyos_mobile: { rowLabel: 'HarmonyOS Phone & Pad', shortName: 'HarmonyOS' },
      miniprogram: { rowLabel: 'Mini Program', shortName: 'Mini Program' },
    },
    artifactLabels: {
      'macos-arm64': { label: 'Mac Apple Silicon (.dmg)', sublabel: 'M1 – M4 · ARM64' },
      'macos-x64': { label: 'Mac Intel (.dmg)', sublabel: 'Intel · x86_64' },
      'macos-universal': { label: 'Mac Universal (.dmg)', sublabel: 'Apple Silicon + Intel' },
      'windows-x64': { label: 'Windows x64 (.exe)', sublabel: 'Compatible with ARM64' },
      'windows-arm64': { label: 'Windows ARM64 (.exe)', sublabel: 'Native Snapdragon / ARM64' },
      'harmonyos-pc-arm64': { label: 'HarmonyOS PC (.hap)', sublabel: 'ARM64 Desktop Build' },
      'linux-x64-deb': { label: 'Linux x64 (.deb)', sublabel: 'Debian / Ubuntu amd64' },
      'linux-arm64-deb': { label: 'Linux ARM64 (.deb)', sublabel: 'Debian / Ubuntu aarch64' },
      'linux-x64-appimage': { label: 'Linux x64 (.AppImage)', sublabel: 'Portable x86_64 binary' },
      'linux-arm64-appimage': { label: 'Linux ARM64 (.AppImage)', sublabel: 'Portable aarch64 binary' },
      'ios-appstore': { label: 'App Store (iOS 17+ / iPadOS)', sublabel: 'Official Store · iPhone & iPad' },
      'ios-ipados-hd': { label: 'iPadOS Tablet HD (.ipa)', sublabel: 'Stage Manager, Pencil & Split View' },
      'ios-testflight': { label: 'TestFlight Beta Channel', sublabel: 'Early access · iPhone & iPad' },
      'ios-ipa': { label: 'Enterprise Direct (.ipa)', sublabel: 'MDM / Signed ARM64 build' },
      'android-arm64': { label: 'Android Phone APK (ARM64)', sublabel: 'Direct install · ARM64-v8a' },
      'android-tablet-hd': { label: 'Android Tablet HD (.apk)', sublabel: 'Multi-window workspace for Pad' },
      'android-playstore': { label: 'Google Play Store', sublabel: 'Auto-updates · Phone & Tablet' },
      'android-x64': { label: 'Android Universal / x86_64 (.apk)', sublabel: 'Emulator, ChromeOS & WSA' },
      'harmonyos-mobile-arm64': { label: 'HarmonyOS NEXT Phone (.hap)', sublabel: 'ArkTS Phone ARM64 build' },
      'harmonyos-tablet-arm64': { label: 'HarmonyOS Tablet HD (.hap)', sublabel: 'MatePad split-screen ARM64' },
      'miniprogram-wechat': { label: 'WeChat Mini Program', sublabel: 'Scan or launch directly' },
      'miniprogram-alipay': { label: 'Alipay Mini Program', sublabel: 'Cloud task companion' },
    },
    modalOsTabs: {
      harmonyos: 'HarmonyOS',
      linux: 'Linux',
    },
    modalHarmony: {
      title: 'Birdcoder for HarmonyOS PC & Mobile',
      desc: 'Native ArkTS companion signed for HarmonyOS PC and HarmonyOS NEXT mobile devices with passkey approval and local relay.',
      pcBtn: 'Download HarmonyOS PC (.hap)',
      mobileBtn: 'Download HarmonyOS Mobile (.hap)',
    },
    modalLinux: {
      title: 'Birdcoder for Linux',
      desc: 'Signed .deb and portable AppImage builds for Ubuntu, Debian, Fedora, and ARM64 developer workstations.',
      storeNotice: 'For UnionTech UOS / Kylin OS, install directly from the system App Store.',
    },
    archSelectLabel: 'CPU Architecture',
    archPillLabels: {
      arm64: 'ARM64 / Apple Silicon',
      x64: 'x64 (x86_64)',
      universal: 'Universal',
    },
    miniProgramQr: {
      directScanTitle: 'Scan on phone to open',
      wechatTab: 'WeChat',
      alipayTab: 'Alipay',
      wechatAppName: 'Birdcoder · WeChat Mini Program',
      alipayAppName: 'Birdcoder · Alipay Mini Program',
      wechatScanTip: 'Open WeChat camera and scan to launch immediately — no install needed.',
      alipayScanTip: 'Open Alipay scanner to track cloud sandboxes & approve diffs on the go.',
      instantBadge: 'Instant QR',
      copyMpLink: 'Copy link',
      copiedMpLink: 'Copied',
    },
    comingSoon: {
      badgeLabel: 'Coming Soon',
      shortTag: 'Coming Soon',
      ctaTemplate: '{os} · Coming Soon',
      panelTitleTemplate: '{os} client is coming soon',
      panelDescTemplate:
        'Our native {pkg} package is currently in final compatibility verification and signing. Join the release waitlist to get notified the moment builds go live.',
      roadmapNote: 'Release channel: Upcoming Wave · Full CLI & Web parity available now',
      waitlistLabel: 'Release notification email',
      waitlistPlaceholder: 'you@company.com',
      waitlistSubmitBtn: 'Notify me at launch',
      waitlistSuccessTitleTemplate: 'Subscribed {email} for {os} release updates',
      waitlistSuccessDesc: 'You will receive the signed installer checksum and release link as soon as this platform ships.',
      waitlistAnotherBtn: 'Update email',
      emptyEmailError: 'Please enter an email address to receive release notifications.',
      invalidEmailError: 'Please enter a valid email address.',
      availableAltHeading: 'Available now on other platforms',
      switchToCliBtn: 'Install via CLI now',
    },
  },
  'zh-CN': {
    desktopHeading: '桌面端',
    mobileHeading: '移动端',
    currentDeviceTag: '当前设备',
    detectedPrefix: '已自动识别',
    defaultCtaTemplate: '立即下载 {os} ({arch})',
    allPlatformsTriggerAria: '选择操作系统、设备形态或 CPU 架构',
    archSubmenuTitle: '选择 CPU 架构',
    selectArchHint: '默认匹配当前浏览器架构',
    mobileSubmenuTitle: '选择设备与下载方式',
    mobileSubmenuHint: '支持手机、平板 HD 版、商店与扫码安装',
    channelSelectLabel: '下载方式与设备形态',
    deviceFormFilter: {
      all: '全部设备',
      phone: '手机版',
      tablet: '平板 HD',
    },
    deviceFormBadges: {
      all: '手机 / 平板',
      phone: '手机',
      tablet: '平板 HD',
    },
    scanToMobileTitle: '手机 / 平板扫码直装',
    scanToMobileHint: '用手机或平板相机扫码，立即跳转到当前选定通道或安装包。',
    toggleQrBtn: '扫码安装',
    hideQrBtn: '下载方式',
    copyInstallLinkBtn: '复制直达链接',
    copiedInstallLinkBtn: '已复制链接',
    storeOpenBtn: '保存商店链接清单',
    apkDirectBtn: '立即下载安装包',
    packageReadyText: '已就绪：{pkg}，可直接安装。',
    shaLabel: 'SHA-256 校验',
    saveReceiptBtn: '下载校验清单',
    allOptionsBtn: 'CLI、IDE 与全部构建',
    dismissToastAria: '关闭下载提示',
    linuxStoreNote: '统信 UOS / 银河麒麟：\n请到系统应用商店下载',
    osRows: {
      macos: { rowLabel: 'Mac', shortName: 'macOS' },
      windows: { rowLabel: 'Windows x64 (兼容 ARM64)', shortName: 'Windows' },
      harmonyos_pc: { rowLabel: '鸿蒙电脑版', shortName: '鸿蒙电脑版' },
      linux: { rowLabel: 'Linux', shortName: 'Linux' },
      ios: { rowLabel: 'iOS / iPadOS 下载', shortName: 'iOS / iPadOS' },
      android: { rowLabel: 'Android 手机 / 平板', shortName: 'Android' },
      harmonyos_mobile: { rowLabel: '鸿蒙手机 / 平板', shortName: '鸿蒙移动端' },
      miniprogram: { rowLabel: '小程序', shortName: '小程序' },
    },
    artifactLabels: {
      'macos-arm64': { label: 'Mac Apple Silicon (.dmg)', sublabel: 'M1 – M4 芯片 · ARM64' },
      'macos-x64': { label: 'Mac Intel (.dmg)', sublabel: 'Intel 芯片 · x86_64' },
      'macos-universal': { label: 'Mac 通用版 (.dmg)', sublabel: 'Apple Silicon + Intel' },
      'windows-x64': { label: 'Windows x64 (.exe)', sublabel: '兼容 ARM64 转译运行' },
      'windows-arm64': { label: 'Windows ARM64 (.exe)', sublabel: '原生 ARM64 / 骁龙构建' },
      'harmonyos-pc-arm64': { label: '鸿蒙电脑版 (.hap)', sublabel: 'ARM64 原生桌面包' },
      'linux-x64-deb': { label: 'Linux x64 (.deb)', sublabel: 'Debian / Ubuntu amd64' },
      'linux-arm64-deb': { label: 'Linux ARM64 (.deb)', sublabel: 'Debian / Ubuntu aarch64' },
      'linux-x64-appimage': { label: 'Linux x64 (.AppImage)', sublabel: '通用免安装 x86_64 包' },
      'linux-arm64-appimage': { label: 'Linux ARM64 (.AppImage)', sublabel: '通用免安装 aarch64 包' },
      'ios-appstore': { label: 'App Store 官方商店', sublabel: 'iPhone 与 iPad 自适应分屏' },
      'ios-ipados-hd': { label: 'iPadOS 平板 HD 专版', sublabel: '支持台前调度、Pencil 与分屏工作台' },
      'ios-testflight': { label: 'TestFlight 抢先体验版', sublabel: 'iPhone 与 iPad 最新特性通道' },
      'ios-ipa': { label: '企业直装签名包 (.ipa)', sublabel: 'MDM / 企业内部签发 ARM64 包' },
      'android-arm64': { label: 'Android 手机直装包 (.apk)', sublabel: '主流手机 ARM64 原生高速构建' },
      'android-tablet-hd': { label: 'Android 平板 HD 专版 (.apk)', sublabel: 'Pad 大屏分栏 · 平行视界多窗口' },
      'android-playstore': { label: 'Google Play 商店', sublabel: '手机与平板自动静默更新' },
      'android-x64': { label: '全架构 / 模拟器包 (.apk)', sublabel: 'WSA、模拟器与 ChromeOS x86_64' },
      'harmonyos-mobile-arm64': { label: 'HarmonyOS NEXT 手机版 (.hap)', sublabel: '纯血鸿蒙手机 ARM64 构建' },
      'harmonyos-tablet-arm64': { label: 'HarmonyOS 平板 HD 版 (.hap)', sublabel: 'MatePad 自由多窗 / 平行视界' },
      'miniprogram-wechat': { label: '微信小程序', sublabel: '扫码或直达任务控制台' },
      'miniprogram-alipay': { label: '支付宝小程序', sublabel: '云端审批与进度同步' },
    },
    modalOsTabs: {
      harmonyos: '鸿蒙版',
      linux: 'Linux',
    },
    modalHarmony: {
      title: 'Birdcoder 鸿蒙电脑版与手机版',
      desc: '面向鸿蒙桌面端与 HarmonyOS NEXT 移动端原生打造，支持通行密钥审批与端云协同。',
      pcBtn: '下载鸿蒙电脑版 (.hap)',
      mobileBtn: '下载鸿蒙手机版 (.hap)',
    },
    modalLinux: {
      title: 'Birdcoder Linux 客户端',
      desc: '提供已签名的 .deb 与便携式 AppImage 安装包，完整覆盖 x64 与 ARM64 工作站。',
      storeNotice: '统信 UOS / 银河麒麟：请到系统应用商店下载。',
    },
    archSelectLabel: 'CPU 架构',
    archPillLabels: {
      arm64: 'ARM64 / Apple Silicon',
      x64: 'x64 (x86_64)',
      universal: '通用架构',
    },
    miniProgramQr: {
      directScanTitle: '手机扫码即可直接体验',
      wechatTab: '微信小程序',
      alipayTab: '支付宝小程序',
      wechatAppName: 'Birdcoder 微信小程序',
      alipayAppName: 'Birdcoder 支付宝小程序',
      wechatScanTip: '打开微信「扫一扫」直接进入工作台，免下载免安装。',
      alipayScanTip: '打开支付宝「扫一扫」实时查看进度、审阅 Diff 与审批合并。',
      instantBadge: '扫码即用',
      copyMpLink: '复制体验链接',
      copiedMpLink: '已复制链接',
    },
    comingSoon: {
      badgeLabel: '即将推出',
      shortTag: '即将推出',
      ctaTemplate: '{os} · 即将推出',
      panelTitleTemplate: '{os} 客户端正在适配中（Coming Soon）',
      panelDescTemplate:
        '{pkg} 安装包正在进行原生兼容性验证与代码签名。欢迎留下邮箱订阅发布通知，正式版上线后我们将第一时间推送安装包与校验信息。',
      roadmapNote: '发布状态：排期适配中 · 当前可先使用 CLI 或已上线桌面客户端',
      waitlistLabel: '接收上线通知的邮箱',
      waitlistPlaceholder: 'name@company.com',
      waitlistSubmitBtn: '订阅上线提醒',
      waitlistSuccessTitleTemplate: '已为 {email} 开启 {os} 上线提醒',
      waitlistSuccessDesc: '该平台安装包通过签名发布后，您将第一时间收到下载链接与 SHA-256 校验摘要。',
      waitlistAnotherBtn: '更换订阅邮箱',
      emptyEmailError: '请输入用于接收发布通知的邮箱地址。',
      invalidEmailError: '请输入有效的邮箱格式（如 name@company.com）。',
      availableAltHeading: '也可先体验已正式上线的平台',
      switchToCliBtn: '立即通过 CLI 安装',
    },
  },
  ja: {
    desktopHeading: 'デスクトップ',
    mobileHeading: 'モバイル',
    currentDeviceTag: '現在の端末',
    detectedPrefix: '自動検出',
    defaultCtaTemplate: '{os} ({arch}) 版をダウンロード',
    allPlatformsTriggerAria: 'OS・端末タイプ・CPU アーキテクチャを選択',
    archSubmenuTitle: 'CPU アーキテクチャを選択',
    selectArchHint: 'ブラウザ環境に合わせて自動選択',
    mobileSubmenuTitle: '端末とダウンロード方法',
    mobileSubmenuHint: 'スマホ・タブレット HD・ストア・QR に対応',
    channelSelectLabel: '入手方法と端末タイプ',
    deviceFormFilter: {
      all: 'すべて',
      phone: 'スマホ',
      tablet: 'タブレット HD',
    },
    deviceFormBadges: {
      all: 'スマホ / タブレット',
      phone: 'スマホ',
      tablet: 'タブレット HD',
    },
    scanToMobileTitle: 'スマホ・タブレットでスキャン',
    scanToMobileHint: 'カメラで QR コードを読み取ると、対応するストアやインストーラーが開きます。',
    toggleQrBtn: 'QR で開く',
    hideQrBtn: '一覧に戻る',
    copyInstallLinkBtn: 'リンクをコピー',
    copiedInstallLinkBtn: 'コピー済み',
    storeOpenBtn: 'ストア用リンク保存',
    apkDirectBtn: 'パッケージを取得',
    packageReadyText: '{pkg} の準備が完了しました。',
    shaLabel: 'SHA-256',
    saveReceiptBtn: 'チェックサムを保存',
    allOptionsBtn: 'CLI・IDE・全ビルド一覧',
    dismissToastAria: 'ダウンロード通知を閉じる',
    linuxStoreNote: 'UOS / Kylin OS：\nシステムアプリストアから入手してください',
    osRows: {
      macos: { rowLabel: 'Mac', shortName: 'macOS' },
      windows: { rowLabel: 'Windows x64 (ARM64 互換)', shortName: 'Windows' },
      harmonyos_pc: { rowLabel: 'HarmonyOS PC 版', shortName: 'HarmonyOS PC' },
      linux: { rowLabel: 'Linux', shortName: 'Linux' },
      ios: { rowLabel: 'iOS / iPadOS', shortName: 'iOS / iPadOS' },
      android: { rowLabel: 'Android スマホ・タブレット', shortName: 'Android' },
      harmonyos_mobile: { rowLabel: 'HarmonyOS スマホ・Pad', shortName: 'HarmonyOS' },
      miniprogram: { rowLabel: 'ミニプログラム', shortName: 'ミニプログラム' },
    },
    artifactLabels: {
      'macos-arm64': { label: 'Mac Apple Silicon (.dmg)', sublabel: 'M1 – M4 · ARM64' },
      'macos-x64': { label: 'Mac Intel (.dmg)', sublabel: 'Intel · x86_64' },
      'macos-universal': { label: 'Mac ユニバーサル (.dmg)', sublabel: 'Apple Silicon + Intel' },
      'windows-x64': { label: 'Windows x64 (.exe)', sublabel: 'ARM64 エミュレーション互換' },
      'windows-arm64': { label: 'Windows ARM64 (.exe)', sublabel: 'ネイティブ ARM64' },
      'harmonyos-pc-arm64': { label: 'HarmonyOS PC (.hap)', sublabel: 'ARM64 デスクトップ版' },
      'linux-x64-deb': { label: 'Linux x64 (.deb)', sublabel: 'Debian / Ubuntu amd64' },
      'linux-arm64-deb': { label: 'Linux ARM64 (.deb)', sublabel: 'Debian / Ubuntu aarch64' },
      'linux-x64-appimage': { label: 'Linux x64 (.AppImage)', sublabel: 'ポータブル x86_64' },
      'linux-arm64-appimage': { label: 'Linux ARM64 (.AppImage)', sublabel: 'ポータブル aarch64' },
      'ios-appstore': { label: 'App Store (iOS 17+)', sublabel: 'iPhone・iPad 最適化ストア版' },
      'ios-ipados-hd': { label: 'iPadOS タブレット HD (.ipa)', sublabel: 'ステージマネージャ・Split View 対応' },
      'ios-testflight': { label: 'TestFlight 先行テスト版', sublabel: 'iPhone・iPad ベータ配信' },
      'ios-ipa': { label: 'エンタープライズ配布 (.ipa)', sublabel: 'MDM / 署名済み ARM64' },
      'android-arm64': { label: 'Android スマホ APK (ARM64)', sublabel: '標準モバイル直インストール' },
      'android-tablet-hd': { label: 'Android タブレット HD (.apk)', sublabel: 'マルチウィンドウ対応タブレット版' },
      'android-playstore': { label: 'Google Play ストア', sublabel: 'スマホ・タブレット自動更新' },
      'android-x64': { label: 'Android 汎用 / x86_64 (.apk)', sublabel: 'エミュレータ・ChromeOS 向け' },
      'harmonyos-mobile-arm64': { label: 'HarmonyOS NEXT スマホ (.hap)', sublabel: 'ARM64 モバイル版' },
      'harmonyos-tablet-arm64': { label: 'HarmonyOS タブレット HD (.hap)', sublabel: 'MatePad マルチウィンドウ版' },
      'miniprogram-wechat': { label: 'WeChat ミニプログラム', sublabel: 'スキャンして即起動' },
      'miniprogram-alipay': { label: 'Alipay ミニプログラム', sublabel: 'クラウド承認連携' },
    },
    modalOsTabs: {
      harmonyos: 'HarmonyOS',
      linux: 'Linux',
    },
    modalHarmony: {
      title: 'Birdcoder HarmonyOS PC・モバイル版',
      desc: 'HarmonyOS PC と HarmonyOS NEXT 向けに署名されたネイティブパッケージです。',
      pcBtn: 'HarmonyOS PC (.hap) をダウンロード',
      mobileBtn: 'HarmonyOS モバイル (.hap) をダウンロード',
    },
    modalLinux: {
      title: 'Birdcoder for Linux',
      desc: 'x64 と ARM64 のワークステーション向けに署名済み .deb および AppImage を提供します。',
      storeNotice: 'UOS / Kylin OS はシステムアプリストアからダウンロードしてください。',
    },
    archSelectLabel: 'CPU アーキテクチャ',
    archPillLabels: {
      arm64: 'ARM64 / Apple Silicon',
      x64: 'x64 (x86_64)',
      universal: 'ユニバーサル',
    },
    miniProgramQr: {
      directScanTitle: 'スマホでスキャンして即体験',
      wechatTab: 'WeChat',
      alipayTab: 'Alipay',
      wechatAppName: 'Birdcoder · WeChat ミニアプリ',
      alipayAppName: 'Birdcoder · Alipay ミニアプリ',
      wechatScanTip: 'WeChat でスキャンするとダウンロード不要ですぐ起動します。',
      alipayScanTip: 'Alipay でスキャンしてクラウド状況確認・PR 承認を行えます。',
      instantBadge: '即スキャン起動',
      copyMpLink: '起動リンクをコピー',
      copiedMpLink: 'コピー済み',
    },
    comingSoon: {
      badgeLabel: '近日公開',
      shortTag: 'Coming Soon',
      ctaTemplate: '{os} 版 · 近日公開',
      panelTitleTemplate: '{os} 版クライアントは近日公開予定です',
      panelDescTemplate:
        '{pkg} は現在ネイティブ環境での互換性検証とコード署名を進めています。公開通知を登録すると、リリース直後に案内が届きます。',
      roadmapNote: '公開ステータス：最終検証中 · CLI および他プラットフォーム版はすぐ利用可能',
      waitlistLabel: 'リリース通知用メールアドレス',
      waitlistPlaceholder: 'you@company.com',
      waitlistSubmitBtn: '公開通知を登録',
      waitlistSuccessTitleTemplate: '{email} に {os} の公開通知を設定しました',
      waitlistSuccessDesc: '署名済みパッケージの公開と同時に、ダウンロードリンクと SHA-256 情報をお送りします。',
      waitlistAnotherBtn: 'メールアドレスを変更',
      emptyEmailError: '通知を受け取るメールアドレスを入力してください。',
      invalidEmailError: '有効なメールアドレス形式で入力してください。',
      availableAltHeading: '現在すぐにご利用いただけるプラットフォーム',
      switchToCliBtn: 'CLI で今すぐ導入',
    },
  },
  es: {
    desktopHeading: 'Escritorio',
    mobileHeading: 'Móvil',
    currentDeviceTag: 'Este dispositivo',
    detectedPrefix: 'Detectado',
    defaultCtaTemplate: 'Descargar para {os} ({arch})',
    allPlatformsTriggerAria: 'Elegir sistema operativo, dispositivo o arquitectura CPU',
    archSubmenuTitle: 'Elige arquitectura CPU',
    selectArchHint: 'Coincide con tu navegador',
    mobileSubmenuTitle: 'Dispositivo y canal de descarga',
    mobileSubmenuHint: 'Móvil, Tablet HD, tiendas y código QR',
    channelSelectLabel: 'Canal y formato de dispositivo',
    deviceFormFilter: {
      all: 'Todos',
      phone: 'Móvil',
      tablet: 'Tablet HD',
    },
    deviceFormBadges: {
      all: 'Móvil / Tablet',
      phone: 'Móvil',
      tablet: 'Tablet HD',
    },
    scanToMobileTitle: 'Escanea en Móvil o Tablet',
    scanToMobileHint: 'Apunta la cámara para abrir directamente este paquete o tienda en tu dispositivo.',
    toggleQrBtn: 'Código QR',
    hideQrBtn: 'Ver canales',
    copyInstallLinkBtn: 'Copiar enlace directo',
    copiedInstallLinkBtn: 'Copiado',
    storeOpenBtn: 'Guardar enlace de tienda',
    apkDirectBtn: 'Descargar paquete',
    packageReadyText: 'Listo: {pkg} preparado para instalar.',
    shaLabel: 'SHA-256',
    saveReceiptBtn: 'Guardar manifiesto SHA-256',
    allOptionsBtn: 'CLI, IDE y todas las builds',
    dismissToastAria: 'Cerrar notificación de descarga',
    linuxStoreNote: 'UOS / Kylin OS:\nDescárgalo desde la tienda del sistema',
    osRows: {
      macos: { rowLabel: 'Mac', shortName: 'macOS' },
      windows: { rowLabel: 'Windows x64 (compatible ARM64)', shortName: 'Windows' },
      harmonyos_pc: { rowLabel: 'HarmonyOS PC', shortName: 'HarmonyOS PC' },
      linux: { rowLabel: 'Linux', shortName: 'Linux' },
      ios: { rowLabel: 'iOS / iPadOS', shortName: 'iOS / iPadOS' },
      android: { rowLabel: 'Android Móvil y Tablet', shortName: 'Android' },
      harmonyos_mobile: { rowLabel: 'HarmonyOS Móvil / Pad', shortName: 'HarmonyOS' },
      miniprogram: { rowLabel: 'Mini Programa', shortName: 'Mini Programa' },
    },
    artifactLabels: {
      'macos-arm64': { label: 'Mac Apple Silicon (.dmg)', sublabel: 'M1 – M4 · ARM64' },
      'macos-x64': { label: 'Mac Intel (.dmg)', sublabel: 'Intel · x86_64' },
      'macos-universal': { label: 'Mac Universal (.dmg)', sublabel: 'Apple Silicon + Intel' },
      'windows-x64': { label: 'Windows x64 (.exe)', sublabel: 'Compatible con ARM64' },
      'windows-arm64': { label: 'Windows ARM64 (.exe)', sublabel: 'Nativo ARM64' },
      'harmonyos-pc-arm64': { label: 'HarmonyOS PC (.hap)', sublabel: 'Compilación ARM64' },
      'linux-x64-deb': { label: 'Linux x64 (.deb)', sublabel: 'Debian / Ubuntu amd64' },
      'linux-arm64-deb': { label: 'Linux ARM64 (.deb)', sublabel: 'Debian / Ubuntu aarch64' },
      'linux-x64-appimage': { label: 'Linux x64 (.AppImage)', sublabel: 'Portátil x86_64' },
      'linux-arm64-appimage': { label: 'Linux ARM64 (.AppImage)', sublabel: 'Portátil aarch64' },
      'ios-appstore': { label: 'App Store (iOS 17+)', sublabel: 'Tienda oficial · iPhone y iPad' },
      'ios-ipados-hd': { label: 'iPadOS Tablet HD (.ipa)', sublabel: 'Stage Manager, Pencil y pantalla dividida' },
      'ios-testflight': { label: 'TestFlight Beta', sublabel: 'Acceso anticipado · iPhone y iPad' },
      'ios-ipa': { label: 'Instalación directa (.ipa)', sublabel: 'MDM / Firmado ARM64' },
      'android-arm64': { label: 'Android Móvil APK (ARM64)', sublabel: 'Instalación directa móvil' },
      'android-tablet-hd': { label: 'Android Tablet HD (.apk)', sublabel: 'Espacio multipanel para Tablet' },
      'android-playstore': { label: 'Google Play Store', sublabel: 'Actualización automática · Móvil y Tablet' },
      'android-x64': { label: 'Android Universal / x86_64 (.apk)', sublabel: 'Emulador y ChromeOS' },
      'harmonyos-mobile-arm64': { label: 'HarmonyOS NEXT Móvil (.hap)', sublabel: 'Compilación móvil ARM64' },
      'harmonyos-tablet-arm64': { label: 'HarmonyOS Tablet HD (.hap)', sublabel: 'MatePad multipantalla ARM64' },
      'miniprogram-wechat': { label: 'Mini Programa WeChat', sublabel: 'Escanear o abrir' },
      'miniprogram-alipay': { label: 'Mini Programa Alipay', sublabel: 'Control remoto en nube' },
    },
    modalOsTabs: {
      harmonyos: 'HarmonyOS',
      linux: 'Linux',
    },
    modalHarmony: {
      title: 'Birdcoder para HarmonyOS PC y Móvil',
      desc: 'Compilaciones firmadas para escritorio HarmonyOS PC y dispositivos móviles HarmonyOS NEXT.',
      pcBtn: 'Descargar HarmonyOS PC (.hap)',
      mobileBtn: 'Descargar HarmonyOS Móvil (.hap)',
    },
    modalLinux: {
      title: 'Birdcoder para Linux',
      desc: 'Paquetes .deb firmados y AppImage portátiles para estaciones de trabajo x64 y ARM64.',
      storeNotice: 'En UOS / Kylin OS, descarga desde la tienda de aplicaciones del sistema.',
    },
    archSelectLabel: 'Arquitectura CPU',
    archPillLabels: {
      arm64: 'ARM64 / Apple Silicon',
      x64: 'x64 (x86_64)',
      universal: 'Universal',
    },
    miniProgramQr: {
      directScanTitle: 'Escanea con tu móvil',
      wechatTab: 'WeChat',
      alipayTab: 'Alipay',
      wechatAppName: 'Mini Programa WeChat',
      alipayAppName: 'Mini Programa Alipay',
      wechatScanTip: 'Abre WeChat y escanea para iniciar al instante sin instalar nada.',
      alipayScanTip: 'Abre Alipay y escanea para revisar diffs y aprobar cambios.',
      instantBadge: 'Acceso QR',
      copyMpLink: 'Copiar enlace',
      copiedMpLink: 'Enlace copiado',
    },
    comingSoon: {
      badgeLabel: 'Próximamente',
      shortTag: 'Coming Soon',
      ctaTemplate: '{os} · Próximamente',
      panelTitleTemplate: 'El cliente para {os} llegará pronto',
      panelDescTemplate:
        'El paquete {pkg} está en verificación final de compatibilidad y firma digital. Déjanos tu correo para avisarte en cuanto esté disponible.',
      roadmapNote: 'Estado: en preparación · CLI y plataformas activas ya disponibles',
      waitlistLabel: 'Correo para aviso de lanzamiento',
      waitlistPlaceholder: 'nombre@empresa.com',
      waitlistSubmitBtn: 'Avísame al lanzar',
      waitlistSuccessTitleTemplate: 'Suscripción confirmada para {email} ({os})',
      waitlistSuccessDesc: 'Recibirás el enlace de descarga firmado y su huella SHA-256 en cuanto se publique.',
      waitlistAnotherBtn: 'Cambiar correo',
      emptyEmailError: 'Introduce un correo electrónico para recibir el aviso.',
      invalidEmailError: 'Introduce un correo electrónico válido.',
      availableAltHeading: 'Plataformas ya disponibles',
      switchToCliBtn: 'Instalar vía CLI ahora',
    },
  },
};
