import assert from 'node:assert/strict';
import { test } from 'vitest';
import { ADMIN_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-admin-core';
import {
  DOWNLOAD_TRANSLATIONS,
  ECOSYSTEM_TRANSLATIONS,
  PAGES_TRANSLATIONS,
  TRANSLATIONS,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import { CONSOLE_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-console-core';
import {
  GLOBAL_SEARCH_UI,
  PLATFORM_UI_COPY,
  SOCIAL_SECTION_COPY,
  SupportedLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';
import {
  API_REFERENCE_ENDPOINTS,
  MARKETPLACE_LISTINGS,
  MARKETPLACE_UI,
  SDK_REFERENCE_PACKAGES,
} from '@sdkwork/birdcoder2-portal-pc-marketplace';
import { POSTMAN_STUDIO_UI } from '@sdkwork/birdcoder2-portal-pc-postman';
import {
  AGENT_RUNTIME_SPECS,
  IDE_VISUAL_COPY,
  MULTI_AGENT_UI_COPY,
} from '@sdkwork/birdcoder2-portal-pc-workbench';

const LOCALES: SupportedLocale[] = ['en', 'zh-CN', 'ja', 'es'];
const HANZI_REGEX = /[\u4e00-\u9fff]/;

function assertLocaleRecordParity(
  suiteName: string,
  map: Record<SupportedLocale, unknown>,
  options: { allowRegulatoryHanzi?: boolean } = {},
) {
  const collectLeaves = (node: unknown, prefix = ''): Map<string, unknown> => {
    const out = new Map<string, unknown>();
    if (Array.isArray(node)) {
      out.set(`${prefix}[]=length`, node.length);
      node.forEach((item, idx) => {
        for (const [k, v] of collectLeaves(item, `${prefix}[${idx}]`)) {
          out.set(k, v);
        }
      });
      return out;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        const nextPrefix = prefix ? `${prefix}.${k}` : k;
        for (const [ck, cv] of collectLeaves(v, nextPrefix)) {
          out.set(ck, cv);
        }
      }
      return out;
    }
    out.set(prefix, node);
    return out;
  };

  const enLeaves = collectLeaves(map.en);

  for (const loc of LOCALES) {
    const locLeaves = collectLeaves(map[loc]);
    for (const [key] of enLeaves) {
      assert.ok(locLeaves.has(key), `[${suiteName}] locale=${loc} missing key "${key}"`);
    }
    for (const [key, value] of locLeaves) {
      if (typeof value === 'string') {
        assert.ok(value.trim().length > 0, `[${suiteName}] locale=${loc} has empty string at "${key}"`);
        if (
          (loc === 'en' || loc === 'es') &&
          !(options.allowRegulatoryHanzi && (key.includes('icpText') || key.includes('policeText')))
        ) {
          assert.equal(
            HANZI_REGEX.test(value),
            false,
            `[${suiteName}] locale=${loc} has unexpected CJK characters at "${key}": ${value}`,
          );
        }
      }
    }
  }
}

test('all core, platform, console, and admin translation dictionaries maintain 4-locale key parity and clean strings', () => {
  assertLocaleRecordParity('TRANSLATIONS', TRANSLATIONS, { allowRegulatoryHanzi: true });
  assertLocaleRecordParity('ECOSYSTEM_TRANSLATIONS', ECOSYSTEM_TRANSLATIONS);
  assertLocaleRecordParity('DOWNLOAD_TRANSLATIONS', DOWNLOAD_TRANSLATIONS);
  assertLocaleRecordParity('PAGES_TRANSLATIONS', PAGES_TRANSLATIONS);
  assertLocaleRecordParity('MARKETPLACE_UI', MARKETPLACE_UI);
  assertLocaleRecordParity('POSTMAN_STUDIO_UI', POSTMAN_STUDIO_UI);
  assertLocaleRecordParity('MULTI_AGENT_UI_COPY', MULTI_AGENT_UI_COPY);
  assertLocaleRecordParity('IDE_VISUAL_COPY', IDE_VISUAL_COPY);
  assertLocaleRecordParity('SOCIAL_SECTION_COPY', SOCIAL_SECTION_COPY);
  assertLocaleRecordParity('GLOBAL_SEARCH_UI', GLOBAL_SEARCH_UI);
  assertLocaleRecordParity('PLATFORM_UI_COPY', PLATFORM_UI_COPY);
  assertLocaleRecordParity('CONSOLE_TRANSLATIONS', CONSOLE_TRANSLATIONS);
  assertLocaleRecordParity('ADMIN_TRANSLATIONS', ADMIN_TRANSLATIONS);
});

test('all marketplace listings, API endpoints, SDK methods, and agent runtimes have 4-locale parity', () => {
  for (const item of MARKETPLACE_LISTINGS) {
    assertLocaleRecordParity(`MARKETPLACE_LISTINGS:${item.id}`, item.localized);
  }

  for (const ep of API_REFERENCE_ENDPOINTS) {
    assertLocaleRecordParity(`API:${ep.id}.title`, ep.title);
    assertLocaleRecordParity(`API:${ep.id}.summary`, ep.summary);
    for (const p of ep.params) {
      assertLocaleRecordParity(`API:${ep.id}.param.${p.name}`, p.description);
    }
    for (const rf of ep.responseFields) {
      assertLocaleRecordParity(`API:${ep.id}.response.${rf.field}`, rf.description);
    }
  }

  for (const pkg of SDK_REFERENCE_PACKAGES) {
    for (const method of pkg.methods) {
      assertLocaleRecordParity(`SDK:${pkg.id}.${method.id}.title`, method.title);
      assertLocaleRecordParity(`SDK:${pkg.id}.${method.id}.summary`, method.summary);
      for (const p of method.params) {
        assertLocaleRecordParity(`SDK:${pkg.id}.${method.id}.param.${p.name}`, p.description);
      }
    }
  }

  for (const rt of AGENT_RUNTIME_SPECS) {
    assertLocaleRecordParity(`RUNTIME:${rt.id}`, rt.localized);
  }

  assert.equal(IDE_VISUAL_COPY['zh-CN'].tierLabel, '默认');
  assert.equal(IDE_VISUAL_COPY.ja.tierLabel, '標準');
  assert.equal(IDE_VISUAL_COPY.es.tierLabel, 'Estándar');
  assert.equal(IDE_VISUAL_COPY.en.tierLabel, 'Default');
});
