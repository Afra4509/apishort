/**
 * GET /api/r/:code  →  301 redirect to original URL
 * Matched via vercel.json rewrite: /r/:code → /api/r/:code
 */
const store = globalThis._shortlyStore || (globalThis._shortlyStore = new Map());

module.exports = function handler(req, res) {
  const { code } = req.query;

  if (!code) return res.status(400).send('Missing short code.');

  const entry = store.get(code);

  if (!entry) {
    // Pretty 404 page that links back home
    return res.status(404).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Link Not Found — Short.ly</title>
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
    <a href="/">← Back to Short.ly</a>
  </div>
</body>
</html>`);
  }

  entry.clicks++;
  return res.redirect(301, entry.original);
};
