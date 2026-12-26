import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppView } from '../types/ahadex';
import { AhadexLogo } from './AhadexLogo';
import { viewToPath } from '../utils/routes';

interface HeaderProps {
  currentView: AppView;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
}

export function Header({
  currentView,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenSearch,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const { lang, setLang, t } = useLanguage();

  const navItems: { label: string; view: AppView }[] = [
    { label: t.nav.discover, view: { type: 'buyer-engine' } },
    { label: t.nav.smartphones, view: { type: 'category', filter: 'smartphone' } },
    { label: t.nav.laptops, view: { type: 'category', filter: 'laptop' } },
    { label: t.nav.tablets, view: { type: 'category', filter: 'tablet' } },
    { label: t.nav.comparisons, view: { type: 'compare' } },
    { label: t.nav.buyingGuides, view: { type: 'category', filter: 'guides' } },
  ];

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [langOpen]);

  const isActive = (target: AppView) => {
    if (currentView.type !== target.type) return false;
    if (currentView.type === 'category' && target.type === 'category') {
      return currentView.filter === target.filter;
    }
    return true;
  };

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, view: AppView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    handleNav(view);
  };

  const handleSelectLang = (next: Language) => {
    setLang(next);
    setLangOpen(false);
  };

  const activeLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) ?? LANGUAGE_OPTIONS[0];

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-slate-200/80 bg-white/95 dark:border-slate-800/80 dark:bg-[#060B16]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <a
          href="/"
          onClick={(e) => handleAnchorClick(e, { type: 'home' })}
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.14em] text-slate-900 dark:text-white whitespace-nowrap shrink-0 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          aria-label="AHADEX Home"
        >
          <AhadexLogo theme={theme} size={30} />
          <span>AHADEX</span>
        </a>

        {/* Zone 2: Clean single-line text navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {navItems.map((item) => {
            const active = isActive(item.view);
            return (
              <a
                key={item.label}
                href={viewToPath(item.view)}
                onClick={(e) => handleAnchorClick(e, item.view)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-blue-600 dark:bg-blue-400"
                  />
                ) : null}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Search + Theme Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Dropdown */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-label={t.nav.languageLabel}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              className="flex h-9 items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" strokeWidth={1.75} />
              <span>{activeLangOption.shortLabel}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" strokeWidth={2} />
            </button>

            {langOpen ? (
              <div
                role="listbox"
                aria-label={t.nav.languageLabel}
                className="absolute right-0 mt-2 w-36 overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-[#0B1221]"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === lang;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelectLang(opt.code)}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-400'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span>{opt.nativeName}</span>
                      {selected ? <Check className="h-3.5 w-3.5" /> : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t.nav.searchLabel}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white transition-colors"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} />
            ) : (
              <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white lg:hidden transition-colors"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={viewToPath(item.view)}
                onClick={(e) => handleAnchorClick(e, item.view)}
                aria-current={isActive(item.view) ? 'page' : undefined}
                className={`w-full rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive(item.view)
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
