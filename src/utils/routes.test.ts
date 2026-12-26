import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CANONICAL_ORIGIN,
  getAllPrerenderViews,
  getCanonicalUrl,
  parsePathnameToView,
  viewToPath,
} from './routes.ts';
import { buildPageSeo } from './seo.ts';

test('round-trips all prerenderable routes with trailing-slash canonicals', () => {
  const views = getAllPrerenderViews();
  assert.ok(views.length >= 20, `expected >= 20 routes, got ${views.length}`);

  for (const view of views) {
    const pathname = viewToPath(view);
    assert.ok(pathname.startsWith('/'), `path must start with /: ${pathname}`);
    assert.ok(pathname.endsWith('/'), `path must end with /: ${pathname}`);
    const parsed = parsePathnameToView(pathname);
    assert.deepEqual(parsed, view);
    assert.equal(getCanonicalUrl(view), `${CANONICAL_ORIGIN}${pathname}`);
  }
});

test('parses compare query parameters and strips invalid routes to home', () => {
  const cmp = parsePathnameToView('/compare/', '?left=poco-x7-pro&right=pixel-9a');
  assert.deepEqual(cmp, { type: 'compare', leftId: 'poco-x7-pro', rightId: 'pixel-9a' });

  const noSlash = parsePathnameToView('/about');
  assert.deepEqual(noSlash, { type: 'trust', page: 'about' });

  const unknown = parsePathnameToView('/does-not-exist/page');
  assert.deepEqual(unknown, { type: 'home' });
});

test('builds unique SEO metadata and valid JSON-LD schemas for every route', () => {
  const titles = new Set<string>();
  const canonicals = new Set<string>();

  for (const view of getAllPrerenderViews()) {
    const seo = buildPageSeo(view);
    assert.ok(seo.title.length >= 15 && seo.title.length <= 85, `bad title len: ${seo.title}`);
    assert.ok(seo.description.length >= 60 && seo.description.length <= 165, `bad desc len: ${seo.description}`);
    assert.ok(seo.canonicalUrl.startsWith(`${CANONICAL_ORIGIN}/`), `bad canonical: ${seo.canonicalUrl}`);
    assert.ok(seo.canonicalUrl.endsWith('/'), `canonical missing trailing slash: ${seo.canonicalUrl}`);
    assert.ok(seo.schemas.length >= 1, `missing schema for ${seo.canonicalUrl}`);

    for (const s of seo.schemas) {
      assert.equal(s['@context'], 'https://schema.org');
      assert.ok(typeof s['@type'] === 'string');
    }

    assert.ok(!titles.has(seo.title), `duplicate title: ${seo.title}`);
    assert.ok(!canonicals.has(seo.canonicalUrl), `duplicate canonical: ${seo.canonicalUrl}`);
    titles.add(seo.title);
    canonicals.add(seo.canonicalUrl);
  }
});
