import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  ECOSYSTEM_TRANSLATIONS,
  PAGES_TRANSLATIONS,
  TRANSLATIONS,
} from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  ADMIN_PAGE_IDS,
  ALL_DEDICATED_PAGE_IDS,
  buildWorkbenchHash,
  CONSOLE_PAGE_IDS,
  DEDICATED_PAGES,
  formatRouteHash,
  getActiveHeaderSelection,
  getRouteSurface,
  isDedicatedPageId,
  parseHashQueryParams,
  parseHashToRoute,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('parseHashToRoute resolves dedicated page hashes, console/admin routes, and home anchors', () => {
  assert.deepEqual(parseHashToRoute(''), { page: 'home', sectionAnchor: null });
  assert.deepEqual(parseHashToRoute('#'), { page: 'home', sectionAnchor: null });
  assert.deepEqual(parseHashToRoute('#overview'), { page: 'home', sectionAnchor: 'overview' });
  assert.deepEqual(parseHashToRoute('#surfaces'), { page: 'home', sectionAnchor: 'surfaces' });
  assert.deepEqual(parseHashToRoute('#/products/appstore'), {
    page: 'products/appstore',
    sectionAnchor: null,
  });
  assert.deepEqual(parseHashToRoute('#/company/news/'), {
    page: 'company/news',
    sectionAnchor: null,
  });
  assert.deepEqual(parseHashToRoute('#/legal/terms'), {
    page: 'legal/terms',
    sectionAnchor: null,
  });
  assert.deepEqual(parseHashToRoute('#/console'), {
    page: 'console/workspace',
    sectionAnchor: null,
  });
  assert.deepEqual(parseHashToRoute('#/admin'), {
    page: 'admin/operations',
    sectionAnchor: null,
  });
  assert.deepEqual(
    parseHashToRoute('#/developers/api-workbench?collection=col-stripe-payments&endpoint=stripe-charge'),
    {
      page: 'developers/api-workbench',
      sectionAnchor: null,
    },
  );
  assert.deepEqual(
    parseHashToRoute('#/developers/sdk-workbench?pkg=typescript&method=ts-reviews-run'),
    {
      page: 'developers/sdk-workbench',
      sectionAnchor: null,
    },
  );
  assert.deepEqual(parseHashToRoute('#/non-existent/route'), {
    page: 'home',
    sectionAnchor: null,
  });

  const builtApiHash = buildWorkbenchHash('developers/api-workbench', {
    collection: 'col-stripe-payments',
    endpoint: 'stripe-charge',
  });
  assert.equal(
    builtApiHash,
    '#/developers/api-workbench?collection=col-stripe-payments&endpoint=stripe-charge',
  );
  const parsedParams = parseHashQueryParams(builtApiHash);
  assert.equal(parsedParams.get('collection'), 'col-stripe-payments');
  assert.equal(parsedParams.get('endpoint'), 'stripe-charge');
});

test('getRouteSurface isolates app, console, and admin route prefixes cleanly', () => {
  assert.equal(getRouteSurface('home'), 'app');
  for (const id of ALL_DEDICATED_PAGE_IDS) {
    assert.equal(getRouteSurface(id), 'app');
  }
  for (const id of CONSOLE_PAGE_IDS) {
    assert.equal(getRouteSurface(id), 'console');
  }
  for (const id of ADMIN_PAGE_IDS) {
    assert.equal(getRouteSurface(id), 'admin');
  }
});

test('formatRouteHash round-trips all dedicated page IDs', () => {
  assert.equal(formatRouteHash('home'), '#overview');
  assert.equal(formatRouteHash('home', 'pricing'), '#pricing');
  for (const id of ALL_DEDICATED_PAGE_IDS) {
    const hash = formatRouteHash(id);
    assert.equal(hash, `#/${id}`);
    assert.deepEqual(parseHashToRoute(hash), { page: id, sectionAnchor: null });
  }
});

test('every header, footer, and mobile quick link across all 4 locales maps to a complete dedicated page', () => {
  for (const [locale, t] of Object.entries(TRANSLATIONS)) {
    const pageBundle = PAGES_TRANSLATIONS[locale as keyof typeof PAGES_TRANSLATIONS];
    assert.ok(pageBundle, `Missing PAGES_TRANSLATIONS for locale ${locale}`);

    for (const group of t.header.navGroups) {
      const groupParsed = parseHashToRoute(group.href);
      assert.notEqual(
        groupParsed.page,
        'home',
        `Header group ${locale}:${group.id} must resolve to a dedicated page`,
      );
      assert.ok(isDedicatedPageId(groupParsed.page));

      for (const item of group.items) {
        const parsed = parseHashToRoute(item.href);
        assert.notEqual(
          parsed.page,
          'home',
          `Header dropdown item ${locale}:${group.id}:${item.label} (${item.href}) must resolve to a dedicated page`,
        );
        assert.ok(isDedicatedPageId(parsed.page));
        const copy = pageBundle.pages[parsed.page];
        assert.ok(copy && copy.title.length > 0 && copy.sections.length > 0);
      }
    }

    for (const col of t.footer.columns) {
      for (const link of col.links) {
        const parsed = parseHashToRoute(link.href);
        assert.notEqual(
          parsed.page,
          'home',
          `Footer link ${locale}:${col.heading}:${link.label} (${link.href}) must resolve to a dedicated page`,
        );
        assert.ok(isDedicatedPageId(parsed.page));
        const copy = pageBundle.pages[parsed.page];
        assert.ok(copy && copy.title.length > 0);
      }
    }

    assert.ok(t.footer.icpText.includes('ICP'));
    assert.ok(t.footer.policeText.includes('公网安备'));

    const eco = ECOSYSTEM_TRANSLATIONS[locale as keyof typeof ECOSYSTEM_TRANSLATIONS];
    for (const quick of eco.mobileDrawer.quickLinks) {
      const parsed = parseHashToRoute(quick.href);
      assert.notEqual(
        parsed.page,
        'home',
        `Mobile drawer quickLink ${locale}:${quick.label} (${quick.href}) must resolve to a dedicated page`,
      );
      assert.ok(isDedicatedPageId(parsed.page));
    }
  }
});

test('all dedicated page metadata relations reference valid dedicated pages', () => {
  for (const id of ALL_DEDICATED_PAGE_IDS) {
    const meta = DEDICATED_PAGES[id];
    assert.ok(meta.related.length >= 2, `Expected related pages for ${id}`);
    for (const rel of meta.related) {
      assert.ok(isDedicatedPageId(rel), `Invalid related page ${rel} on ${id}`);
    }
    if (meta.secondaryRoute && meta.secondaryRoute !== 'home') {
      assert.ok(
        isDedicatedPageId(meta.secondaryRoute),
        `Invalid secondaryRoute ${meta.secondaryRoute} on ${id}`,
      );
    }
  }
});

test('getActiveHeaderSelection guarantees strictly one active header item for home and every dedicated route', () => {
  assert.deepEqual(getActiveHeaderSelection('home'), {
    isHome: true,
    activeNavGroupId: null,
    activeRefId: null,
  });
  assert.deepEqual(getActiveHeaderSelection('developers/api-reference'), {
    isHome: false,
    activeNavGroupId: null,
    activeRefId: 'api-reference',
  });
  assert.deepEqual(getActiveHeaderSelection('developers/api-workbench'), {
    isHome: false,
    activeNavGroupId: null,
    activeRefId: 'api-reference',
  });
  assert.deepEqual(getActiveHeaderSelection('developers/sdk-reference'), {
    isHome: false,
    activeNavGroupId: null,
    activeRefId: 'sdk-reference',
  });
  assert.deepEqual(getActiveHeaderSelection('developers/sdk-workbench'), {
    isHome: false,
    activeNavGroupId: null,
    activeRefId: 'sdk-reference',
  });

  for (const id of ALL_DEDICATED_PAGE_IDS) {
    const sel = getActiveHeaderSelection(id);
    const activeCount =
      (sel.isHome ? 1 : 0) + (sel.activeNavGroupId ? 1 : 0) + (sel.activeRefId ? 1 : 0);
    assert.equal(activeCount, 1, `Expected strictly 1 active header item for ${id}`);
  }
});
