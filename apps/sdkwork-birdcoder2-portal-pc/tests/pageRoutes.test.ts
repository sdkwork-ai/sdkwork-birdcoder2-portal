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
  buildWorkbenchPath,
  CONSOLE_PAGE_IDS,
  DEDICATED_PAGES,
  formatRouteHash,
  formatRoutePath,
  getActiveHeaderSelection,
  getRouteSurface,
  isDedicatedPageId,
  parseHashQueryParams,
  parseHashToRoute,
  parseLocationToRoute,
  parsePathToRoute,
  parseRouteHref,
  parseRouteQueryParams,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('parseRouteHref resolves history paths, console/admin routes, home anchors, and legacy hashes', () => {
  assert.deepEqual(parseRouteHref(''), { page: 'home', sectionAnchor: null });
  assert.deepEqual(parseRouteHref('/'), { page: 'home', sectionAnchor: null });
  assert.deepEqual(parseRouteHref('#'), { page: 'home', sectionAnchor: null });
  assert.deepEqual(parseRouteHref('/#overview'), { page: 'home', sectionAnchor: 'overview' });
  assert.deepEqual(parseRouteHref('#overview'), { page: 'home', sectionAnchor: 'overview' });
  assert.deepEqual(parseRouteHref('#surfaces'), { page: 'home', sectionAnchor: 'surfaces' });
  assert.deepEqual(parseRouteHref('/#pricing'), { page: 'home', sectionAnchor: 'pricing' });
  assert.deepEqual(parseRouteHref('/products/appstore'), {
    page: 'products/appstore',
    sectionAnchor: null,
  });
  assert.deepEqual(parseRouteHref('/company/news/'), {
    page: 'company/news',
    sectionAnchor: null,
  });
  assert.deepEqual(parseRouteHref('/legal/terms'), {
    page: 'legal/terms',
    sectionAnchor: null,
  });
  assert.deepEqual(parseRouteHref('/console'), {
    page: 'console/workspace',
    sectionAnchor: null,
  });
  assert.deepEqual(parseRouteHref('/admin'), {
    page: 'admin/operations',
    sectionAnchor: null,
  });
  assert.deepEqual(
    parseRouteHref('/developers/api-workbench?collection=col-stripe-payments&endpoint=stripe-charge'),
    {
      page: 'developers/api-workbench',
      sectionAnchor: null,
    },
  );
  assert.deepEqual(
    parseRouteHref('/developers/sdk-workbench?pkg=typescript&method=ts-reviews-run'),
    {
      page: 'developers/sdk-workbench',
      sectionAnchor: null,
    },
  );
  assert.deepEqual(parseRouteHref('/non-existent/route'), {
    page: 'home',
    sectionAnchor: null,
  });
  // Legacy hash hrefs still parse so old shared links and unmigrated data keep resolving.
  assert.deepEqual(parseRouteHref('#/products/appstore'), {
    page: 'products/appstore',
    sectionAnchor: null,
  });
  assert.deepEqual(parseRouteHref('#/non-existent/route'), {
    page: 'home',
    sectionAnchor: null,
  });
  assert.deepEqual(parseHashToRoute('#/legal/terms'), {
    page: 'legal/terms',
    sectionAnchor: null,
  });
  assert.deepEqual(parsePathToRoute('/products/appstore'), {
    page: 'products/appstore',
    sectionAnchor: null,
  });
  assert.deepEqual(parsePathToRoute('/'), { page: 'home', sectionAnchor: null });

  const builtApiPath = buildWorkbenchPath('developers/api-workbench', {
    collection: 'col-stripe-payments',
    endpoint: 'stripe-charge',
  });
  assert.equal(
    builtApiPath,
    '/developers/api-workbench?collection=col-stripe-payments&endpoint=stripe-charge',
  );
  const parsedParams = parseRouteQueryParams(builtApiPath);
  assert.equal(parsedParams.get('collection'), 'col-stripe-payments');
  assert.equal(parsedParams.get('endpoint'), 'stripe-charge');
  // Legacy hash builder/parser keep their old shape for compatibility.
  const builtApiHash = buildWorkbenchHash('developers/api-workbench', {
    collection: 'col-stripe-payments',
    endpoint: 'stripe-charge',
  });
  assert.equal(
    builtApiHash,
    '#/developers/api-workbench?collection=col-stripe-payments&endpoint=stripe-charge',
  );
  assert.equal(parseHashQueryParams(builtApiHash).get('endpoint'), 'stripe-charge');
});

test('parseLocationToRoute prefers the pathname and preserves legacy hash queries', () => {
  assert.deepEqual(
    parseLocationToRoute({ pathname: '/products/appstore', search: '', hash: '' }),
    { page: 'products/appstore', sectionAnchor: null, search: '' },
  );
  assert.deepEqual(
    parseLocationToRoute({
      pathname: '/developers/api-workbench',
      search: '?endpoint=stripe-charge',
      hash: '',
    }),
    { page: 'developers/api-workbench', sectionAnchor: null, search: '?endpoint=stripe-charge' },
  );
  assert.deepEqual(
    parseLocationToRoute({ pathname: '/', search: '', hash: '#/legal/terms' }),
    { page: 'legal/terms', sectionAnchor: null, search: '' },
  );
  assert.deepEqual(
    parseLocationToRoute({
      pathname: '/',
      search: '',
      hash: '#/developers/sdk-workbench?pkg=typescript&method=ts-reviews-run',
    }),
    {
      page: 'developers/sdk-workbench',
      sectionAnchor: null,
      search: '?pkg=typescript&method=ts-reviews-run',
    },
  );
  assert.deepEqual(
    parseLocationToRoute({ pathname: '/', search: '', hash: '#pricing' }),
    { page: 'home', sectionAnchor: 'pricing', search: '' },
  );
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

test('formatRoutePath round-trips all dedicated page IDs as history paths', () => {
  assert.equal(formatRoutePath('home'), '/');
  assert.equal(formatRoutePath('home', 'overview'), '/');
  assert.equal(formatRoutePath('home', 'pricing'), '/#pricing');
  for (const id of ALL_DEDICATED_PAGE_IDS) {
    const path = formatRoutePath(id);
    assert.equal(path, `/${id}`);
    assert.deepEqual(parseRouteHref(path), { page: id, sectionAnchor: null });
    assert.deepEqual(parsePathToRoute(path), { page: id, sectionAnchor: null });
  }
  assert.equal(formatRoutePath('console/workspace'), '/console/workspace');
  assert.equal(formatRoutePath('admin/operations'), '/admin/operations');
});

test('formatRouteHash keeps the legacy hash shape for compatibility', () => {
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
      const groupParsed = parseRouteHref(group.href);
      assert.ok(group.href.startsWith('/'), `Header group ${locale}:${group.id} must use a history path`);
      assert.notEqual(
        groupParsed.page,
        'home',
        `Header group ${locale}:${group.id} must resolve to a dedicated page`,
      );
      assert.ok(isDedicatedPageId(groupParsed.page));

      for (const item of group.items) {
        const parsed = parseRouteHref(item.href);
        assert.ok(item.href.startsWith('/'), `Header item ${locale}:${group.id}:${item.label} must use a history path`);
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
        const parsed = parseRouteHref(link.href);
        assert.ok(link.href.startsWith('/'), `Footer link ${locale}:${col.heading}:${link.label} must use a history path`);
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
      const parsed = parseRouteHref(quick.href);
      assert.ok(quick.href.startsWith('/'), `Mobile drawer quickLink ${locale}:${quick.label} must use a history path`);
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
