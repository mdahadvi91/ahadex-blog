import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ArticleView } from './components/ArticleView';
import { CompareView } from './components/CompareView';
import { BuyerEngineView } from './components/BuyerEngineView';
import { CategoryView } from './components/CategoryView';
import { TrustView } from './components/TrustView';
import { SearchDialog } from './components/SearchDialog';
import { LanguageProvider } from './i18n/LanguageContext';
import type { AppView } from './types/ahadex';

export default function App() {
  const [view, setView] = useState<AppView>({ type: 'home' });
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
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060B16] dark:text-slate-100 transition-colors duration-200">
        <Header
          currentView={view}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main className="flex-1 w-full">
          {view.type === 'home' ? <HomeView onNavigate={navigate} /> : null}
          {view.type === 'article' ? <ArticleView slug={view.slug} onNavigate={navigate} /> : null}
          {view.type === 'compare' ? (
            <CompareView
              initialLeftId={view.leftId}
              initialRightId={view.rightId}
              onNavigate={navigate}
            />
          ) : null}
          {view.type === 'buyer-engine' ? <BuyerEngineView onNavigate={navigate} /> : null}
          {view.type === 'category' ? <CategoryView filter={view.filter} onNavigate={navigate} /> : null}
          {view.type === 'trust' ? <TrustView page={view.page} onNavigate={navigate} /> : null}
        </main>

        <Footer theme={theme} onNavigate={navigate} />

        <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={navigate} />
      </div>
    </LanguageProvider>
  );
}
