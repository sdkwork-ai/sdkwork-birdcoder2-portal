import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { DOWNLOAD_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  ACCENT_THEME_PRESETS,
  deriveBrandSlug,
  normalizeHexColor,
  OEM_PRESETS,
  OemLogoVariant,
  sanitizeCustomLogoUrl,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { ALL_PLATFORM_OS_IDS, PlatformOsId } from '@sdkwork/birdcoder2-portal-pc-core';
import { THEME_OPTIONS, ThemePreference } from '@sdkwork/birdcoder2-portal-pc-core';
import { BirdcoderMark } from '@sdkwork/birdcoder2-portal-pc-commons';

const MODAL_COPY = {
  'zh-CN': {
    title: '主题配色与 OEM 品牌配置',
    subtitle: '实时切换全局主题色系，并自定义 OEM 品牌名称、Logo 图标与 CLI/SDK 包名',
    closeAria: '关闭配置面板',
    presetsHeading: 'OEM 快捷方案',
    themeModeHeading: '外观模式',
    accentHeading: '主题配色（默认科技蓝）',
    customHexLabel: '自定义主题色',
    brandHeading: 'OEM 品牌名称与参数',
    brandNameLabel: '品牌名称',
    cliPackageLabel: 'CLI 安装包',
    sdkPackageLabel: 'SDK 包名',
    cliCommandLabel: 'CLI 命令',
    domainLabel: '官网域名',
    openPlatformLabel: '开放平台目标地址 (点击右上角「开放平台」跳转)',
    openPlatformHint: '支持站内路由（如 #/marketplace/api）或完整外部链接（https://...）',
    releaseHeading: '各平台下载可用性配置（Coming Soon 开关）',
    releaseSubtitle: '可将尚未完成适配或签名的系统设为「即将推出」，点击将进入发布通知等待列表',
    statusLive: '已上线',
    statusComingSoon: '即将推出',
    logoHeading: '品牌 Logo 与自定义图标',
    logoNames: {
      bird: '飞鸟默认',
      prism: '棱镜矩阵',
      cube: '云原生立方',
      terminal: '极客终端',
      spark: '星火算力',
      custom: '自定义图徽',
    } as Record<OemLogoVariant, string>,
    customLogoLabel: '自定义 Logo 图片 URL 或上传文件（PNG / SVG / WebP）',
    customLogoPlaceholder: 'https://example.com/logo.svg 或 /assets/logo.png',
    uploadBtn: '上传图标',
    uploadHint: '仅支持安全 HTTPS / 相对路径 / 图片上传',
    previewHeading: '实时品牌效果预览',
    copyJsonBtn: '复制 OEM 配置 JSON',
    copiedJson: '已复制配置',
    resetBtn: '恢复默认 (Birdcoder · 科技蓝)',
    doneBtn: '完成并应用',
  },
  en: {
    title: 'Theme Palette & OEM Brand Configurator',
    subtitle: 'Switch global accent palettes and white-label brand name, logo mark, and CLI/SDK identifiers live',
    closeAria: 'Close configurator',
    presetsHeading: 'OEM Presets',
    themeModeHeading: 'Appearance Mode',
    accentHeading: 'Theme Color (Tech Blue Default)',
    customHexLabel: 'Custom Hex',
    brandHeading: 'OEM Brand Identity & Packages',
    brandNameLabel: 'Brand Name',
    cliPackageLabel: 'CLI Package',
    sdkPackageLabel: 'SDK Package',
    cliCommandLabel: 'CLI Command',
    domainLabel: 'Website Domain',
    openPlatformLabel: 'Open Platform Destination (Top-Right CTA Target)',
    openPlatformHint: 'Accepts internal routes (e.g. #/marketplace/api) or HTTPS URLs',
    releaseHeading: 'Download Platform Availability (Coming Soon Config)',
    releaseSubtitle: 'Mark platforms still in development as Coming Soon to route users to the release waitlist instead of binary download',
    statusLive: 'Live',
    statusComingSoon: 'Coming Soon',
    logoHeading: 'Brand Logo & Custom Emblem',
    logoNames: {
      bird: 'Bird Default',
      prism: 'Prism Core',
      cube: 'Cloud Cube',
      terminal: 'Terminal Prompt',
      spark: 'Spark Node',
      custom: 'Custom Image',
    } as Record<OemLogoVariant, string>,
    customLogoLabel: 'Custom Logo Image URL or File Upload (PNG / SVG / WebP)',
    customLogoPlaceholder: 'https://example.com/logo.svg or /assets/logo.png',
    uploadBtn: 'Upload Logo',
    uploadHint: 'Supports HTTPS, local asset paths, or image upload',
    previewHeading: 'Live White-Label Preview',
    copyJsonBtn: 'Copy OEM JSON',
    copiedJson: 'Copied JSON',
    resetBtn: 'Reset Default (Birdcoder · Tech Blue)',
    doneBtn: 'Done',
  },
  ja: {
    title: 'テーマカラー & OEM ブランド設定',
    subtitle: 'グローバル配色と OEM ブランド名・ロゴ・CLI/SDK 名をリアルタイムで切り替えられます',
    closeAria: '設定パネルを閉じる',
    presetsHeading: 'OEM プリセット',
    themeModeHeading: '外観モード',
    accentHeading: 'テーマカラー（標準：テックブルー）',
    customHexLabel: 'カスタム HEX',
    brandHeading: 'OEM ブランド・パッケージ設定',
    brandNameLabel: 'ブランド名',
    cliPackageLabel: 'CLI パッケージ',
    sdkPackageLabel: 'SDK パッケージ',
    cliCommandLabel: 'CLI コマンド',
    domainLabel: 'ドメイン',
    openPlatformLabel: 'オープンプラットフォーム遷移先 URL',
    openPlatformHint: 'アプリ内ルート (#/marketplace/api) または https:// URL を指定可能',
    releaseHeading: 'プラットフォーム別 配信ステータス設定（Coming Soon）',
    releaseSubtitle: '開発中の OS を「近日公開」に切り替えると、ダウンロードの代わりに公開通知フォームが表示されます',
    statusLive: '公開中',
    statusComingSoon: '近日公開',
    logoHeading: 'ロゴアイコン選択',
    logoNames: {
      bird: '標準アイコン',
      prism: 'プリズム',
      cube: 'キューブ',
      terminal: 'ターミナル',
      spark: 'スパーク',
      custom: 'カスタム画像',
    } as Record<OemLogoVariant, string>,
    customLogoLabel: 'カスタムロゴ URL または画像アップロード',
    customLogoPlaceholder: 'https://example.com/logo.svg',
    uploadBtn: '画像アップロード',
    uploadHint: 'HTTPS・ローカルパス・画像ファイルに対応',
    previewHeading: 'ライブプレビュー',
    copyJsonBtn: 'OEM JSON をコピー',
    copiedJson: 'コピー完了',
    resetBtn: '初期値に戻す (Birdcoder)',
    doneBtn: '完了',
  },
  es: {
    title: 'Tema de Color y Configuración OEM',
    subtitle: 'Cambia la paleta global y personaliza marca, logotipo y paquetes CLI/SDK en tiempo real',
    closeAria: 'Cerrar configurador',
    presetsHeading: 'Plantillas OEM',
    themeModeHeading: 'Apariencia',
    accentHeading: 'Color Principal (Azul Tech por defecto)',
    customHexLabel: 'HEX personalizado',
    brandHeading: 'Identidad OEM y Paquetes',
    brandNameLabel: 'Nombre de Marca',
    cliPackageLabel: 'Paquete CLI',
    sdkPackageLabel: 'Paquete SDK',
    cliCommandLabel: 'Comando CLI',
    domainLabel: 'Dominio Web',
    openPlatformLabel: 'Destino de Plataforma Abierta (Botón superior derecho)',
    openPlatformHint: 'Admite rutas internas (#/marketplace/api) o URLs HTTPS externas',
    releaseHeading: 'Disponibilidad de Plataformas (Configuración Coming Soon)',
    releaseSubtitle: 'Marca los sistemas operativos en desarrollo como Próximamente para mostrar lista de espera',
    statusLive: 'Disponible',
    statusComingSoon: 'Próximamente',
    logoHeading: 'Logotipo de Marca',
    logoNames: {
      bird: 'Ave por defecto',
      prism: 'Prisma',
      cube: 'Cubo Cloud',
      terminal: 'Terminal',
      spark: 'Chispa',
      custom: 'Imagen propia',
    } as Record<OemLogoVariant, string>,
    customLogoLabel: 'URL de logotipo propio o subir archivo (PNG / SVG / WebP)',
    customLogoPlaceholder: 'https://example.com/logo.svg',
    uploadBtn: 'Subir Logo',
    uploadHint: 'Soporta HTTPS, rutas relativas o archivo de imagen',
    previewHeading: 'Vista Previa en Vivo',
    copyJsonBtn: 'Copiar JSON OEM',
    copiedJson: 'JSON Copiado',
    resetBtn: 'Restaurar (Birdcoder · Azul Tech)',
    doneBtn: 'Listo',
  },
};

const THEME_ICONS: Record<ThemePreference, React.ReactNode> = {
  light: <Sun className="w-3.5 h-3.5" />,
  dark: <Moon className="w-3.5 h-3.5" />,
  system: <Monitor className="w-3.5 h-3.5" />,
};

const BUILTIN_LOGO_VARIANTS: Exclude<OemLogoVariant, 'custom'>[] = [
  'bird',
  'prism',
  'cube',
  'terminal',
  'spark',
];

export function OemConfiguratorModal() {
  const {
    locale,
    t,
    themePreference,
    setThemePreference,
    accentTheme,
    setAccentTheme,
    customAccentHex,
    setCustomAccentHex,
    accentPalette,
    oemConfig,
    setOemConfig,
    resetOemAndTheme,
    oemModalOpen,
    setOemModalOpen,
  } = usePreferences();

  const copy = MODAL_COPY[locale];
  const dlOsRows = DOWNLOAD_TRANSLATIONS[locale].osRows;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [hexDraft, setHexDraft] = useState(customAccentHex);
  const [copiedJson, setCopiedJson] = useState(false);

  const toggleComingSoonPlatform = (osId: PlatformOsId) => {
    setOemConfig((prev) => {
      const exists = prev.comingSoonPlatforms.includes(osId);
      const nextList = exists
        ? prev.comingSoonPlatforms.filter((id) => id !== osId)
        : [...prev.comingSoonPlatforms, osId];
      return {
        ...prev,
        comingSoonPlatforms: nextList,
      };
    });
  };

  useEffect(() => {
    setHexDraft(customAccentHex);
  }, [customAccentHex]);

  useEffect(() => {
    if (!oemModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOemModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [oemModalOpen, setOemModalOpen]);

  if (!oemModalOpen) return null;

  const handleBrandNameChange = (value: string) => {
    const trimmed = value;
    const prevAutoSlug = deriveBrandSlug(oemConfig.brandName);
    const nextSlug = deriveBrandSlug(trimmed || 'Birdcoder');
    const wasAutoCli =
      oemConfig.cliPackage === `@${prevAutoSlug}/cli` || oemConfig.cliPackage === '@birdcoder/cli';
    const wasAutoSdk =
      oemConfig.sdkPackage === `@${prevAutoSlug}/sdk` || oemConfig.sdkPackage === '@birdcoder/sdk';
    const wasAutoCmd =
      oemConfig.cliCommand === prevAutoSlug || oemConfig.cliCommand === 'birdcoder';
    const wasAutoDomain =
      oemConfig.websiteDomain === `${prevAutoSlug}.dev` ||
      oemConfig.websiteDomain === 'birdcoder.dev';

    const isBirdcoder = trimmed.trim() === 'Birdcoder';
    setOemConfig((prev) => ({
      ...prev,
      brandName: trimmed,
      cliPackage: wasAutoCli ? (isBirdcoder ? '@birdcoder/cli' : `@${nextSlug}/cli`) : prev.cliPackage,
      sdkPackage: wasAutoSdk ? (isBirdcoder ? '@birdcoder/sdk' : `@${nextSlug}/sdk`) : prev.sdkPackage,
      cliCommand: wasAutoCmd ? (isBirdcoder ? 'birdcoder' : nextSlug) : prev.cliCommand,
      websiteDomain: wasAutoDomain
        ? isBirdcoder
          ? 'birdcoder.dev'
          : `${nextSlug}.dev`
        : prev.websiteDomain,
    }));
  };

  const handleUploadLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safe = sanitizeCustomLogoUrl(reader.result);
        if (safe) {
          setOemConfig((prev) => ({
            ...prev,
            logoVariant: 'custom',
            customLogoUrl: safe,
          }));
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopyJson = async () => {
    const payload = JSON.stringify(
      {
        accentTheme,
        customAccentHex: accentTheme === 'custom' ? customAccentHex : undefined,
        ...oemConfig,
      },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // Clipboard fallback
    }
    setCopiedJson(true);
    window.setTimeout(() => setCopiedJson(false), 1800);
  };

  return (
    <div
      data-testid="oem-configurator-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oem-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOemModalOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B18]/65 dark:bg-[#020611]/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#0D1A30] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_32px_90px_-20px_rgba(2,6,17,0.58)] dark:shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#F3F7FF] dark:bg-[#122241] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: accentPalette.primary }}
            >
              <Palette className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="oem-modal-title"
                className="text-base font-semibold text-[#0B1B36] dark:text-white truncate"
              >
                {copy.title}
              </h2>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] truncate">
                {copy.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOemModalOpen(false)}
            aria-label={copy.closeAria}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#4B6488] hover:text-[#0B1B36] bg-white hover:bg-[#E4EEFE] dark:bg-[#172B52] dark:text-[#93ACD3] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto codex-scroll">
          {/* Live Brand Preview Banner */}
          <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#122241] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-[#2563EB] dark:text-[#38BDF8] ${
                  oemConfig.logoVariant === 'bird' ? '' : 'bg-white dark:bg-[#0D1A33]'
                }`}
              >
                <BirdcoderMark
                  className={oemConfig.logoVariant === 'bird' ? 'w-11 h-11' : 'w-6 h-6'}
                  variant={oemConfig.logoVariant}
                  customUrl={oemConfig.customLogoUrl}
                  alt={oemConfig.brandName}
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.previewHeading}
                </p>
                <p className="text-base font-semibold text-[#0B1B36] dark:text-white truncate">
                  {oemConfig.brandName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-full bg-white dark:bg-[#0D1A33] text-[#0B1B36] dark:text-[#CFE1FF]">
                $ npm i -g {oemConfig.cliPackage}
              </span>
              <span
                className="px-3 py-1.5 rounded-full text-white font-sans font-medium"
                style={{ backgroundColor: accentPalette.primary }}
              >
                {oemConfig.websiteDomain}
              </span>
            </div>
          </div>

          {/* 1. Theme Accent Color & Appearance Mode */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-2.5">
              <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                {copy.accentHeading}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_THEME_PRESETS.map((preset) => {
                  const active = accentTheme === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`oem-accent-${preset.id}`}
                      onClick={() => setAccentTheme(preset.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0B1B36] text-white dark:bg-white dark:text-[#0B1B36]'
                          : 'bg-[#F3F7FF] hover:bg-[#E4EEFE] text-[#0B1B36] dark:bg-[#142647] dark:hover:bg-[#1B335E] dark:text-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: preset.swatchHex }}
                      />
                      <span>{preset.labels[locale]}</span>
                      {active && <Check className="w-3 h-3 shrink-0" />}
                    </button>
                  );
                })}

                {/* Custom Hex Picker */}
                <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#F3F7FF] dark:bg-[#142647]">
                  <input
                    type="color"
                    aria-label={copy.customHexLabel}
                    value={normalizeHexColor(hexDraft)}
                    onChange={(e) => {
                      const next = e.target.value.toUpperCase();
                      setHexDraft(next);
                      setCustomAccentHex(next);
                      setAccentTheme('custom');
                    }}
                    className="w-6 h-6 rounded-md bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={hexDraft}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHexDraft(val);
                      if (/^#?[0-9a-fA-F]{6}$/.test(val.trim())) {
                        setCustomAccentHex(val);
                        setAccentTheme('custom');
                      }
                    }}
                    aria-label={copy.customHexLabel}
                    className="w-[74px] bg-transparent text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                {copy.themeModeHeading}
              </p>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3F7FF] dark:bg-[#142647]">
                {THEME_OPTIONS.map((mode) => {
                  const active = themePreference === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setThemePreference(mode)}
                      className={`inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                      }`}
                    >
                      {THEME_ICONS[mode]}
                      <span>{t.preferences.themeNames[mode]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Quick OEM Presets */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#0B1B36] dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{copy.presetsHeading}</span>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {OEM_PRESETS.map((preset) => {
                const isActive =
                  oemConfig.brandName === preset.config.brandName &&
                  accentTheme === preset.accentTheme;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`oem-preset-${preset.id}`}
                    onClick={() => {
                      setOemConfig(preset.config);
                      setAccentTheme(preset.accentTheme);
                    }}
                    className={`px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F3F7FF] hover:bg-[#E4EEFE] text-[#0B1B36] dark:bg-[#142647] dark:hover:bg-[#1B335E] dark:text-white'
                    }`}
                  >
                    <p className="truncate font-semibold">{preset.labels[locale]}</p>
                    <p
                      className={`text-[10.5px] font-mono truncate mt-0.5 ${
                        isActive ? 'text-white/80' : 'text-[#4B6488] dark:text-[#93ACD3]'
                      }`}
                    >
                      {preset.config.cliPackage}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Custom Brand Name & Package Fields */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
              {copy.brandHeading}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.brandNameLabel}
                </span>
                <input
                  type="text"
                  data-testid="oem-brand-name-input"
                  value={oemConfig.brandName}
                  onChange={(e) => handleBrandNameChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-medium text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.cliPackageLabel}
                </span>
                <input
                  type="text"
                  value={oemConfig.cliPackage}
                  onChange={(e) =>
                    setOemConfig((prev) => ({ ...prev, cliPackage: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.sdkPackageLabel}
                </span>
                <input
                  type="text"
                  value={oemConfig.sdkPackage}
                  onChange={(e) =>
                    setOemConfig((prev) => ({ ...prev, sdkPackage: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.cliCommandLabel}
                </span>
                <input
                  type="text"
                  value={oemConfig.cliCommand}
                  onChange={(e) =>
                    setOemConfig((prev) => ({ ...prev, cliCommand: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <label className="block space-y-1 sm:col-span-2 lg:col-span-2">
                <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.domainLabel}
                </span>
                <input
                  type="text"
                  value={oemConfig.websiteDomain}
                  onChange={(e) =>
                    setOemConfig((prev) => ({ ...prev, websiteDomain: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                    {copy.openPlatformLabel}
                  </span>
                  <input
                    type="text"
                    data-testid="oem-open-platform-input"
                    value={oemConfig.openPlatformUrl}
                    onChange={(e) =>
                      setOemConfig((prev) => ({ ...prev, openPlatformUrl: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                  />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10.5px] text-[#4B6488] dark:text-[#93ACD3]">
                    {copy.openPlatformHint}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      '#/marketplace/api',
                      '#/developers/api-reference',
                      `https://open.${oemConfig.websiteDomain}`,
                    ].map((presetUrl) => (
                      <button
                        key={presetUrl}
                        type="button"
                        onClick={() =>
                          setOemConfig((prev) => ({ ...prev, openPlatformUrl: presetUrl }))
                        }
                        className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono transition-colors cursor-pointer ${
                          oemConfig.openPlatformUrl === presetUrl
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#EEF4FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {presetUrl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3B. Download Platform Availability (Coming Soon Config) */}
          <div className="space-y-2.5">
            <div>
              <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
                {copy.releaseHeading}
              </p>
              <p className="text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                {copy.releaseSubtitle}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ALL_PLATFORM_OS_IDS.map((osId) => {
                const isComingSoon = oemConfig.comingSoonPlatforms.includes(osId);
                return (
                  <button
                    key={osId}
                    type="button"
                    data-testid={`oem-coming-soon-toggle-${osId}`}
                    aria-pressed={isComingSoon}
                    onClick={() => toggleComingSoonPlatform(osId)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      isComingSoon
                        ? 'bg-[#FFFBEB] dark:bg-[#1D243B] border border-[#F59E0B]/35 dark:border-[#FBBF24]/30 text-[#0B1B36] dark:text-white'
                        : 'bg-[#F3F7FF] hover:bg-[#E4EEFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white'
                    }`}
                  >
                    <span className="font-medium truncate">{dlOsRows[osId].shortName}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10.5px] font-medium shrink-0 ${
                        isComingSoon
                          ? 'text-[#B45309] dark:text-[#FBBF24]'
                          : 'text-[#1D4ED8] dark:text-[#38BDF8]'
                      }`}
                    >
                      {isComingSoon ? (
                        <Clock className="w-3 h-3 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      )}
                      <span>{isComingSoon ? copy.statusComingSoon : copy.statusLive}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Logo Emblem Picker + Custom Upload/URL */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#0B1B36] dark:text-white">
              {copy.logoHeading}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {BUILTIN_LOGO_VARIANTS.map((variant) => {
                const active = oemConfig.logoVariant === variant;
                return (
                  <button
                    key={variant}
                    type="button"
                    data-testid={`oem-logo-${variant}`}
                    onClick={() =>
                      setOemConfig((prev) => ({
                        ...prev,
                        logoVariant: variant,
                      }))
                    }
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F3F7FF] hover:bg-[#E4EEFE] text-[#0B1B36] dark:bg-[#142647] dark:hover:bg-[#1B335E] dark:text-white'
                    }`}
                  >
                    <BirdcoderMark
                      className="w-6 h-6"
                      variant={variant}
                      alt={copy.logoNames[variant]}
                    />
                    <span className="text-[11px] truncate max-w-full">
                      {copy.logoNames[variant]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex-1 space-y-1">
                <label
                  htmlFor="oem-custom-logo-url"
                  className="block text-[11px] text-[#4B6488] dark:text-[#93ACD3]"
                >
                  {copy.customLogoLabel}
                </label>
                <input
                  id="oem-custom-logo-url"
                  type="text"
                  value={oemConfig.customLogoUrl}
                  onChange={(e) => {
                    const nextUrl = e.target.value;
                    const safe = sanitizeCustomLogoUrl(nextUrl);
                    setOemConfig((prev) => ({
                      ...prev,
                      customLogoUrl: nextUrl,
                      logoVariant: safe ? 'custom' : prev.logoVariant === 'custom' ? 'bird' : prev.logoVariant,
                    }));
                  }}
                  placeholder={copy.customLogoPlaceholder}
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F7FF] dark:bg-[#142647] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </div>

              <div className="sm:pt-5 flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleUploadLogoFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#EFF5FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1C3666] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{copy.uploadBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#F3F7FF] dark:bg-[#122241] border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="oem-reset-btn"
              onClick={resetOemAndTheme}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white hover:bg-[#E4EEFE] dark:bg-[#172D56] dark:hover:bg-[#1E3B70] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.resetBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white hover:bg-[#E4EEFE] dark:bg-[#172D56] dark:hover:bg-[#1E3B70] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedJson ? (
                <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedJson ? copy.copiedJson : copy.copyJsonBtn}</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="oem-apply-btn"
            onClick={() => setOemModalOpen(false)}
            className="inline-flex items-center justify-center px-5 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {copy.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
