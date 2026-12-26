import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ARTICLES, DEVICES } from '../data/catalog';
import { searchCatalog } from '../utils/scoring';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppView } from '../types/ahadex';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
}

export function SearchDialog({ open, onClose, onNavigate }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => searchCatalog(query, DEVICES, ARTICLES), [query]);

  if (!open) return null;

  const go = (view: AppView) => {
    onNavigate(view);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search AHADEX"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 px-4 pt-20 sm:pt-28"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-[#0B1221]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <label htmlFor="ahadex-search-input" className="sr-only">
            {t.search.placeholder}
          </label>
          <input
            id="ahadex-search-input"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5 space-y-6">
          {results.devices.length === 0 && results.articles.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.search.emptyPrefix} &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.search.emptyHint}
              </p>
            </div>
          ) : null}

          {results.devices.length > 0 ? (
            <div>
              <h3 className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.search.devices}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {results.devices.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => go({ type: 'compare', leftId: d.id, rightId: d.id === 'poco-x7-pro' ? 'oneplus-nord-4' : 'poco-x7-pro' })}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-md transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {d.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {d.brand} · {d.specs.processor} · <span className="tabular-nums">${d.priceUsd}</span>
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.articles.length > 0 ? (
            <div>
              <h3 className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.search.guides}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {results.articles.map((a) => (
                  <button
                    key={a.slug}
                    type="button"
                    onClick={() => go({ type: 'article', slug: a.slug })}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-md transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {a.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {a.category} · {a.updatedDate} · {a.readingTime}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
