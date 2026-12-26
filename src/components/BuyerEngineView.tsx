import { useMemo, useState } from 'react';
import { ArrowLeft, Scale } from 'lucide-react';
import { DEVICES } from '../data/catalog';
import { formatConvertedPrice, rankDevicesForBuyer } from '../utils/scoring';
import type { AppView, DiscoveryIntent, SmartBuyerInput } from '../types/ahadex';
import { SafeImage } from './SafeImage';
import { useLanguage } from '../i18n/LanguageContext';

interface BuyerEngineViewProps {
  onNavigate: (view: AppView) => void;
}

const BRANDS = ['Any', ...Array.from(new Set(DEVICES.map((d) => d.brand)))];
const CURRENCY_BY_COUNTRY: Record<SmartBuyerInput['country'], SmartBuyerInput['currency']> = {
  'United States': 'USD',
  Bangladesh: 'BDT',
  India: 'INR',
  'United Kingdom': 'GBP',
  'European Union': 'EUR',
};

export function BuyerEngineView({ onNavigate }: BuyerEngineViewProps) {
  const { t } = useLanguage();
  const [input, setInput] = useState<SmartBuyerInput>({
    budgetUsd: 500,
    country: 'United States',
    currency: 'USD',
    preferredBrand: 'Any',
    mainUsage: 'gaming',
    category: 'all',
    gamingPriority: 8,
    cameraPriority: 5,
    batteryPriority: 7,
  });

  const ranked = useMemo(() => rankDevicesForBuyer(DEVICES, input), [input]);

  const setCountry = (country: SmartBuyerInput['country']) => {
    setInput((prev) => ({ ...prev, country, currency: CURRENCY_BY_COUNTRY[country] }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.buyer.backHome}
        </button>
        <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">
          {t.buyer.kicker}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {t.buyer.title}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {t.buyer.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Controls Panel */}
        <section className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1426] p-6 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="buyer-budget" className="font-semibold text-slate-900 dark:text-white">
                {t.buyer.maxBudget}
              </label>
              <span className="font-mono font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">
                {formatConvertedPrice(input.budgetUsd, input.currency)} ({input.currency})
              </span>
            </div>
            <input
              id="buyer-budget"
              type="range"
              min={200}
              max={1100}
              step={25}
              value={input.budgetUsd}
              onChange={(e) => setInput((p) => ({ ...p, budgetUsd: Number(e.target.value) }))}
              className="ahadex-slider w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums">
              <span>{formatConvertedPrice(200, input.currency)}</span>
              <span>{formatConvertedPrice(1100, input.currency)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="buyer-country" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.buyer.countryCurrency}
              </label>
              <select
                id="buyer-country"
                value={input.country}
                onChange={(e) => setCountry(e.target.value as SmartBuyerInput['country'])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                {Object.keys(CURRENCY_BY_COUNTRY).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="buyer-brand" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.buyer.brand}
              </label>
              <select
                id="buyer-brand"
                value={input.preferredBrand}
                onChange={(e) => setInput((p) => ({ ...p, preferredBrand: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                {BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="buyer-category" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.buyer.deviceType}
            </label>
            <select
              id="buyer-category"
              value={input.category}
              onChange={(e) => setInput((p) => ({ ...p, category: e.target.value as SmartBuyerInput['category'] }))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="all">{t.category.all}</option>
              <option value="smartphone">{t.nav.smartphones}</option>
              <option value="laptop">{t.nav.laptops}</option>
              <option value="tablet">{t.nav.tablets}</option>
            </select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t.buyer.mainUsage}</span>
            <div className="grid grid-cols-2 gap-2">
              {(['gaming', 'photography', 'battery', 'value'] as DiscoveryIntent[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, mainUsage: u }))}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    input.mainUsage === u
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {t.buyer.usageLabels[u]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-4">
            {[
              { id: 'gamingPriority', label: t.buyer.gamingPriority, val: input.gamingPriority },
              { id: 'cameraPriority', label: t.buyer.cameraPriority, val: input.cameraPriority },
              { id: 'batteryPriority', label: t.buyer.batteryPriority, val: input.batteryPriority },
            ].map((sl) => (
              <div key={sl.id} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor={sl.id} className="text-slate-700 dark:text-slate-300">{sl.label}</label>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">{sl.val}/10</span>
                </div>
                <input
                  id={sl.id}
                  type="range"
                  min={1}
                  max={10}
                  value={sl.val}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, [sl.id]: Number(e.target.value) }))
                  }
                  className="ahadex-slider w-full"
                />
              </div>
            ))}
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Approximate {input.currency} conversion uses reference rates for planning only. Always confirm local retail taxes and warranty availability.
          </p>
        </section>

        {/* Ranked Output */}
        <section className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{ranked.length} · {t.buyer.usageLabels[input.mainUsage]}</span>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'trust', page: 'review-methodology' })}
              className="font-medium text-blue-600 dark:text-cyan-400 hover:underline"
            >
              {t.buyer.viewFormula}
            </button>
          </div>

          {ranked.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-10 text-center space-y-2">
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No devices match that brand and category filter.
              </p>
              <button
                type="button"
                onClick={() => setInput((p) => ({ ...p, preferredBrand: 'Any', category: 'all' }))}
                className="text-sm font-medium text-blue-600 dark:text-cyan-400 hover:underline"
              >
                Reset brand &amp; category filters
              </button>
            </div>
          ) : (
            ranked.map((res, idx) => (
              <div
                key={res.device.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 sm:p-6 space-y-4"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-4">
                    <SafeImage src={res.device.image} alt={res.device.imageAlt} aspectClass="aspect-[4/3]" />
                  </div>
                  <div className="sm:col-span-8 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          #{idx + 1} · {res.device.brand} · {res.withinBudget ? t.buyer.withinBudget : t.buyer.overBudget}
                        </p>
                        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          {res.device.name}
                        </h2>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-2xl font-bold text-blue-600 dark:text-cyan-400 tabular-nums">
                          {res.overallScore}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{t.buyer.matchScore}</p>
                      </div>
                    </div>

                    <p className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {formatConvertedPrice(res.device.priceUsd, input.currency)}{' '}
                      <span className="font-sans text-xs font-normal text-slate-500">
                        (USD ${res.device.priceUsd} · {res.device.priceVerifiedDate})
                      </span>
                    </p>

                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">{t.buyer.whyRanks}:</strong> {res.whyRecommended}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-300">{t.buyer.tradeoff}:</strong> {res.tradeoffNote}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 dark:border-slate-800 pt-3 text-xs tabular-nums">
                      <span>{t.compare.gaming} <strong className="font-mono text-slate-900 dark:text-white">{res.gamingScore}</strong></span>
                      <span>{t.compare.camera} <strong className="font-mono text-slate-900 dark:text-white">{res.cameraScore}</strong></span>
                      <span>{t.compare.battery} <strong className="font-mono text-slate-900 dark:text-white">{res.batteryScore}</strong></span>
                      <span>{t.compare.value} <strong className="font-mono text-slate-900 dark:text-white">{res.valueScore}</strong></span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({
                            type: 'compare',
                            leftId: res.device.id,
                            rightId: res.device.id === 'poco-x7-pro' ? 'oneplus-nord-4' : 'poco-x7-pro',
                          })
                        }
                        className="ml-auto inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-500 dark:text-cyan-400"
                      >
                        <Scale className="h-3.5 w-3.5" />
                        {t.buyer.compare}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
