import React, { useState } from 'react';
import { Play, Trash2, Search, HardDrive, Star } from 'lucide-react';
import { DownloadEntry, EpisodeItem, FilmTitle, Language } from '../types/film';
import { Translations } from '../data/i18n';
import { PosterArtwork } from './PosterArtwork';

interface MyListViewProps {
  catalog: FilmTitle[];
  language: Language;
  t: Translations;
  watchlistIds: string[];
  downloads: DownloadEntry[];
  initialTab?: 'watchlist' | 'downloads';
  onToggleWatchlist: (titleId: string) => void;
  onRemoveDownload: (downloadId: string) => void;
  onSelectTitle: (title: FilmTitle) => void;
  onPlay: (title: FilmTitle, episode?: EpisodeItem) => void;
}

export const MyListView: React.FC<MyListViewProps> = ({
  catalog,
  language,
  t,
  watchlistIds,
  downloads,
  initialTab = 'watchlist',
  onToggleWatchlist,
  onRemoveDownload,
  onSelectTitle,
  onPlay,
}) => {
  const [tab, setTab] = useState<'watchlist' | 'downloads'>(initialTab);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const watchlistItems = catalog.filter((item) => {
    if (!watchlistIds.includes(item.id)) return false;
    if (!q) return true;
    return item.titleEn.toLowerCase().includes(q) || item.titleKm.toLowerCase().includes(q);
  });

  const downloadRows = downloads
    .map((entry) => {
      const title = catalog.find((item) => item.id === entry.titleId);
      if (!title) return null;
      const episode = entry.episodeId
        ? title.episodes?.find((ep) => ep.id === entry.episodeId)
        : undefined;
      return { entry, title, episode };
    })
    .filter((row): row is { entry: DownloadEntry; title: FilmTitle; episode: EpisodeItem | undefined } => {
      if (!row) return false;
      if (!q) return true;
      return (
        row.title.titleEn.toLowerCase().includes(q) ||
        row.title.titleKm.toLowerCase().includes(q)
      );
    });

  const totalUsedGb = downloads.reduce((acc, item) => acc + item.sizeGb, 0);
  const storageCapGb = 64;
  const storagePct = Math.min(100, Math.round((totalUsedGb / storageCapGb) * 100));

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Search + Segmented Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:inline-flex rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-1">
          <button
            type="button"
            onClick={() => setTab('watchlist')}
            className={`min-h-[40px] rounded-lg px-5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'watchlist'
                ? 'bg-[#00A8E8] text-[#070C18]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.watchlistTab} ({watchlistIds.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('downloads')}
            className={`min-h-[40px] rounded-lg px-5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'downloads'
                ? 'bg-[#00A8E8] text-[#070C18]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.downloadsTab} ({downloads.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full min-h-[44px] sm:min-h-[38px] rounded-lg border border-[#1D2D4D] bg-[#0D1526] pl-9 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-[#00A8E8] focus:outline-none"
          />
        </div>
      </div>

      {tab === 'watchlist' ? (
        watchlistItems.length === 0 ? (
          <div className="rounded-2xl border border-[#1D2D4D] bg-[#0D1526] p-10 text-center">
            <p className="font-khmer text-sm text-slate-300">{t.emptyWatchlist}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {watchlistItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col rounded-xl border border-[#1D2D4D] bg-[#0D1526] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onSelectTitle(item)}
                  className="aspect-[3/4] w-full text-left"
                >
                  <PosterArtwork title={item} language={language} className="h-full w-full" />
                </button>
                <div className="p-3 space-y-2">
                  <div>
                    <h3 className="font-khmer text-sm font-semibold text-white truncate">
                      {language === 'km' ? item.titleKm : item.titleEn}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="text-amber-400">{item.rating.toFixed(1)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.year}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPlay(item, item.episodes?.[0])}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1 rounded-lg bg-[#00A8E8] px-3 text-xs font-semibold text-[#070C18] hover:bg-[#38BDF8]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{t.watchNow}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(item.id)}
                      aria-label={t.removeLabel}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#1D2D4D] bg-[#131F38] text-slate-300 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {/* Storage Usage Bar */}
          <div className="rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <HardDrive className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-white">{t.storageUsedLabel}</p>
                <p className="text-xs text-slate-400 tabular-nums">
                  {totalUsedGb.toFixed(1)} GB / {storageCapGb} GB ({storagePct}%)
                </p>
              </div>
            </div>
            <div className="h-2 w-full sm:w-64 overflow-hidden rounded-full bg-[#131F38]">
              <div
                className="h-full rounded-full bg-[#00A8E8]"
                style={{ width: `${storagePct}%` }}
              />
            </div>
          </div>

          {downloadRows.length === 0 ? (
            <div className="rounded-2xl border border-[#1D2D4D] bg-[#0D1526] p-10 text-center">
              <p className="font-khmer text-sm text-slate-300">{t.emptyDownloads}</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1D2D4D] rounded-2xl border border-[#1D2D4D] bg-[#0D1526]">
              {downloadRows.map(({ entry, title, episode }) => (
                <div
                  key={entry.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectTitle(title)}
                      className="h-20 w-14 shrink-0 overflow-hidden rounded-lg border border-[#1D2D4D]"
                    >
                      <PosterArtwork title={title} language={language} className="h-full w-full" />
                    </button>
                    <div className="min-w-0">
                      <h3 className="font-khmer text-sm font-semibold text-white truncate">
                        {language === 'km' ? title.titleKm : title.titleEn}
                      </h3>
                      {episode && (
                        <p className="font-khmer text-xs text-[#38BDF8] truncate mt-0.5">
                          E{episode.episodeNumber}: {language === 'km' ? episode.titleKm : episode.titleEn}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-400 tabular-nums">
                        {entry.quality} · {entry.sizeGb.toFixed(1)} GB ·{' '}
                        {episode ? episode.duration : title.duration}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPlay(title, episode)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#00A8E8] px-4 py-2 text-xs font-semibold text-[#070C18] hover:bg-[#38BDF8]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{t.playOffline}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveDownload(entry.id)}
                      aria-label={t.removeLabel}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#1D2D4D] bg-[#131F38] text-slate-300 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
