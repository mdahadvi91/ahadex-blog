import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ARTICLES } from '../src/data/catalog.ts';
import type { AppView } from '../src/types/ahadex.ts';
import {
  CANONICAL_ORIGIN,
  getAllPrerenderViews,
  getContentLastMod,
  viewToPath,
} from '../src/utils/routes.ts';
import { buildPageSeo } from '../src/utils/seo.ts';

const scriptDir = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const distDir = path.resolve(rootDir, 'dist');
const ssrOutDir = path.resolve(rootDir, 'dist-ssr');
const ssrEntryPath = path.resolve(ssrOutDir, 'entry-server.js');
const templatePath = path.resolve(distDir, 'index.html');

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHeadInjection(view: AppView): string {
  const seo = buildPageSeo(view);
  const tags: string[] = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
  ];

  if (seo.canonicalUrl) {
    tags.push(`<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`);
  }

  tags.push(
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
  );

  if (seo.canonicalUrl) {
    tags.push(`<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`);
  }

  tags.push(
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:site_name" content="AHADEX" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
  );

  for (const schema of seo.schemas) {
    tags.push(
      `<script type="application/ld+json" data-ahadex-schema="true">${JSON.stringify(schema)}</script>`
    );
  }

  return tags.join('\n    ');
}

function stripExistingSeoTags(html: string): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name="robots"[\s\S]*?\/>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?\/>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
}

async function run(): Promise<void> {
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing Vite client build output at ${templatePath}. Run "vite build" first.`);
  }
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(
      `Missing Vite SSR bundle at ${ssrEntryPath}. Run "vite build --ssr src/entry-server.tsx --outDir dist-ssr" first.`
    );
  }

  const ssrModule = (await import(pathToFileURL(ssrEntryPath).href)) as {
    render: (view: AppView) => string;
  };
  if (typeof ssrModule.render !== 'function') {
    throw new Error('SSR entry module must export a render(view) function.');
  }

  const rawTemplate = fs.readFileSync(templatePath, 'utf8');
  if (!rawTemplate.includes('<div id="root"></div>')) {
    throw new Error('Expected exact <div id="root"></div> mount point in dist/index.html.');
  }

  const cleanTemplate = stripExistingSeoTags(rawTemplate);
  const views = getAllPrerenderViews();
  const sitemapEntries: { loc: string; lastmod: string }[] = [];

  for (const view of views) {
    const routePath = viewToPath(view);
    const headBlock = buildHeadInjection(view);
    const appHtml = ssrModule.render(view);

    const headUpdated = cleanTemplate.replace('</head>', `    ${headBlock}\n  </head>`);
    const finalHtml = headUpdated.replace(
      '<div id="root"></div>',
      `<div id="root">${appHtml}</div>`
    );

    const outFile =
      routePath === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, routePath.replace(/^\/|\/$/g, ''), 'index.html');

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, finalHtml, 'utf8');

    sitemapEntries.push({
      loc: `${CANONICAL_ORIGIN}${routePath}`,
      lastmod: getContentLastMod(view),
    });
  }

  // Generate Cloudflare Pages-compatible dist/404.html (served with HTTP 404 for unknown routes)
  const notFoundView: AppView = { type: 'not-found', requestedPath: '/404.html' };
  const notFoundHead = buildHeadInjection(notFoundView);
  const notFoundHtml = ssrModule.render(notFoundView);
  const final404Html = cleanTemplate
    .replace('</head>', `    ${notFoundHead}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${notFoundHtml}</div>`);
  fs.writeFileSync(path.join(distDir, '404.html'), final404Html, 'utf8');

  // Generate sitemap.xml with real per-URL lastmod dates (404.html excluded)
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map((e) => `  <url><loc>${escapeHtml(e.loc)}</loc><lastmod>${e.lastmod}</lastmod></url>`)
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml
`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  // Generate llms.txt for AI search engines (GEO/AEO)
  const llmsTxt = `# AHADEX (ahadex.fun)
> Independent Technology Discovery & Buying Guides focused on smartphones, laptops, tablets, 3D hardware inspection, and transparent comparisons.

Note: ahadex.fun is separate from ahadex.online utility tools.

## Primary Guides
${ARTICLES.map((a) => `- [${a.title}](${CANONICAL_ORIGIN}/guides/${a.slug}/): ${a.summary}`).join('\n')}

## Key Sections
- [Smart Buyer Decision Engine](${CANONICAL_ORIGIN}/buyer-engine/)
- [Side-by-Side Comparison](${CANONICAL_ORIGIN}/compare/)
- [Smartphones](${CANONICAL_ORIGIN}/category/smartphone/)
- [Laptops](${CANONICAL_ORIGIN}/category/laptop/)
- [Tablets](${CANONICAL_ORIGIN}/category/tablet/)
- [About AHADEX](${CANONICAL_ORIGIN}/about/)
- [Review Methodology](${CANONICAL_ORIGIN}/review-methodology/)
- [Editorial Policy](${CANONICAL_ORIGIN}/editorial-policy/)
`;
  fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8');

  // Clean up temporary SSR bundle output
  fs.rmSync(ssrOutDir, { recursive: true, force: true });

  console.log(
    `Prerendered ${views.length} React SSR routes + 404.html + sitemap.xml + robots.txt + llms.txt`
  );
}

run().catch((err) => {
  console.error('PRERENDER FAILED:', err);
  process.exit(1);
});
