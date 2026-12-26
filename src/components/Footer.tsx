import { useLanguage } from '../i18n/LanguageContext';
import type { AppView, TrustPageId } from '../types/ahadex';
import { viewToPath } from '../utils/routes';
import { AhadexLogo } from './AhadexLogo';

interface FooterProps {
  theme: 'dark' | 'light';
  onNavigate: (view: AppView) => void;
}

export function Footer({ theme, onNavigate }: FooterProps) {
  const { t } = useLanguage();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, view: AppView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(view);
  };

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
            <a
              href="/"
              onClick={(e) => handleLink(e, { type: 'home' })}
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.14em] text-slate-900 dark:text-white"
            >
              <AhadexLogo theme={theme} size={28} />
              <span>AHADEX</span>
            </a>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.footer.domainNote}
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              {t.footer.explore}
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href="/category/smartphone/"
                  onClick={(e) => handleLink(e, { type: 'category', filter: 'smartphone' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.nav.smartphones}
                </a>
              </li>
              <li>
                <a
                  href="/category/laptop/"
                  onClick={(e) => handleLink(e, { type: 'category', filter: 'laptop' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.nav.laptops}
                </a>
              </li>
              <li>
                <a
                  href="/category/tablet/"
                  onClick={(e) => handleLink(e, { type: 'category', filter: 'tablet' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.nav.tablets}
                </a>
              </li>
              <li>
                <a
                  href="/compare/"
                  onClick={(e) => handleLink(e, { type: 'compare' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.nav.comparisons}
                </a>
              </li>
              <li>
                <a
                  href="/buyer-engine/"
                  onClick={(e) => handleLink(e, { type: 'buyer-engine' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.footer.smartBuyer}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              {t.footer.editorial}
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {trustLinks.map((item) => {
                const view: AppView = { type: 'trust', page: item.page };
                return (
                  <li key={item.page}>
                    <a
                      href={viewToPath(view)}
                      onClick={(e) => handleLink(e, view)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              {t.footer.legal}
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {legalLinks.map((item) => {
                const view: AppView = { type: 'trust', page: item.page };
                return (
                  <li key={item.page}>
                    <a
                      href={viewToPath(view)}
                      onClick={(e) => handleLink(e, view)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href="/category/guides/"
                  onClick={(e) => handleLink(e, { type: 'category', filter: 'guides' })}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.footer.directory}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.separationNote}</p>
        </div>
      </div>
    </footer>
  );
}
