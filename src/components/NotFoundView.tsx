import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Scale } from 'lucide-react';
import type { AppView } from '../types/ahadex';

interface NotFoundViewProps {
  requestedPath: string;
  onNavigate: (view: AppView) => void;
}

export function NotFoundView({ requestedPath, onNavigate }: NotFoundViewProps) {
  const [resolvedPath, setResolvedPath] = useState<string | null>(null);

  useEffect(() => {
    setResolvedPath(
      typeof window !== 'undefined' ? window.location.pathname : requestedPath
    );
  }, [requestedPath]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, view: AppView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(view);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28 text-center space-y-6">
      <p className="font-mono text-sm font-semibold tracking-widest text-blue-600 dark:text-cyan-400">
        HTTP 404
      </p>
      <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
        The page you requested does not exist on AHADEX. It may have been moved, mistyped, or removed.
      </p>
      {resolvedPath ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Requested path:{' '}
          <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-xs text-slate-900 dark:bg-slate-800 dark:text-slate-200">
            {resolvedPath}
          </code>
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
        <a
          href="/"
          onClick={(e) => handleLink(e, { type: 'home' })}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </a>
        <a
          href="/category/guides/"
          onClick={(e) => handleLink(e, { type: 'category', filter: 'guides' })}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-[#0D1628] dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-cyan-400 transition-colors"
        >
          <BookOpen className="h-4 w-4" />
          Buying Guides
        </a>
        <a
          href="/compare/"
          onClick={(e) => handleLink(e, { type: 'compare' })}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-[#0D1628] dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-cyan-400 transition-colors"
        >
          <Scale className="h-4 w-4" />
          Compare Devices
        </a>
        <a
          href="/buyer-engine/"
          onClick={(e) => handleLink(e, { type: 'buyer-engine' })}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-[#0D1628] dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-cyan-400 transition-colors"
        >
          <Compass className="h-4 w-4" />
          Smart Buyer Engine
        </a>
      </div>
    </div>
  );
}
