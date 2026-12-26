import { useLanguage } from '../i18n/LanguageContext';
import type { AppView, TrustPageId } from '../types/ahadex';
import { AhadexLogo } from './AhadexLogo';

interface FooterProps {
  theme: 'dark' | 'light';
  onNavigate: (view: AppView) => void;
}

export function Footer({ theme, onNavigate }: FooterProps) {
  const { t } = useLanguage();

  const trustLinks: { label: string; page: TrustPageId }[] = [
    { label: t.footer.about, page: 'about' },
    { label: t.footer.contact, page: 'contact' },
    { label: t.footer.editorialPolicy, page: 'editorial-policy' },
    { label: t.footer.methodology, page: 'review-methodology' },
  ];

  const legalLinks: { label: string; page: TrustPageId }[] = [
    { label: t.footer.privacy, page: 'privacy-policy' },
    { label: t.footer.cookie, page: 'cookie-policy' },
    { label: t.footer.terms, page: 'terms-of-service' },
    { label: t.footer.affiliate, page: 'affiliate-disclosure' },
  ];

  return (
    <footer className="border-t border-slate-200 bg-slate-100 dark:border-slate-800/90 dark:bg-[#050912]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'home' })}
              className="flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.14em] text-slate-900 dark:text-white"
            >
              <AhadexLogo theme={theme} size={28} />
              <span>AHADEX</span>
            </button>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              {t.footer.domainNote}
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              {t.footer.explore}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate({ type: 'category', filter: 'smartphone' })} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {t.nav.smartphones}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ type: 'category', filter: 'laptop' })} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {t.nav.laptops}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ type: 'category', filter: 'tablet' })} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {t.nav.tablets}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ type: 'compare' })} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {t.nav.comparisons}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ type: 'buyer-engine' })} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {t.footer.smartBuyer}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              {t.footer.editorial}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {trustLinks.map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'trust', page: item.page })}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              {t.footer.legal}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {legalLinks.map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'trust', page: item.page })}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'category', filter: 'guides' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.footer.directory}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.separationNote}</p>
        </div>
      </div>
    </footer>
  );
}
