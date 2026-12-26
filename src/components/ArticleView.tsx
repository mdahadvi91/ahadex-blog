import { lazy, Suspense, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Scale,
} from 'lucide-react';
import { ARTICLES, DEVICES, HARDWARE_HOTSPOTS, IMAGES } from '../data/catalog';
import { computeCategoryScores } from '../utils/scoring';
import type { AppView, Article } from '../types/ahadex';
import { SafeImage } from './SafeImage';
import { NotFoundView } from './NotFoundView';
import { useLanguage } from '../i18n/LanguageContext';

const SmartphoneScene3D = lazy(() =>
  import('./SmartphoneScene3D').then((m) => ({ default: m.SmartphoneScene3D }))
);

interface ArticleViewProps {
  slug: string;
  onNavigate: (view: AppView) => void;
}

export function ArticleView({ slug, onNavigate }: ArticleViewProps) {
  const { t } = useLanguage();
  const article = ARTICLES.find((a) => a.slug === slug);

  const [progress, setProgress] = useState(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('vapor-chamber');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeExplorerTab, setActiveExplorerTab] = useState<'3d' | 'macro'>('3d');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!article) {
    return (
      <NotFoundView
        requestedPath={`/guides/${slug}/`}
        onNavigate={onNavigate}
      />
    );
  }

  const toc = article.toc;
  const quickVerdicts = article.quickVerdicts;
  const spotlights = article.spotlights;
  const buyingAdvice = article.buyingAdvice;
  const faqs = article.faqs;
  const keyTakeaways = article.keyTakeaways;

  const relatedArticles = article.relatedSlugs
    .map((s) => ARTICLES.find((a) => a.slug === s))
    .filter((a): a is Article => Boolean(a))
    .slice(0, 4);

  const selectedHotspot =
    HARDWARE_HOTSPOTS.find((h) => h.id === selectedHotspotId) ?? HARDWARE_HOTSPOTS[0];

  const spotlightDevices = spotlights
    .map((spot) => DEVICES.find((d) => d.id === spot.deviceId))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const benchmarkDevices = spotlightDevices.filter(
    (dev, idx, arr) => arr.findIndex((x) => x.id === dev.id) === idx
  );

  const primaryIndexMeta =
    article.intent === 'photography'
      ? { label: 'Camera Index', pick: (s: ReturnType<typeof computeCategoryScores>) => s.cameraScore }
      : article.intent === 'battery'
        ? { label: 'Battery Index', pick: (s: ReturnType<typeof computeCategoryScores>) => s.batteryScore }
        : article.intent === 'value'
          ? { label: 'Value Index', pick: (s: ReturnType<typeof computeCategoryScores>) => s.valueScore }
          : { label: 'Gaming Index', pick: (s: ReturnType<typeof computeCategoryScores>) => s.gamingScore };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNavLink = (e: React.MouseEvent<HTMLAnchorElement>, view: AppView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(view);
  };

  return (
    <article className="relative w-full pb-20">
      {/* Sticky reading progress indicator */}
      <div
        aria-hidden="true"
        className="fixed left-0 right-0 top-16 z-30 h-[2px] bg-slate-200/70 dark:bg-slate-800/70"
      >
        <div
          className="h-full bg-blue-600 dark:bg-cyan-400 transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Part 01: Article Header */}
      <header className="mx-auto max-w-5xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.article.backHome}
        </button>

        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <a href="/" onClick={(e) => handleNavLink(e, { type: 'home' })} className="hover:text-blue-600 dark:hover:text-blue-400">
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a href="/category/guides/" onClick={(e) => handleNavLink(e, { type: 'category', filter: 'guides' })} className="hover:text-blue-600 dark:hover:text-blue-400">
            {article.category}
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700 dark:text-slate-300">{article.shortTitle}</span>
        </nav>

        <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">
          {article.category} · {article.readingTime}
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
          {article.title}
        </h1>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          {article.intro}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-slate-200 dark:border-slate-800 py-3.5 text-xs text-slate-600 dark:text-slate-400">
          <span>
            {t.article.author}: <strong className="font-semibold text-slate-900 dark:text-slate-200">{article.author}</strong>
          </span>
          <span>{t.article.reviewedBy}: {article.reviewer}</span>
          <span>{t.article.published} {article.publishedDate}</span>
          <span>{t.article.updated} {article.updatedDate}</span>
        </div>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Research note: {article.researchMethod}.
        </p>
      </header>

      {/* Part 02: Visual Hero */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SafeImage
          src={article.heroImage}
          alt={article.heroImageAlt}
          aspectClass="aspect-[16/9]"
          priority
          caption={article.heroCaption}
        />
      </div>

      {/* Main Content + Part 03: Sticky Quick Navigation */}
      <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sticky TOC Sidebar */}
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24 space-y-6">
            <nav
              aria-label="Article table of contents"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-4 sm:p-5"
            >
              <h2 className="mb-3 text-xs font-semibold text-slate-900 dark:text-slate-200">
                {t.article.onThisGuide}
              </h2>
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
                {toc.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="rounded-md px-2 py-1 text-left text-xs text-slate-600 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-cyan-400 transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {keyTakeaways.length > 0 ? (
              <div className="hidden lg:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1221] p-5 space-y-3">
                <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                  {t.article.keyTakeaways}
                </h2>
                <ul className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {keyTakeaways.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </aside>

        {/* Reading Flow */}
        <div className="lg:col-span-9 space-y-16">
          {/* Part 04: Quick Verdict */}
          <section id="quick-verdict" className="scroll-mt-24 space-y-5">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.article.quickVerdictKicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {t.article.quickVerdictHeadline}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {quickVerdicts.map((v) => {
                const dev = DEVICES.find((d) => d.id === v.deviceId);
                if (!dev) return null;
                return (
                  <div
                    key={v.label}
                    className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 space-y-2.5"
                  >
                    <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">{v.label}</p>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{dev.name}</h3>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      ${dev.priceUsd} · Verified {dev.priceVerifiedDate}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 flex-1">
                      {v.reason}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Part 05: Individual Device Showcases */}
          <section id="device-showcases" className="scroll-mt-24 space-y-12">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.article.breakdownKicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {t.article.breakdownHeadline}
              </h2>
            </div>

            {spotlights.map((spot) => {
              const dev = DEVICES.find((d) => d.id === spot.deviceId);
              if (!dev) return null;
              const scores = computeCategoryScores(dev);
              return (
                <div
                  key={dev.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1426] p-6 sm:p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                    <div className="md:col-span-5">
                      <SafeImage src={dev.image} alt={dev.imageAlt} aspectClass="aspect-[4/3]" />
                    </div>
                    <div className="md:col-span-7 space-y-3">
                      <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
                        {spot.awardLabel}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        {dev.name}
                      </h3>
                      <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        ${dev.priceUsd} <span className="font-sans text-xs font-normal text-slate-500 dark:text-slate-400">· Verified {dev.priceVerifiedDate}</span>
                      </p>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {spot.verdictSummary}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const peer = benchmarkDevices.find((b) => b.id !== dev.id) ?? DEVICES.find((b) => b.id !== dev.id)!;
                            onNavigate({
                              type: 'compare',
                              leftId: dev.id,
                              rightId: peer.id,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
                        >
                          <Scale className="h-3.5 w-3.5" />
                          {t.article.compareDevice}
                        </button>
                        <a
                          href={spot.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
                        >
                          {spot.sourceLabel}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Key Specifications Strip */}
                  <dl className="grid grid-cols-2 gap-4 border-y border-slate-200 dark:border-slate-800 py-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Processor</dt>
                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{dev.specs.processor}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Memory / Storage</dt>
                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{dev.specs.ram} · {dev.specs.storage}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Battery / Charge</dt>
                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{dev.specs.battery} · {dev.specs.charging}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">{primaryIndexMeta.label}</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">{primaryIndexMeta.pick(scores)}/100</dd>
                    </div>
                  </dl>

                  {/* Editorial Prose Analysis */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    <div>
                      <h4 className="mb-1.5 font-display text-xs font-semibold text-slate-900 dark:text-white">
                        Performance &amp; Thermals
                      </h4>
                      <p className="text-xs leading-relaxed">{spot.performanceAnalysis}</p>
                    </div>
                    <div>
                      <h4 className="mb-1.5 font-display text-xs font-semibold text-slate-900 dark:text-white">
                        Camera Capabilities
                      </h4>
                      <p className="text-xs leading-relaxed">{spot.cameraAnalysis}</p>
                    </div>
                    <div>
                      <h4 className="mb-1.5 font-display text-xs font-semibold text-slate-900 dark:text-white">
                        Battery &amp; Charging
                      </h4>
                      <p className="text-xs leading-relaxed">{spot.batteryAnalysis}</p>
                    </div>
                  </div>

                  {/* Pros & Cons */}
                  <div className="grid grid-cols-1 gap-5 border-t border-slate-200 dark:border-slate-800 pt-5 md:grid-cols-2">
                    <div>
                      <h4 className="mb-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {t.article.advantages}
                      </h4>
                      <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {dev.pros.map((p) => (
                          <li key={p}>+ {p}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
                        {t.article.disadvantages}
                      </h4>
                      <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {dev.cons.map((c) => (
                          <li key={c}>&minus; {c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-800 dark:text-slate-200">{t.article.bestFor}:</strong> {spot.idealBuyer}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Part 06: Interactive 3D Device Exploration */}
          <section id="explore-3d" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.article.explore3dKicker}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                  {t.article.explore3dHeadline}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Illustrative hardware architecture showing display, triple optics, copper vapor chamber, PCB, and dual-cell battery layout. Not a schematic of one specific proprietary retail SKU.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveExplorerTab('3d')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    activeExplorerTab === '3d' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.article.tab3d}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveExplorerTab('macro')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    activeExplorerTab === 'macro' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.article.tabMacro}
                </button>
              </div>
            </div>

            {activeExplorerTab === '3d' && mounted ? (
              <Suspense
                fallback={
                  <SafeImage
                    src={IMAGES.coolingMacro}
                    alt="Macro engineering photograph of real smartphone copper vapor chamber and PCB motherboard"
                    aspectClass="aspect-[16/9]"
                    caption="Loading interactive 3D hardware viewer…"
                  />
                }
              >
                <SmartphoneScene3D
                  mode="explorer"
                  initialView="internals"
                  hotspots={HARDWARE_HOTSPOTS}
                  selectedHotspotId={selectedHotspotId}
                  onSelectHotspot={setSelectedHotspotId}
                  fallbackImage={IMAGES.coolingMacro}
                  fallbackAlt="Macro engineering photograph of real smartphone copper vapor chamber and PCB motherboard"
                  heightClass="h-[440px] sm:h-[500px]"
                />
              </Suspense>
            ) : (
              <SafeImage
                src={IMAGES.coolingMacro}
                alt="Photorealistic macro teardown photograph of smartphone copper vapor chamber cooling plate, PCB motherboard, and battery pack"
                aspectClass="aspect-[16/9]"
                caption="Fig. 2 — Documentary macro photography showing a copper vapor chamber spanning above the silicon package and battery pack."
              />
            )}

            {/* Hotspot selector pills & accessible text explanation (ensures WCAG parity without WebGL) */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-5 flex flex-wrap gap-2 content-start">
                {HARDWARE_HOTSPOTS.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(hs.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors text-left ${
                      selectedHotspotId === hs.id
                        ? 'border-blue-500 bg-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] text-slate-700 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {hs.label}
                  </button>
                ))}
              </div>
              <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 space-y-2">
                <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">
                  {selectedHotspot.part} · {selectedHotspot.view.toUpperCase()} View
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {selectedHotspot.label}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedHotspot.summary}
                </p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <strong className="text-slate-900 dark:text-white">{t.article.whyMatters}:</strong> {selectedHotspot.whyItMatters}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedHotspot.realSpecNote}
                </p>
              </div>
            </div>
          </section>

          {/* Part 07: Visual Benchmark Comparison */}
          <section id="visual-comparison" className="scroll-mt-24 space-y-6">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.article.visualKicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {t.article.visualHeadline}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Normalized from published manufacturer specifications and public reference indexes—never guessed.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[
                { label: 'Public AnTuTu Reference Score', max: Math.max(1800000, ...benchmarkDevices.map((d) => d.metrics.antutuPublicEstimate)), get: (d: typeof DEVICES[0]) => d.metrics.antutuPublicEstimate, fmt: (v: number) => `${(v / 1000000).toFixed(2)}M` },
                { label: 'Sustained Thermal Stability (%)', max: 100, get: (d: typeof DEVICES[0]) => d.metrics.thermalStabilityPct, fmt: (v: number) => `${v}%` },
                { label: 'Battery Capacity (mAh)', max: Math.max(6500, ...benchmarkDevices.map((d) => d.metrics.batteryCapacityMah)), get: (d: typeof DEVICES[0]) => d.metrics.batteryCapacityMah, fmt: (v: number) => `${v} mAh` },
                { label: 'Peak Wired Charging (Watts)', max: Math.max(120, ...benchmarkDevices.map((d) => d.metrics.chargingWatts)), get: (d: typeof DEVICES[0]) => d.metrics.chargingWatts, fmt: (v: number) => `${v}W` },
              ].map((chart) => (
                <div
                  key={chart.label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-5 space-y-4"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {chart.label}
                  </h3>
                  <div className="space-y-3">
                    {benchmarkDevices.map((d, idx) => {
                      const val = chart.get(d);
                      const pct = Math.min(100, Math.round((val / chart.max) * 100));
                      return (
                        <div key={d.id} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-700 dark:text-slate-300">{d.name}</span>
                            <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                              {chart.fmt(val)}
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className={`h-full rounded-full ${idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-cyan-500' : 'bg-slate-500 dark:bg-slate-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Part 08: Buying Advice */}
          <section id="buying-advice" className="scroll-mt-24 space-y-5">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.article.adviceKicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {t.article.adviceHeadline}
              </h2>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] px-6">
              {buyingAdvice.map((row) => {
                const dev = DEVICES.find((d) => d.id === row.deviceId);
                if (!dev) return null;
                return (
                  <div key={row.profile} className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-3 text-sm font-semibold text-slate-900 dark:text-white">
                      {row.profile}
                    </div>
                    <div className="sm:col-span-3 text-sm font-semibold text-blue-600 dark:text-cyan-400">
                      {dev.name}
                    </div>
                    <div className="sm:col-span-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {row.reason}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Part 09: Related Guides */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {t.article.relatedHeadline}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {relatedArticles.map((rel) => (
                <a
                  key={rel.slug}
                  href={`/guides/${encodeURIComponent(rel.slug)}/`}
                  onClick={(e) => handleNavLink(e, { type: 'article', slug: rel.slug })}
                  className="group flex items-start gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] p-4 text-left hover:border-blue-500/60 transition-colors"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                    <img
                      src={rel.heroImage}
                      alt={rel.heroImageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{rel.category} · {rel.readingTime}</p>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {rel.shortTitle}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-cyan-400">
                      {t.article.readGuide} <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* Part 10: FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-5">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{t.article.faqKicker}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {t.article.faqHeadline}
              </h2>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628]">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen ? (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
