import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLES, DEVICES } from '../src/data/catalog.ts';
import { parseEditorialDateToIso } from '../src/utils/dates.ts';
import {
  CANONICAL_ORIGIN,
  getAllPrerenderViews,
  getContentLastMod,
  viewToPath,
} from '../src/utils/routes.ts';

const scriptDir = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(scriptDir, '..', 'dist');

interface RouteAudit {
  route: string;
  file: string;
  exists: boolean;
  title: string;
  description: string;
  canonical: string | null;
  robots: string | null;
  schemaCount: number;
  schemasErrors: string[];
  h1Count: number;
  h1Text: string;
  hasMain: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
  rootContentLength: number;
  brokenLinks: string[];
  missingAssets: string[];
  articleErrors: string[];
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function resolveDistPath(urlPath: string): string | null {
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return null;

  const direct = path.join(distDir, clean);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;

  const indexCandidate = path.join(distDir, clean.replace(/^\/|\/$/g, ''), 'index.html');
  if (fs.existsSync(indexCandidate) && fs.statSync(indexCandidate).isFile()) return indexCandidate;

  return null;
}

function validateSchemaObject(schema: Record<string, unknown>, route: string): string[] {
  const errs: string[] = [];
  if (schema['@context'] !== 'https://schema.org') {
    errs.push(`${route}: invalid @context`);
  }
  const type = schema['@type'];
  if (typeof type !== 'string' || !type) {
    errs.push(`${route}: missing @type`);
    return errs;
  }

  if (type === 'TechArticle' || type === 'Article') {
    const required = ['headline', 'description', 'image', 'datePublished', 'dateModified', 'mainEntityOfPage', 'author', 'publisher'];
    for (const key of required) {
      if (!schema[key]) errs.push(`${route}: ${type} missing ${key}`);
    }
    const pub = String(schema['datePublished'] ?? '');
    const mod = String(schema['dateModified'] ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(pub)) errs.push(`${route}: invalid datePublished "${pub}"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(mod)) errs.push(`${route}: invalid dateModified "${mod}"`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(pub) && /^\d{4}-\d{2}-\d{2}$/.test(mod) && mod < pub) {
      errs.push(`${route}: dateModified (${mod}) earlier than datePublished (${pub})`);
    }
  }

  if (type === 'BreadcrumbList') {
    const items = schema['itemListElement'];
    if (!Array.isArray(items) || items.length < 2) {
      errs.push(`${route}: BreadcrumbList needs >= 2 items`);
    } else {
      items.forEach((item, idx) => {
        const entry = item as Record<string, unknown>;
        if (entry['position'] !== idx + 1 || !entry['name'] || !entry['item']) {
          errs.push(`${route}: invalid BreadcrumbList item at index ${idx}`);
        }
      });
    }
  }

  if (type === 'FAQPage') {
    const entities = schema['mainEntity'];
    if (!Array.isArray(entities) || entities.length < 1) {
      errs.push(`${route}: FAQPage missing mainEntity`);
    } else {
      for (const q of entities) {
        const qObj = q as Record<string, unknown>;
        const ans = qObj['acceptedAnswer'] as Record<string, unknown> | undefined;
        if (qObj['@type'] !== 'Question' || !qObj['name'] || !ans || ans['@type'] !== 'Answer' || !ans['text']) {
          errs.push(`${route}: invalid FAQPage Question/Answer`);
        }
      }
    }
  }

  return errs;
}

function auditHtml(route: string, file: string, expectCanonical = true): RouteAudit {
  const result: RouteAudit = {
    route,
    file,
    exists: fs.existsSync(file),
    title: '',
    description: '',
    canonical: null,
    robots: null,
    schemaCount: 0,
    schemasErrors: [],
    h1Count: 0,
    h1Text: '',
    hasMain: false,
    hasHeader: false,
    hasFooter: false,
    rootContentLength: 0,
    brokenLinks: [],
    missingAssets: [],
    articleErrors: [],
  };

  if (!result.exists) return result;
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  result.title = titleMatch ? decodeEntities(titleMatch[1].trim()) : '';

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  result.description = descMatch ? decodeEntities(descMatch[1].trim()) : '';

  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  result.canonical = canonMatch ? canonMatch[1] : null;

  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  result.robots = robotsMatch ? robotsMatch[1] : null;

  const schemaMatches = [
    ...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  result.schemaCount = schemaMatches.length;
  for (const m of schemaMatches) {
    try {
      const parsed = JSON.parse(m[1]) as Record<string, unknown>;
      result.schemasErrors.push(...validateSchemaObject(parsed, route));
    } catch {
      result.schemasErrors.push(`${route}: malformed JSON-LD`);
    }
  }

  const rootMatch = html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/i);
  const rootHtml = rootMatch ? rootMatch[1] : '';
  result.rootContentLength = rootHtml.trim().length;

  const h1Matches = [...rootHtml.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  result.h1Count = h1Matches.length;
  result.h1Text = h1Matches[0] ? stripTags(h1Matches[0][1]) : '';
  result.hasMain = /<main[\s>]/i.test(rootHtml);
  result.hasHeader = /<header[\s>]/i.test(rootHtml);
  result.hasFooter = /<footer[\s>]/i.test(rootHtml);

  // Ensure initial React HTML doesn't accidentally ship a loading skeleton
  if (rootHtml.includes('Loading view…') || rootHtml.includes('animate-pulse')) {
    result.articleErrors.push(`${route}: prerendered HTML contains Suspense loading fallback`);
  }

  // Check internal href links
  const hrefMatches = [...rootHtml.matchAll(/<a[^>]+href="(\/[^"]*)"/gi)];
  for (const m of hrefMatches) {
    const href = m[1];
    if (href === '#main-content') continue;
    if (!resolveDistPath(href)) {
      result.brokenLinks.push(href);
    }
  }

  // Check local assets referenced via script/link/img
  const assetMatches = [
    ...html.matchAll(/<script[^>]+src="(\/[^"]+)"/gi),
    ...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(\/[^"]+)"/gi),
    ...rootHtml.matchAll(/<img[^>]+src="(\/[^"]+)"/gi),
  ];
  for (const m of assetMatches) {
    const asset = m[1];
    if (!resolveDistPath(asset)) {
      result.missingAssets.push(asset);
    }
  }

  // Article-specific HTML presence checks
  if (expectCanonical && route.startsWith('/guides/')) {
    const slug = route.replace(/^\/guides\/|\/$/g, '');
    const article = ARTICLES.find((a) => a.slug === slug);
    const plainText = stripTags(rootHtml);
    if (!article) {
      result.articleErrors.push(`${route}: slug missing from catalog`);
    } else {
      if (!plainText.includes(article.title)) {
        result.articleErrors.push(`${route}: rendered HTML missing article title`);
      }
      if (!plainText.includes(article.author)) {
        result.articleErrors.push(`${route}: rendered HTML missing article author`);
      }
      for (const spot of article.spotlights) {
        const dev = DEVICES.find((d) => d.id === spot.deviceId);
        if (!dev) {
          result.articleErrors.push(`${route}: spotlight references unknown device "${spot.deviceId}"`);
        } else if (!plainText.includes(dev.name)) {
          result.articleErrors.push(`${route}: rendered HTML missing spotlight device "${dev.name}"`);
        }
      }
      for (const faq of article.faqs) {
        if (!plainText.includes(faq.question)) {
          result.articleErrors.push(`${route}: rendered HTML missing FAQ "${faq.question}"`);
        }
      }
      // Verify no other article's unique first FAQ question leaked into this article
      for (const other of ARTICLES) {
        if (other.slug === article.slug) continue;
        const otherFirstFaq = other.faqs[0]?.question;
        if (otherFirstFaq && !article.faqs.some((f) => f.question === otherFirstFaq)) {
          if (plainText.includes(otherFirstFaq)) {
            result.articleErrors.push(`${route}: leaked FAQ from "${other.slug}"`);
          }
        }
      }
    }
  }

  return result;
}

function auditArticleCatalogUniqueness(): string[] {
  const errors: string[] = [];
  const verdictReasons = new Set<string>();
  const spotlightTexts = new Set<string>();
  const faqQuestions = new Set<string>();
  const takeawayTexts = new Set<string>();
  const publishedDates = new Set<string>();

  for (const a of ARTICLES) {
    if (a.toc.length < 3) errors.push(`${a.slug}: needs >= 3 TOC entries`);
    if (a.quickVerdicts.length < 2) errors.push(`${a.slug}: needs >= 2 quickVerdicts`);
    if (a.spotlights.length < 2) errors.push(`${a.slug}: needs >= 2 spotlights`);
    if (a.buyingAdvice.length < 2) errors.push(`${a.slug}: needs >= 2 buyingAdvice rows`);
    if (a.keyTakeaways.length < 2) errors.push(`${a.slug}: needs >= 2 keyTakeaways`);
    if (a.faqs.length < 2) errors.push(`${a.slug}: needs >= 2 faqs`);

    const pubIso = parseEditorialDateToIso(a.publishedDate);
    const updIso = parseEditorialDateToIso(a.updatedDate);
    if (updIso < pubIso) errors.push(`${a.slug}: updatedDate < publishedDate`);
    publishedDates.add(pubIso);

    for (const v of a.quickVerdicts) {
      if (verdictReasons.has(v.reason)) errors.push(`${a.slug}: duplicate quickVerdict reason`);
      verdictReasons.add(v.reason);
    }
    for (const s of a.spotlights) {
      for (const field of [s.verdictSummary, s.performanceAnalysis, s.cameraAnalysis, s.batteryAnalysis]) {
        if (spotlightTexts.has(field)) errors.push(`${a.slug}: duplicate spotlight prose`);
        spotlightTexts.add(field);
      }
    }
    for (const f of a.faqs) {
      if (faqQuestions.has(f.question)) errors.push(`${a.slug}: duplicate FAQ question "${f.question}"`);
      faqQuestions.add(f.question);
    }
    for (const t of a.keyTakeaways) {
      if (takeawayTexts.has(t)) errors.push(`${a.slug}: duplicate keyTakeaway`);
      takeawayTexts.add(t);
    }
  }

  if (publishedDates.size < 2) {
    errors.push('All articles share the exact same publishedDate (must use real individual dates)');
  }

  return errors;
}

function run(): void {
  const views = getAllPrerenderViews();
  const globalErrors: string[] = [];
  const audits = views.map((view) => {
    const route = viewToPath(view);
    const file =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\/|\/$/g, ''), 'index.html');
    return auditHtml(route, file, true);
  });

  // Duplicate checks across all canonical routes
  const seenTitles = new Map<string, string>();
  const seenDescriptions = new Map<string, string>();
  const seenCanonicals = new Map<string, string>();
  const seenH1s = new Map<string, string>();

  for (const a of audits) {
    if (a.title) {
      if (seenTitles.has(a.title)) {
        globalErrors.push(`Duplicate title on ${a.route} and ${seenTitles.get(a.title)}: "${a.title}"`);
      } else {
        seenTitles.set(a.title, a.route);
      }
    }
    if (a.description) {
      if (seenDescriptions.has(a.description)) {
        globalErrors.push(`Duplicate description on ${a.route} and ${seenDescriptions.get(a.description)}`);
      } else {
        seenDescriptions.set(a.description, a.route);
      }
    }
    if (a.canonical) {
      if (seenCanonicals.has(a.canonical)) {
        globalErrors.push(`Duplicate canonical on ${a.route} and ${seenCanonicals.get(a.canonical)}: ${a.canonical}`);
      } else {
        seenCanonicals.set(a.canonical, a.route);
      }
    }
    if (a.h1Text) {
      if (seenH1s.has(a.h1Text)) {
        globalErrors.push(`Duplicate H1 on ${a.route} and ${seenH1s.get(a.h1Text)}: "${a.h1Text}"`);
      } else {
        seenH1s.set(a.h1Text, a.route);
      }
    }
  }

  // Catalog-level article uniqueness
  globalErrors.push(...auditArticleCatalogUniqueness());

  // Audit dist/404.html
  const notFoundFile = path.join(distDir, '404.html');
  const notFoundAudit = auditHtml('/404.html', notFoundFile, false);
  const notFoundErrors: string[] = [];
  if (!notFoundAudit.exists) {
    notFoundErrors.push('missing dist/404.html');
  } else {
    if (notFoundAudit.robots !== 'noindex, nofollow') {
      notFoundErrors.push(`404.html must have robots="noindex, nofollow", got "${notFoundAudit.robots}"`);
    }
    if (notFoundAudit.canonical !== null) {
      notFoundErrors.push(`404.html must NOT emit a canonical URL, got "${notFoundAudit.canonical}"`);
    }
    if (notFoundAudit.h1Count !== 1 || !/not found/i.test(notFoundAudit.h1Text)) {
      notFoundErrors.push(`404.html must contain one "Not Found" H1, got "${notFoundAudit.h1Text}"`);
    }
    if (notFoundAudit.brokenLinks.length > 0) {
      notFoundErrors.push(`404.html broken links: ${notFoundAudit.brokenLinks.join(', ')}`);
    }
    if (notFoundAudit.missingAssets.length > 0) {
      notFoundErrors.push(`404.html missing assets: ${notFoundAudit.missingAssets.join(', ')}`);
    }
  }
  globalErrors.push(...notFoundErrors);

  // Audit sitemap.xml
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const sitemapErrors: string[] = [];
  const expectedMap = new Map(views.map((v) => [`${CANONICAL_ORIGIN}${viewToPath(v)}`, getContentLastMod(v)]));
  if (!fs.existsSync(sitemapPath)) {
    sitemapErrors.push('missing dist/sitemap.xml');
  } else {
    const xml = fs.readFileSync(sitemapPath, 'utf8');
    const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)];
    if (entries.length !== expectedMap.size) {
      sitemapErrors.push(`sitemap entry count ${entries.length} !== expected ${expectedMap.size}`);
    }
    const seenLocs = new Set<string>();
    for (const e of entries) {
      const loc = decodeEntities(e[1]);
      const lastmod = e[2];
      if (loc.includes('404')) sitemapErrors.push(`sitemap must not contain 404: ${loc}`);
      if (!loc.startsWith(`${CANONICAL_ORIGIN}/`) || !loc.endsWith('/')) {
        sitemapErrors.push(`sitemap non-canonical URL: ${loc}`);
      }
      if (seenLocs.has(loc)) sitemapErrors.push(`sitemap duplicate URL: ${loc}`);
      seenLocs.add(loc);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
        sitemapErrors.push(`sitemap invalid lastmod for ${loc}: ${lastmod}`);
      }
      const expectedLastmod = expectedMap.get(loc);
      if (!expectedLastmod) {
        sitemapErrors.push(`sitemap unexpected URL: ${loc}`);
      } else if (expectedLastmod !== lastmod) {
        sitemapErrors.push(`sitemap stale lastmod for ${loc}: got ${lastmod}, expected ${expectedLastmod}`);
      }
    }
  }
  globalErrors.push(...sitemapErrors);

  // Audit robots.txt & llms.txt
  const extraFiles = ['sitemap.xml', 'robots.txt', 'llms.txt', '404.html'].map((f) => ({
    file: f,
    exists: fs.existsSync(path.join(distDir, f)),
  }));
  const robotsPath = path.join(distDir, 'robots.txt');
  if (!fs.existsSync(robotsPath) || !fs.readFileSync(robotsPath, 'utf8').includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`)) {
    globalErrors.push('robots.txt missing canonical Sitemap directive');
  }
  for (const ef of extraFiles) {
    if (!ef.exists) globalErrors.push(`missing dist/${ef.file}`);
  }

  // Per-route validation
  let routeFailures = 0;
  for (const a of audits) {
    const reasons: string[] = [];
    if (!a.exists) reasons.push('file missing');
    if (a.title.length < 15 || a.title.length > 85) reasons.push(`bad title length (${a.title.length})`);
    if (a.description.length < 50 || a.description.length > 165) reasons.push(`bad desc length (${a.description.length})`);
    if (!a.canonical || a.canonical !== `${CANONICAL_ORIGIN}${a.route}`) reasons.push(`canonical mismatch (${a.canonical})`);
    if (a.robots !== 'index, follow') reasons.push(`robots="${a.robots}"`);
    if (a.schemaCount < 1) reasons.push('missing JSON-LD');
    reasons.push(...a.schemasErrors);
    if (a.h1Count !== 1) reasons.push(`h1Count=${a.h1Count}`);
    if (!a.hasMain) reasons.push('missing <main>');
    if (!a.hasHeader) reasons.push('missing <header>');
    if (!a.hasFooter) reasons.push('missing <footer>');
    if (a.rootContentLength < 400) reasons.push(`root HTML too small (${a.rootContentLength})`);
    if (a.brokenLinks.length > 0) reasons.push(`broken links: ${a.brokenLinks.join(', ')}`);
    if (a.missingAssets.length > 0) reasons.push(`missing assets: ${a.missingAssets.join(', ')}`);
    reasons.push(...a.articleErrors);

    if (reasons.length > 0) {
      routeFailures++;
      console.error(`FAIL ${a.route}:`, reasons.join('; '));
    }
  }

  for (const err of globalErrors) {
    console.error('FAIL GLOBAL:', err);
  }

  const assetsDir = path.join(distDir, 'assets');
  const jsChunks = fs
    .readdirSync(assetsDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => ({
      name: f,
      bytes: fs.statSync(path.join(assetsDir, f)).size,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  const totalFailures = routeFailures + globalErrors.length;
  console.log(
    JSON.stringify(
      {
        totalRoutes: audits.length,
        passedRoutes: audits.length - routeFailures,
        routeFailures,
        globalErrorCount: globalErrors.length,
        notFoundOk: notFoundErrors.length === 0,
        sitemapOk: sitemapErrors.length === 0,
        extraFiles,
        jsChunks,
      },
      null,
      2
    )
  );

  if (totalFailures > 0) {
    process.exit(1);
  }
}

run();
