import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { readFileSync, writeFileSync, existsSync } from 'fs';

const app = express();
const PORT = 3001;
const DB_FILE = './db.json';

// ─── In-memory store (backed by JSON file for persistence) ───────────────────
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

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isValidUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /api/shorten
app.post('/api/shorten', (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL is required.' });
  }

  const trimmed = url.trim();
  if (!isValidUrl(trimmed)) {
    return res.status(400).json({ error: 'Please provide a valid URL (must start with http:// or https://).' });
  }

  // Check if already shortened
  const existing = Object.entries(store).find(([, v]) => v.original === trimmed);
  if (existing) {
    const [code, data] = existing;
    return res.json({
      shortCode: code,
      shortUrl: `${BASE_URL}/${code}`,
      originalUrl: data.original,
      clicks: data.clicks,
      createdAt: data.createdAt,
    });
  }

  const code = nanoid(7);
  store[code] = {
    original: trimmed,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  save();

  return res.status(201).json({
    shortCode: code,
    shortUrl: `${BASE_URL}/${code}`,
    originalUrl: trimmed,
    clicks: 0,
    createdAt: store[code].createdAt,
  });
});

// GET /api/info/:code — stats without redirecting
app.get('/api/info/:code', (req, res) => {
  const { code } = req.params;
  const entry = store[code];
  if (!entry) return res.status(404).json({ error: 'Short URL not found.' });
  res.json({
    shortCode: code,
    shortUrl: `${BASE_URL}/${code}`,
    originalUrl: entry.original,
    clicks: entry.clicks,
    createdAt: entry.createdAt,
  });
});

// GET /:code — redirect
app.get('/:code', (req, res) => {
  const { code } = req.params;
  const entry = store[code];
  if (!entry) {
    return res.status(404).json({ error: 'Short URL not found.' });
  }
  entry.clicks++;
  save();
  return res.redirect(301, entry.original);
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  Short.ly API running at http://localhost:${PORT}\n`);
});
