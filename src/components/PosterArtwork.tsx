import React, { useState } from 'react';
import { Film } from 'lucide-react';
import { FilmTitle, Language } from '../types/film';

interface PosterArtworkProps {
  title: FilmTitle;
  language: Language;
  aspect?: 'poster' | 'wide';
  className?: string;
}

export const PosterArtwork: React.FC<PosterArtworkProps> = ({
  title,
  language,
  aspect = 'poster',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const src = aspect === 'wide' ? title.heroImage || title.posterImage : title.posterImage;
  const showFallback = !src || imgError;
  const displayTitle = language === 'km' ? title.titleKm : title.titleEn;
  const secondaryTitle = language === 'km' ? title.titleEn : title.titleKm;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${title.paletteGradient} ${className}`}
    >
      {!showFallback ? (
        <img
          src={src}
          alt={`${title.titleEn} (${title.titleKm})`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between p-4 bg-[radial-gradient(circle_at_top_right,rgba(0,168,232,0.22),transparent_55%)]">
          <div className="flex items-center justify-between text-xs text-sky-300/80">
            <Film className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums font-mono text-[11px]">{title.year}</span>
          </div>
          <svg
            viewBox="0 0 120 70"
            className="mx-auto my-auto w-2/3 opacity-30 text-[#00A8E8]"
            aria-hidden="true"
          >
            <path
              d="M10 60 L35 22 L52 44 L74 14 L110 60 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="88" cy="20" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div>
            <p className="font-khmer text-sm font-semibold leading-snug text-white line-clamp-2">
              {displayTitle}
            </p>
            <p className="font-khmer mt-0.5 text-[11px] text-slate-300/80 truncate">
              {secondaryTitle}
            </p>
          </div>
        </div>
      )}

      {/* Subtle corner 4K UHD technical mark integrated into frame */}
      <span className="pointer-events-none absolute top-2 right-2 rounded bg-[#070C18]/85 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-sky-300 backdrop-blur-sm border border-[#1D2D4D]">
        4K
      </span>

      {/* Measured bottom scrim for legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#070C18]/90 via-[#070C18]/30 to-transparent" />
    </div>
  );
};
