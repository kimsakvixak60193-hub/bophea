import React, { useState } from 'react';
import {
  ArrowLeft,
  Cast,
  Share2,
  Play,
  Plus,
  Check,
  Download,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { DownloadEntry, EpisodeItem, FilmTitle, Language, VideoQuality } from '../types/film';
import { Translations } from '../data/i18n';
import { PosterArtwork } from './PosterArtwork';

interface DetailsViewProps {
  title: FilmTitle;
  language: Language;
  t: Translations;
  isInWatchlist: boolean;
  downloads: DownloadEntry[];
  activeDownloadProgress: Record<string, number>;
  onBack: () => void;
  onToggleWatchlist: (titleId: string) => void;
  onStartDownload: (titleId: string, quality: VideoQuality, episodeId?: string) => void;
  onPlay: (title: FilmTitle, episode?: EpisodeItem) => void;
}

export const DetailsView: React.FC<DetailsViewProps> = ({
  title,
  language,
  t,
  isInWatchlist,
  downloads,
  activeDownloadProgress,
  onBack,
  onToggleWatchlist,
  onStartDownload,
  onPlay,
}) => {
  const [selectedQuality, setSelectedQuality] = useState<VideoQuality>('4K UHD');
  const [castNotice, setCastNotice] = useState(false);
  const [shareNotice, setShareNotice] = useState(false);

  const primaryTitle = language === 'km' ? title.titleKm : title.titleEn;
  const secondaryTitle = language === 'km' ? title.titleEn : title.titleKm;
  const synopsisPrimary = language === 'km' ? title.synopsisKm : title.synopsisEn;
  const synopsisSecondary = language === 'km' ? title.synopsisEn : title.synopsisKm;

  const movieDownloadKey = `dl-${title.id}`;
  const movieDownloaded = downloads.find((d) => d.id === movieDownloadKey);
  const movieProgress = activeDownloadProgress[movieDownloadKey];

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setShareNotice(true);
    setTimeout(() => setShareNotice(false), 2000);
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Details Action Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[#1D2D4D] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-200 hover:text-[#38BDF8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.backLabel}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCastNotice((prev) => !prev);
            }}
            aria-label="Cast to TV"
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border transition-colors ${
              castNotice
                ? 'border-[#00A8E8] bg-[#00A8E8]/15 text-[#38BDF8]'
                : 'border-[#1D2D4D] bg-[#0D1526] text-slate-300 hover:text-white'
            }`}
          >
            <Cast className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#1D2D4D] bg-[#0D1526] text-slate-300 hover:text-white transition-colors"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {castNotice && (
        <div className="rounded-xl border border-[#00A8E8]/40 bg-[#0D1526] px-4 py-3 text-xs text-sky-200 flex items-center justify-between">
          <span>
            {language === 'km'
              ? 'ត្រៀមរួចរាល់សម្រាប់បញ្ជូនកម្រិត 4K ទៅកាន់ Smart TV របស់អ្នក'
              : 'Ready to cast 4K UHD stream to Living Room TV (AirPlay / Chromecast)'}
          </span>
          <button
            type="button"
            onClick={() => setCastNotice(false)}
            className="text-[#38BDF8] font-semibold ml-4"
          >
            {language === 'km' ? 'បិទ' : 'Dismiss'}
          </button>
        </div>
      )}

      {shareNotice && (
        <div className="rounded-xl border border-[#00A8E8]/40 bg-[#0D1526] px-4 py-3 text-xs text-sky-200">
          {language === 'km' ? 'បានចម្លងតំណភាពយន្តរួចរាល់' : 'Title link copied to clipboard'}
        </div>
      )}

      {/* Main Backdrop + Metadata Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#1D2D4D] aspect-[16/10] lg:aspect-[3/4]">
            <PosterArtwork
              title={title}
              language={language}
              aspect="poster"
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <h1 className="font-khmer text-3xl sm:text-4xl font-bold text-white tracking-tight [text-wrap:balance]">
              {primaryTitle}
            </h1>
            <p className="font-khmer mt-1 text-base font-medium text-slate-300">
              {secondaryTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-300 tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
              <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
              {title.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{title.year}</span>
            <span aria-hidden="true">·</span>
            <span>{title.duration}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#38BDF8] font-semibold">{title.quality}</span>
          </div>

          {/* Audio & Subtitle Specs */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 border-y border-[#1D2D4D] py-3">
            <span className="text-slate-200 font-medium">{title.audioTracks.join(' · ')}</span>
            <span aria-hidden="true">/</span>
            <span>{title.subtitles.filter((s) => s !== 'Off').join(' · ')}</span>
          </div>

          {/* Primary Play + Watchlist + Quality Download Controls */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onPlay(title, title.episodes?.[0])}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00A8E8] px-6 py-3 text-base font-bold text-[#070C18] hover:bg-[#38BDF8] transition-colors"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>{t.playIn4k}</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onToggleWatchlist(title.id)}
                className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isInWatchlist
                    ? 'border-[#00A8E8] bg-[#00A8E8]/15 text-[#38BDF8]'
                    : 'border-[#1D2D4D] bg-[#0D1526] text-slate-200 hover:border-slate-500'
                }`}
              >
                {isInWatchlist ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{isInWatchlist ? t.inWatchlist : t.addToWatchlist}</span>
              </button>

              {title.type === 'movie' && (
                <div className="flex items-center gap-2">
                  <select
                    aria-label={t.qualityLabel}
                    value={selectedQuality}
                    onChange={(e) => setSelectedQuality(e.target.value as VideoQuality)}
                    className="min-h-[44px] rounded-xl border border-[#1D2D4D] bg-[#0D1526] px-3 text-xs font-medium text-slate-200 focus:border-[#00A8E8] focus:outline-none"
                  >
                    <option value="4K UHD">4K UHD</option>
                    <option value="1080p">1080p</option>
                    <option value="720p">720p</option>
                  </select>

                  <button
                    type="button"
                    disabled={Boolean(movieDownloaded) || movieProgress !== undefined}
                    onClick={() => onStartDownload(title.id, selectedQuality)}
                    className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      movieDownloaded
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-[#1D2D4D] bg-[#0D1526] text-slate-200 hover:border-[#00A8E8]'
                    }`}
                  >
                    {movieDownloaded ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{t.downloaded}</span>
                      </>
                    ) : movieProgress !== undefined ? (
                      <span className="tabular-nums">
                        {t.downloading} {movieProgress}%
                      </span>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        <span>{t.download}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bilingual Synopsis */}
          <div className="space-y-2 pt-2">
            <p className="font-khmer text-sm sm:text-base text-slate-200 leading-relaxed">
              {synopsisPrimary}
            </p>
            <p className="font-khmer text-xs sm:text-sm text-slate-400 leading-relaxed">
              {synopsisSecondary}
            </p>
          </div>

          {/* Cast Strip */}
          <section className="space-y-3 pt-2">
            <h2 className="font-khmer text-base font-bold text-white">{t.castHeading}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {title.cast.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-2.5"
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-[#070C18]"
                    style={{ backgroundColor: member.accentColor }}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-khmer text-xs font-semibold text-white truncate">
                      {language === 'km' ? member.nameKm : member.nameEn}
                    </p>
                    <p className="font-khmer text-[11px] text-slate-400 truncate">
                      {language === 'km' ? member.roleKm : member.roleEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Episodes List (for TV Series) */}
      {title.episodes && title.episodes.length > 0 && (
        <section className="space-y-4 border-t border-[#1D2D4D] pt-6">
          <h2 className="font-khmer text-lg font-bold text-white">{t.episodesHeading}</h2>
          <div className="divide-y divide-[#1D2D4D] rounded-2xl border border-[#1D2D4D] bg-[#0D1526]">
            {title.episodes.map((ep) => {
              const epDlKey = `dl-${title.id}-${ep.id}`;
              const epDownloaded = downloads.find((d) => d.id === epDlKey);
              const epProgress = activeDownloadProgress[epDlKey];
              return (
                <div
                  key={ep.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-[#131F38]/50 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => onPlay(title, ep)}
                      aria-label={`Play episode ${ep.episodeNumber}`}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#131F38] border border-[#1D2D4D] text-[#38BDF8] hover:bg-[#00A8E8] hover:text-[#070C18] transition-colors"
                    >
                      <Play className="h-5 w-5 fill-current" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                        <span className="font-semibold text-[#38BDF8]">
                          E{ep.episodeNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ep.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ep.fileSizeGb} GB</span>
                      </div>
                      <h3 className="font-khmer mt-0.5 text-sm font-semibold text-white">
                        {language === 'km' ? ep.titleKm : ep.titleEn}
                      </h3>
                      <p className="font-khmer mt-1 text-xs text-slate-400 line-clamp-2">
                        {language === 'km' ? ep.synopsisKm : ep.synopsisEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={Boolean(epDownloaded) || epProgress !== undefined}
                      onClick={() => onStartDownload(title.id, selectedQuality, ep.id)}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        epDownloaded
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-[#1D2D4D] bg-[#131F38] text-slate-200 hover:border-[#00A8E8]'
                      }`}
                    >
                      {epDownloaded ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{t.downloaded}</span>
                        </>
                      ) : epProgress !== undefined ? (
                        <span className="tabular-nums">{epProgress}%</span>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          <span>{t.download}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
