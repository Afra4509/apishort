/**
 * Shared in-memory store.
 * NOTE: Data persists within a single Vercel function instance lifecycle.
 * For production persistence, connect Vercel KV or Upstash Redis.
 */
const store = globalThis._shortlyStore || (globalThis._shortlyStore = new Map());

// Simple 7-char alphanumeric ID (no ambiguous chars)
function generateId(length = 7) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  for (let i = 0; i < length; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function isValidUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function getBaseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return `${proto}://${host}`;
}

module.exports = function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const { url } = req.body || {};

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL is required.' });
  }

  const trimmed = url.trim();

  if (!isValidUrl(trimmed)) {
    return res.status(400).json({ error: 'Please provide a valid URL (must start with http:// or https://).' });
  }

  // Return existing entry if URL was already shortened
  for (const [code, data] of store.entries()) {
    if (data.original === trimmed) {
      const baseUrl = getBaseUrl(req);
      return res.json({
        shortCode: code,
        shortUrl: `${baseUrl}/r/${code}`,
        originalUrl: data.original,
        clicks: data.clicks,
        createdAt: data.createdAt,
      });
    }
  }

  // Create new entry
  const code = generateId(7);
  const entry = {
    original: trimmed,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  store.set(code, entry);

  const baseUrl = getBaseUrl(req);
  return res.status(201).json({
    shortCode: code,
    shortUrl: `${baseUrl}/r/${code}`,
    originalUrl: trimmed,
    clicks: 0,
    createdAt: entry.createdAt,
  });
};
