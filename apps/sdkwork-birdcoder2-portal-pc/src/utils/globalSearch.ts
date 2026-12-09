import {
  API_REFERENCE_ENDPOINTS,
  MARKETPLACE_LISTINGS,
  MARKETPLACE_UI,
  SDK_REFERENCE_PACKAGES,
} from '../data/marketplaceData';
import { PAGES_TRANSLATIONS } from '../i18n/pagesTranslations';
import { AGENT_RUNTIME_SPECS } from './agentRuntimes';
import { DEDICATED_PAGES, DedicatedPageId, PageId } from './pageRoutes';
import type { SupportedLocale } from './preferences';

export type GlobalSearchCategory = 'all' | 'docs' | 'sdk' | 'market';
export type SpecificSearchCategory = Exclude<GlobalSearchCategory, 'all'>;

export interface SearchFocusTarget {
  marketListingId?: string;
  apiEndpointId?: string;
  sdkPackageId?: string;
  sdkMethodId?: string;
}

export interface GlobalSearchEntry {
  id: string;
  category: SpecificSearchCategory;
  subCategory: string;
  title: string;
  identifier: string;
  description: string;
  keywords: string[];
  targetPage: PageId;
  focusTarget?: SearchFocusTarget;
}

export interface GlobalSearchUiLocale {
  triggerLabel: string;
  triggerAria: string;
  modalTitle: string;
  inputPlaceholder: string;
  clearAria: string;
  closeAria: string;
  tabs: Record<GlobalSearchCategory, string>;
  resultsSummary: string;
  emptyTitle: string;
  emptyHint: string;
  resetBtn: string;
  quickQueriesLabel: string;
  quickQueries: string[];
  openAction: string;
  footerNavHint: string;
  footerOpenHint: string;
  footerCloseHint: string;
}

export const GLOBAL_SEARCH_UI: Record<SupportedLocale, GlobalSearchUiLocale> = {
  en: {
    triggerLabel: 'Search',
    triggerAria: 'Open global search for docs, SDKs, and plugins (Cmd+K)',
    modalTitle: 'Search documentation, SDK modules, and plugins',
    inputPlaceholder: 'Search docs, API endpoints, SDK modules, MCP, plugins...',
    clearAria: 'Clear search query',
    closeAria: 'Close global search',
    tabs: {
      all: 'All',
      docs: 'Documentation',
      sdk: 'SDK Modules',
      market: 'Market & Plugins',
    },
    resultsSummary: '{count} results',
    emptyTitle: 'No matching documentation, SDK modules, or plugins found',
    emptyHint: 'Try searching for an API endpoint, SDK package, MCP connector, or plugin name.',
    resetBtn: 'Clear filters',
    quickQueriesLabel: 'Popular searches',
    quickQueries: ['API Reference', 'Claude Code', 'Codex', 'OpenCode', '@birdcoder/sdk'],
    openAction: 'Open',
    footerNavHint: 'Navigate',
    footerOpenHint: 'Open selected',
    footerCloseHint: 'Close',
  },
  'zh-CN': {
    triggerLabel: '搜索',
    triggerAria: '打开全局搜索：文档、SDK 模块与市场插件 (Cmd+K)',
    modalTitle: '全局搜索文档、SDK 模块与市场插件',
    inputPlaceholder: '搜索技术文档、API 接口、SDK 模块、MCP 或市场插件...',
    clearAria: '清空搜索关键词',
    closeAria: '关闭全局搜索',
    tabs: {
      all: '全部',
      docs: '技术文档',
      sdk: 'SDK 模块',
      market: '市场插件',
    },
    resultsSummary: '共 {count} 条匹配结果',
    emptyTitle: '未找到匹配的文档、SDK 模块或市场插件',
    emptyHint: '可尝试搜索 API 接口路径、SDK 包名、MCP 服务或插件关键词。',
    resetBtn: '重置筛选',
    quickQueriesLabel: '热门搜索',
    quickQueries: ['Claude Code', 'Codex', 'OpenCode', '@birdcoder/sdk', 'Postgres MCP'],
    openAction: '前往',
    footerNavHint: '上下切换',
    footerOpenHint: '回车打开',
    footerCloseHint: '关闭',
  },
  ja: {
    triggerLabel: '検索',
    triggerAria: 'ドキュメント・SDK・プラグイン検索を開く (Cmd+K)',
    modalTitle: 'ドキュメント・SDK モジュール・プラグイン検索',
    inputPlaceholder: 'ドキュメント、API、SDK、MCP、プラグインを検索...',
    clearAria: '検索語をクリア',
    closeAria: '検索を閉じる',
    tabs: {
      all: 'すべて',
      docs: 'ドキュメント',
      sdk: 'SDK モジュール',
      market: 'プラグイン',
    },
    resultsSummary: '{count} 件の結果',
    emptyTitle: '一致するドキュメント・SDK・プラグインが見つかりません',
    emptyHint: 'API エンドポイント、SDK パッケージ、MCP、プラグイン名でお試しください。',
    resetBtn: '条件をリセット',
    quickQueriesLabel: 'よく検索される項目',
    quickQueries: ['API Reference', '@birdcoder/sdk', 'Postgres MCP', 'VS Code', 'Quickstart'],
    openAction: '開く',
    footerNavHint: '移動',
    footerOpenHint: '開く',
    footerCloseHint: '閉じる',
  },
  es: {
    triggerLabel: 'Buscar',
    triggerAria: 'Abrir búsqueda global de docs, SDK y plugins (Cmd+K)',
    modalTitle: 'Buscar documentación, módulos SDK y plugins',
    inputPlaceholder: 'Buscar docs, endpoints API, SDK, MCP o plugins...',
    clearAria: 'Limpiar búsqueda',
    closeAria: 'Cerrar búsqueda global',
    tabs: {
      all: 'Todo',
      docs: 'Documentación',
      sdk: 'Módulos SDK',
      market: 'Marketplace',
    },
    resultsSummary: '{count} resultados',
    emptyTitle: 'No se encontraron documentos, SDK o plugins coincidentes',
    emptyHint: 'Prueba con un endpoint API, paquete SDK, servidor MCP o plugin.',
    resetBtn: 'Limpiar filtros',
    quickQueriesLabel: 'Búsquedas rápidas',
    quickQueries: ['API Reference', '@birdcoder/sdk', 'Postgres MCP', 'VS Code', 'Quickstart'],
    openAction: 'Abrir',
    footerNavHint: 'Navegar',
    footerOpenHint: 'Abrir',
    footerCloseHint: 'Cerrar',
  },
};

const API_DOCS_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'API Reference',
  'zh-CN': 'API 参考',
  ja: 'API リファレンス',
  es: 'Referencia API',
};

const SDK_MODULE_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'SDK Module',
  'zh-CN': 'SDK 模块',
  ja: 'SDK モジュール',
  es: 'Módulo SDK',
};

const SDK_METHOD_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'SDK Method',
  'zh-CN': 'SDK 方法',
  ja: 'SDK メソッド',
  es: 'Método SDK',
};

const DOC_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'Documentation',
  'zh-CN': '文档指南',
  ja: 'ドキュメント',
  es: 'Documentación',
};

export function buildGlobalSearchIndex(
  locale: SupportedLocale,
  formatBrandText: (text: string) => string = (s) => s,
  localizeBrandData: <T>(data: T) => T = (d) => d,
): GlobalSearchEntry[] {
  const entries: GlobalSearchEntry[] = [];
  const marketUi = localizeBrandData(MARKETPLACE_UI[locale]);
  const pagesBundle = localizeBrandData(PAGES_TRANSLATIONS[locale]);

  // 1. Marketplace Plugins, MCP, Agents, Skills, API Market, and SDK Market listings
  for (const item of MARKETPLACE_LISTINGS) {
    const copy = localizeBrandData(item.localized[locale]);
    const category: SpecificSearchCategory = item.category === 'sdk' ? 'sdk' : 'market';
    const targetPage: PageId = `marketplace/${item.category}` as DedicatedPageId;

    entries.push({
      id: `listing:${item.id}`,
      category,
      subCategory: marketUi.categories[item.category],
      title: formatBrandText(copy.name),
      identifier: formatBrandText(item.slug),
      description: formatBrandText(copy.description),
      keywords: [
        item.id,
        item.category,
        formatBrandText(item.endpointOrPackage),
        formatBrandText(item.installCmd),
        copy.publisher,
        copy.permissions,
        item.version,
      ],
      targetPage,
      focusTarget: {
        marketListingId: item.id,
      },
    });
  }

  // 2. SDK Reference Packages & Typed Methods
  for (const pkg of SDK_REFERENCE_PACKAGES) {
    const pkgName = formatBrandText(pkg.packageName);
    const installCmd = formatBrandText(pkg.installCmd);

    entries.push({
      id: `sdk-pkg:${pkg.id}`,
      category: 'sdk',
      subCategory: SDK_MODULE_SUBCATEGORY[locale],
      title: `${pkgName} · ${pkg.label}`,
      identifier: installCmd,
      description: formatBrandText(pkg.methods.map((m) => m.title[locale]).join(' · ')),
      keywords: [
        pkg.id,
        pkg.label,
        pkgName,
        installCmd,
        pkg.version,
        'sdk',
        'module',
        'client',
      ],
      targetPage: 'developers/sdk-reference',
      focusTarget: {
        sdkPackageId: pkg.id,
        sdkMethodId: pkg.methods[0]?.id,
      },
    });

    for (const method of pkg.methods) {
      entries.push({
        id: `sdk-method:${pkg.id}:${method.id}`,
        category: 'sdk',
        subCategory: `${SDK_METHOD_SUBCATEGORY[locale]} · ${pkgName}`,
        title: formatBrandText(method.title[locale]),
        identifier: formatBrandText(method.signature),
        description: formatBrandText(method.summary[locale]),
        keywords: [
          pkg.id,
          pkgName,
          method.id,
          method.returnType,
          ...method.params.map((p) => p.name),
        ],
        targetPage: 'developers/sdk-reference',
        focusTarget: {
          sdkPackageId: pkg.id,
          sdkMethodId: method.id,
        },
      });
    }
  }

  // 3. REST API Reference Endpoints (Documentation)
  for (const endpoint of API_REFERENCE_ENDPOINTS) {
    entries.push({
      id: `api-doc:${endpoint.id}`,
      category: 'docs',
      subCategory: API_DOCS_SUBCATEGORY[locale],
      title: formatBrandText(endpoint.title[locale]),
      identifier: `${endpoint.method} ${endpoint.path}`,
      description: formatBrandText(endpoint.summary[locale]),
      keywords: [
        endpoint.id,
        endpoint.method,
        endpoint.path,
        endpoint.scope,
        endpoint.rateLimit,
        'api',
        'rest',
        'endpoint',
        ...endpoint.params.map((p) => p.name),
      ],
      targetPage: 'developers/api-reference',
      focusTarget: {
        apiEndpointId: endpoint.id,
      },
    });
  }

  // 4. Dedicated Documentation & Platform Pages
  const enPages = localizeBrandData(PAGES_TRANSLATIONS.en).pages;
  const pageIds = Object.keys(DEDICATED_PAGES) as DedicatedPageId[];
  for (const pageId of pageIds) {
    // Marketplace category pages are already surfaced via concrete Market entries
    if (pageId.startsWith('marketplace/')) continue;

    const copy = pagesBundle.pages[pageId];
    if (!copy) continue;
    const enCopy = enPages[pageId];

    entries.push({
      id: `doc:${pageId}`,
      category: 'docs',
      subCategory: copy.eyebrow || DOC_SUBCATEGORY[locale],
      title: copy.navTitle,
      identifier: `#/${pageId}`,
      description: copy.subtitle,
      keywords: [
        pageId,
        copy.title,
        enCopy?.navTitle ?? '',
        enCopy?.title ?? '',
        copy.codeSnippet,
        ...copy.sections.map((s) => s.heading),
      ],
      targetPage: pageId,
    });
  }

  // 5. Multi-Agent Runtime Parity Engines (Codex, Claude Code, OpenCode, A2A)
  for (const spec of AGENT_RUNTIME_SPECS) {
    const localized = localizeBrandData(spec.localized[locale]);
    entries.push({
      id: `runtime:${spec.id}`,
      category: 'docs',
      subCategory: formatBrandText(spec.protocolBadge),
      title: `${formatBrandText(spec.shortName)} · ${localized.name}`,
      identifier: formatBrandText(spec.cliCommand),
      description: localized.description,
      keywords: [
        spec.id,
        spec.shortName,
        'multi-agent',
        'codex',
        'claude code',
        'opencode',
        ...spec.configFiles,
        ...localized.alignmentHighlights,
      ],
      targetPage: 'products/multi-agent',
    });
  }

  return entries;
}

const DEFAULT_CURATED_IDS = [
  'doc:developers/quickstart',
  'doc:developers/api-reference',
  'sdk-pkg:typescript',
  'listing:plugin-vscode-ide',
  'listing:mcp-postgres-explain',
  'doc:developers/cli',
  'sdk-method:python:py-reviews-analyze',
  'listing:agent-pr-guardian',
  'listing:skill-owasp-audit',
];

function scoreEntry(entry: GlobalSearchEntry, tokens: string[], fullQuery: string): number {
  const title = entry.title.toLowerCase();
  const identifier = entry.identifier.toLowerCase();
  const normalizedId = identifier.replace(/[#/\-_]+/g, ' ').trim();
  const subCategory = entry.subCategory.toLowerCase();
  const description = entry.description.toLowerCase();
  const keywords = entry.keywords.join(' ').toLowerCase();

  let score = 0;

  if (tokens.length > 1) {
    if (title === fullQuery || normalizedId === fullQuery) {
      score += 140;
    } else if (title.includes(fullQuery) || normalizedId.includes(fullQuery)) {
      score += 90;
    } else if (keywords.includes(fullQuery)) {
      score += 70;
    }
  }

  for (const token of tokens) {
    let tokenMatched = false;

    if (title === token || identifier === token) {
      score += 120;
      tokenMatched = true;
    } else if (title.startsWith(token) || identifier.startsWith(token)) {
      score += 75;
      tokenMatched = true;
    } else if (title.includes(token)) {
      score += 48;
      tokenMatched = true;
    } else if (identifier.includes(token)) {
      score += 42;
      tokenMatched = true;
    }

    if (subCategory.includes(token)) {
      score += 24;
      tokenMatched = true;
    }
    if (keywords.includes(token)) {
      score += 18;
      tokenMatched = true;
    }
    if (description.includes(token)) {
      score += 10;
      tokenMatched = true;
    }

    if (!tokenMatched) {
      return -1;
    }
  }

  return score;
}

export function searchGlobalIndex(
  entries: GlobalSearchEntry[],
  category: GlobalSearchCategory,
  query: string,
  limit = 24,
): GlobalSearchEntry[] {
  const pool = category === 'all' ? entries : entries.filter((item) => item.category === category);
  const trimmed = query.trim().toLowerCase();

  if (!trimmed) {
    if (category === 'all') {
      const byId = new Map(pool.map((item) => [item.id, item]));
      const curated: GlobalSearchEntry[] = [];
      for (const id of DEFAULT_CURATED_IDS) {
        const hit = byId.get(id);
        if (hit) curated.push(hit);
      }
      if (curated.length < limit) {
        for (const item of pool) {
          if (curated.length >= limit) break;
          if (!curated.some((c) => c.id === item.id)) {
            curated.push(item);
          }
        }
      }
      return curated.slice(0, limit);
    }
    return pool.slice(0, limit);
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const scored: { entry: GlobalSearchEntry; score: number; index: number }[] = [];

  for (let i = 0; i < pool.length; i++) {
    const entry = pool[i];
    const score = scoreEntry(entry, tokens, trimmed);
    if (score >= 0) {
      scored.push({ entry, score, index: i });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.slice(0, limit).map((item) => item.entry);
}

export function getCategoryCounts(
  entries: GlobalSearchEntry[],
  query: string,
): Record<GlobalSearchCategory, number> {
  const docs = searchGlobalIndex(entries, 'docs', query, entries.length).length;
  const sdk = searchGlobalIndex(entries, 'sdk', query, entries.length).length;
  const market = searchGlobalIndex(entries, 'market', query, entries.length).length;
  return {
    all: docs + sdk + market,
    docs,
    sdk,
    market,
  };
}
