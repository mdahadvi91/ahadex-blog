import { ARTICLES, DEVICES, TRUST_PAGES } from '../data/catalog';
import type { AppView, DeviceCategory, DiscoveryIntent } from '../types/ahadex';
import { parseEditorialDateToIso } from './dates';
import { CANONICAL_ORIGIN, getCanonicalUrl } from './routes';

const BRAND_LOGO_URL = `${CANONICAL_ORIGIN}/assets/aistudio/hridoyvi_695400c0.png`;

export interface PageSeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string | null;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  ogImage: string;
  schemas: Record<string, unknown>[];
}

export const CATEGORY_SEO: Record<
  'all' | DeviceCategory | DiscoveryIntent | 'guides',
  { title: string; heading: string; description: string }
> = {
  all: {
    title: 'All Devices & Guides — AHADEX',
    heading: 'All Technology',
    description:
      'Browse the complete AHADEX catalog of verified smartphones, laptops, tablets, hardware comparisons, and independent buying guides.',
  },
  smartphone: {
    title: 'Smartphones — Verified Specs & Buying Guides | AHADEX',
    heading: 'Smartphones',
    description:
      'Explore smartphones evaluated for sustained gaming, computational photography, battery endurance, and long-term software value.',
  },
  laptop: {
    title: 'Laptops — Ultrabook Specs & Buying Guides | AHADEX',
    heading: 'Laptops',
    description:
      'Compare portable aluminum ultrabooks balanced for students, creators, hybrid work, battery endurance, and display clarity.',
  },
  tablet: {
    title: 'Tablets — Study & Productivity Guides | AHADEX',
    heading: 'Tablets',
    description:
      'Review high-refresh reading and productivity tablets evaluated for screen readability, charging speed, and unplugged runtime.',
  },
  gaming: {
    title: 'Gaming Discovery — Best Gaming Devices | AHADEX',
    heading: 'Gaming Discovery',
    description:
      'Find smartphones and hardware engineered for sustained GPU frame pacing, vapor chamber cooling, and high-refresh OLED response.',
  },
  photography: {
    title: 'Photography Discovery — Camera Phones | AHADEX',
    heading: 'Photography Discovery',
    description:
      'Discover devices prioritizing optical stabilization, natural skin tones, and low-light computational imaging over inflated megapixels.',
  },
  battery: {
    title: 'Battery Life Discovery — Long-Endurance Devices | AHADEX',
    heading: 'Battery Life Discovery',
    description:
      'Explore devices with high-density silicon-carbon cells, efficient 4nm processors, and safe fast-charging architectures.',
  },
  value: {
    title: 'Budget & Value Discovery — Best Value Tech | AHADEX',
    heading: 'Budget & Value Discovery',
    description:
      'Compare high-value smartphones, laptops, and tablets with fast UFS storage, durable builds, and multi-year security commitments.',
  },
  guides: {
    title: 'Buying Guides & Research Pillars | AHADEX',
    heading: 'Buying Guides & Research Pillars',
    description:
      'Read original, research-backed buying guides explaining real-world performance, thermals, cameras, battery life, and trade-offs.',
  },
};

function clampDescription(text: string, maxLen = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function absoluteAssetUrl(src: string): string {
  if (/^https?:\/\//.test(src)) return src;
  return `${CANONICAL_ORIGIN}${src.startsWith('/') ? '' : '/'}${src}`;
}

export function buildPageSeo(view: AppView): PageSeoMetadata {
  if (view.type === 'not-found') {
    return {
      title: 'Page Not Found (404) | AHADEX',
      description:
        'The page you requested could not be found on AHADEX. Browse buying guides, device comparisons, or the Smart Buyer Engine.',
      canonicalUrl: null,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: absoluteAssetUrl(DEVICES[0].image),
      schemas: [],
    };
  }

  const canonicalUrl = getCanonicalUrl(view)!;

  if (view.type === 'home') {
    const title = 'AHADEX — Discover Better Technology. Make Smarter Decisions.';
    const description = clampDescription(
      'Explore smartphones, laptops, and tablets through research-backed buying guides, 3D hardware inspection, side-by-side comparisons, and transparent scoring.'
    );
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: absoluteAssetUrl(DEVICES[0].image),
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'AHADEX',
          url: `${CANONICAL_ORIGIN}/`,
          logo: BRAND_LOGO_URL,
          description:
            'Independent Technology Discovery & Buying Guide Platform focused on smartphones, laptops, tablets, and transparent hardware comparisons.',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'AHADEX',
          url: `${CANONICAL_ORIGIN}/`,
          description,
          inLanguage: ['en', 'bn', 'hi'],
        },
      ],
    };
  }

  if (view.type === 'article') {
    const article = ARTICLES.find((a) => a.slug === view.slug);
    if (!article) {
      return buildPageSeo({ type: 'not-found', requestedPath: `/guides/${view.slug}/` });
    }
    const title = `${article.shortTitle} | AHADEX`;
    const description = clampDescription(article.summary);
    const datePublished = parseEditorialDateToIso(article.publishedDate);
    const dateModified = parseEditorialDateToIso(article.updatedDate);
    const schemas: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: article.title,
        description,
        image: absoluteAssetUrl(article.heroImage),
        datePublished,
        dateModified,
        articleSection: article.category,
        inLanguage: 'en',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        author: {
          '@type': 'Person',
          name: article.author,
          jobTitle: article.authorRole,
        },
        publisher: {
          '@type': 'Organization',
          name: 'AHADEX',
          url: `${CANONICAL_ORIGIN}/`,
          logo: {
            '@type': 'ImageObject',
            url: BRAND_LOGO_URL,
          },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Buying Guides',
            item: `${CANONICAL_ORIGIN}/category/guides/`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.shortTitle,
            item: canonicalUrl,
          },
        ],
      },
    ];

    if (article.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'article',
      ogImage: absoluteAssetUrl(article.heroImage),
      schemas,
    };
  }

  if (view.type === 'category') {
    const info = CATEGORY_SEO[view.filter];
    return {
      title: info.title,
      description: clampDescription(info.description),
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: absoluteAssetUrl(DEVICES[0].image),
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: info.heading,
          url: canonicalUrl,
          description: clampDescription(info.description),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: info.heading, item: canonicalUrl },
          ],
        },
      ],
    };
  }

  if (view.type === 'compare') {
    const title = 'Side-by-Side Device Comparison | AHADEX';
    const description = clampDescription(
      'Compare verified smartphone, laptop, and tablet specifications side by side with real-world explanations of display, cooling, camera, and battery differences.'
    );
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: absoluteAssetUrl(DEVICES[1].image),
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'AHADEX Device Comparison',
          url: canonicalUrl,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Comparisons', item: canonicalUrl },
          ],
        },
      ],
    };
  }

  if (view.type === 'buyer-engine') {
    const title = 'Smart Buyer Decision Engine | AHADEX';
    const description = clampDescription(
      'Filter devices by budget, currency (USD, BDT, INR, GBP, EUR), brand, and gaming, camera, or battery priorities with transparent scoring weights.'
    );
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: absoluteAssetUrl(DEVICES[2].image),
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'AHADEX Smart Buyer Decision Engine',
          url: canonicalUrl,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Smart Buyer Engine', item: canonicalUrl },
          ],
        },
      ],
    };
  }

  // Trust pages
  const trust = TRUST_PAGES[view.page];
  const title =
    view.page === 'about'
      ? 'About AHADEX — Independent Technology Research'
      : view.page === 'contact'
        ? 'Contact AHADEX — Editorial Feedback & Corrections'
        : trust.title.includes('AHADEX')
          ? trust.title
          : `${trust.title} | AHADEX`;
  const description = clampDescription(trust.subtitle);
  const schemaType =
    view.page === 'about'
      ? 'AboutPage'
      : view.page === 'contact'
        ? 'ContactPage'
        : 'WebPage';

  return {
    title,
    description,
    canonicalUrl,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: absoluteAssetUrl(DEVICES[0].image),
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': schemaType,
        name: trust.title,
        url: canonicalUrl,
        description,
        dateModified: parseEditorialDateToIso(trust.updated),
        isPartOf: {
          '@type': 'WebSite',
          name: 'AHADEX',
          url: `${CANONICAL_ORIGIN}/`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: trust.title, item: canonicalUrl },
        ],
      },
    ],
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyClientSeo(seo: PageSeoMetadata): void {
  if (typeof document === 'undefined') return;
  document.title = seo.title;
  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'robots', seo.robots);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:type', seo.ogType);
  upsertMeta('property', 'og:image', seo.ogImage);
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);

  const existingOgUrl = document.querySelector('meta[property="og:url"]');
  let canonical = document.querySelector('link[rel="canonical"]');

  if (seo.canonicalUrl) {
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);
  } else {
    existingOgUrl?.remove();
    canonical?.remove();
  }

  document.querySelectorAll('script[data-ahadex-schema="true"]').forEach((n) => n.remove());
  for (const schema of seo.schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-ahadex-schema', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}
