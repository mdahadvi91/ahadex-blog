import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRightLeft } from 'lucide-react';
import { DEVICES } from '../data/catalog';
import { buildComparisonRows, computeCategoryScores } from '../utils/scoring';
import type { AppView } from '../types/ahadex';
import { SafeImage } from './SafeImage';
import { useLanguage } from '../i18n/LanguageContext';

interface CompareViewProps {
  initialLeftId?: string;
  initialRightId?: string;
  onNavigate: (view: AppView) => void;
}

export function CompareView({
  initialLeftId = 'poco-x7-pro',
  initialRightId = 'oneplus-nord-4',
  onNavigate,
}: CompareViewProps) {
  const { t } = useLanguage();
  const [leftId, setLeftId] = useState(initialLeftId);
  const [rightId, setRightId] = useState(initialRightId);

  const left = DEVICES.find((d) => d.id === leftId) ?? DEVICES[0];
  const right = DEVICES.find((d) => d.id === rightId) ?? DEVICES[1];
  const rows = useMemo(() => buildComparisonRows(left, right), [left, right]);
  const leftScores = useMemo(() => computeCategoryScores(left), [left]);
  const rightScores = useMemo(() => computeCategoryScores(right), [right]);

  const swap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.compare.backHome}
        </button>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {t.compare.title}
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          {t.compare.subtitle}
        </p>
      </div>

      {/* Picker Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1426] p-5 md:grid-cols-11 md:items-end">
        <div className="md:col-span-5 space-y-1.5">
          <label htmlFor="compare-device-left" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.compare.deviceA}
          </label>
          <select
            id="compare-device-left"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            {DEVICES.map((d) => (
              <option key={d.id} value={d.id}>{d.name} (${d.priceUsd})</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1 flex justify-center">
          <button
            type="button"
            onClick={swap}
            aria-label="Swap compared devices"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowRightLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="md:col-span-5 space-y-1.5">
          <label htmlFor="compare-device-right" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.compare.deviceB}
          </label>
          <select
            id="compare-device-right"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            {DEVICES.map((d) => (
              <option key={d.id} value={d.id}>{d.name} (${d.priceUsd})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Side-by-Side Headers & Scores */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { dev: left, sc: leftScores },
          { dev: right, sc: rightScores },
        ].map(({ dev, sc }) => (
          <div key={dev.id} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628]">
            <SafeImage src={dev.image} alt={dev.imageAlt} aspectClass="aspect-[16/9]" />
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{dev.brand} · {dev.releaseDate}</p>
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{dev.name}</h2>
                </div>
                <span className="font-mono text-lg font-bold text-blue-600 dark:text-cyan-400 tabular-nums">
                  ${dev.priceUsd}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 border-t border-slate-200 dark:border-slate-800 pt-4 text-center">
                {[
                  { label: t.compare.gaming, val: sc.gamingScore },
                  { label: t.compare.camera, val: sc.cameraScore },
                  { label: t.compare.battery, val: sc.batteryScore },
                  { label: t.compare.value, val: sc.valueScore },
                ].map((m) => (
                  <div key={m.label}>
                    <p className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">{m.val}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Responsive 11-point comparison matrix (card layout on mobile, clean table on desktop) */}
      <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111C33]">
            <tr>
              <th className="px-5 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">{t.compare.category}</th>
              <th className="px-5 py-4 font-display text-sm font-bold text-slate-900 dark:text-white">{left.name}</th>
              <th className="px-5 py-4 font-display text-sm font-bold text-slate-900 dark:text-white">{right.name}</th>
              <th className="px-5 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">{t.compare.impact}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {rows.map((row) => (
              <tr key={row.label} className="align-top">
                <td className="px-5 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {row.label}
                </td>
                <td className={`px-5 py-4 text-sm ${row.winner === 'left' ? 'font-semibold text-blue-700 dark:text-cyan-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  {row.leftValue}
                </td>
                <td className={`px-5 py-4 text-sm ${row.winner === 'right' ? 'font-semibold text-blue-700 dark:text-cyan-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  {row.rightValue}
                </td>
                <td className="px-5 py-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-w-sm">
                  {row.practicalMeaning}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card-based comparison (avoids horizontal scrolling) */}
      <div className="space-y-4 md:hidden">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">{row.label}</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[11px] text-slate-400">{left.name}</p>
                <p className={`mt-0.5 ${row.winner === 'left' ? 'font-semibold text-blue-700 dark:text-cyan-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {row.leftValue}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">{right.name}</p>
                <p className={`mt-0.5 ${row.winner === 'right' ? 'font-semibold text-blue-700 dark:text-cyan-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {row.rightValue}
                </p>
              </div>
            </div>
            <p className="border-t border-slate-200 dark:border-slate-800 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {row.practicalMeaning}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
