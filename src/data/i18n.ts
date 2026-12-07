import { Language } from '../types/film';

export interface Translations {
  brandName: string;
  navHome: string;
  navMovies: string;
  navSeries: string;
  navMyList: string;
  navStack: string;
  searchPlaceholder: string;
  filterAll: string;
  filterMovies: string;
  filterSeries: string;
  filter4k: string;
  watchNow: string;
  playIn4k: string;
  addToWatchlist: string;
  inWatchlist: string;
  download: string;
  downloading: string;
  downloaded: string;
  moviesSection: string;
  seriesSection: string;
  featuredLabel: string;
  castHeading: string;
  episodesHeading: string;
  upNextHeading: string;
  watchlistTab: string;
  downloadsTab: string;
  audioSubtitleBtn: string;
  qualityLabel: string;
  backLabel: string;
  storageUsedLabel: string;
  playOffline: string;
  removeLabel: string;
  emptyWatchlist: string;
  emptyDownloads: string;
  emptySearch: string;
  mobileHome: string;
  mobileSearch: string;
  mobileDownloads: string;
  mobileWatchlist: string;
  khmerDub: string;
  khmerSub: string;
  englishSub: string;
  stackHeading: string;
  stackSubheading: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'KASATOP Film',
    navHome: 'Home',
    navMovies: 'Movies',
    navSeries: 'TV Series',
    navMyList: 'Watchlist',
    navStack: 'Flutter · Laravel',
    searchPlaceholder: 'Search Movies, TV Series...',
    filterAll: 'All',
    filterMovies: 'Movies',
    filterSeries: 'TV Series',
    filter4k: '4K UHD',
    watchNow: 'Watch Now',
    playIn4k: 'Play in 4K',
    addToWatchlist: 'Watchlist',
    inWatchlist: 'In Watchlist',
    download: 'Download',
    downloading: 'Downloading',
    downloaded: 'Downloaded',
    moviesSection: 'Movies',
    seriesSection: 'TV Series',
    featuredLabel: 'Featured 4K Premiere',
    castHeading: 'Cast',
    episodesHeading: 'Episodes',
    upNextHeading: 'Up Next',
    watchlistTab: 'Watchlist',
    downloadsTab: 'Downloads',
    audioSubtitleBtn: 'Audio / Subtitle',
    qualityLabel: 'Quality',
    backLabel: 'Back',
    storageUsedLabel: 'Offline Storage Used',
    playOffline: 'Play Offline',
    removeLabel: 'Remove',
    emptyWatchlist: 'Your Watchlist is empty. Save movies or TV series to watch later.',
    emptyDownloads: 'No offline downloads yet. Download any 4K movie or episode for offline playback.',
    emptySearch: 'No matching movies or TV series found.',
    mobileHome: 'Home',
    mobileSearch: 'Search',
    mobileDownloads: 'Downloads',
    mobileWatchlist: 'Watchlist',
    khmerDub: 'Khmer Dub',
    khmerSub: 'Khmer Sub',
    englishSub: 'English Sub',
    stackHeading: 'KASATOP Film Full-Stack Blueprint',
    stackSubheading: 'Interactive 4-Screen Mobile Preview & Production Source for Flutter (Android + iOS), Laravel 11 API, PostgreSQL & pgAdmin4.',
  },
  km: {
    brandName: 'KASATOP Film',
    navHome: 'ទំព័រដើម',
    navMovies: 'ភាពយន្ត',
    navSeries: 'រឿងភាគ',
    navMyList: 'បញ្ជីទស្សនា',
    navStack: 'Flutter · Laravel',
    searchPlaceholder: 'ស្វែងរកភាពយន្ត ឬរឿងភាគ...',
    filterAll: 'ទាំងអស់',
    filterMovies: 'ភាពយន្ត',
    filterSeries: 'រឿងភាគ',
    filter4k: '4K UHD',
    watchNow: 'ទស្សនាឥឡូវ',
    playIn4k: 'ចាក់កម្រិត 4K',
    addToWatchlist: 'រក្សាទុក',
    inWatchlist: 'បានរក្សាទុក',
    download: 'ទាញយក',
    downloading: 'កំពុងទាញយក',
    downloaded: 'បានទាញយក',
    moviesSection: 'ភាពយន្ត',
    seriesSection: 'រឿងភាគ',
    featuredLabel: 'ភាពយន្តពិសេស 4K',
    castHeading: 'តារាសម្តែង',
    episodesHeading: 'ភាគនៃរឿង',
    upNextHeading: 'បន្ទាប់',
    watchlistTab: 'បញ្ជីទស្សនា',
    downloadsTab: 'ទាញយកទុក',
    audioSubtitleBtn: 'សំឡេង / អក្សររត់',
    qualityLabel: 'គុណភាព',
    backLabel: 'ត្រឡប់',
    storageUsedLabel: 'ទំហំផ្ទុកក្រៅបណ្តាញ',
    playOffline: 'ចាក់ក្រៅបណ្តាញ',
    removeLabel: 'លុបចេញ',
    emptyWatchlist: 'បញ្ជីទស្សនារបស់អ្នកទទេ។ សូមរក្សាទុកភាពយន្ត ឬរឿងភាគដើម្បីទស្សនាពេលក្រោយ។',
    emptyDownloads: 'មិនទាន់មានការទាញយកទេ។ សូមទាញយកភាពយន្តកម្រិត 4K ដើម្បីទស្សនាដោយគ្មានអ៊ីនធឺណិត។',
    emptySearch: 'រកមិនឃើញភាពយន្ត ឬរឿងភាគដែលអ្នកស្វែងរកទេ។',
    mobileHome: 'ទំព័រដើម',
    mobileSearch: 'ស្វែងរក',
    mobileDownloads: 'ទាញយក',
    mobileWatchlist: 'បញ្ជីទស្សនា',
    khmerDub: 'បញ្ចូលសំឡេងខ្មែរ',
    khmerSub: 'អក្សររត់ខ្មែរ',
    englishSub: 'អក្សររត់អង់គ្លេស',
    stackHeading: 'ស្ថាបត្យកម្ម KASATOP Film ពេញលេញ',
    stackSubheading: 'មើលអេក្រង់ទូរស័ព្ទទាំង ៤ និងកូដប្រភពសម្រាប់ Flutter (Android + iOS), Laravel 11 API, PostgreSQL និង pgAdmin4។',
  },
};
