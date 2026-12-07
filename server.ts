import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { KASATOP_CATALOG } from './src/data/catalog';
import { DownloadEntry, Language, UserState, VideoQuality } from './src/types/film';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'kasatop_db.json');

const DEFAULT_STATE: UserState = {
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
    {
      id: 'dl-mekong-ep1',
      titleId: 'mekong-echoes',
      episodeId: 'ep-me-1',
      quality: '4K UHD',
      status: 'completed',
      progress: 100,
      sizeGb: 1.2,
      downloadedAt: '2026-12-07T04:15:00.000Z',
    },
  ],
  playbackProgress: {
    'apsara-legend': 7,
    'mekong-echoes:ep-me-1': 12,
  },
};

function readState(): UserState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_STATE, null, 2), 'utf-8');
      return structuredClone(DEFAULT_STATE);
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      language: parsed.language === 'km' ? 'km' : 'en',
      watchlistIds: Array.isArray(parsed.watchlistIds) ? parsed.watchlistIds : DEFAULT_STATE.watchlistIds,
      downloads: Array.isArray(parsed.downloads) ? parsed.downloads : DEFAULT_STATE.downloads,
      playbackProgress: parsed.playbackProgress ?? DEFAULT_STATE.playbackProgress,
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function writeState(state: UserState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health endpoint
  app.get('/api/v1/health', (_req, res) => {
    res.json({ status: 'ok', service: 'KASATOP Film API' });
  });

  // Catalog endpoints (mirrors Laravel /api/v1/titles)
  app.get('/api/v1/titles', (req, res) => {
    const type = typeof req.query.type === 'string' ? req.query.type : 'all';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    let items = KASATOP_CATALOG;
    if (type === 'movie' || type === 'series') {
      items = items.filter((item) => item.type === type);
    }
    if (q) {
      items = items.filter(
        (item) =>
          item.titleEn.toLowerCase().includes(q) ||
          item.titleKm.toLowerCase().includes(q) ||
          item.genresEn.some((g) => g.toLowerCase().includes(q)) ||
          item.genresKm.some((g) => g.toLowerCase().includes(q))
      );
    }
    res.json({ data: items });
  });

  app.get('/api/v1/titles/:id', (req, res) => {
    const item = KASATOP_CATALOG.find((t) => t.id === req.params.id || t.slug === req.params.id);
    if (!item) {
      res.status(404).json({ message: 'Title not found' });
      return;
    }
    res.json({ data: item });
  });

  // User State (Watchlist, Downloads, Language, Progress)
  app.get('/api/v1/state', (_req, res) => {
    res.json({ data: readState() });
  });

  app.patch('/api/v1/preferences', (req, res) => {
    const lang = req.body?.language as Language | undefined;
    if (lang !== 'en' && lang !== 'km') {
      res.status(400).json({ message: 'Invalid language code' });
      return;
    }
    const state = readState();
    state.language = lang;
    writeState(state);
    res.json({ data: state });
  });

  app.post('/api/v1/watchlist/toggle', (req, res) => {
    const titleId = typeof req.body?.titleId === 'string' ? req.body.titleId : '';
    const existsInCatalog = KASATOP_CATALOG.some((t) => t.id === titleId);
    if (!existsInCatalog) {
      res.status(404).json({ message: 'Title not found' });
      return;
    }
    const state = readState();
    if (state.watchlistIds.includes(titleId)) {
      state.watchlistIds = state.watchlistIds.filter((id) => id !== titleId);
    } else {
      state.watchlistIds = [titleId, ...state.watchlistIds];
    }
    writeState(state);
    res.json({ data: state });
  });

  app.post('/api/v1/downloads', (req, res) => {
    const titleId = typeof req.body?.titleId === 'string' ? req.body.titleId : '';
    const episodeId = typeof req.body?.episodeId === 'string' ? req.body.episodeId : undefined;
    const quality: VideoQuality =
      req.body?.quality === '1080p' || req.body?.quality === '720p' ? req.body.quality : '4K UHD';

    const title = KASATOP_CATALOG.find((t) => t.id === titleId);
    if (!title) {
      res.status(404).json({ message: 'Title not found' });
      return;
    }

    const ep = episodeId ? title.episodes?.find((e) => e.id === episodeId) : undefined;
    const baseSize = ep ? ep.fileSizeGb : title.fileSizeGb;
    const multiplier = quality === '4K UHD' ? 1 : quality === '1080p' ? 0.55 : 0.3;
    const sizeGb = Number((baseSize * multiplier).toFixed(1));
    const dlId = episodeId ? `dl-${titleId}-${episodeId}` : `dl-${titleId}`;

    const state = readState();
    const existing = state.downloads.find((d) => d.id === dlId);
    if (!existing) {
      const entry: DownloadEntry = {
        id: dlId,
        titleId,
        episodeId,
        quality,
        status: 'completed',
        progress: 100,
        sizeGb,
        downloadedAt: new Date().toISOString(),
      };
      state.downloads = [entry, ...state.downloads];
      writeState(state);
    }
    res.json({ data: state });
  });

  app.delete('/api/v1/downloads/:id', (req, res) => {
    const state = readState();
    state.downloads = state.downloads.filter((d) => d.id !== req.params.id);
    writeState(state);
    res.json({ data: state });
  });

  app.post('/api/v1/progress', (req, res) => {
    const key = typeof req.body?.key === 'string' ? req.body.key : '';
    const seconds = typeof req.body?.seconds === 'number' ? Math.max(0, Math.floor(req.body.seconds)) : 0;
    if (!key) {
      res.status(400).json({ message: 'Missing playback key' });
      return;
    }
    const state = readState();
    state.playbackProgress[key] = seconds;
    writeState(state);
    res.json({ data: state });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`KASATOP Film server running on http://0.0.0.0:${port}`);
  });
}

startServer();
