import { PAGES_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  DEDICATED_PAGES,
  DedicatedPageId,
  GlobalSearchEntry,
  SearchContributor,
  SupportedLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';

const DOC_SUBCATEGORY: Record<SupportedLocale, string> = {
  en: 'Documentation',
  'zh-CN': '文档指南',
  ja: 'ドキュメント',
  es: 'Documentación',
};

export const contributePagesSearch: SearchContributor = ({
  locale,
  localizeBrandData,
}) => {
  const entries: GlobalSearchEntry[] = [];
  const pagesBundle = localizeBrandData(PAGES_TRANSLATIONS[locale]);
  const enPages = localizeBrandData(PAGES_TRANSLATIONS.en).pages;
  const pageIds = Object.keys(DEDICATED_PAGES) as DedicatedPageId[];

  for (const pageId of pageIds) {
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

  return entries;
};
