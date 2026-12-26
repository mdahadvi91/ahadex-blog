import { renderToString } from 'react-dom/server';
import App from './App';
import { ArticleView } from './components/ArticleView';
import { BuyerEngineView } from './components/BuyerEngineView';
import { CategoryView } from './components/CategoryView';
import { CompareView } from './components/CompareView';
import { NotFoundView } from './components/NotFoundView';
import { TrustView } from './components/TrustView';
import type { AppView } from './types/ahadex';
import type { RouteModuleMap } from './utils/routeLoader';

const SSR_ROUTE_MODULES: RouteModuleMap = {
  ArticleView,
  CompareView,
  BuyerEngineView,
  CategoryView,
  TrustView,
  NotFoundView,
};

/**
 * Renders the exact React component tree for any route synchronously so
 * prerendered static HTML matches client hydration byte-for-byte.
 */
export function render(view: AppView): string {
  return renderToString(
    <App
      initialView={view}
      initialRouteModules={SSR_ROUTE_MODULES}
    />
  );
}
