import type { GlobalSearchEntry, SearchContributor } from '@sdkwork/birdcoder2-portal-pc-core';
import { AGENT_RUNTIME_SPECS } from '../utils/agentRuntimes';

export const contributeWorkbenchSearch: SearchContributor = ({
  locale,
  formatBrandText,
  localizeBrandData,
}) => {
  const entries: GlobalSearchEntry[] = [];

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
};
