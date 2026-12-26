import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { TRUST_PAGES } from '../data/catalog';
import type { AppView, TrustPageId } from '../types/ahadex';
import { useLanguage } from '../i18n/LanguageContext';

interface TrustViewProps {
  page: TrustPageId;
  onNavigate: (view: AppView) => void;
}

export function TrustView({ page, onNavigate }: TrustViewProps) {
  const { t } = useLanguage();
  const data = TRUST_PAGES[page];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
      setError(t.trust.err);
      return;
    }
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-8">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.trust.backHome}
        </button>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.trust.kicker} · {data.updated}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {data.title}
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {data.subtitle}
        </p>
      </div>

      <div className="space-y-8">
        {data.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {section.heading}
            </h2>
            {section.body.map((p) => (
              <p key={p} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      {page === 'contact' ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1426] p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
            {t.trust.feedbackTitle}
          </h2>
          {sent ? (
            <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
              <Check className="h-5 w-5 shrink-0" />
              <span>{t.trust.sent}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="contact-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.trust.name}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="contact-email" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.trust.email}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="contact-message" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.trust.message}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              {error ? (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                {t.trust.submit}
              </button>
            </form>
          )}
        </section>
      ) : null}
    </div>
  );
}
