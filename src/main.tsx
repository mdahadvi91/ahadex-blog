import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { loadInitialRouteModule } from './utils/routeLoader.ts';
import { parsePathnameToView } from './utils/routes.ts';

async function bootstrap(): Promise<void> {
  const container = document.getElementById('root')!;
  const initialView = parsePathnameToView(window.location.pathname, window.location.search);
  const initialRouteModules = await loadInitialRouteModule(initialView);
  const appElement = (
    <App
      initialView={initialView}
      initialRouteModules={initialRouteModules}
    />
  );

  if (container.hasChildNodes()) {
    hydrateRoot(container, appElement);
  } else {
    createRoot(container).render(appElement);
  }
}

void bootstrap();
