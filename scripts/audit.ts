import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAllPrerenderViews, viewToPath } from '../src/utils/routes.ts';

const scriptDir = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(scriptDir, '..', 'dist');

interface RouteAudit {
  route: string;
  file: string;
  exists: boolean;
  hasTitle: boolean;
  hasDescription: boolean;
  hasCanonical: boolean;
  canonicalMatches: boolean;
  schemaCount: number;
  schemasValid: boolean;
  h1Count: number;
  hasMain: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
  rootContentLength: number;
  brokenLinks: string[];
  missingAssets: string[];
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

function auditHtml(route: string, file: string): RouteAudit {
  const result: RouteAudit = {
    route,
    file,
    exists: fs.existsSync(file),
    hasTitle: false,
    hasDescription: false,
    hasCanonical: false,
    canonicalMatches: false,
    schemaCount: 0,
    schemasValid: true,
    h1Count: 0,
    hasMain: false,
    hasHeader: false,
    hasFooter: false,
    rootContentLength: 0,
    brokenLinks: [],
    missingAssets: [],
  };

  if (!result.exists) return result;
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  result.hasTitle = Boolean(titleMatch && titleMatch[1].trim().length >= 10);

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  result.hasDescription = Boolean(descMatch && descMatch[1].trim().length >= 50);

  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  result.hasCanonical = Boolean(canonMatch);
  result.canonicalMatches = Boolean(canonMatch && canonMatch[1] === `https://ahadex.fun${route}`);

  const schemaMatches = [
    ...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  result.schemaCount = schemaMatches.length;
  for (const m of schemaMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (!parsed['@context'] || !parsed['@type']) {
        result.schemasValid = false;
      }
    } catch {
      result.schemasValid = false;
    }
  }

  const rootMatch = html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/i);
  const rootHtml = rootMatch ? rootMatch[1] : '';
  result.rootContentLength = rootHtml.trim().length;
  result.h1Count = (rootHtml.match(/<h1[\s>]/gi) || []).length;
  result.hasMain = /<main[\s>]/i.test(rootHtml);
  result.hasHeader = /<header[\s>]/i.test(rootHtml);
  result.hasFooter = /<footer[\s>]/i.test(rootHtml);

  // Check internal href links
  const hrefMatches = [...rootHtml.matchAll(/<a[^>]+href="(\/[^"]*)"/gi)];
  for (const m of hrefMatches) {
    const href = m[1];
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

  return result;
}

function run(): void {
  const views = getAllPrerenderViews();
  const audits = views.map((view) => {
    const route = viewToPath(view);
    const file =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\/|\/$/g, ''), 'index.html');
    return auditHtml(route, file);
  });

  const extraFiles = ['sitemap.xml', 'robots.txt', 'llms.txt'].map((f) => ({
    file: f,
    exists: fs.existsSync(path.join(distDir, f)),
  }));

  let failures = 0;
  for (const a of audits) {
    const bad =
      !a.exists ||
      !a.hasTitle ||
      !a.hasDescription ||
      !a.hasCanonical ||
      !a.canonicalMatches ||
      a.schemaCount < 1 ||
      !a.schemasValid ||
      a.h1Count !== 1 ||
      !a.hasMain ||
      !a.hasHeader ||
      !a.hasFooter ||
      a.rootContentLength < 200 ||
      a.brokenLinks.length > 0 ||
      a.missingAssets.length > 0;
    if (bad) {
      failures++;
      console.error('FAIL:', a.route, JSON.stringify(a));
    }
  }

  for (const ef of extraFiles) {
    if (!ef.exists) {
      failures++;
      console.error(`FAIL: missing dist/${ef.file}`);
    }
  }

  // Report JS bundle sizes
  const assetsDir = path.join(distDir, 'assets');
  const jsChunks = fs
    .readdirSync(assetsDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => ({
      name: f,
      bytes: fs.statSync(path.join(assetsDir, f)).size,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  const summary = {
    totalRoutes: audits.length,
    passedRoutes: audits.length - failures,
    failures,
    extraFiles,
    jsChunks,
  };
  console.log(JSON.stringify(summary, null, 2));

  if (failures > 0) {
    process.exit(1);
  }
}

run();
