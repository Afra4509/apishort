# Short.ly — URL Shortener

A clean, modern, and fast URL shortener built with **React + TypeScript + Tailwind CSS** (frontend) and **Node.js + Express** (backend).

## Features

- Instant URL shortening with unique 7-character codes
- One-click copy to clipboard
- QR code generation & download
- Dark mode toggle
- Toast notifications
- Input validation
- Persistent storage via JSON file
- Fully responsive (mobile, tablet, desktop)

## Tech Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | Vite + React + TypeScript + Tailwind CSS v4 |
| Backend  | Node.js + Express                  |
| Storage  | In-memory + JSON file persistence  |
| QR Code  | qrcode (npm)                       |
| Icons    | Lucide React                       |

## Project Structure

```
shorter/
├── client/          # Vite + React frontend
│   └── src/
│       ├── components/
│       │   ├── Navbar.tsx
│       │   ├── Hero.tsx
│       │   ├── ResultCard.tsx
│       │   ├── Toast.tsx
│       │   └── Footer.tsx
│       ├── lib/api.ts
│       ├── types.ts
│       └── App.tsx
├── server/          # Express API
│   └── index.js
└── package.json     # Root scripts (concurrently)
```

## Getting Started

### Prerequisites
- Node.js 18+

### Install dependencies

```bash
npm run install:all
```

### Run in development

```bash
npm run dev
```

This starts:
- **API** → http://localhost:3001
- **UI** → http://localhost:5173

### API Endpoints

| Method | Endpoint             | Description              |
|--------|----------------------|--------------------------|
| POST   | `/api/shorten`       | Shorten a URL            |
| GET    | `/api/info/:code`    | Get link info (no redirect) |
| GET    | `/:code`             | Redirect to original URL |

#### POST `/api/shorten`

```json
// Request
{ "url": "https://example.com/very-long-url" }

// Response
{
  "shortCode": "abc1234",
  "shortUrl": "http://localhost:3001/abc1234",
  "originalUrl": "https://example.com/very-long-url",
  "clicks": 0,
  "createdAt": "2026-06-08T16:00:00.000Z"
}
```

## License

MIT
