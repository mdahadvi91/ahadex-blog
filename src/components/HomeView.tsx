import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Camera,
  Check,
  Cpu,
  Gamepad2,
  Scale,
  Wallet,
} from 'lucide-react';
import { ARTICLES, DEVICES, EXPLAINER_TOPICS, IMAGES } from '../data/catalog';
import { buildComparisonRows, computeCategoryScores } from '../utils/scoring';
import type { AppView, DiscoveryIntent } from '../types/ahadex';
import { SafeImage } from './SafeImage';
import { useLanguage } from '../i18n/LanguageContext';

const SmartphoneScene3D = lazy(() =>
  import('./SmartphoneScene3D').then((m) => ({ default: m.SmartphoneScene3D }))
);

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
}

const DISCOVERY_CARDS: {
  id: DiscoveryIntent;
  title: string;
  desc: string;
  image: string;
  alt: string;
  icon: typeof Gamepad2;
}[] = [
  {
    id: 'gaming',
    title: 'Gaming',
    desc: 'Sustained frame pacing, vapor chamber cooling, and high-refresh OLED responsiveness.',
    image: IMAGES.heroGaming,
    alt: 'Performance dark graphite smartphones for gaming on stone',
    icon: Gamepad2,
  },
  {
    id: 'photography',
    title: 'Photography',
    desc: 'Optical stabilization, natural skin tones, and reliable low-light computational processing.',
    image: IMAGES.cameraPhone,
    alt: 'Brushed silver smartphone with circular camera housing',
    icon: Camera,
  },
  {
    id: 'battery',
    title: 'Battery Life',
    desc: 'High-density silicon-carbon cells, 4nm chip efficiency, and safe fast-charging behavior.',
    image: IMAGES.batteryTablet,
    alt: 'Long-endurance aluminum tablet and smartphone',
    icon: BatteryCharging,
  },
  {
    id: 'value',
    title: 'Budget & Value',
    desc: 'Balanced memory speeds, durable frames, and multi-year security update commitments.',
    image: IMAGES.laptopStudio,
    alt: 'Minimalist dark aluminum ultrabook laptop on slate desk',
    icon: Wallet,
  },
];

const EDITOR_PICKS: { label: string; deviceId: string; weakness: string; reason: string }[] = [
  {
    label: 'Best Overall Value',
    deviceId: 'poco-x7-pro',
    reason: 'Dimensity 8400-Ultra, 6000 mAh cell, UFS 4.0 storage, and IP68 sealing under $300.',
    weakness: 'Basic 8MP ultrawide lens indoors.',
  },
  {
    label: 'Best Gaming Phone',
    deviceId: 'iqoo-z9-turbo',
    reason: '6043mm² vapor chamber and 144Hz panel maximize sustained FPS per dollar.',
    weakness: 'Shorter OS update policy and regional band limits.',
  },
  {
    label: 'Best Camera Phone',
    deviceId: 'pixel-9a',
    reason: 'Natural color pipeline, consistent HDR, and seven years of Android upgrades under $500.',
    weakness: '23W charging lags behind fast-charging peers.',
  },
  {
    label: 'Best Battery Life',
    deviceId: 'xiaomi-pad-7',
    reason: '8850 mAh capacity with a crisp 3:2 reading canvas delivers extended unplugged study time.',
    weakness: 'LCD contrast trails OLED in dark rooms.',
  },
  {
    label: 'Best Build & Longevity',
    deviceId: 'oneplus-nord-4',
    reason: 'Anodized aluminum unibody plus 4 OS upgrades and 6 years of security patches.',
    weakness: 'Frame conducts noticeable heat under long GPU loads.',
  },
];

export function HomeView({ onNavigate }: HomeViewProps) {
  const { t } = useLanguage();
  const [compareLeft, setCompareLeft] = useState('poco-x7-pro');
  const [compareRight, setCompareRight] = useState('oneplus-nord-4');
  const [activeExplainerId, setActiveExplainerId] = useState(EXPLAINER_TOPICS[0].id);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [subError, setSubError] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [show3D, setShow3D] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setShow3D(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const featuredArticle = ARTICLES[0];
  const secondaryArticles = ARTICLES.slice(1, 5);
  const showcaseDevices = DEVICES.slice(0, 3);

  const leftDevice = DEVICES.find((d) => d.id === compareLeft) ?? DEVICES[0];
  const rightDevice = DEVICES.find((d) => d.id === compareRight) ?? DEVICES[1];
  const comparisonRows = useMemo(
    () => buildComparisonRows(leftDevice, rightDevice).slice(0, 6),
    [leftDevice, rightDevice],
  );

  const activeExplainer =
    EXPLAINER_TOPICS.find((topic) => topic.id === activeExplainerId) ?? EXPLAINER_TOPICS[0];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubError(t.newsletter.errEmail);
      return;
    }
    if (!consent) {
      setSubError(t.newsletter.errConsent);
      return;
    }
    setSubscribed(true);
    setEmail('');
    setConsent(false);
  };

  return (
    <div className="w-full">
      {/* Section 02: Cinematic Hero Section */}
      <section className="relative border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-b from-white via-slate-50 to-slate-100/70 dark:from-[#060B16] dark:via-[#081020] dark:to-[#0A1324]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-cyan-400">
              {t.hero.kicker}
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.5rem]">
              {t.hero.headline}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {t.hero.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate({ type: 'buyer-engine' })}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'compare' })}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-[#0D1628] dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Scale className="h-4 w-4" />
                {t.hero.ctaSecondary}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80">
              <span>{t.hero.pipeline}</span>
              <span>{t.hero.verified}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            {/* Desktop interactive 3D showcase loaded lazily; mobile serves lightweight studio photography */}
            {show3D ? (
              <Suspense
                fallback={
                  <SafeImage
                    src={IMAGES.heroGaming}
                    alt="Studio photograph of two dark graphite flagship-inspired smartphones"
                    aspectClass="aspect-[4/3]"
                    priority
                  />
                }
              >
                <SmartphoneScene3D
                  mode="hero"
                  initialView="hero"
                  finishHex="#1b2230"
                  fallbackImage={IMAGES.heroGaming}
                  fallbackAlt="Studio photograph of two dark graphite flagship-inspired smartphones"
                  heightClass="h-[460px] lg:h-[520px]"
                />
              </Suspense>
            ) : (
              <SafeImage
                src={IMAGES.heroGaming}
                alt="Photorealistic studio photograph of modern dark graphite smartphones on natural basalt slate"
                aspectClass="aspect-[16/10]"
                priority
                caption={t.hero.mobileCaption}
              />
            )}
          </div>
        </div>
      </section>

      {/* Section 03: Smart Discovery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.discovery.kicker}</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.discovery.headline}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'buyer-engine' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            {t.discovery.cta}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DISCOVERY_CARDS.map((card) => {
            const Icon = card.icon;
            const localized = t.discovery[card.id];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate({ type: 'category', filter: card.id })}
                className="group relative flex h-80 flex-col justify-end overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800/80 bg-[#0B1221] text-left transition-transform duration-300 hover:-translate-y-1"
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050912] via-[#050912]/70 to-[#050912]/15"
                />
                <div className="relative z-10 p-5 space-y-2">
                  <Icon className="h-5 w-5 text-cyan-400" strokeWidth={1.75} />
                  <h3 className="font-display text-xl font-semibold text-white">
                    {localized.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-200">
                    {localized.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 04: Trending Technology */}
      <section className="border-y border-slate-200 dark:border-slate-800/80 bg-slate-100/60 dark:bg-[#091121]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-10">
            <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.trending.kicker}</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.trending.headline}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            {/* Lead Featured Story */}
            <article className="lg:col-span-7 flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E172A]">
              <button
                type="button"
                onClick={() => onNavigate({ type: 'article', slug: featuredArticle.slug })}
                className="group flex h-full w-full flex-col text-left"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-slate-900">
                  <img
                    src={featuredArticle.heroImage}
                    alt={featuredArticle.heroImageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {featuredArticle.category} · {t.trending.updated} {featuredArticle.updatedDate} · {featuredArticle.readingTime}
                  </p>
                  <h3 className="font-display text-2xl font-bold leading-snug text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {featuredArticle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {featuredArticle.summary}
                  </p>
                  <p className="pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.trending.by} {featuredArticle.author} · {featuredArticle.authorRole}
                  </p>
                </div>
              </button>
            </article>

            {/* Secondary Editorial Stack */}
            <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E172A] px-5 sm:px-6">
              {secondaryArticles.map((article) => (
                <article key={article.slug} className="py-5 first:pt-6 last:pb-6">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'article', slug: article.slug })}
                    className="group flex w-full items-start gap-4 text-left"
                  >
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                      <img
                        src={article.heroImage}
                        alt={article.heroImageAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {article.category} · {article.readingTime}
                      </p>
                      <h3 className="font-display text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.trending.updated} {article.updatedDate}
                      </p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 05: Interactive Device Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.showcase.kicker}</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.showcase.headline}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'category', filter: 'smartphone' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            {t.showcase.viewAll}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {showcaseDevices.map((device) => (
            <div
              key={device.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628]"
            >
              <SafeImage
                src={device.image}
                alt={device.imageAlt}
                aspectClass="aspect-[4/3]"
              />
              <div className="flex flex-1 flex-col p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {device.brand} · {device.has3DModel ? '3D Inspectable' : 'Studio Verified'}
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                      {device.name}
                    </h3>
                  </div>
                  <p className="font-mono text-sm font-semibold text-blue-600 dark:text-cyan-400 tabular-nums shrink-0">
                    ${device.priceUsd}
                  </p>
                </div>

                <dl className="space-y-2 border-t border-slate-200 dark:border-slate-800/80 pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">{t.showcase.chipset}</dt>
                    <dd className="text-right font-medium text-slate-800 dark:text-slate-200 truncate">
                      {device.specs.processor.split(' (')[0]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">{t.showcase.display}</dt>
                    <dd className="text-right font-medium text-slate-800 dark:text-slate-200 truncate">
                      {device.metrics.refreshRateHz}Hz OLED
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">{t.showcase.battery}</dt>
                    <dd className="text-right font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                      {device.metrics.batteryCapacityMah} mAh · {device.metrics.chargingWatts}W
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'article', slug: 'best-gaming-phones-under-300' })}
                    className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
                  >
                    {t.showcase.exploreBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        type: 'compare',
                        leftId: device.id,
                        rightId: device.id === 'poco-x7-pro' ? 'oneplus-nord-4' : 'poco-x7-pro',
                      })
                    }
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
                  >
                    {t.showcase.compareBtn}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 06: Smart Comparison Preview */}
      <section className="border-y border-slate-200 dark:border-slate-800/80 bg-slate-100/60 dark:bg-[#091121]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.comparePreview.kicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {t.comparePreview.headline}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="sr-only" htmlFor="home-compare-left">First device</label>
              <select
                id="home-compare-left"
                value={compareLeft}
                onChange={(e) => setCompareLeft(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1628] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {DEVICES.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <span className="text-xs font-medium text-slate-500">vs</span>
              <label className="sr-only" htmlFor="home-compare-right">Second device</label>
              <select
                id="home-compare-right"
                value={compareRight}
                onChange={(e) => setCompareRight(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1628] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {DEVICES.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628]">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111C33]">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400">{t.comparePreview.specHeader}</th>
                  <th className="px-5 py-3.5 font-display text-sm font-semibold text-slate-900 dark:text-white">{leftDevice.name}</th>
                  <th className="px-5 py-3.5 font-display text-sm font-semibold text-slate-900 dark:text-white">{rightDevice.name}</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400">{t.comparePreview.whyHeader}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="align-top">
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className={`px-5 py-3.5 text-sm ${row.winner === 'left' ? 'font-semibold text-blue-700 dark:text-cyan-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {row.leftValue}
                    </td>
                    <td className={`px-5 py-3.5 text-sm ${row.winner === 'right' ? 'font-semibold text-blue-700 dark:text-cyan-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {row.rightValue}
                    </td>
                    <td className="px-5 py-3.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-w-xs">
                      {row.practicalMeaning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'compare', leftId: compareLeft, rightId: compareRight })}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
            >
              {t.comparePreview.openFull}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 07: Editor's Selection */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.editorPicks.kicker}</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t.editorPicks.headline}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t.editorPicks.subtitle}
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
          {EDITOR_PICKS.map((pick) => {
            const dev = DEVICES.find((d) => d.id === pick.deviceId);
            if (!dev) return null;
            const scores = computeCategoryScores(dev);
            return (
              <div
                key={pick.label}
                className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:items-center lg:gap-6"
              >
                <div className="lg:col-span-3">
                  <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{pick.label}</p>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {dev.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    ${dev.priceUsd} · Verified {dev.priceVerifiedDate}
                  </p>
                </div>
                <div className="lg:col-span-5 space-y-1">
                  <p className="text-sm text-slate-700 dark:text-slate-200">{pick.reason}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.editorPicks.limitation}: {pick.weakness}
                  </p>
                </div>
                <div className="lg:col-span-2 text-xs text-slate-600 dark:text-slate-400 space-y-0.5 tabular-nums">
                  <p>{t.editorPicks.valueIndex}: <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{scores.valueScore}/100</span></p>
                  <p>{dev.dataSource.split(' &')[0]}</p>
                </div>
                <div className="lg:col-span-2 lg:text-right">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'trust', page: 'review-methodology' })}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {t.editorPicks.scoringMethod}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 08: Technology Explained */}
      <section className="border-y border-slate-200 dark:border-slate-800/80 bg-slate-100/60 dark:bg-[#091121]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.explainer.kicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {t.explainer.headline}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-1">
              {EXPLAINER_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveExplainerId(topic.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    activeExplainerId === topic.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {topic.category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 space-y-4">
              <SafeImage
                src={activeExplainer.visualImage}
                alt={activeExplainer.visualAlt}
                aspectClass="aspect-[16/9]"
              />
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 space-y-4">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {activeExplainer.interactiveMetricLabel}
                </p>
                {activeExplainer.interactiveValues.map((metric) => (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{metric.label}</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {activeExplainer.comparisonA.label.split(' ')[0]} {metric.a} vs {activeExplainer.comparisonB.label.split(' ')[0]} {metric.b}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all duration-500"
                          style={{ width: `${metric.a}%` }}
                        />
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-cyan-500 transition-all duration-500"
                          style={{ width: `${metric.b}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{metric.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {activeExplainer.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeExplainer.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 space-y-3">
                  <p className="flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                    <Cpu className="h-4 w-4" />
                    {activeExplainer.comparisonA.label}
                  </p>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeExplainer.comparisonA.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 space-y-3">
                  <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400">
                    {activeExplainer.comparisonB.label}
                  </p>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeExplainer.comparisonB.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0D1628] px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-slate-900 dark:text-white">{t.explainer.takeawayLabel}: </span>
                {activeExplainer.takeaway}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 09: Latest Buying Guides */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.latestGuides.kicker}</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.latestGuides.headline}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'category', filter: 'guides' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t.latestGuides.browseAll}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((article) => (
            <button
              key={article.slug}
              type="button"
              onClick={() => onNavigate({ type: 'article', slug: article.slug })}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] text-left transition-colors hover:border-blue-500/60"
            >
              <SafeImage src={article.heroImage} alt={article.heroImageAlt} aspectClass="aspect-[16/10]" />
              <div className="flex flex-1 flex-col p-5 space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {article.category} · {article.updatedDate} · {article.readingTime}
                </p>
                <h3 className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {article.shortTitle}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {article.summary}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 10: Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1426] p-8 sm:p-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {t.newsletter.headline}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t.newsletter.description}
              </p>
            </div>

            <div className="lg:col-span-6">
              {subscribed ? (
                <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-200">
                  <Check className="h-5 w-5 shrink-0" />
                  <span>{t.newsletter.success}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-3" noValidate>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.newsletter.placeholder}
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.newsletter.subscribe}
                    </button>
                  </div>
                  <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                    />
                    <span>{t.newsletter.consent}</span>
                  </label>
                  {subError ? (
                    <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {subError}
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
