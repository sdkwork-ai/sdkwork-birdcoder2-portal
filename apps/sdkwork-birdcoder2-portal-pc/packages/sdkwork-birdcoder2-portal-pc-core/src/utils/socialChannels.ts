import { PROVIDER_BASE_URLS } from "../generated/providerBaseUrls.generated.ts";
import { OemConfig } from './oem';
import { SupportedLocale } from './preferences';

export type SocialRegion = 'cn' | 'global';

export type SocialChannelId =
  | 'wechat-oa'
  | 'wechat-group'
  | 'douyin'
  | 'bilibili'
  | 'x'
  | 'facebook'
  | 'discord'
  | 'github';

export interface SocialChannelCopy {
  name: string;
  badge: string;
  qrCaption: string;
}

export interface SocialChannelDefinition {
  id: SocialChannelId;
  region: SocialRegion;
  handle: string;
  qrUrl: string;
  externalUrl?: string;
  accentColor: string;
  labels: Record<SupportedLocale, SocialChannelCopy>;
}

export interface SocialSectionCopy {
  heading: string;
  subhead: string;
  regionSwitchAria: string;
  regions: Record<SocialRegion, string>;
  scanHint: string;
  qrAriaSuffix: string;
  copyLabel: string;
  copiedLabel: string;
  visitLabel: string;
  channelListAria: string;
}

export const SOCIAL_SECTION_COPY: Record<SupportedLocale, SocialSectionCopy> = {
  en: {
    heading: 'Community & Social Channels',
    subhead: 'Follow release updates, engineering deep dives, or join our builder groups.',
    regionSwitchAria: 'Select social media region edition',
    regions: {
      cn: 'China Mainland',
      global: 'Global Edition',
    },
    scanHint: 'Scan QR to follow or join',
    qrAriaSuffix: 'QR Code',
    copyLabel: 'Copy ID',
    copiedLabel: 'Copied',
    visitLabel: 'Open',
    channelListAria: 'Social media channels',
  },
  'zh-CN': {
    heading: '官方社交媒体与开发者社群',
    subhead: '扫码关注官方账号或加入技术交流群，及时获取版本发布与工程实战分享。',
    regionSwitchAria: '切换社交媒体区域版本',
    regions: {
      cn: '中国大陆版',
      global: '海外国际版',
    },
    scanHint: '微信 / 浏览器扫码直达',
    qrAriaSuffix: '二维码',
    copyLabel: '复制账号',
    copiedLabel: '已复制',
    visitLabel: '前往主页',
    channelListAria: '社交媒体渠道列表',
  },
  ja: {
    heading: 'コミュニティ＆公式SNS',
    subhead: 'QRコードをスキャンして最新情報や開発者グループに参加できます。',
    regionSwitchAria: 'SNS地域エディションの切り替え',
    regions: {
      cn: '中国本土版',
      global: 'グローバル版',
    },
    scanHint: 'QRコードをスキャンしてフォロー',
    qrAriaSuffix: 'QRコード',
    copyLabel: 'IDをコピー',
    copiedLabel: 'コピー済み',
    visitLabel: '開く',
    channelListAria: '公式SNSチャンネル',
  },
  es: {
    heading: 'Comunidad y redes sociales',
    subhead: 'Escanea el código QR para seguir novedades o unirte a grupos técnicos.',
    regionSwitchAria: 'Seleccionar edición regional de redes sociales',
    regions: {
      cn: 'China continental',
      global: 'Edición global',
    },
    scanHint: 'Escanea el QR para seguir o unirte',
    qrAriaSuffix: 'Código QR',
    copyLabel: 'Copiar ID',
    copiedLabel: 'Copiado',
    visitLabel: 'Abrir',
    channelListAria: 'Canales de redes sociales',
  },
};

export function getDefaultSocialRegion(locale: SupportedLocale): SocialRegion {
  return locale === 'zh-CN' ? 'cn' : 'global';
}

export function getSocialChannels(
  region: SocialRegion,
  oem: OemConfig,
  locale: SupportedLocale = 'en',
): SocialChannelDefinition[] {
  const brand = oem.brandName || 'Birdcoder';
  const slug = (oem.cliCommand || 'birdcoder').toLowerCase().replace(/[^a-z0-9-]/g, '') || 'birdcoder';
  const domain = oem.websiteDomain || 'birdcoder.dev';

  const cnChannels: SocialChannelDefinition[] = [
    {
      id: 'wechat-oa',
      region: 'cn',
      handle:
        locale === 'zh-CN'
          ? `${brand}官方公众号`
          : locale === 'ja'
          ? `${brand} 公式WeChat`
          : locale === 'es'
          ? `${brand} WeChat Oficial`
          : `${brand} Official WeChat`,
      qrUrl: `https://${domain}/social/wechat-official?brand=${encodeURIComponent(slug)}`,
      accentColor: '#07C160',
      labels: {
        en: {
          name: 'WeChat Official',
          badge: 'Updates',
          qrCaption: `Follow ${brand} Official Account for release notes & engineering guides`,
        },
        'zh-CN': {
          name: '微信公众号',
          badge: '扫码关注',
          qrCaption: `微信扫码关注「${brand}」公众号，获取产品更新与技术专栏`,
        },
        ja: {
          name: 'WeChat公式',
          badge: '公式配信',
          qrCaption: `WeChatで${brand}公式アカウントをフォロー`,
        },
        es: {
          name: 'WeChat Oficial',
          badge: 'Novedades',
          qrCaption: `Sigue la cuenta oficial de ${brand} en WeChat`,
        },
      },
    },
    {
      id: 'wechat-group',
      region: 'cn',
      handle:
        locale === 'zh-CN'
          ? `${brand}开发者交流群`
          : locale === 'ja'
          ? `${brand} 開発者コミュニティ`
          : locale === 'es'
          ? `Grupo Dev ${brand}`
          : `${brand} Developer Group`,
      qrUrl: `https://${domain}/social/wechat-group?brand=${encodeURIComponent(slug)}`,
      accentColor: '#16A34A',
      labels: {
        en: {
          name: 'WeChat Group',
          badge: 'Join Group',
          qrCaption: `Scan to join the ${brand} engineers & multi-agent discussion group`,
        },
        'zh-CN': {
          name: '微信交流群',
          badge: '扫码加群',
          qrCaption: `扫码加入 ${brand} 开发者交流群，直连核心工程师答疑`,
        },
        ja: {
          name: 'WeChatグループ',
          badge: '開発者群',
          qrCaption: `${brand}開発者コミュニティグループに参加`,
        },
        es: {
          name: 'Grupo WeChat',
          badge: 'Unirse',
          qrCaption: `Escanea para unirte al grupo técnico de ${brand}`,
        },
      },
    },
    {
      id: 'douyin',
      region: 'cn',
      handle: `@${slug}_dev`,
      qrUrl: `https://${domain}/social/douyin?account=${encodeURIComponent(slug)}`,
      externalUrl: `https://www.douyin.com/search/${encodeURIComponent(brand)}`,
      accentColor: '#111827',
      labels: {
        en: {
          name: 'Douyin',
          badge: 'Short Video',
          qrCaption: `Scan with Douyin to watch ${brand} coding workflows & live demos`,
        },
        'zh-CN': {
          name: '抖音官方号',
          badge: '视频号',
          qrCaption: `打开抖音扫码关注 @${slug}_dev，看多 Agent 编程实战演示`,
        },
        ja: {
          name: 'Douyin公式',
          badge: '動画配信',
          qrCaption: `Douyinで${brand}の開発デモ動画を視聴`,
        },
        es: {
          name: 'Douyin Oficial',
          badge: 'Videos',
          qrCaption: `Escanea con Douyin para ver demos de ${brand}`,
        },
      },
    },
    {
      id: 'bilibili',
      region: 'cn',
      handle:
        locale === 'zh-CN'
          ? `@${brand}开发者频道`
          : `@${slug}_bilibili`,
      qrUrl: `https://${domain}/social/bilibili?account=${encodeURIComponent(slug)}`,
      externalUrl: `https://search.bilibili.com/all?keyword=${encodeURIComponent(brand)}`,
      accentColor: '#00A1D6',
      labels: {
        en: {
          name: 'Bilibili',
          badge: 'Tech Talks',
          qrCaption: `Scan with Bilibili for architecture deep dives & CLI tutorials`,
        },
        'zh-CN': {
          name: 'Bilibili',
          badge: '技术专栏',
          qrCaption: `B站扫码关注 ${brand}，观看架构拆解与开源 CLI 教程`,
        },
        ja: {
          name: 'Bilibili',
          badge: '技術動画',
          qrCaption: `Bilibiliで${brand}の技術解説とチュートリアルを視聴`,
        },
        es: {
          name: 'Bilibili',
          badge: 'Tutoriales',
          qrCaption: `Escanea con Bilibili para ver tutoriales de ${brand}`,
        },
      },
    },
  ];

  const globalChannels: SocialChannelDefinition[] = [
    {
      id: 'x',
      region: 'global',
      handle: `@${slug}_dev`,
      qrUrl: `${PROVIDER_BASE_URLS.X_PROFILE_BASE}/${slug}_dev`,
      externalUrl: `${PROVIDER_BASE_URLS.X_PROFILE_BASE}/${slug}_dev`,
      accentColor: '#0F172A',
      labels: {
        en: {
          name: 'X (Twitter)',
          badge: 'Follow',
          qrCaption: `Scan QR or visit X to follow @${slug}_dev release announcements`,
        },
        'zh-CN': {
          name: 'X (Twitter)',
          badge: '海外动态',
          qrCaption: `扫码关注 X 官方账号 @${slug}_dev，同步海外版本发布与基准动态`,
        },
        ja: {
          name: 'X (Twitter)',
          badge: '公式X',
          qrCaption: `QRをスキャンして @${slug}_dev の最新リリースをフォロー`,
        },
        es: {
          name: 'X (Twitter)',
          badge: 'Seguir',
          qrCaption: `Escanea o visita X para seguir las novedades de @${slug}_dev`,
        },
      },
    },
    {
      id: 'facebook',
      region: 'global',
      handle: `fb.com/${slug}`,
      qrUrl: `${PROVIDER_BASE_URLS.FACEBOOK_PROFILE_BASE}/${slug}`,
      externalUrl: `${PROVIDER_BASE_URLS.FACEBOOK_PROFILE_BASE}/${slug}`,
      accentColor: '#1877F2',
      labels: {
        en: {
          name: 'Facebook',
          badge: 'Page',
          qrCaption: `Follow ${brand} on Facebook for global events and showcase stories`,
        },
        'zh-CN': {
          name: 'Facebook',
          badge: '全球主页',
          qrCaption: `扫码关注 ${brand} Facebook 官方主页，了解全球活动与案例`,
        },
        ja: {
          name: 'Facebook',
          badge: '公式ページ',
          qrCaption: `Facebookで${brand}公式ページとイベント情報をチェック`,
        },
        es: {
          name: 'Facebook',
          badge: 'Página',
          qrCaption: `Sigue a ${brand} en Facebook para eventos y casos globales`,
        },
      },
    },
    {
      id: 'discord',
      region: 'global',
      handle: `discord.gg/${slug}`,
      qrUrl: `https://discord.gg/${slug}`,
      externalUrl: `https://discord.gg/${slug}`,
      accentColor: '#5865F2',
      labels: {
        en: {
          name: 'Discord',
          badge: 'Join Chat',
          qrCaption: `Scan to join global ${brand} Discord channels & contributor rooms`,
        },
        'zh-CN': {
          name: 'Discord 社区',
          badge: '海外加群',
          qrCaption: `扫码加入 ${brand} 全球 Discord 社区，与海外开发者实时交流`,
        },
        ja: {
          name: 'Discord',
          badge: 'コミュニティ',
          qrCaption: `${brand}グローバルDiscordコミュニティに参加`,
        },
        es: {
          name: 'Discord',
          badge: 'Comunidad',
          qrCaption: `Escanea para unirte al servidor Discord de ${brand}`,
        },
      },
    },
    {
      id: 'github',
      region: 'global',
      handle: `github.com/${slug}`,
      qrUrl: `https://github.com/${slug}`,
      externalUrl: `https://github.com/${slug}`,
      accentColor: '#1F2937',
      labels: {
        en: {
          name: 'GitHub',
          badge: 'Open Source',
          qrCaption: `Explore ${brand} open-source CLI, SDKs, and issue discussions`,
        },
        'zh-CN': {
          name: 'GitHub',
          badge: '开源仓库',
          qrCaption: `扫码访问 ${brand} GitHub 开源仓库、CLI 源码与 Issue 讨论`,
        },
        ja: {
          name: 'GitHub',
          badge: 'オープンソース',
          qrCaption: `${brand}のOSSリポジトリ、CLI、Issueを閲覧`,
        },
        es: {
          name: 'GitHub',
          badge: 'Código abierto',
          qrCaption: `Explora los repositorios CLI y SDK de ${brand} en GitHub`,
        },
      },
    },
  ];

  return region === 'cn' ? cnChannels : globalChannels;
}
