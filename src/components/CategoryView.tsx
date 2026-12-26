import { ArrowLeft, Scale } from 'lucide-react';
import { ARTICLES, DEVICES } from '../data/catalog';
import type { AppView, DeviceCategory, DiscoveryIntent } from '../types/ahadex';
import { SafeImage } from './SafeImage';
import { useLanguage } from '../i18n/LanguageContext';

interface CategoryViewProps {
  filter: 'all' | DeviceCategory | DiscoveryIntent | 'guides';
  onNavigate: (view: AppView) => void;
}

const TITLES: Record<CategoryViewProps['filter'], { title: string; desc: string }> = {
  all: { title: 'All Technology', desc: 'Complete catalog of verified smartphones, laptops, tablets, and buying guides.' },
  smartphone: { title: 'Smartphones', desc: 'Research-backed profiles across gaming, photography, battery endurance, and long-term value.' },
  laptop: { title: 'Laptops', desc: 'Portable aluminum ultrabooks balanced for students, creators, and hybrid work.' },
  tablet: { title: 'Tablets', desc: 'High-refresh reading and productivity tablets tested against display clarity and battery runtime.' },
  gaming: { title: 'Gaming Discovery', desc: 'Devices built around sustained GPU performance, cooling surface area, and responsive OLED panels.' },
  photography: { title: 'Photography Discovery', desc: 'Optical stabilization, natural skin tones, and low-light consistency over inflated megapixel specs.' },
  battery: { title: 'Battery Life Discovery', desc: 'High-density cells, efficient silicon nodes, and safe fast-charging architectures.' },
  value: { title: 'Budget & Value Discovery', desc: 'Long-term software updates, fast storage standards, and honest price-to-spec balance.' },
  guides: { title: 'Buying Guides & Research Pillars', desc: 'Deep editorial analysis designed to help you make informed hardware decisions.' },
};

export function CategoryView({ filter, onNavigate }: CategoryViewProps) {
  const { t } = useLanguage();
  const info = TITLES[filter];

  const filteredDevices = DEVICES.filter((d) => {
    if (filter === 'all' || filter === 'guides') return true;
    if (filter === 'smartphone' || filter === 'laptop' || filter === 'tablet') {
      return d.category === filter;
    }
    return d.intents.includes(filter);
  });

  const filteredArticles = ARTICLES.filter((a) => {
    if (filter === 'all' || filter === 'guides' || filter === 'smartphone') return true;
    if (filter === 'laptop' || filter === 'tablet') return a.slug === 'best-phones-for-students' || a.slug === 'best-battery-life-smartphones';
    return a.intent === filter;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.category.backHome}
        </button>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {info.title}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{info.desc}</p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: t.category.all },
            { id: 'smartphone', label: t.nav.smartphones },
            { id: 'laptop', label: t.nav.laptops },
            { id: 'tablet', label: t.nav.tablets },
            { id: 'gaming', label: t.buyer.usageLabels.gaming },
            { id: 'photography', label: t.buyer.usageLabels.photography },
            { id: 'battery', label: t.buyer.usageLabels.battery },
            { id: 'value', label: t.buyer.usageLabels.value },
            { id: 'guides', label: t.nav.buyingGuides },
          ] as { id: CategoryViewProps['filter']; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate({ type: 'category', filter: tab.id })}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              filter === tab.id
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filter !== 'guides' ? (
        <section className="space-y-6">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {t.category.featuredDevices} ({filteredDevices.length})
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDevices.map((d) => (
              <div key={d.id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628]">
                <SafeImage src={d.image} alt={d.imageAlt} aspectClass="aspect-[4/3]" />
                <div className="flex flex-1 flex-col p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{d.brand} · {d.category}</p>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{d.name}</h3>
                    </div>
                    <span className="font-mono text-sm font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">
                      ${d.priceUsd}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 flex-1">
                    {d.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        type: 'compare',
                        leftId: d.id,
                        rightId: d.id === 'poco-x7-pro' ? 'oneplus-nord-4' : 'poco-x7-pro',
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    {t.category.compareSpecs}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-6">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {t.category.relatedGuides} ({filteredArticles.length})
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((a) => (
            <button
              key={a.slug}
              type="button"
              onClick={() => onNavigate({ type: 'article', slug: a.slug })}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1628] text-left hover:border-blue-500/60 transition-colors"
            >
              <SafeImage src={a.heroImage} alt={a.heroImageAlt} aspectClass="aspect-[16/10]" />
              <div className="p-5 space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">{a.category} · {a.readingTime}</p>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400">
                  {a.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{a.summary}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
