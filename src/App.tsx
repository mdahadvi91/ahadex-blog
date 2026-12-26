import { lazy, Suspense, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LanguageProvider } from './i18n/LanguageContext';
import type { AppView } from './types/ahadex';
import { parsePathnameToView, viewToUrl } from './utils/routes';
import { applyClientSeo, buildPageSeo } from './utils/seo';

// Route-level code splitting keeps non-active views out of the initial bundle
const ArticleView = lazy(() =>
  import('./components/ArticleView').then((m) => ({ default: m.ArticleView }))
);
const CompareView = lazy(() =>
  import('./components/CompareView').then((m) => ({ default: m.CompareView }))
);
const BuyerEngineView = lazy(() =>
  import('./components/BuyerEngineView').then((m) => ({ default: m.BuyerEngineView }))
);
const CategoryView = lazy(() =>
  import('./components/CategoryView').then((m) => ({ default: m.CategoryView }))
);
const TrustView = lazy(() =>
  import('./components/TrustView').then((m) => ({ default: m.TrustView }))
);
const SearchDialog = lazy(() =>
  import('./components/SearchDialog').then((m) => ({ default: m.SearchDialog }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="h-6 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 h-12 max-w-2xl animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-8 h-64 w-full animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/60" />
      <span className="sr-only">Loading view…</span>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<AppView>(() => {
    if (typeof window === 'undefined') return { type: 'home' };
    return parsePathnameToView(window.location.pathname, window.location.search);
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('ahadex-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage failure
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('ahadex-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  useEffect(() => {
    applyClientSeo(buildPageSeo(view));
  }, [view]);

  useEffect(() => {
    const onPopState = () => {
      setView(parsePathnameToView(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (next: AppView) => {
    const nextUrl = viewToUrl(next);
    if (typeof window !== 'undefined') {
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (currentUrl !== nextUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    }
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060B16] dark:text-slate-100 transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <Header
          currentView={view}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main id="main-content" className="flex-1 w-full">
          {view.type === 'home' ? (
            <HomeView onNavigate={navigate} />
          ) : (
            <Suspense fallback={<RouteLoadingFallback />}>
              {view.type === 'article' ? (
                <ArticleView slug={view.slug} onNavigate={navigate} />
              ) : null}
              {view.type === 'compare' ? (
                <CompareView
                  initialLeftId={view.leftId}
                  initialRightId={view.rightId}
                  onNavigate={navigate}
                />
              ) : null}
              {view.type === 'buyer-engine' ? <BuyerEngineView onNavigate={navigate} /> : null}
              {view.type === 'category' ? (
                <CategoryView filter={view.filter} onNavigate={navigate} />
              ) : null}
              {view.type === 'trust' ? <TrustView page={view.page} onNavigate={navigate} /> : null}
            </Suspense>
          )}
        </main>

        <Footer theme={theme} onNavigate={navigate} />

        {searchOpen ? (
          <Suspense fallback={null}>
            <SearchDialog
              open={searchOpen}
              onClose={() => setSearchOpen(false)}
              onNavigate={navigate}
            />
          </Suspense>
        ) : null}
      </div>
    </LanguageProvider>
  );
}
