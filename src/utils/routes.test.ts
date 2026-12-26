import assert from 'node:assert/strict';
import test from 'node:test';
import { ARTICLES } from '../data/catalog.ts';
import { maxIsoDate, parseEditorialDateToIso } from './dates.ts';
import {
  CANONICAL_ORIGIN,
  getAllPrerenderViews,
  getCanonicalUrl,
  getContentLastMod,
  parsePathnameToView,
  viewToPath,
} from './routes.ts';
import { buildPageSeo } from './seo.ts';

test('round-trips all prerenderable routes with trailing-slash canonicals', () => {
  const views = getAllPrerenderViews();
  assert.equal(views.length, 25, `expected 25 canonical routes, got ${views.length}`);

  for (const view of views) {
    const pathname = viewToPath(view);
    assert.ok(pathname.startsWith('/'), `path must start with /: ${pathname}`);
    assert.ok(pathname.endsWith('/'), `path must end with /: ${pathname}`);
    const parsed = parsePathnameToView(pathname);
    assert.deepEqual(parsed, view);
    assert.equal(getCanonicalUrl(view), `${CANONICAL_ORIGIN}${pathname}`);
  }
});

test('returns real not-found view for unknown paths, invalid article slugs, and invalid categories', () => {
  const cmp = parsePathnameToView('/compare/', '?left=poco-x7-pro&right=pixel-9a');
  assert.deepEqual(cmp, { type: 'compare', leftId: 'poco-x7-pro', rightId: 'pixel-9a' });

  const noSlash = parsePathnameToView('/about');
  assert.deepEqual(noSlash, { type: 'trust', page: 'about' });

  const unknown = parsePathnameToView('/does-not-exist/page');
  assert.deepEqual(unknown, { type: 'not-found', requestedPath: '/does-not-exist/page' });

  const badSlug = parsePathnameToView('/guides/does-not-exist/');
  assert.deepEqual(badSlug, { type: 'not-found', requestedPath: '/guides/does-not-exist/' });

  const badCat = parsePathnameToView('/category/nonexistent/');
  assert.deepEqual(badCat, { type: 'not-found', requestedPath: '/category/nonexistent/' });

  assert.equal(getCanonicalUrl(unknown), null);
  const seo404 = buildPageSeo(unknown);
  assert.equal(seo404.robots, 'noindex, nofollow');
  assert.equal(seo404.canonicalUrl, null);
  assert.equal(seo404.schemas.length, 0);
});

test('parses editorial dates strictly into ISO 8601', () => {
  assert.equal(parseEditorialDateToIso('December 12, 2026'), '2026-12-12');
  assert.equal(parseEditorialDateToIso('November 24, 2026'), '2026-11-24');
  assert.equal(parseEditorialDateToIso('December 2026'), '2026-12-01');
  assert.equal(parseEditorialDateToIso('2026-12-19'), '2026-12-19');
  assert.throws(() => parseEditorialDateToIso('Not a real date'));
  assert.equal(maxIsoDate(['2026-11-24', '2026-12-22', '2026-12-15']), '2026-12-22');
});

test('builds unique SEO metadata, real article dates, and valid JSON-LD schemas for every route', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const canonicals = new Set<string>();
  const articlePublishedDates = new Set<string>();

  for (const view of getAllPrerenderViews()) {
    const seo = buildPageSeo(view);
    assert.ok(seo.title.length >= 15 && seo.title.length <= 85, `bad title len: ${seo.title}`);
    assert.ok(seo.description.length >= 60 && seo.description.length <= 165, `bad desc len: ${seo.description}`);
    assert.ok(seo.canonicalUrl && seo.canonicalUrl.startsWith(`${CANONICAL_ORIGIN}/`), `bad canonical: ${seo.canonicalUrl}`);
    assert.ok(seo.canonicalUrl.endsWith('/'), `canonical missing trailing slash: ${seo.canonicalUrl}`);
    assert.equal(seo.robots, 'index, follow');
    assert.ok(seo.schemas.length >= 1, `missing schema for ${seo.canonicalUrl}`);

    for (const s of seo.schemas) {
      assert.equal(s['@context'], 'https://schema.org');
      assert.ok(typeof s['@type'] === 'string');
    }

    if (view.type === 'article') {
      const article = ARTICLES.find((a) => a.slug === view.slug)!;
      const techArticle = seo.schemas.find((s) => s['@type'] === 'TechArticle')!;
      assert.equal(techArticle['datePublished'], parseEditorialDateToIso(article.publishedDate));
      assert.equal(techArticle['dateModified'], parseEditorialDateToIso(article.updatedDate));
      assert.equal(getContentLastMod(view), parseEditorialDateToIso(article.updatedDate));
      articlePublishedDates.add(String(techArticle['datePublished']));
    } else {
      assert.match(getContentLastMod(view), /^\d{4}-\d{2}-\d{2}$/);
    }

    assert.ok(!titles.has(seo.title), `duplicate title: ${seo.title}`);
    assert.ok(!descriptions.has(seo.description), `duplicate description: ${seo.description}`);
    assert.ok(!canonicals.has(seo.canonicalUrl), `duplicate canonical: ${seo.canonicalUrl}`);
    titles.add(seo.title);
    descriptions.add(seo.description);
    canonicals.add(seo.canonicalUrl);
  }

  assert.equal(articlePublishedDates.size, ARTICLES.length, 'each article must have its own publishedDate');
});

test('every article has complete, non-duplicated editorial sections', () => {
  const seenFaqs = new Set<string>();
  const seenVerdicts = new Set<string>();
  const seenSpotlights = new Set<string>();
  const seenTakeaways = new Set<string>();

  for (const article of ARTICLES) {
    assert.ok(article.toc.length >= 3, `${article.slug} toc too short`);
    assert.ok(article.quickVerdicts.length >= 2, `${article.slug} quickVerdicts too short`);
    assert.ok(article.spotlights.length >= 2, `${article.slug} spotlights too short`);
    assert.ok(article.buyingAdvice.length >= 2, `${article.slug} buyingAdvice too short`);
    assert.ok(article.keyTakeaways.length >= 2, `${article.slug} keyTakeaways too short`);
    assert.ok(article.faqs.length >= 2, `${article.slug} faqs too short`);

    for (const q of article.faqs) {
      assert.ok(!seenFaqs.has(q.question), `duplicate FAQ question: ${q.question}`);
      seenFaqs.add(q.question);
    }
    for (const v of article.quickVerdicts) {
      assert.ok(!seenVerdicts.has(v.reason), `duplicate verdict reason in ${article.slug}`);
      seenVerdicts.add(v.reason);
    }
    for (const s of article.spotlights) {
      assert.ok(!seenSpotlights.has(s.verdictSummary), `duplicate spotlight summary in ${article.slug}`);
      seenSpotlights.add(s.verdictSummary);
    }
    for (const t of article.keyTakeaways) {
      assert.ok(!seenTakeaways.has(t), `duplicate key takeaway in ${article.slug}`);
      seenTakeaways.add(t);
    }
  }
});
