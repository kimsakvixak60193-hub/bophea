export type Language = 'en' | 'km';

export type TitleType = 'movie' | 'series';

export type VideoQuality = '4K UHD' | '1080p' | '720p';

export interface CastMember {
  id: string;
  nameEn: string;
  nameKm: string;
  roleEn: string;
  roleKm: string;
  initials: string;
  accentColor: string;
}

export interface EpisodeItem {
  id: string;
  episodeNumber: number;
  titleEn: string;
  titleKm: string;
  duration: string;
  durationSec: number;
  synopsisEn: string;
  synopsisKm: string;
  fileSizeGb: number;
}

export interface SubtitleCue {
  startSec: number;
  endSec: number;
  en: string;
  km: string;
}

export interface FilmTitle {
  id: string;
  slug: string;
  type: TitleType;
  isFeatured?: boolean;
  titleEn: string;
  titleKm: string;
  year: number;
  duration: string;
  durationSec: number;
  rating: number;
  quality: VideoQuality;
  fileSizeGb: number;
  posterImage: string;
  heroImage: string;
  paletteGradient: string;
  genresEn: string[];
  genresKm: string[];
  audioTracks: string[];
  subtitles: string[];
  synopsisEn: string;
  synopsisKm: string;
  cast: CastMember[];
  episodes?: EpisodeItem[];
  subtitleCues: SubtitleCue[];
}

export interface DownloadEntry {
  id: string;
  titleId: string;
  episodeId?: string;
  quality: VideoQuality;
  status: 'downloading' | 'completed';
  progress: number;
  sizeGb: number;
  downloadedAt: string;
}

export interface UserState {
  language: Language;
  watchlistIds: string[];
  downloads: DownloadEntry[];
  playbackProgress: Record<string, number>;
}
