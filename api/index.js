const store = globalThis._feraStore || (globalThis._feraStore = new Map());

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
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const urlPath = req.url.split('?')[0];

  // POST /api/shorten
  if (req.method === 'POST' && urlPath === '/api/shorten') {
    const { url, alias } = req.body || {};

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL is required.' });
    }

    const trimmed = url.trim();
    if (!isValidUrl(trimmed)) {
      return res.status(400).json({ error: 'Please provide a valid URL (must start with http:// or https://).' });
    }

    let code = '';
    
    if (alias && typeof alias === 'string' && alias.trim() !== '') {
      const trimmedAlias = alias.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (trimmedAlias.length < 3) {
        return res.status(400).json({ error: 'Custom alias must be at least 3 characters and contain valid characters.' });
      }
      if (store.has(trimmedAlias)) {
        return res.status(400).json({ error: 'Alias is already taken. Please choose another one.' });
      }
      code = trimmedAlias;
    } else {
      // Return existing if no alias requested
      for (const [existingCode, data] of store.entries()) {
        if (data.original === trimmed && !data.isCustom) {
          const baseUrl = getBaseUrl(req);
          return res.json({
            shortCode: existingCode,
            shortUrl: `${baseUrl}/r/${existingCode}`,
            originalUrl: data.original,
            clicks: data.clicks,
            createdAt: data.createdAt,
          });
        }
      }
      // Generate new
      code = generateId(7);
      while (store.has(code)) code = generateId(7);
    }

    const entry = {
      original: trimmed,
      clicks: 0,
      createdAt: new Date().toISOString(),
      isCustom: !!(alias && alias.trim() !== '')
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
  }

  // GET /r/:code
  if (req.method === 'GET' && urlPath.startsWith('/r/')) {
    const code = urlPath.replace('/r/', '');
    
    if (!code) return res.status(400).send('Missing short code.');

    const entry = store.get(code);

    if (!entry) {
      return res.status(404).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Link Not Found — Fera API</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Inter',system-ui,sans-serif;background:#F8FAFC;color:#0F172A;
         display:flex;align-items:center;justify-content:center;min-height:100vh;padding:2rem}
    .card{background:#fff;border:1px solid #E5E7EB;border-radius:20px;
          padding:3rem 2.5rem;max-width:420px;width:100%;text-align:center;
          box-shadow:0 4px 32px rgba(15,23,42,0.08)}
    h1{font-size:3rem;font-weight:700;color:#2563EB;margin-bottom:.5rem}
    h2{font-size:1.25rem;font-weight:600;margin-bottom:.75rem}
    p{color:#64748B;font-size:.95rem;line-height:1.6;margin-bottom:2rem}
    a{display:inline-flex;align-items:center;gap:.5rem;background:#2563EB;color:#fff;
      text-decoration:none;padding:.75rem 1.5rem;border-radius:12px;font-weight:600;
      font-size:.9rem;transition:background .2s}
    a:hover{background:#1D4ED8}
  </style>
</head>
<body>
  <div class="card">
    <h1>404</h1>
    <h2>Link not found</h2>
    <p>This short link doesn't exist or may have expired.<br/>Double-check the URL and try again.</p>
    <a href="/">← Back to Fera API</a>
  </div>
</body>
</html>`);
    }

    entry.clicks++;
    return res.redirect(301, entry.original);
  }

  // Fallback API 404
  if (urlPath.startsWith('/api')) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }

  // Not an API route
  return res.status(404).send('Not Found');
};
