import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Home, Search, Download, Bookmark } from 'lucide-react';
import { KASATOP_CATALOG } from './data/catalog';
import { TRANSLATIONS } from './data/i18n';
import {
  EpisodeItem,
  FilmTitle,
  Language,
  UserState,
  VideoQuality,
} from './types/film';
import { CategoryFilter, HomeView } from './components/HomeView';
import { DetailsView } from './components/DetailsView';
import { PlayerView } from './components/PlayerView';
import { MyListView } from './components/MyListView';
import { StackCodeView } from './components/StackCodeView';

type ActiveRoute =
  | { name: 'home' }
  | { name: 'details'; title: FilmTitle }
  | { name: 'player'; title: FilmTitle; episode?: EpisodeItem }
  | { name: 'mylist'; tab: 'watchlist' | 'downloads' }
  | { name: 'stack' };

const FALLBACK_STATE: UserState = {
  language: 'en',
  watchlistIds: ['apsara-legend', 'phnom-penh-romance', 'mekong-echoes'],
  downloads: [
    {
      id: 'dl-last-battle',
      titleId: 'last-battle',
      quality: '4K UHD',
      status: 'completed',
      progress: 100,
      sizeGb: 2.9,
      downloadedAt: '2026-12-06T18:30:00.000Z',
    },
  ],
  playbackProgress: {},
};

export default function App() {
  const [catalog, setCatalog] = useState<FilmTitle[]>(KASATOP_CATALOG);
  const [userState, setUserState] = useState<UserState>(FALLBACK_STATE);
  const [route, setRoute] = useState<ActiveRoute>({ name: 'home' });
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDownloads, setActiveDownloads] = useState<Record<string, number>>({});
  const progressTimerRef = useRef<number | null>(null);

  const language: Language = userState.language;
  const t = TRANSLATIONS[language];

  // Hydrate catalog & persisted user state from Express backend
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      try {
        const [titlesRes, stateRes] = await Promise.all([
          fetch('/api/v1/titles'),
          fetch('/api/v1/state'),
        ]);
        if (!cancelled && titlesRes.ok) {
          const json = await titlesRes.json();
          if (Array.isArray(json.data) && json.data.length > 0) {
            setCatalog(json.data);
          }
        }
        if (!cancelled && stateRes.ok) {
          const json = await stateRes.json();
          if (json.data) {
            setUserState(json.data);
          }
        }
      } catch {
        // Retain local catalog and fallback state if API unreachable
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleLanguage = async () => {
    const next: Language = language === 'en' ? 'km' : 'en';
    setUserState((prev) => ({ ...prev, language: next }));
    try {
      const res = await fetch('/api/v1/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: next }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) setUserState(json.data);
      }
    } catch {
      // Keep optimistic state
    }
  };

  const handleToggleWatchlist = async (titleId: string) => {
    setUserState((prev) => {
      const exists = prev.watchlistIds.includes(titleId);
      return {
        ...prev,
        watchlistIds: exists
          ? prev.watchlistIds.filter((id) => id !== titleId)
          : [titleId, ...prev.watchlistIds],
      };
    });
    try {
      const res = await fetch('/api/v1/watchlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titleId }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) setUserState(json.data);
      }
    } catch {
      // Keep optimistic state
    }
  };

  const handleStartDownload = (
    titleId: string,
    quality: VideoQuality,
    episodeId?: string
  ) => {
    const dlKey = episodeId ? `dl-${titleId}-${episodeId}` : `dl-${titleId}`;
    if (activeDownloads[dlKey] !== undefined) return;

    setActiveDownloads((prev) => ({ ...prev, [dlKey]: 15 }));

    const steps = [42, 74, 100];
    steps.forEach((pct, idx) => {
      window.setTimeout(async () => {
        if (pct < 100) {
          setActiveDownloads((prev) => ({ ...prev, [dlKey]: pct }));
          return;
        }
        setActiveDownloads((prev) => {
          const copy = { ...prev };
          delete copy[dlKey];
          return copy;
        });

        try {
          const res = await fetch('/api/v1/downloads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ titleId, quality, episodeId }),
          });
          if (res.ok) {
            const json = await res.json();
            if (json.data) setUserState(json.data);
          }
        } catch {
          // Local optimistic fallback
          const title = catalog.find((c) => c.id === titleId);
          if (title) {
            const ep = episodeId ? title.episodes?.find((e) => e.id === episodeId) : undefined;
            setUserState((prev) => ({
              ...prev,
              downloads: [
                {
                  id: dlKey,
                  titleId,
                  episodeId,
                  quality,
                  status: 'completed',
                  progress: 100,
                  sizeGb: ep ? ep.fileSizeGb : title.fileSizeGb,
                  downloadedAt: new Date().toISOString(),
                },
                ...prev.downloads,
              ],
            }));
          }
        }
      }, (idx + 1) * 450);
    });
  };

  const handleRemoveDownload = async (downloadId: string) => {
    setUserState((prev) => ({
      ...prev,
      downloads: prev.downloads.filter((d) => d.id !== downloadId),
    }));
    try {
      const res = await fetch(`/api/v1/downloads/${encodeURIComponent(downloadId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) setUserState(json.data);
      }
    } catch {
      // Keep optimistic state
    }
  };

  const handleSaveProgress = useCallback((key: string, seconds: number) => {
    if (progressTimerRef.current) {
      window.clearTimeout(progressTimerRef.current);
    }
    progressTimerRef.current = window.setTimeout(() => {
      fetch('/api/v1/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, seconds }),
      }).catch(() => {});
    }, 800);
  }, []);

  const navigateHomeWithFilter = (filter: CategoryFilter) => {
    setCategoryFilter(filter);
    setRoute({ name: 'home' });
  };

  const activeNavKey =
    route.name === 'home'
      ? categoryFilter === 'movie'
        ? 'movies'
        : categoryFilter === 'series'
        ? 'series'
        : 'home'
      : route.name === 'mylist'
      ? 'mylist'
      : route.name === 'stack'
      ? 'stack'
      : 'home';

  return (
    <div className="min-h-screen bg-[#070C18] text-[#F1F5F9]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#1D2D4D]/80 bg-[#070C18]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateHomeWithFilter('all')}
            className="text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E8] rounded"
          >
            <span className="text-[#00A8E8]">KASATOP</span>{' '}
            <span className="font-semibold text-white">Film</span>
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => navigateHomeWithFilter('all')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeNavKey === 'home' ? 'text-[#38BDF8] font-semibold' : ''
              }`}
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => navigateHomeWithFilter('movie')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeNavKey === 'movies' ? 'text-[#38BDF8] font-semibold' : ''
              }`}
            >
              {t.navMovies}
            </button>
            <button
              type="button"
              onClick={() => navigateHomeWithFilter('series')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeNavKey === 'series' ? 'text-[#38BDF8] font-semibold' : ''
              }`}
            >
              {t.navSeries}
            </button>
            <button
              type="button"
              onClick={() => setRoute({ name: 'mylist', tab: 'watchlist' })}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeNavKey === 'mylist' ? 'text-[#38BDF8] font-semibold' : ''
              }`}
            >
              {t.navMyList}
            </button>
            <button
              type="button"
              onClick={() => setRoute({ name: 'stack' })}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeNavKey === 'stack' ? 'text-[#38BDF8] font-semibold' : ''
              }`}
            >
              {t.navStack}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Language Switcher EN / ខ្មែរ) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="min-h-[38px] rounded-lg bg-[#00A8E8] px-4 py-1.5 text-xs font-bold text-[#070C18] hover:bg-[#38BDF8] transition-colors whitespace-nowrap shrink-0 font-khmer"
            >
              {language === 'en' ? 'ភាសាខ្មែរ / EN' : 'EN / ខ្មែរ'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {route.name === 'home' && (
          <HomeView
            catalog={catalog}
            language={language}
            t={t}
            filter={categoryFilter}
            onFilterChange={setCategoryFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            watchlistIds={userState.watchlistIds}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectTitle={(title) => setRoute({ name: 'details', title })}
            onPlayTitle={(title) =>
              setRoute({ name: 'player', title, episode: title.episodes?.[0] })
            }
          />
        )}

        {route.name === 'details' && (
          <DetailsView
            title={route.title}
            language={language}
            t={t}
            isInWatchlist={userState.watchlistIds.includes(route.title.id)}
            downloads={userState.downloads}
            activeDownloadProgress={activeDownloads}
            onBack={() => setRoute({ name: 'home' })}
            onToggleWatchlist={handleToggleWatchlist}
            onStartDownload={handleStartDownload}
            onPlay={(title, episode) =>
              setRoute({ name: 'player', title, episode })
            }
          />
        )}

        {route.name === 'player' && (
          <PlayerView
            title={route.title}
            episode={route.episode}
            catalog={catalog}
            language={language}
            t={t}
            initialTimeSec={
              userState.playbackProgress[
                route.episode ? `${route.title.id}:${route.episode.id}` : route.title.id
              ] || 0
            }
            onSaveProgress={handleSaveProgress}
            onBack={() => setRoute({ name: 'details', title: route.title })}
            onSelectUpNext={(title, episode) =>
              setRoute({ name: 'player', title, episode })
            }
          />
        )}

        {route.name === 'mylist' && (
          <MyListView
            key={route.tab}
            catalog={catalog}
            language={language}
            t={t}
            watchlistIds={userState.watchlistIds}
            downloads={userState.downloads}
            initialTab={route.tab}
            onToggleWatchlist={handleToggleWatchlist}
            onRemoveDownload={handleRemoveDownload}
            onSelectTitle={(title) => setRoute({ name: 'details', title })}
            onPlay={(title, episode) =>
              setRoute({ name: 'player', title, episode })
            }
          />
        )}

        {route.name === 'stack' && (
          <StackCodeView
            catalog={catalog}
            language={language}
            t={t}
            onJumpToLiveScreen={(screen, targetTitle) => {
              const fallback = targetTitle || catalog[0];
              if (screen === 'home') setRoute({ name: 'home' });
              if (screen === 'details') setRoute({ name: 'details', title: fallback });
              if (screen === 'player')
                setRoute({
                  name: 'player',
                  title: fallback,
                  episode: fallback.episodes?.[0],
                });
              if (screen === 'mylist') setRoute({ name: 'mylist', tab: 'watchlist' });
            }}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (<768px, <=15% sticky viewport budget) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-[#1D2D4D] bg-[#070C18]/95 backdrop-blur-md grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => navigateHomeWithFilter('all')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 ${
            route.name === 'home' && !searchQuery ? 'text-[#00A8E8]' : 'text-slate-400'
          }`}
        >
          <Home className="h-5 w-5" />
          <span className="font-khmer text-[10px] font-medium tracking-tight">
            {t.mobileHome}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRoute({ name: 'home' });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 ${
            route.name === 'home' && searchQuery ? 'text-[#00A8E8]' : 'text-slate-400'
          }`}
        >
          <Search className="h-5 w-5" />
          <span className="font-khmer text-[10px] font-medium tracking-tight">
            {t.mobileSearch}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setRoute({ name: 'mylist', tab: 'downloads' })}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 ${
            route.name === 'mylist' && route.tab === 'downloads'
              ? 'text-[#00A8E8]'
              : 'text-slate-400'
          }`}
        >
          <Download className="h-5 w-5" />
          <span className="font-khmer text-[10px] font-medium tracking-tight">
            {t.mobileDownloads}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setRoute({ name: 'mylist', tab: 'watchlist' })}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 ${
            route.name === 'mylist' && route.tab === 'watchlist'
              ? 'text-[#00A8E8]'
              : 'text-slate-400'
          }`}
        >
          <Bookmark className="h-5 w-5" />
          <span className="font-khmer text-[10px] font-medium tracking-tight">
            {t.mobileWatchlist}
          </span>
        </button>
      </nav>
    </div>
  );
}
