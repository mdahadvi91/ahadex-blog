import type { ComponentType } from 'react';
import type { AppView } from '../types/ahadex';

export interface RouteModuleMap {
  ArticleView?: ComponentType<{ slug: string; onNavigate: (view: AppView) => void }>;
  CompareView?: ComponentType<{
    initialLeftId?: string;
    initialRightId?: string;
    onNavigate: (view: AppView) => void;
  }>;
  BuyerEngineView?: ComponentType<{ onNavigate: (view: AppView) => void }>;
  CategoryView?: ComponentType<{
    filter: Extract<AppView, { type: 'category' }>['filter'];
    onNavigate: (view: AppView) => void;
  }>;
  TrustView?: ComponentType<{
    page: Extract<AppView, { type: 'trust' }>['page'];
    onNavigate: (view: AppView) => void;
  }>;
  NotFoundView?: ComponentType<{ requestedPath: string; onNavigate: (view: AppView) => void }>;
}

/**
 * Dynamically loads ONLY the single route module needed for the initial URL
 * before hydrateRoot runs, so SSR HTML and initial client render match exactly
 * while preserving route-level code splitting for all other views.
 */
export async function loadInitialRouteModule(view: AppView): Promise<RouteModuleMap> {
  switch (view.type) {
    case 'home':
      return {};
    case 'article': {
      const m = await import('../components/ArticleView');
      return { ArticleView: m.ArticleView };
    }
    case 'compare': {
      const m = await import('../components/CompareView');
      return { CompareView: m.CompareView };
    }
    case 'buyer-engine': {
      const m = await import('../components/BuyerEngineView');
      return { BuyerEngineView: m.BuyerEngineView };
    }
    case 'category': {
      const m = await import('../components/CategoryView');
      return { CategoryView: m.CategoryView };
    }
    case 'trust': {
      const m = await import('../components/TrustView');
      return { TrustView: m.TrustView };
    }
    case 'not-found': {
      const m = await import('../components/NotFoundView');
      return { NotFoundView: m.NotFoundView };
    }
  }
}
