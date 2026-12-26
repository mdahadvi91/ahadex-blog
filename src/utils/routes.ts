import { ARTICLES, TRUST_PAGES } from '../data/catalog';
import type { AppView, DeviceCategory, DiscoveryIntent, TrustPageId } from '../types/ahadex';

export const CANONICAL_ORIGIN = 'https://ahadex.fun';

export const CATEGORY_FILTERS: ('all' | DeviceCategory | DiscoveryIntent | 'guides')[] = [
  'all',
  'smartphone',
  'laptop',
  'tablet',
  'gaming',
  'photography',
  'battery',
  'value',
  'guides',
];

export const TRUST_PAGE_IDS = Object.keys(TRUST_PAGES) as TrustPageId[];
const TRUST_PAGE_SET = new Set<string>(TRUST_PAGE_IDS);
const CATEGORY_FILTER_SET = new Set<string>(CATEGORY_FILTERS);
const ARTICLE_SLUG_SET = new Set<string>(ARTICLES.map((a) => a.slug));

export function viewToPath(view: AppView): string {
  switch (view.type) {
    case 'home':
      return '/';
    case 'article':
      return `/guides/${encodeURIComponent(view.slug)}/`;
    case 'compare':
      return '/compare/';
    case 'buyer-engine':
      return '/buyer-engine/';
    case 'category':
      return `/category/${encodeURIComponent(view.filter)}/`;
    case 'trust':
      return `/${encodeURIComponent(view.page)}/`;
  }
}

export function viewToUrl(view: AppView): string {
  const basePath = viewToPath(view);
  if (view.type === 'compare' && (view.leftId || view.rightId)) {
    const params = new URLSearchParams();
    if (view.leftId) params.set('left', view.leftId);
    if (view.rightId) params.set('right', view.rightId);
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }
  return basePath;
}

export function parsePathnameToView(pathname: string, search = ''): AppView {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/') {
    return { type: 'home' };
  }

  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length === 1) {
    const segment = decodeURIComponent(parts[0]);
    if (segment === 'compare') {
      const params = new URLSearchParams(search);
      const leftId = params.get('left');
      const rightId = params.get('right');
      const view: AppView = { type: 'compare' };
      if (leftId) view.leftId = leftId;
      if (rightId) view.rightId = rightId;
      return view;
    }
    if (segment === 'buyer-engine') {
      return { type: 'buyer-engine' };
    }
    if (TRUST_PAGE_SET.has(segment)) {
      return { type: 'trust', page: segment as TrustPageId };
    }
  }

  if (parts.length === 2) {
    const [section, rawSlug] = parts.map((p) => decodeURIComponent(p));
    if (section === 'guides' && ARTICLE_SLUG_SET.has(rawSlug)) {
      return { type: 'article', slug: rawSlug };
    }
    if (section === 'category' && CATEGORY_FILTER_SET.has(rawSlug)) {
      return {
        type: 'category',
        filter: rawSlug as 'all' | DeviceCategory | DiscoveryIntent | 'guides',
      };
    }
  }

  return { type: 'home' };
}

export function getCanonicalUrl(view: AppView): string {
  return `${CANONICAL_ORIGIN}${viewToPath(view)}`;
}

export function getAllPrerenderViews(): AppView[] {
  const views: AppView[] = [
    { type: 'home' },
    { type: 'compare' },
    { type: 'buyer-engine' },
  ];

  for (const page of TRUST_PAGE_IDS) {
    views.push({ type: 'trust', page });
  }

  for (const filter of CATEGORY_FILTERS) {
    views.push({ type: 'category', filter });
  }

  for (const article of ARTICLES) {
    views.push({ type: 'article', slug: article.slug });
  }

  return views;
}
