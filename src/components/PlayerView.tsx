import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EpisodeItem, FilmTitle, Language, VideoQuality } from '../types/film';
import { Translations } from '../data/i18n';
import { PosterArtwork } from './PosterArtwork';

interface PlayerViewProps {
  title: FilmTitle;
  episode?: EpisodeItem;
  catalog: FilmTitle[];
  language: Language;
  t: Translations;
  initialTimeSec?: number;
  onSaveProgress: (key: string, sec: number) => void;
  onBack: () => void;
  onSelectUpNext: (title: FilmTitle, episode?: EpisodeItem) => void;
}

type SubtitleMode = 'both' | 'km' | 'en' | 'off';

export const PlayerView: React.FC<PlayerViewProps> = ({
  title,
  episode,
  catalog,
  language,
  t,
  initialTimeSec = 0,
  onSaveProgress,
  onBack,
  onSelectUpNext,
}) => {
  const totalPreviewSec = 30;
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(() =>
    Math.min(initialTimeSec, totalPreviewSec - 1)
  );
  const [quality, setQuality] = useState<VideoQuality>('4K UHD');
  const [audioTrack, setAudioTrack] = useState(title.audioTracks[0] || 'Khmer Dub');
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('both');
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const [muted, setMuted] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressKey = episode ? `${title.id}:${episode.id}` : title.id;

  // Advance playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 1;
        if (next >= totalPreviewSec) {
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  // Persist progress periodically
  useEffect(() => {
    onSaveProgress(progressKey, currentTime);
  }, [currentTime, progressKey, onSaveProgress]);

  // Animated 4K cinema stage canvas backdrop overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frameId = 0;
    let tick = 0;

    const render = () => {
      tick += isPlaying ? 0.015 : 0.002;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Atmospheric subtle electric blue & gold cinema light waves
      const g1 = ctx.createRadialGradient(
        w * (0.5 + Math.sin(tick) * 0.12),
        h * 0.38,
        10,
        w * 0.5,
        h * 0.5,
        w * 0.65
      );
      g1.addColorStop(0, 'rgba(0, 168, 232, 0.22)');
      g1.addColorStop(0.6, 'rgba(13, 21, 38, 0.05)');
      g1.addColorStop(1, 'rgba(7, 12, 24, 0.4)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const activeCue = title.subtitleCues.find(
    (cue) => currentTime >= cue.startSec && currentTime < cue.endSec
  );

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Build Up Next queue
  const upNextItems: { title: FilmTitle; episode?: EpisodeItem }[] = [];
  if (title.episodes && episode) {
    title.episodes
      .filter((ep) => ep.episodeNumber > episode.episodeNumber)
      .forEach((ep) => upNextItems.push({ title, episode: ep }));
  }
  catalog
    .filter((item) => item.id !== title.id)
    .slice(0, 4)
    .forEach((item) => upNextItems.push({ title: item, episode: item.episodes?.[0] }));

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Top Player Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-slate-200 hover:text-[#38BDF8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backLabel}</span>
        </button>
        <div className="text-right min-w-0">
          <p className="font-khmer text-sm font-semibold text-white truncate">
            {language === 'km' ? title.titleKm : title.titleEn}
            {episode ? ` · E${episode.episodeNumber}` : ''}
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {quality} · {audioTrack}
          </p>
        </div>
      </div>

      {/* 16:9 Cinema Player Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1D2D4D] bg-[#070C18]">
        <div className="relative aspect-video w-full overflow-hidden">
          {title.heroImage || title.posterImage ? (
            <img
              src={title.heroImage || title.posterImage}
              alt={title.titleEn}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition-transform duration-1000 ${
                isPlaying ? 'scale-[1.06]' : 'scale-100'
              }`}
            />
          ) : (
            <div className={`h-full w-full bg-gradient-to-br ${title.paletteGradient}`} />
          )}

          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C18]/90 via-transparent to-[#070C18]/40" />

          {/* Top Quality / Mute Controls */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <select
              aria-label={t.qualityLabel}
              value={quality}
              onChange={(e) => setQuality(e.target.value as VideoQuality)}
              className="min-h-[36px] rounded-lg border border-[#1D2D4D] bg-[#070C18]/85 px-2.5 text-xs font-semibold text-[#38BDF8] backdrop-blur-sm focus:outline-none"
            >
              <option value="4K UHD">4K UHD</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
            </select>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#1D2D4D] bg-[#070C18]/85 text-slate-200 backdrop-blur-sm hover:text-white"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>

          {/* Center Transport Controls */}
          <div className="absolute inset-0 flex items-center justify-center gap-6 sm:gap-10">
            <button
              type="button"
              onClick={() => setCurrentTime((prev) => Math.max(0, prev - 10))}
              aria-label="Rewind 10 seconds"
              className="min-h-[48px] min-w-[48px] inline-flex flex-col items-center justify-center rounded-full bg-[#070C18]/70 text-white hover:bg-[#00A8E8] hover:text-[#070C18] transition-colors backdrop-blur-sm"
            >
              <RotateCcw className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="min-h-[64px] min-w-[64px] inline-flex items-center justify-center rounded-full bg-[#00A8E8] text-[#070C18] hover:bg-[#38BDF8] transition-colors shadow-lg shadow-[#00A8E8]/25"
            >
              {isPlaying ? (
                <Pause className="h-7 w-7 fill-current" />
              ) : (
                <Play className="h-7 w-7 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCurrentTime((prev) => Math.min(totalPreviewSec - 1, prev + 10))}
              aria-label="Forward 10 seconds"
              className="min-h-[48px] min-w-[48px] inline-flex flex-col items-center justify-center rounded-full bg-[#070C18]/70 text-white hover:bg-[#00A8E8] hover:text-[#070C18] transition-colors backdrop-blur-sm"
            >
              <RotateCw className="h-5 w-5" />
            </button>
          </div>

          {/* Synchronized Khmer + English Subtitles */}
          {subtitleMode !== 'off' && activeCue && (
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center text-center">
              <div className="max-w-2xl rounded-lg bg-[#070C18]/85 px-4 py-2 backdrop-blur-sm border border-[#1D2D4D]/70">
                {(subtitleMode === 'both' || subtitleMode === 'km') && (
                  <p className="font-khmer text-xs sm:text-sm font-medium text-white">
                    {activeCue.km}
                  </p>
                )}
                {(subtitleMode === 'both' || subtitleMode === 'en') && (
                  <p className="mt-0.5 text-xs sm:text-sm text-sky-200">
                    {activeCue.en}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Scrubber & Audio/Subtitle Bar */}
        <div className="bg-[#0D1526] p-4 space-y-3 border-t border-[#1D2D4D]">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 tabular-nums w-11">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={totalPreviewSec}
              value={currentTime}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              aria-label="Playback timeline"
              className="flex-1 accent-[#00A8E8] cursor-pointer"
            />
            <span className="text-xs text-slate-400 tabular-nums w-11 text-right">
              {formatTime(totalPreviewSec)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-[#38BDF8]">{quality}</span>
              <span aria-hidden="true">·</span>
              <span>{audioTrack}</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAudioMenu((prev) => !prev)}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border border-[#1D2D4D] bg-[#131F38] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#00A8E8] transition-colors"
              >
                <Subtitles className="h-4 w-4 text-[#38BDF8]" />
                <span>{t.audioSubtitleBtn}</span>
              </button>

              {showAudioMenu && (
                <div className="absolute right-0 bottom-12 z-20 w-64 rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-4 shadow-2xl space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-300 mb-1.5">
                      {language === 'km' ? 'ភាសាសំឡេង' : 'Audio Track'}
                    </p>
                    <div className="space-y-1">
                      {title.audioTracks.map((track) => (
                        <button
                          key={track}
                          type="button"
                          onClick={() => setAudioTrack(track)}
                          className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                            audioTrack === track
                              ? 'bg-[#00A8E8] text-[#070C18] font-semibold'
                              : 'text-slate-300 hover:bg-[#131F38]'
                          }`}
                        >
                          {track}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#1D2D4D] pt-2.5">
                    <p className="text-xs font-semibold text-slate-300 mb-1.5">
                      {language === 'km' ? 'អក្សររត់' : 'Subtitles'}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { key: 'both', label: 'Khmer + EN' },
                          { key: 'km', label: 'ខ្មែរ Only' },
                          { key: 'en', label: 'English' },
                          { key: 'off', label: 'Off' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setSubtitleMode(opt.key)}
                          className={`rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                            subtitleMode === opt.key
                              ? 'bg-[#00A8E8] text-[#070C18] font-semibold'
                              : 'bg-[#131F38] text-slate-300 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Up Next Queue */}
      <section className="space-y-3">
        <h2 className="font-khmer text-lg font-bold text-white">{t.upNextHeading}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {upNextItems.slice(0, 4).map(({ title: nextItem, episode: nextEp }) => (
            <button
              key={`${nextItem.id}-${nextEp?.id || 'movie'}`}
              type="button"
              onClick={() => {
                setCurrentTime(0);
                onSelectUpNext(nextItem, nextEp);
              }}
              className="group flex items-center gap-3 rounded-xl border border-[#1D2D4D] bg-[#0D1526] p-2.5 text-left hover:border-[#00A8E8] transition-colors"
            >
              <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg">
                <PosterArtwork title={nextItem} language={language} className="h-full w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-khmer text-xs font-semibold text-white truncate group-hover:text-[#38BDF8]">
                  {language === 'km' ? nextItem.titleKm : nextItem.titleEn}
                </p>
                {nextEp && (
                  <p className="font-khmer text-[11px] text-[#38BDF8] truncate mt-0.5">
                    E{nextEp.episodeNumber}: {language === 'km' ? nextEp.titleKm : nextEp.titleEn}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 tabular-nums mt-1">
                  {nextEp ? nextEp.duration : nextItem.duration} · {nextItem.quality}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
