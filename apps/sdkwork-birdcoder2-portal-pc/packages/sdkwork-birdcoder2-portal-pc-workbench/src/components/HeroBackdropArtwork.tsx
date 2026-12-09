import React, { useState } from 'react';
import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export type ModelCategory = 'all' | 'global' | 'domestic';

export interface ModelProviderItem {
  id: string;
  category: Exclude<ModelCategory, 'all'>;
  zhLabel: string;
  intlLabel: string;
  ideModelLabel: string;
  zhSummary: string;
  intlSummary: string;
  jaSummary: string;
  esSummary: string;
}

export const MODEL_ECOSYSTEM_PROVIDERS: ModelProviderItem[] = [
  {
    id: 'openai',
    category: 'global',
    zhLabel: 'OpenAI',
    intlLabel: 'OpenAI',
    ideModelLabel: 'OpenAI: GPT-5 · o3 Reasoning',
    zhSummary: 'GPT-5 · GPT-4.1 · o3 · o4-mini（支持 Responses / Chat API 与自定义 Base URL）',
    intlSummary: 'GPT-5 · GPT-4.1 · o3 · o4-mini (Responses API & custom endpoint routing)',
    jaSummary: 'GPT-5 · GPT-4.1 · o3 · o4-mini（Responses API・カスタムエンドポイント対応）',
    esSummary: 'GPT-5 · GPT-4.1 · o3 · o4-mini (Responses API y endpoints propios)',
  },
  {
    id: 'claude',
    category: 'global',
    zhLabel: 'Claude',
    intlLabel: 'Claude',
    ideModelLabel: 'Anthropic: Claude 4.5 Sonnet',
    zhSummary: 'Claude 4.5 Opus / Sonnet · Haiku（原生 Anthropic API、Bedrock 与 Vertex AI 接入）',
    intlSummary: 'Claude 4.5 Opus / Sonnet · Haiku (Native Anthropic, AWS Bedrock & Vertex AI)',
    jaSummary: 'Claude 4.5 Opus / Sonnet · Haiku（Anthropic・Bedrock・Vertex AI 接続）',
    esSummary: 'Claude 4.5 Opus / Sonnet · Haiku (Anthropic, AWS Bedrock y Vertex AI)',
  },
  {
    id: 'gemini',
    category: 'global',
    zhLabel: 'Gemini',
    intlLabel: 'Gemini',
    ideModelLabel: 'Google: Gemini 2.5 Pro',
    zhSummary: 'Gemini 2.5 Pro · Gemini 2.5 Flash（百万级代码库上下文与多模态推理）',
    intlSummary: 'Gemini 2.5 Pro · Gemini 2.5 Flash (1M+ repo context & multimodal reasoning)',
    jaSummary: 'Gemini 2.5 Pro · Gemini 2.5 Flash（1M+ 長大コンテキスト＆マルチモーダル推論）',
    esSummary: 'Gemini 2.5 Pro · Gemini 2.5 Flash (Contexto 1M+ y razonamiento multimodal)',
  },
  {
    id: 'deepseek',
    category: 'domestic',
    zhLabel: 'DeepSeek',
    intlLabel: 'DeepSeek',
    ideModelLabel: 'DeepSeek: DeepSeek V4.1 Flash',
    zhSummary: 'DeepSeek-V4.1 · DeepSeek-R1 · Coder（官方 API 与私有化 vLLM / SGLang 集群）',
    intlSummary: 'DeepSeek-V4.1 · DeepSeek-R1 · Coder (Official API & self-hosted vLLM)',
    jaSummary: 'DeepSeek-V4.1 · DeepSeek-R1 · Coder（公式 API・自社 vLLM クラスタ対応）',
    esSummary: 'DeepSeek-V4.1 · DeepSeek-R1 · Coder (API oficial y clústeres vLLM locales)',
  },
  {
    id: 'qwen',
    category: 'domestic',
    zhLabel: '通义千问 · 阿里云',
    intlLabel: 'Qwen · Alibaba Cloud',
    ideModelLabel: 'Qwen: Qwen3-Coder-Plus',
    zhSummary: 'Qwen3-Coder · Qwen-Max · QwQ（阿里云百炼 / 灵积与 VPC 专有云直连）',
    intlSummary: 'Qwen3-Coder · Qwen-Max · QwQ (Alibaba Cloud Bailian & private VPC endpoints)',
    jaSummary: 'Qwen3-Coder · Qwen-Max · QwQ（Alibaba Cloud Bailian・専用 VPC 接続）',
    esSummary: 'Qwen3-Coder · Qwen-Max · QwQ (Alibaba Cloud Bailian y VPC privada)',
  },
  {
    id: 'doubao',
    category: 'domestic',
    zhLabel: '豆包 · 火山引擎',
    intlLabel: 'Doubao · ByteDance',
    ideModelLabel: 'Doubao: Doubao-1.6 Pro',
    zhSummary: 'Doubao-1.6-Pro · Seed-Coder（字节跳动火山方舟 Ark 高并发推理通道）',
    intlSummary: 'Doubao-1.6-Pro · Seed-Coder (ByteDance Volcengine Ark high-throughput gateway)',
    jaSummary: 'Doubao-1.6-Pro · Seed-Coder（ByteDance Volcengine Ark 高並列ゲートウェイ）',
    esSummary: 'Doubao-1.6-Pro · Seed-Coder (Pasarela Volcengine Ark de ByteDance)',
  },
  {
    id: 'hunyuan',
    category: 'domestic',
    zhLabel: '混元 · 腾讯云',
    intlLabel: 'Hunyuan · Tencent Cloud',
    ideModelLabel: 'Hunyuan: Hunyuan-T1',
    zhSummary: 'Hunyuan-T1 · Hunyuan-TurboS（腾讯云 TI 平台与大模型知识引擎无缝对接）',
    intlSummary: 'Hunyuan-T1 · Hunyuan-TurboS (Tencent Cloud TI Platform & enterprise routing)',
    jaSummary: 'Hunyuan-T1 · Hunyuan-TurboS（Tencent Cloud TI プラットフォーム連携）',
    esSummary: 'Hunyuan-T1 · Hunyuan-TurboS (Plataforma TI de Tencent Cloud)',
  },
  {
    id: 'pangu',
    category: 'domestic',
    zhLabel: '盘古 · 华为云',
    intlLabel: 'Pangu · Huawei Cloud',
    ideModelLabel: 'Huawei: Pangu-Coder Pro',
    zhSummary: '盘古代码大模型 · 昇腾云 ModelArts MaaS（全栈国产算力与政企内网交付）',
    intlSummary: 'Pangu-Coder · Huawei Cloud ModelArts MaaS (Ascend NPU & on-prem ready)',
    jaSummary: 'Pangu-Coder・Huawei Cloud ModelArts MaaS（Ascend NPU・オンプレミス対応）',
    esSummary: 'Pangu-Coder · Huawei Cloud ModelArts MaaS (Ascend NPU y despliegue local)',
  },
  {
    id: 'zhipu',
    category: 'domestic',
    zhLabel: '智谱 GLM',
    intlLabel: 'Zhipu GLM',
    ideModelLabel: 'Zhipu: GLM-4.5 Plus',
    zhSummary: 'GLM-4.5 · GLM-Z1 · CodeGeeX（工具调用、长上下文代码补全与自主规划）',
    intlSummary: 'GLM-4.5 · GLM-Z1 · CodeGeeX (Tool calling, repo autocomplete & agent planning)',
    jaSummary: 'GLM-4.5 · GLM-Z1 · CodeGeeX（ツール実行・補完・自律エージェント計画）',
    esSummary: 'GLM-4.5 · GLM-Z1 · CodeGeeX (Uso de herramientas y planificación agéntica)',
  },
  {
    id: 'kimi',
    category: 'domestic',
    zhLabel: 'Kimi',
    intlLabel: 'Kimi',
    ideModelLabel: 'Moonshot: Kimi-K2',
    zhSummary: 'Kimi-K2 · Moonshot-v1-128k（超长仓库上下文检索与多文件重构）',
    intlSummary: 'Kimi-K2 · Moonshot-v1-128k (Ultra-long codebase indexing & multi-file refactoring)',
    jaSummary: 'Kimi-K2 · Moonshot-v1-128k（超長コンテキスト解析・複数ファイル改修）',
    esSummary: 'Kimi-K2 · Moonshot-v1-128k (Contexto extenso y refactorización multiarchivo)',
  },
  {
    id: 'ernie',
    category: 'domestic',
    zhLabel: '文心 · 百度智能云',
    intlLabel: 'ERNIE · Baidu Cloud',
    ideModelLabel: 'Baidu: ERNIE-4.5 Turbo',
    zhSummary: 'ERNIE 4.5 · ERNIE X1（百度智能云千帆大模型平台与企业级多模型路由）',
    intlSummary: 'ERNIE 4.5 · ERNIE X1 (Baidu AI Cloud Qianfan enterprise model gateway)',
    jaSummary: 'ERNIE 4.5 · ERNIE X1（Baidu AI Cloud Qianfan 統合ゲートウェイ）',
    esSummary: 'ERNIE 4.5 · ERNIE X1 (Pasarela empresarial Qianfan de Baidu Cloud)',
  },
];

const UI_COPY: Record<
  SupportedLocale,
  {
    tabs: { id: ModelCategory; label: string }[];
    defaultDetail: string;
    detailLink: string;
  }
> = {
  'zh-CN': {
    tabs: [
      { id: 'all', label: '全生态 60+ 模型' },
      { id: 'global', label: '国际前沿模型' },
      { id: 'domestic', label: '国产大模型与云厂商' },
    ],
    defaultDetail:
      '支持 OpenAI / Claude / Gemini / DeepSeek / 通义千问 / 豆包 / 混元 / 盘古 / 智谱 GLM / Kimi / 文心等 60+ 模型，兼容 BYOK、阿里云百炼、火山方舟、腾讯云、华为云及本地 Ollama/vLLM 私有部署',
    detailLink: '查看模型与 API 路由 →',
  },
  en: {
    tabs: [
      { id: 'all', label: 'All 60+ Models' },
      { id: 'global', label: 'Global Frontier' },
      { id: 'domestic', label: 'China Models & Cloud' },
    ],
    defaultDetail:
      'BYOK, Bedrock, Bailian, Volcengine Ark, Tencent TI, Ascend MaaS & local Ollama/vLLM routing',
    detailLink: 'Explore model routing →',
  },
  ja: {
    tabs: [
      { id: 'all', label: '全 60+ モデル' },
      { id: 'global', label: 'グローバル最先端' },
      { id: 'domestic', label: '中国主要モデル＆クラウド' },
    ],
    defaultDetail:
      'OpenAI・Claude・Gemini・DeepSeek・Qwen (Alibaba Cloud)・Doubao・Hunyuan (Tencent Cloud)・Pangu (Huawei Cloud)・GLM・Kimi・ERNIE・Ollama/vLLM を統一ルーティング',
    detailLink: 'モデル連携仕様を見る →',
  },
  es: {
    tabs: [
      { id: 'all', label: '60+ Modelos' },
      { id: 'global', label: 'Frontera Global' },
      { id: 'domestic', label: 'Modelos y Cloud de China' },
    ],
    defaultDetail:
      'Compatible con OpenAI, Claude, Gemini, DeepSeek, Qwen (Alibaba Cloud), Doubao, Hunyuan (Tencent Cloud), Pangu (Huawei Cloud), GLM, Kimi, ERNIE y despliegues Ollama/vLLM',
    detailLink: 'Ver enrutamiento API →',
  },
};

function ModelProviderMark({ id }: { id: string }) {
  switch (id) {
    case 'openai':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="w-[18px] h-[18px] shrink-0">
          <circle cx="10" cy="10" r="6.8" />
          <path d="M10 3.2v13.6M4.1 6.6l11.8 6.8M15.9 6.6 4.1 13.4" strokeLinecap="round" />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-[18px] h-[18px] shrink-0">
          <path d="M9.1 2.5h1.8l1 5.4 4.8-2.6.9 1.6-4.7 2.8 4.7 2.8-.9 1.6-4.8-2.6-1 5.4H9.1l-1-5.4-4.8 2.6-.9-1.6 4.7-2.8-4.7-2.8.9-1.6 4.8 2.6 1-5.4Z" />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-[18px] h-[18px] shrink-0">
          <path d="M10 2c1.1 4.6 3.4 6.9 8 8-4.6 1.1-6.9 3.4-8 8-1.1-4.6-3.4-6.9-8-8 4.6-1.1 6.9-3.4 8-8Z" />
        </svg>
      );
    case 'deepseek':
      return (
        <svg viewBox="0 0 22 18" fill="currentColor" aria-hidden="true" className="w-5 h-4 shrink-0">
          <path d="M18.6 6.2c-1.8 0-3 .9-3.8 2.2-.9-3-3.6-4.9-6.9-4.9-3.9 0-6.9 2.7-6.9 6.1 0 3.4 3 6.1 6.9 6.1 2.9 0 5.4-1.5 6.5-3.8.9.9 2.2 1.4 3.7 1.3.7 0 1.4-.2 1.9-.6-1.3-.9-1.8-2-1.8-3.3 0-1.3.5-2.3 1.8-3-.4-.1-.9-.1-1.4-.1Zm-10.7 5.3a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8Z" />
        </svg>
      );
    case 'qwen':
      return (
        <svg viewBox="0 0 28 18" fill="currentColor" aria-hidden="true" className="w-6 h-4 shrink-0">
          <path d="M5.5 2.5A3.5 3.5 0 0 0 2 6v6a3.5 3.5 0 0 0 3.5 3.5h3.2v-2.4H5.5A1.1 1.1 0 0 1 4.4 12V6a1.1 1.1 0 0 1 1.1-1.1h3.2V2.5H5.5Zm13.8 0v2.4h3.2A1.1 1.1 0 0 1 23.6 6v6a1.1 1.1 0 0 1-1.1 1.1h-3.2v2.4h3.2A3.5 3.5 0 0 0 26 12V6a3.5 3.5 0 0 0-3.5-3.5h-3.2ZM9.8 7.8h8.4v2.4H9.8V7.8Z" />
        </svg>
      );
    case 'doubao':
      return (
        <svg viewBox="0 0 22 20" fill="currentColor" aria-hidden="true" className="w-5 h-[18px] shrink-0">
          <rect x="2" y="4" width="3" height="12" rx="1" />
          <rect x="7" y="7" width="3" height="9" rx="1" />
          <rect x="12" y="5" width="3" height="11" rx="1" />
          <rect x="17" y="2" width="3" height="14" rx="1" />
        </svg>
      );
    case 'hunyuan':
      return (
        <svg viewBox="0 0 26 18" fill="currentColor" aria-hidden="true" className="w-6 h-4 shrink-0">
          <path d="M8.8 3.2a5.4 5.4 0 0 1 9.8 2.4 4.2 4.2 0 0 1 1.1 8.25H7.2a4.8 4.8 0 0 1-1-9.5 5.4 5.4 0 0 1 2.6-1.15Zm2.2 3.1-3.1 4.6h3.2l-.9 2.2 3.8-4.7h-3.1l1.1-2.1h-1Z" />
        </svg>
      );
    case 'pangu':
      return (
        <svg viewBox="0 0 26 20" fill="currentColor" aria-hidden="true" className="w-6 h-[18px] shrink-0">
          <path d="M13 15.8c-.4-2.5-.9-7.1-.9-9.8 0-1.4.4-2.5.9-3 .5.5.9 1.6.9 3 0 2.7-.5 7.3-.9 9.8Zm-1.5-.2c-1.4-2.2-3.8-6.2-4.7-8.7-.5-1.3-.4-2.4 0-3 .7.2 1.5 1.1 2.1 2.4 1.1 2.4 2.1 6.8 2.6 9.3Zm3 0c.5-2.5 1.5-6.9 2.6-9.3.6-1.3 1.4-2.2 2.1-2.4.4.6.5 1.7 0 3-.9 2.5-3.3 6.5-4.7 8.7Zm-4.2.5c-2.2-1.6-6-4.5-7.6-6.5-.9-1.1-1.1-2.2-.8-2.9.8 0 1.8.6 2.8 1.6 1.8 1.8 4.2 5.5 5.6 7.8Zm5.4 0c1.4-2.3 3.8-6 5.6-7.8 1-1 2-1.6 2.8-1.6.3.7.1 1.8-.8 2.9-1.6 2-5.4 4.9-7.6 6.5Zm-6.6 1c-2.5-.7-6.6-2-8.4-3.1-1-.6-1.5-1.5-1.4-2.2.7-.3 1.8-.1 3 .4 2.1 1 5.1 3.3 6.8 4.9Zm7.8 0c1.7-1.6 4.7-3.9 6.8-4.9 1.2-.5 2.3-.7 3-.4.1.7-.4 1.6-1.4 2.2-1.8 1.1-5.9 2.4-8.4 3.1Z" />
        </svg>
      );
    case 'zhipu':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-[17px] h-[17px] shrink-0">
          <path d="M4 4h12v2.4L7.7 13.6H16V16H4v-2.4l8.3-7.2H4V4Z" />
        </svg>
      );
    case 'kimi':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-[17px] h-[17px] shrink-0">
          <path d="M12.8 3.2A6.9 6.9 0 1 0 16.9 14a5.6 5.6 0 0 1-4.1-10.8Z" />
          <circle cx="14.5" cy="5.5" r="1.4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-[17px] h-[17px] shrink-0">
          <circle cx="10" cy="7.5" r="2.1" />
          <circle cx="5.5" cy="11.5" r="2" />
          <circle cx="14.5" cy="11.5" r="2" />
          <path d="M6.4 14.5c1-1.3 2.2-2 3.6-2s2.6.7 3.6 2c.7.9.2 2.2-.9 2.2H7.3c-1.1 0-1.6-1.3-.9-2.2Z" />
        </svg>
      );
  }
}

export function HeroModelEcosystemStrip({
  locale = 'zh-CN',
  onSelectModel,
}: {
  locale?: SupportedLocale;
  onSelectModel?: (ideModelLabel: string | undefined) => void;
}) {
  const isZh = locale === 'zh-CN';
  const copy = UI_COPY[locale] ?? UI_COPY.en;
  const [category, setCategory] = useState<ModelCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visibleProviders =
    category === 'all'
      ? MODEL_ECOSYSTEM_PROVIDERS
      : MODEL_ECOSYSTEM_PROVIDERS.filter((item) => item.category === category);

  const selectedProvider =
    MODEL_ECOSYSTEM_PROVIDERS.find((item) => item.id === selectedId) ?? null;

  const getSummary = (provider: ModelProviderItem) => {
    if (locale === 'zh-CN') return provider.zhSummary;
    if (locale === 'ja') return provider.jaSummary;
    if (locale === 'es') return provider.esSummary;
    return provider.intlSummary;
  };

  return (
    <div data-testid="hero-model-ecosystem" className="max-w-5xl mx-auto">
      {/* Subtle Category Filter Tabs */}
      <div
        role="tablist"
        aria-label={
          locale === 'zh-CN'
            ? '模型生态分类筛选'
            : locale === 'ja'
            ? 'モデルエコシステム分類'
            : locale === 'es'
            ? 'Categorías de modelos y proveedores'
            : 'Model ecosystem categories'
        }
        className="inline-flex items-center justify-center gap-0.5 sm:gap-1 p-1 rounded-xl bg-white/60 dark:bg-[#0E1C36]/80 backdrop-blur-sm ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1] mb-3.5 max-w-full overflow-x-auto no-scrollbar"
      >
        {copy.tabs.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`hero-model-tab-${tab.id}`}
              onClick={() => {
                setCategory(tab.id);
                if (
                  selectedProvider &&
                  tab.id !== 'all' &&
                  selectedProvider.category !== tab.id
                ) {
                  setSelectedId(null);
                  onSelectModel?.(undefined);
                }
              }}
              className={`px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 dark:focus-visible:ring-[#38BDF8]/60 ${
                active
                  ? 'bg-[#0B1B36] text-white dark:bg-[#2563EB] shadow-xs'
                  : 'text-[#0B1B36]/75 hover:text-[#0B1B36] dark:text-[#B8CEF2] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Monochrome Clean Brand & Cloud Model Marks */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 lg:gap-x-7 gap-y-1.5 text-[#0B1B36] dark:text-[#E2ECFF]">
        {visibleProviders.map((provider) => {
          const displayName = isZh ? provider.zhLabel : provider.intlLabel;
          const isSelected = selectedId === provider.id;
          return (
            <button
              key={provider.id}
              type="button"
              data-testid={`hero-model-${provider.id}`}
              aria-pressed={isSelected}
              onClick={() => {
                const nextId = isSelected ? null : provider.id;
                setSelectedId(nextId);
                onSelectModel?.(nextId ? provider.ideModelLabel : undefined);
              }}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#38BDF8] ${
                isSelected
                  ? 'opacity-100 bg-white/85 dark:bg-white/[0.11] ring-1 ring-[#2563EB]/40 dark:ring-[#38BDF8]/45 text-[#0B1B36] dark:text-white shadow-xs'
                  : 'opacity-80 hover:opacity-100 hover:bg-white/45 dark:hover:bg-white/[0.06]'
              }`}
            >
              <ModelProviderMark id={provider.id} />
              <span className="text-[13.5px] sm:text-[14.5px] font-semibold tracking-tight">
                {displayName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Concise Unboxed Summary Line */}
      <div
        data-testid="hero-model-detail"
        className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] leading-relaxed text-[#0B1B36]/80 dark:text-[#CFE1FF]/85"
      >
        <span>
          {selectedProvider ? (
            <>
              <strong className="font-semibold text-[#0B1B36] dark:text-white">
                {isZh ? selectedProvider.zhLabel : selectedProvider.intlLabel}
              </strong>
              <span aria-hidden="true"> · </span>
              {getSummary(selectedProvider)}
            </>
          ) : (
            copy.defaultDetail
          )}
        </span>
        <a
          href="#/developers/api-reference"
          className="font-medium underline underline-offset-4 decoration-[#0B1B36]/40 dark:decoration-[#CFE1FF]/40 hover:decoration-current text-[#0B1B36] dark:text-white whitespace-nowrap"
        >
          {copy.detailLink}
        </a>
      </div>
    </div>
  );
}

export const HeroTrustedLogos = HeroModelEcosystemStrip;
