import type { GlobalSearchEntry } from '../utils/globalSearchEngine';
import type { SupportedLocale } from '../utils/preferences';

export type SearchContributor = (params: {
  locale: SupportedLocale;
  formatBrandText: (text: string) => string;
  localizeBrandData: <T>(data: T) => T;
}) => GlobalSearchEntry[];

const registeredSearchContributors = new Map<string, SearchContributor>();

export function registerSearchIndexContributor(
  id: string,
  contributor: SearchContributor,
): void {
  registeredSearchContributors.set(id, contributor);
}

export function collectRegisteredSearchEntries(params: {
  locale: SupportedLocale;
  formatBrandText: (text: string) => string;
  localizeBrandData: <T>(data: T) => T;
}): GlobalSearchEntry[] {
  const entries: GlobalSearchEntry[] = [];
  for (const fn of registeredSearchContributors.values()) {
    entries.push(...fn(params));
  }
  return entries;
}
