import type {
  DedicatedPageId,
  GlobalSearchEntry,
  PageId,
  SearchContributor,
  SpecificSearchCategory,
  SupportedLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  API_MARKETPLACE_COLLECTIONS,
  API_REFERENCE_ENDPOINTS,
  MARKETPLACE_LISTINGS,
  MARKETPLACE_UI,
  SDK_REFERENCE_PACKAGES,
} from '../data/marketplaceData';

const API_DOCS_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'API Market',
  'zh-CN': 'API 市场',
  ja: 'API マーケット',
  es: 'Mercado API',
};

const API_COLLECTION_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'API Collection',
  'zh-CN': 'API 集合',
  ja: 'API コレクション',
  es: 'Colección API',
};

const SDK_MODULE_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'SDK Market',
  'zh-CN': 'SDK 市场',
  ja: 'SDK マーケット',
  es: 'Mercado SDK',
};

const SDK_METHOD_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'SDK Method',
  'zh-CN': 'SDK 方法',
  ja: 'SDK メソッド',
  es: 'Método SDK',
};

export const contributeMarketplaceSearch: SearchContributor = ({
  locale,
  formatBrandText,
  localizeBrandData,
}) => {
  const entries: GlobalSearchEntry[] = [];
  const marketUi = localizeBrandData(MARKETPLACE_UI[locale]);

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

  for (const col of API_MARKETPLACE_COLLECTIONS) {
    entries.push({
      id: `api-collection:${col.id}`,
      category: 'market',
      subCategory: API_COLLECTION_SUBCATEGORY[locale],
      title: formatBrandText(col.name[locale]),
      identifier: col.slug,
      description: formatBrandText(col.description[locale]),
      keywords: [
        col.id,
        col.slug,
        col.publisher,
        col.category,
        col.authScheme,
        'postman',
        'openapi',
        ...col.tags,
        ...col.endpointIds,
      ],
      targetPage: 'developers/api-reference',
      focusTarget: {
        apiEndpointId: col.endpointIds[0],
      },
    });
  }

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
        pkg.registry,
        pkg.category,
        pkgName,
        installCmd,
        pkg.version,
        'sdk',
        'market',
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
        endpoint.collectionId ?? '',
        endpoint.category ?? '',
        'api',
        'market',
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

  return entries;
};
