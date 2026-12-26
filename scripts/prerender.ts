import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLES, DEVICES, EXPLAINER_TOPICS, TRUST_PAGES } from '../src/data/catalog.ts';
import type { AppView } from '../src/types/ahadex.ts';
import {
  CANONICAL_ORIGIN,
  getAllPrerenderViews,
  viewToPath,
} from '../src/utils/routes.ts';
import { buildPageSeo, CATEGORY_SEO } from '../src/utils/seo.ts';

const scriptDir = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const distDir = path.resolve(rootDir, 'dist');
const templatePath = path.resolve(distDir, 'index.html');

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSharedHeader(): string {
  return `<header>
    <nav aria-label="Primary navigation">
      <a href="/">AHADEX</a>
      <a href="/buyer-engine/">Discover</a>
      <a href="/category/smartphone/">Smartphones</a>
      <a href="/category/laptop/">Laptops</a>
      <a href="/category/tablet/">Tablets</a>
      <a href="/compare/">Comparisons</a>
      <a href="/category/guides/">Buying Guides</a>
    </nav>
  </header>`;
}

function renderSharedFooter(): string {
  return `<footer>
    <p>AHADEX — Discover Better Technology. Make Smarter Decisions. (ahadex.fun)</p>
    <nav aria-label="Footer navigation">
      <a href="/about/">About Ahadex</a>
      <a href="/contact/">Contact</a>
      <a href="/editorial-policy/">Editorial Policy</a>
      <a href="/review-methodology/">Review Methodology</a>
      <a href="/privacy-policy/">Privacy Policy</a>
      <a href="/cookie-policy/">Cookie Policy</a>
      <a href="/terms-of-service/">Terms of Service</a>
      <a href="/affiliate-disclosure/">Affiliate Disclosure</a>
      <a href="/category/guides/">Buying Guide Directory</a>
    </nav>
  </footer>`;
}

function renderSemanticBody(view: AppView): string {
  let mainHtml = '';

  if (view.type === 'home') {
    const featured = ARTICLES[0];
    const articlesList = ARTICLES.map(
      (a) =>
        `<li><a href="/guides/${encodeURIComponent(a.slug)}/">${escapeHtml(a.title)}</a> — ${escapeHtml(a.summary)}</li>`
    ).join('\n');
    const devicesList = DEVICES.map(
      (d) =>
        `<li><strong>${escapeHtml(d.name)}</strong> ($${d.priceUsd}) — ${escapeHtml(d.specs.processor)}, ${escapeHtml(d.specs.battery)}. ${escapeHtml(d.summary)}</li>`
    ).join('\n');
    const explainers = EXPLAINER_TOPICS.map(
      (t) =>
        `<article><h3>${escapeHtml(t.title)}</h3><p>${escapeHtml(t.summary)}</p><p><strong>Practical Takeaway:</strong> ${escapeHtml(t.takeaway)}</p></article>`
    ).join('\n');

    mainHtml = `<main id="main-content">
      <section>
        <h1>Technology, Explored Beyond the Ordinary.</h1>
        <p>Discover smarter devices, understand the technology inside them, and find what truly deserves your money.</p>
        <p><a href="/buyer-engine/">Explore Technology</a> | <a href="/compare/">Compare Devices</a></p>
      </section>
      <section>
        <h2>Find Technology That Fits Your Life</h2>
        <ul>
          <li><a href="/category/gaming/">Gaming</a> — Sustained frame pacing, vapor chamber cooling, and high-refresh OLED responsiveness.</li>
          <li><a href="/category/photography/">Photography</a> — Optical stabilization, natural skin tones, and low-light computational processing.</li>
          <li><a href="/category/battery/">Battery Life</a> — High-density silicon-carbon cells and 4nm chip efficiency.</li>
          <li><a href="/category/value/">Budget &amp; Value</a> — Balanced memory speeds, durable frames, and multi-year security updates.</li>
        </ul>
      </section>
      <section>
        <h2>Featured Buying Guide</h2>
        <article>
          <h3><a href="/guides/${encodeURIComponent(featured.slug)}/">${escapeHtml(featured.title)}</a></h3>
          <p>${escapeHtml(featured.summary)}</p>
        </article>
      </section>
      <section>
        <h2>Latest Buying Guides</h2>
        <ul>${articlesList}</ul>
      </section>
      <section>
        <h2>Verified Devices</h2>
        <ul>${devicesList}</ul>
      </section>
      <section>
        <h2>Understand What's Inside Your Device</h2>
        ${explainers}
      </section>
    </main>`;
  } else if (view.type === 'article') {
    const article = ARTICLES.find((a) => a.slug === view.slug) ?? ARTICLES[0];
    const takeaways = (article.keyTakeaways ?? [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('\n');
    const spotlights = (article.spotlights ?? [])
      .map((spot) => {
        const dev = DEVICES.find((d) => d.id === spot.deviceId);
        if (!dev) return '';
        return `<section>
          <h3>${escapeHtml(dev.name)} — ${escapeHtml(spot.awardLabel)} ($${dev.priceUsd})</h3>
          <p>${escapeHtml(spot.verdictSummary)}</p>
          <p><strong>Performance &amp; Thermals:</strong> ${escapeHtml(spot.performanceAnalysis)}</p>
          <p><strong>Camera Capabilities:</strong> ${escapeHtml(spot.cameraAnalysis)}</p>
          <p><strong>Battery &amp; Charging:</strong> ${escapeHtml(spot.batteryAnalysis)}</p>
          <p><strong>Best suited for:</strong> ${escapeHtml(spot.idealBuyer)}</p>
        </section>`;
      })
      .join('\n');
    const faqs = (article.faqs ?? [])
      .map(
        (faq) =>
          `<details open><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`
      )
      .join('\n');
    const related = article.relatedSlugs
      .map((s) => ARTICLES.find((a) => a.slug === s))
      .filter((a): a is NonNullable<typeof a> => Boolean(a))
      .map((a) => `<li><a href="/guides/${encodeURIComponent(a.slug)}/">${escapeHtml(a.shortTitle)}</a></li>`)
      .join('\n');

    mainHtml = `<main id="main-content">
      <article>
        <nav aria-label="Breadcrumb">
          <a href="/">Home</a> / <a href="/category/guides/">Buying Guides</a> / <span>${escapeHtml(article.shortTitle)}</span>
        </nav>
        <h1>${escapeHtml(article.title)}</h1>
        <p>By ${escapeHtml(article.author)} (${escapeHtml(article.authorRole)}) · Reviewed by ${escapeHtml(article.reviewer)} · Updated ${escapeHtml(article.updatedDate)}</p>
        <p>${escapeHtml(article.intro)}</p>
        <img src="${escapeHtml(article.heroImage)}" alt="${escapeHtml(article.heroImageAlt)}" />
        ${takeaways ? `<section><h2>Key Takeaways</h2><ul>${takeaways}</ul></section>` : ''}
        ${spotlights ? `<section><h2>Detailed Hardware Analysis</h2>${spotlights}</section>` : ''}
        ${faqs ? `<section><h2>Frequently Asked Questions</h2>${faqs}</section>` : ''}
        ${related ? `<section><h2>Related Buying Guides</h2><ul>${related}</ul></section>` : ''}
      </article>
    </main>`;
  } else if (view.type === 'category') {
    const info = CATEGORY_SEO[view.filter];
    const filteredDevices = DEVICES.filter((d) => {
      if (view.filter === 'all' || view.filter === 'guides') return true;
      if (view.filter === 'smartphone' || view.filter === 'laptop' || view.filter === 'tablet') {
        return d.category === view.filter;
      }
      return d.intents.includes(view.filter);
    });
    const filteredArticles = ARTICLES.filter((a) => {
      if (view.filter === 'all' || view.filter === 'guides' || view.filter === 'smartphone') return true;
      if (view.filter === 'laptop' || view.filter === 'tablet') {
        return a.slug === 'best-phones-for-students' || a.slug === 'best-battery-life-smartphones';
      }
      return a.intent === view.filter;
    });

    mainHtml = `<main id="main-content">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>${escapeHtml(info.heading)}</span></nav>
      <h1>${escapeHtml(info.heading)}</h1>
      <p>${escapeHtml(info.description)}</p>
      <section>
        <h2>Featured Devices (${filteredDevices.length})</h2>
        <ul>
          ${filteredDevices.map((d) => `<li><strong>${escapeHtml(d.name)}</strong> ($${d.priceUsd}) — ${escapeHtml(d.summary)} <a href="/compare/?left=${encodeURIComponent(d.id)}">Compare Specs</a></li>`).join('\n')}
        </ul>
      </section>
      <section>
        <h2>Related Buying Guides (${filteredArticles.length})</h2>
        <ul>
          ${filteredArticles.map((a) => `<li><a href="/guides/${encodeURIComponent(a.slug)}/">${escapeHtml(a.title)}</a> — ${escapeHtml(a.summary)}</li>`).join('\n')}
        </ul>
      </section>
    </main>`;
  } else if (view.type === 'compare') {
    const d1 = DEVICES[0];
    const d2 = DEVICES[1];
    mainHtml = `<main id="main-content">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>Comparisons</span></nav>
      <h1>Side-by-Side Device Comparison</h1>
      <p>Compare verified specifications across smartphones, laptops, and tablets and understand what each hardware difference means in daily use.</p>
      <section>
        <h2>Featured Comparison: ${escapeHtml(d1.name)} vs ${escapeHtml(d2.name)}</h2>
        <dl>
          <dt>Processor</dt><dd>${escapeHtml(d1.specs.processor)} vs ${escapeHtml(d2.specs.processor)}</dd>
          <dt>Display</dt><dd>${escapeHtml(d1.specs.display)} vs ${escapeHtml(d2.specs.display)}</dd>
          <dt>Battery</dt><dd>${escapeHtml(d1.specs.battery)} vs ${escapeHtml(d2.specs.battery)}</dd>
          <dt>Charging</dt><dd>${escapeHtml(d1.specs.charging)} vs ${escapeHtml(d2.specs.charging)}</dd>
        </dl>
      </section>
    </main>`;
  } else if (view.type === 'buyer-engine') {
    mainHtml = `<main id="main-content">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>Smart Buyer Engine</span></nav>
      <h1>Smart Buyer Decision Engine</h1>
      <p>Filter devices by budget, currency (USD, BDT, INR, GBP, EUR), brand, and gaming, camera, or battery priorities with transparent scoring weights and trade-offs.</p>
      <ul>
        ${DEVICES.map((d) => `<li><strong>${escapeHtml(d.name)}</strong> ($${d.priceUsd}) — Best for: ${escapeHtml(d.bestFor)}</li>`).join('\n')}
      </ul>
    </main>`;
  } else {
    const trust = TRUST_PAGES[view.page];
    const sections = trust.sections
      .map(
        (sec) =>
          `<section><h2>${escapeHtml(sec.heading)}</h2>${sec.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}</section>`
      )
      .join('\n');
    mainHtml = `<main id="main-content">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>${escapeHtml(trust.title)}</span></nav>
      <h1>${escapeHtml(trust.title)}</h1>
      <p>${escapeHtml(trust.subtitle)}</p>
      <p>Updated ${escapeHtml(trust.updated)}</p>
      ${sections}
    </main>`;
  }

  return `${renderSharedHeader()}\n${mainHtml}\n${renderSharedFooter()}`;
}

function buildHeadInjection(view: AppView): { title: string; metaBlock: string; schemaBlock: string } {
  const seo = buildPageSeo(view);
  const metaBlock = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:site_name" content="AHADEX" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
  ].join('\n    ');

  const schemaBlock = seo.schemas
    .map(
      (schema) =>
        `<script type="application/ld+json" data-ahadex-schema="true">${JSON.stringify(schema)}</script>`
    )
    .join('\n    ');

  return { title: seo.title, metaBlock, schemaBlock };
}

function stripExistingSeoTags(html: string): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?\/>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
}

function run(): void {
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing Vite build output at ${templatePath}. Run "vite build" first.`);
  }

  const rawTemplate = fs.readFileSync(templatePath, 'utf8');
  const cleanTemplate = stripExistingSeoTags(rawTemplate);
  const views = getAllPrerenderViews();
  const urls: string[] = [];

  for (const view of views) {
    const routePath = viewToPath(view);
    const { metaBlock, schemaBlock } = buildHeadInjection(view);
    const semanticBody = renderSemanticBody(view);

    const headUpdated = cleanTemplate.replace(
      '</head>',
      `    ${metaBlock}\n    ${schemaBlock}\n  </head>`
    );
    const finalHtml = headUpdated.replace(
      '<div id="root"></div>',
      `<div id="root">${semanticBody}</div>`
    );

    const outFile =
      routePath === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, routePath.replace(/^\/|\/$/g, ''), 'index.html');

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, finalHtml, 'utf8');
    urls.push(`${CANONICAL_ORIGIN}${routePath}`);
  }

  // Generate sitemap.xml
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(u)}</loc><lastmod>2026-12-26</lastmod></url>`).join('\n')}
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

  console.log(`Prerendered ${views.length} static routes + sitemap.xml + robots.txt + llms.txt`);
}

run();
