import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Smartphone,
  Server,
  Database,
  Play,
  Plus,
  Search,
  Subtitles,
} from 'lucide-react';
import { STACK_FILES, StackCategory } from '../data/stackCode';
import { FilmTitle, Language } from '../types/film';
import { Translations } from '../data/i18n';
import { PosterArtwork } from './PosterArtwork';

interface StackCodeViewProps {
  catalog: FilmTitle[];
  language: Language;
  t: Translations;
  onJumpToLiveScreen: (screen: 'home' | 'details' | 'player' | 'mylist', title?: FilmTitle) => void;
}

export const StackCodeView: React.FC<StackCodeViewProps> = ({
  catalog,
  language,
  t,
  onJumpToLiveScreen,
}) => {
  const [mode, setMode] = useState<'mobile-preview' | 'source-code'>('mobile-preview');
  const [activeCategory, setActiveCategory] = useState<StackCategory>('flutter');
  const [selectedFileId, setSelectedFileId] = useState<string>('flutter-home');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categoryFiles = STACK_FILES.filter((f) => f.category === activeCategory);
  const activeFile =
    categoryFiles.find((f) => f.id === selectedFileId) || categoryFiles[0] || STACK_FILES[0];

  const handleCategoryChange = (cat: StackCategory) => {
    setActiveCategory(cat);
    const first = STACK_FILES.find((f) => f.category === cat);
    if (first) setSelectedFileId(first.id);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownloadSetupScript = () => {
    const lines = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      '',
      'mkdir -p kasatop-film/flutter_app/lib/{theme,services,screens} kasatop-film/laravel_api/{routes,app/Http/Controllers/Api,database/migrations} kasatop-film/pgadmin kasatop-film/database',
      'cd kasatop-film',
      '',
    ];

    STACK_FILES.forEach((file) => {
      lines.push(`mkdir -p "$(dirname "${file.path}")"`);
      lines.push(`cat << 'EOF' > "${file.path}"`);
      lines.push(file.content);
      lines.push('EOF');
      lines.push('');
    });

    lines.push('echo "KASATOP Film scaffolded! Run: docker compose up -d (pgAdmin4 at http://localhost:5050)"');

    const blob = new Blob([lines.join('\n')], { type: 'text/x-shellscript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'setup-kasatop-film.sh';
    link.click();
    URL.revokeObjectURL(url);
  };

  const heroTitle = catalog[0];
  const detailTitle = catalog[1] || catalog[0];

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Header & Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#1D2D4D] pb-6">
        <div className="max-w-2xl">
          <h1 className="font-khmer text-2xl sm:text-3xl font-bold text-white tracking-tight [text-wrap:balance]">
            {t.stackHeading}
          </h1>
          <p className="font-khmer mt-1.5 text-sm text-slate-300 leading-relaxed">
            {t.stackSubheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-1">
            <button
              type="button"
              onClick={() => setMode('mobile-preview')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'mobile-preview'
                  ? 'bg-[#00A8E8] text-[#070C18]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              4-Screen Mobile Preview
            </button>
            <button
              type="button"
              onClick={() => setMode('source-code')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'source-code'
                  ? 'bg-[#00A8E8] text-[#070C18]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Flutter · Laravel · pgAdmin4 Code
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadSetupScript}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#00A8E8]/50 bg-[#00A8E8]/15 px-4 py-2 text-xs font-semibold text-[#38BDF8] hover:bg-[#00A8E8] hover:text-[#070C18] transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Export Stack (.sh)</span>
          </button>
        </div>
      </div>

      {mode === 'mobile-preview' ? (
        <div className="space-y-6">
          {/* 4-Screen Android + iOS Flow matching the attached UI design */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* Screen 1: Browse Home */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-[290px] rounded-[28px] border-2 border-[#1D2D4D] bg-[#070C18] p-3 shadow-2xl">
                <div className="flex items-center justify-between px-1 pb-2 text-[11px] font-bold text-white">
                  <span>KASATOP Film</span>
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <div className="flex items-center gap-1.5 pb-2.5 text-[10px]">
                  <span className="rounded-md bg-[#00A8E8] px-2.5 py-1 font-semibold text-[#070C18]">
                    {t.filterAll}
                  </span>
                  <span className="rounded-md bg-[#0D1526] px-2.5 py-1 text-slate-300">
                    {t.filterMovies}
                  </span>
                  <span className="rounded-md bg-[#0D1526] px-2.5 py-1 text-slate-300">
                    {t.filterSeries}
                  </span>
                </div>
                {heroTitle && (
                  <div className="relative h-28 overflow-hidden rounded-xl border border-[#1D2D4D]">
                    <img
                      src={heroTitle.heroImage}
                      alt={heroTitle.titleEn}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-[#070C18]/40 to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5">
                      <p className="font-khmer text-xs font-bold text-white truncate">
                        {heroTitle.titleKm}
                      </p>
                      <button
                        type="button"
                        onClick={() => onJumpToLiveScreen('home')}
                        className="mt-1 inline-flex items-center gap-1 rounded bg-[#00A8E8] px-2 py-0.5 text-[10px] font-bold text-[#070C18]"
                      >
                        <Play className="h-2.5 w-2.5 fill-current" />
                        <span>{t.watchNow}</span>
                      </button>
                    </div>
                  </div>
                )}
                <p className="mt-3 mb-1.5 text-[11px] font-semibold text-white">{t.moviesSection}</p>
                <div className="grid grid-cols-2 gap-2">
                  {catalog.slice(1, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onJumpToLiveScreen('details', item)}
                      className="aspect-[3/4] overflow-hidden rounded-lg border border-[#1D2D4D]"
                    >
                      <PosterArtwork title={item} language={language} className="h-full w-full" />
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToLiveScreen('home')}
                className="text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                1. Browse Home
              </button>
            </div>

            {/* Screen 2: View Details */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-[290px] rounded-[28px] border-2 border-[#1D2D4D] bg-[#070C18] p-3 shadow-2xl">
                <div className="flex items-center justify-between px-1 pb-2 text-[11px] font-bold text-white">
                  <span>‹ KASATOP Film</span>
                  <span className="text-[10px] text-[#38BDF8]">4K UHD</span>
                </div>
                {detailTitle && (
                  <>
                    <div className="relative h-28 overflow-hidden rounded-xl border border-[#1D2D4D]">
                      <img
                        src={detailTitle.posterImage}
                        alt={detailTitle.titleEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="font-khmer mt-2.5 text-sm font-bold text-white">
                      {detailTitle.titleKm}
                    </p>
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      {detailTitle.year} · {detailTitle.duration} · Khmer Dub · Khmer Sub
                    </p>
                    <button
                      type="button"
                      onClick={() => onJumpToLiveScreen('details', detailTitle)}
                      className="mt-2.5 w-full rounded-lg bg-[#00A8E8] py-2 text-xs font-bold text-[#070C18]"
                    >
                      ▶ {t.playIn4k}
                    </button>
                    <p className="font-khmer mt-2 text-[10px] text-slate-300 line-clamp-2">
                      {detailTitle.synopsisEn}
                    </p>
                    <p className="mt-2.5 mb-1.5 text-[10px] font-semibold text-white">{t.castHeading}</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {detailTitle.cast.slice(0, 4).map((c) => (
                        <div key={c.id} className="text-center">
                          <div
                            className="mx-auto flex h-8 w-8 items-center justify-center rounded-md text-[10px] font-bold text-[#070C18]"
                            style={{ backgroundColor: c.accentColor }}
                          >
                            {c.initials}
                          </div>
                          <p className="mt-1 text-[9px] text-slate-300 truncate">{c.nameEn}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => onJumpToLiveScreen('details', detailTitle)}
                className="text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                2. View Details
              </button>
            </div>

            {/* Screen 3: Playback */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-[290px] rounded-[28px] border-2 border-[#1D2D4D] bg-[#070C18] p-3 shadow-2xl">
                <div className="relative h-36 overflow-hidden rounded-xl border border-[#1D2D4D] bg-[#0D1526]">
                  {heroTitle && (
                    <img
                      src={heroTitle.heroImage}
                      alt={heroTitle.titleEn}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-80"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => onJumpToLiveScreen('player', heroTitle)}
                      aria-label="Open 4K player"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00A8E8] text-[#070C18]"
                    >
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </button>
                  </div>
                  <div className="absolute inset-x-2 bottom-2 rounded bg-[#070C18]/85 px-2 py-1 text-center text-[9px] text-white">
                    Khmer &amp; English Subtitles
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-[10px] text-slate-400 tabular-nums">
                  <span>00:07</span>
                  <div className="h-1 flex-1 rounded-full bg-[#131F38]">
                    <div className="h-full w-1/3 rounded-full bg-[#00A8E8]" />
                  </div>
                  <span>04:55</span>
                </div>
                <div className="mt-2 flex justify-end">
                  <span className="inline-flex items-center gap-1 rounded border border-[#1D2D4D] bg-[#0D1526] px-2 py-1 text-[10px] text-slate-200">
                    <Subtitles className="h-3 w-3 text-[#38BDF8]" />
                    Audio / Subtitle
                  </span>
                </div>
                <p className="mt-2.5 mb-1.5 text-[11px] font-semibold text-white">{t.upNextHeading}</p>
                <div className="grid grid-cols-2 gap-2">
                  {catalog.slice(2, 4).map((item) => (
                    <div
                      key={item.id}
                      className="aspect-[3/4] overflow-hidden rounded-lg border border-[#1D2D4D]"
                    >
                      <PosterArtwork title={item} language={language} className="h-full w-full" />
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToLiveScreen('player', heroTitle)}
                className="text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                3. Playback
              </button>
            </div>

            {/* Screen 4: Watchlist & Downloads */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-[290px] rounded-[28px] border-2 border-[#1D2D4D] bg-[#070C18] p-3 shadow-2xl">
                <div className="flex items-center justify-between px-1 pb-2 text-[11px] font-bold text-white">
                  <span>KASATOP Film</span>
                  <Plus className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <div className="rounded-lg border border-[#1D2D4D] bg-[#0D1526] px-2.5 py-1.5 text-[10px] text-slate-400">
                  {t.searchPlaceholder}
                </div>
                <div className="mt-2.5 grid grid-cols-2 border-b border-[#1D2D4D] text-center text-[10px] font-semibold">
                  <span className="border-b-2 border-[#00A8E8] pb-1.5 text-white">
                    {t.watchlistTab}
                  </span>
                  <span className="pb-1.5 text-slate-400">{t.downloadsTab}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {catalog.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onJumpToLiveScreen('mylist')}
                      className="aspect-[3/4] overflow-hidden rounded-lg border border-[#1D2D4D]"
                    >
                      <PosterArtwork title={item} language={language} className="h-full w-full" />
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToLiveScreen('mylist')}
                className="text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                4. Watchlist &amp; Downloads
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Full-Stack Source Code Explorer */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stack Selector & File Tree */}
          <div className="lg:col-span-4 space-y-4">
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-1">
              <button
                type="button"
                onClick={() => handleCategoryChange('flutter')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                  activeCategory === 'flutter'
                    ? 'bg-[#00A8E8] text-[#070C18]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Flutter</span>
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('laravel')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                  activeCategory === 'laravel'
                    ? 'bg-[#00A8E8] text-[#070C18]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Server className="h-3.5 w-3.5" />
                <span>Laravel</span>
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('pgadmin')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                  activeCategory === 'pgadmin'
                    ? 'bg-[#00A8E8] text-[#070C18]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                <span>pgAdmin4</span>
              </button>
            </div>

            <div className="divide-y divide-[#1D2D4D] rounded-xl border border-[#1D2D4D] bg-[#0D1526]">
              {categoryFiles.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={`w-full p-3.5 text-left transition-colors ${
                    activeFile.id === file.id
                      ? 'bg-[#131F38] text-[#38BDF8]'
                      : 'text-slate-300 hover:bg-[#131F38]/50 hover:text-white'
                  }`}
                >
                  <p className="font-mono text-xs font-medium truncate">{file.path}</p>
                  <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{file.summary}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Right Code Panel */}
          <div className="lg:col-span-8 overflow-hidden rounded-2xl border border-[#1D2D4D] bg-[#0D1526]">
            <div className="flex items-center justify-between gap-4 border-b border-[#1D2D4D] px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-white truncate">
                  {activeFile.path}
                </p>
                <p className="text-[11px] text-slate-400 truncate">{activeFile.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(activeFile.id, activeFile.content)}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#1D2D4D] bg-[#131F38] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#00A8E8] shrink-0"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-[540px] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
