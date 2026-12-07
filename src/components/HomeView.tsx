import React from 'react';
import { Play, Plus, Check, Search, Star } from 'lucide-react';
import { FilmTitle, Language } from '../types/film';
import { Translations } from '../data/i18n';
import { PosterArtwork } from './PosterArtwork';

export type CategoryFilter = 'all' | 'movie' | 'series' | '4k';

interface HomeViewProps {
  catalog: FilmTitle[];
  language: Language;
  t: Translations;
  filter: CategoryFilter;
  onFilterChange: (filter: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  watchlistIds: string[];
  onToggleWatchlist: (titleId: string) => void;
  onSelectTitle: (title: FilmTitle) => void;
  onPlayTitle: (title: FilmTitle) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  catalog,
  language,
  t,
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  watchlistIds,
  onToggleWatchlist,
  onSelectTitle,
  onPlayTitle,
}) => {
  const featured = catalog.find((item) => item.isFeatured) || catalog[0];
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = catalog.filter((item) => {
    if (filter === 'movie' && item.type !== 'movie') return false;
    if (filter === 'series' && item.type !== 'series') return false;
    if (filter === '4k' && item.quality !== '4K UHD') return false;
    if (!normalizedQuery) return true;
    return (
      item.titleEn.toLowerCase().includes(normalizedQuery) ||
      item.titleKm.toLowerCase().includes(normalizedQuery) ||
      item.genresEn.some((g) => g.toLowerCase().includes(normalizedQuery)) ||
      item.genresKm.some((g) => g.toLowerCase().includes(normalizedQuery))
    );
  });

  const movies = filtered.filter((item) => item.type === 'movie');
  const series = filtered.filter((item) => item.type === 'series');
  const isFeaturedSaved = featured ? watchlistIds.includes(featured.id) : false;

  const renderPosterCard = (item: FilmTitle) => {
    const primaryTitle = language === 'km' ? item.titleKm : item.titleEn;
    const secondaryTitle = language === 'km' ? item.titleEn : item.titleKm;
    const inWatchlist = watchlistIds.includes(item.id);

    return (
      <article
        key={item.id}
        className="group flex flex-col rounded-xl bg-[#0D1526] border border-[#1D2D4D]/70 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#00A8E8]/60"
      >
        <button
          type="button"
          onClick={() => onSelectTitle(item)}
          className="relative aspect-[3/4] w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E8]"
        >
          <PosterArtwork title={item} language={language} className="h-full w-full" />
        </button>

        <div className="flex flex-1 flex-col justify-between p-3 gap-2">
          <div>
            <button
              type="button"
              onClick={() => onSelectTitle(item)}
              className="text-left w-full focus-visible:outline-none"
            >
              <h3 className="font-khmer text-sm font-semibold text-[#F1F5F9] leading-snug line-clamp-1 group-hover:text-[#38BDF8] transition-colors">
                {primaryTitle}
              </h3>
              <p className="font-khmer text-xs text-slate-400 line-clamp-1 mt-0.5">
                {secondaryTitle}
              </p>
            </button>

            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                <Star className="h-3 w-3 fill-amber-400" aria-hidden="true" />
                {item.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.year}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{item.duration}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onPlayTitle(item)}
              className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00A8E8] px-3 py-2 text-xs font-semibold text-[#070C18] hover:bg-[#38BDF8] transition-colors whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{t.watchNow}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id)}
              aria-label={inWatchlist ? t.inWatchlist : t.addToWatchlist}
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border transition-colors ${
                inWatchlist
                  ? 'border-[#00A8E8] bg-[#00A8E8]/15 text-[#38BDF8]'
                  : 'border-[#1D2D4D] bg-[#131F38] text-slate-300 hover:text-white hover:border-slate-500'
              }`}
            >
              {inWatchlist ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0" role="tablist">
          {(
            [
              { key: 'all', label: t.filterAll },
              { key: 'movie', label: t.filterMovies },
              { key: 'series', label: t.filterSeries },
              { key: '4k', label: t.filter4k },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => onFilterChange(tab.key)}
              className={`min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.key
                  ? 'bg-[#00A8E8] text-[#070C18]'
                  : 'bg-[#0D1526] text-slate-300 border border-[#1D2D4D] hover:text-white hover:border-[#00A8E8]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full min-h-[44px] sm:min-h-[38px] rounded-lg border border-[#1D2D4D] bg-[#0D1526] pl-9 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-[#00A8E8] focus:outline-none"
          />
        </div>
      </div>

      {/* Hero Spotlight (only shown when no active search text) */}
      {featured && !normalizedQuery && (filter === 'all' || filter === featured.type || filter === '4k') && (
        <section className="relative overflow-hidden rounded-2xl border border-[#1D2D4D] bg-[#0D1526]">
          <div className="relative aspect-[16/9] max-h-[460px] w-full">
            <img
              src={featured.heroImage}
              alt={`${featured.titleEn} (${featured.titleKm})`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070C18] via-[#070C18]/75 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-transparent to-[#070C18]/30" />

            <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-10 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#38BDF8]">
                {t.featuredLabel}
              </p>
              <h1 className="font-khmer mt-1.5 text-2xl sm:text-4xl font-bold text-white tracking-tight [text-wrap:balance]">
                {language === 'km' ? featured.titleKm : featured.titleEn}
              </h1>
              <p className="font-khmer mt-1 text-sm sm:text-base font-medium text-slate-200">
                {language === 'km' ? featured.titleEn : featured.titleKm}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-300 tabular-nums">
                <span className="font-semibold text-[#38BDF8]">{featured.quality}</span>
                <span aria-hidden="true">·</span>
                <span>{featured.year}</span>
                <span aria-hidden="true">·</span>
                <span>{featured.duration}</span>
                <span aria-hidden="true">·</span>
                <span>{t.khmerDub}</span>
                <span aria-hidden="true">·</span>
                <span>{t.englishSub}</span>
              </div>

              <p className="font-khmer mt-3 hidden sm:line-clamp-2 text-sm text-slate-300 leading-relaxed max-w-xl">
                {language === 'km' ? featured.synopsisKm : featured.synopsisEn}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPlayTitle(featured)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A8E8] px-6 py-2.5 text-sm font-semibold text-[#070C18] hover:bg-[#38BDF8] transition-colors whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{t.watchNow}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTitle(featured)}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#1D2D4D] bg-[#0D1526]/90 px-5 py-2.5 text-sm font-medium text-white hover:border-[#00A8E8] transition-colors whitespace-nowrap"
                >
                  {language === 'km' ? 'ព័ត៌មានលម្អិត' : 'Details'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(featured.id)}
                  className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isFeaturedSaved
                      ? 'border-[#00A8E8] bg-[#00A8E8]/15 text-[#38BDF8]'
                      : 'border-[#1D2D4D] bg-[#0D1526]/90 text-slate-200 hover:border-slate-400'
                  }`}
                >
                  {isFeaturedSaved ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isFeaturedSaved ? t.inWatchlist : t.addToWatchlist}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#1D2D4D] bg-[#0D1526] p-10 text-center">
          <p className="font-khmer text-sm text-slate-300">{t.emptySearch}</p>
        </div>
      ) : (
        <>
          {movies.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-khmer text-xl font-bold text-white tracking-tight">
                  {t.moviesSection}
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  {movies.length} {language === 'km' ? 'រឿង' : 'titles'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {movies.map(renderPosterCard)}
              </div>
            </section>
          )}

          {series.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-khmer text-xl font-bold text-white tracking-tight">
                  {t.seriesSection}
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  {series.length} {language === 'km' ? 'រឿងភាគ' : 'series'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {series.map(renderPosterCard)}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
