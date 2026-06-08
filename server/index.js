import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { readFileSync, writeFileSync, existsSync } from 'fs';

const app = express();
const PORT = 3001;
const DB_FILE = './db.json';

let store = {};

if (existsSync(DB_FILE)) {
  try {
    store = JSON.parse(readFileSync(DB_FILE, 'utf-8'));
  } catch {
    store = {};
  }
}

const save = () => {
  try {
    writeFileSync(DB_FILE, JSON.stringify(store, null, 2));
  } catch {}
};

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

const isValidUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const BASE_URL = process.env.BASE_URL || `http://localhost:5173`;

// POST /api/shorten
app.post('/api/shorten', (req, res) => {
  const { url, alias } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL is required.' });
  }

  const trimmed = url.trim();
  if (!isValidUrl(trimmed)) {
    return res.status(400).json({ error: 'Please provide a valid URL.' });
  }

  let code = '';
  
  if (alias && typeof alias === 'string' && alias.trim() !== '') {
    const trimmedAlias = alias.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (trimmedAlias.length < 3) {
      return res.status(400).json({ error: 'Custom alias must be at least 3 characters.' });
    }
    if (store[trimmedAlias]) {
      return res.status(400).json({ error: 'Alias is already taken.' });
    }
    code = trimmedAlias;
  } else {
    // Check if already shortened without alias
    const existing = Object.entries(store).find(([, v]) => v.original === trimmed && !v.isCustom);
    if (existing) {
      const [exCode, data] = existing;
      return res.json({
        shortCode: exCode,
        shortUrl: `${BASE_URL}/r/${exCode}`,
        originalUrl: data.original,
        clicks: data.clicks,
        createdAt: data.createdAt,
      });
    }

    code = nanoid(7);
    while (store[code]) code = nanoid(7);
  }

  store[code] = {
    original: trimmed,
    clicks: 0,
    createdAt: new Date().toISOString(),
    isCustom: !!(alias && alias.trim() !== '')
  };
  save();

  return res.status(201).json({
    shortCode: code,
    shortUrl: `${BASE_URL}/r/${code}`,
    originalUrl: trimmed,
    clicks: 0,
    createdAt: store[code].createdAt,
  });
});

// GET /api/r/:code — redirect for local dev (Vite proxy sends /r/ to here? No, Vite proxy only proxies /api)
// Wait! If Vite proxies /api, then the local redirect should be /api/r/:code!
// Let's just handle /api/r/:code
app.get('/r/:code', (req, res) => {
  const { code } = req.params;
  const entry = store[code];
  if (!entry) {
    return res.status(404).send('Not Found');
  }
  entry.clicks++;
  save();
  return res.redirect(301, entry.original);
});

app.listen(PORT, () => {
  console.log(`\n  Fera API running at http://localhost:${PORT}\n`);
});
