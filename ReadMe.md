# 🎬 SocialApproval — Video Carousel App

A full-stack, TikTok-style vertical video carousel with social features (likes & shares). Built with a **Next.js 15** frontend and an **Express.js + TypeScript** backend, wired together through a clean REST API.

---

## 📐 Architecture Overview

```
socialapproval/
├── frontend/          # Next.js 15 App Router (port 3002)
└── backend/           # Express.js REST API  (port 3001)
```

```
Browser
  │
  ▼
Next.js Frontend (3002)
  │   Axios + React Query
  ▼
Express Backend (3001)
  │   In-memory store (40 mock videos)
  ▼
Public CDN (video & thumbnail assets)
```

---

## 🛠 Tech Stack

### Frontend

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Carousel | Swiper.js |
| State | Zustand |
| Data Fetching | TanStack Query (React Query) |
| HTTP Client | Axios |

### Backend

| Layer | Technology |
|---|---|
| Runtime | Node.js v18+ |
| Framework | Express.js |
| Language | TypeScript |
| Validation | Zod |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Winston |

---

## ⚡ Lazy Loading & `src`-Only-When-Visible Strategy

> **This is the core performance philosophy of the app.**

We do **not** pre-load videos. A video element only gets a `src` attribute when it is the **active, visible slide**. Every other slide has its `src` removed entirely — meaning zero network requests, zero decode overhead, and zero memory usage for off-screen videos.

### How it works (Inner Slider)

```typescript
// components/InnerSlider.tsx — simplified
useEffect(() => {
  if (isActive) {
    // Slide is in view → assign src and start loading
    videoElement.src = videoUrl;
    videoElement.load();
    videoElement.play();
  } else {
    // Slide is out of view → rip out the src completely
    videoElement.removeAttribute('src');
    videoElement.load(); // cancels any in-flight network request
  }
}, [isActive]);
```

### Thumbnail Grid (Outer Carousel)

The thumbnail grid uses the native HTML `loading="lazy"` attribute on `<img>` tags combined with **Intersection Observer** so thumbnails only download when they scroll into the viewport:

```typescript
// OuterCarousel.tsx — thumbnail lazy load
<img
  src={video.thumbnailUrl}
  loading="lazy"          // browser-native lazy load
  alt={video.title}
/>
```

### Effect in Practice

| State | Video `src` | Network Activity |
|---|---|---|
| Slide is active (in view) | ✅ Set | Streams video |
| Slide is adjacent (1 away) | ❌ Removed | None |
| Slide is far away | ❌ Removed | None |
| Thumbnail off-screen | ❌ Not loaded | None |
| Thumbnail on-screen | ✅ Loaded lazily | Downloads image |

### Why This Matters

- 🚫 No wasted bandwidth on videos the user never watches
- 🧠 Minimal memory footprint — only one decoded video in RAM at a time
- 📱 Critical on mobile where CPU and data caps are real constraints
- ⚡ GPU-accelerated rendering only for the active video
- 🔋 Battery-friendly — inactive media elements are truly idle

---

## 🚀 Quick Start (Both Services)

### Prerequisites

- Node.js v18.x or higher
- `pnpm` or `npm`

### 1. Start the Backend

```bash
cd backend
pnpm install

# Copy and configure env (defaults work out of the box)
cp .env.example .env

pnpm dev              # Starts on http://localhost:3001
```

### 2. Start the Frontend

```bash
cd frontend
pnpm install

# Create env file
echo "NEXT_PUBLIC_API_URL=http://localhost:3001/api" > .env

pnpm dev              # Starts on http://localhost:3002
```

Open **http://localhost:3002** — the app is ready.

---

## 🔧 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | API server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3002` |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3001/api` |

> ⚠️ The `NEXT_PUBLIC_` prefix exposes the variable to the browser bundle — never store secrets here.

---

## 📚 API Reference

**Base URL:** `http://localhost:3001/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/videos` | Fetch all 40 videos |
| `POST` | `/videos/like` | Like a video |
| `POST` | `/videos/share` | Track a share event |

### GET /api/videos

```json
{
  "success": true,
  "data": [
    {
      "id": "video-1",
      "title": "Sample Video",
      "url": "https://cdn.example.com/video.mp4",
      "thumbnailUrl": "https://cdn.example.com/thumb.jpg",
      "duration": 30,
      "likes": 1250,
      "shares": 340,
      "createdAt": "2024-01-15T00:00:00.000Z"
    }
  ],
  "count": 40
}
```

### POST /api/videos/like

```json
{ "videoId": "video-1", "userId": "user-abc" }
```

### POST /api/videos/share

```json
{ "videoId": "video-1", "platform": "whatsapp" }
```

Supported platforms: `whatsapp` · `twitter` · `facebook` · `native` · `copy`

---

## 📁 Project Structure

### Frontend

```
frontend/
├── app/
│   ├── globals.css         # Global styles + Tailwind
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── providers/          # React context providers
│   ├── OuterCarousel.tsx   # Thumbnail grid (lazy-loaded images)
│   ├── InnerSlider.tsx     # Full-screen modal — src only when active
│   └── query-provider.tsx  # React Query setup
├── hooks/
│   └── useVideo.ts         # useVideos, useLikeVideo, useShareVideo
├── lib/
│   ├── api.ts              # Axios instance
│   └── types.ts            # Shared TypeScript types
└── store/
    └── video-store.ts      # Zustand (liked video IDs)
```

### Backend

```
backend/
└── src/
    ├── config/             # Environment configuration
    ├── data/               # Mock video data (40 videos)
    ├── lib/                # Logger, error utilities
    ├── middleware/         # Express middleware (security, errors)
    ├── routes/             # API route handlers
    ├── services/           # Business logic
    ├── types/              # TypeScript types
    ├── validators/         # Zod schemas
    ├── app.ts              # Express app setup
    └── index.ts            # Entry point
```

---

## ✨ Features

### Outer Carousel (Thumbnail Grid)
- Grid of 20–40 video thumbnails
- Thumbnails lazy-load only when scrolled into view (Intersection Observer)
- Click any thumbnail to open the full-screen modal

### Inner Slider (Full-Screen Modal)
- Vertical swipe navigation (TikTok / Instagram Reels style)
- **Only the active slide has a `src` attribute** — all others have none
- Auto-play with sound on slide enter
- Progress bar with scrubbing
- Like & Share buttons (WhatsApp, Twitter, Facebook, Copy link)
- Native Share API on mobile
- Keyboard navigation: `↑` `↓` arrows, `Escape` to close
- Loading spinner while buffering

### Social Features
- Like counter (persisted in Zustand, tracked in backend)
- Share tracking per platform
- Anonymous user IDs via `crypto.randomUUID()`

### Security (Backend)
- Rate limiting — 100 req / 15 min per IP
- CORS allowlist
- Helmet security headers
- Full input validation via Zod

---

## 📜 Scripts

### Backend

```bash
pnpm dev          # Dev server with hot-reload (ts-node-dev)
pnpm build        # Compile TypeScript → dist/
pnpm start        # Run compiled production server
pnpm lint         # ESLint
pnpm type-check   # tsc --noEmit
```

### Frontend

```bash
pnpm dev          # Dev server on port 3002
pnpm build        # Next.js production build
pnpm start        # Serve production build
pnpm lint         # ESLint
```

---

## 🐛 Troubleshooting

| Problem | Fix |
|---|---|
| CORS errors | Set `CORS_ORIGIN` in `backend/.env` to match `http://localhost:3002` |
| Videos not loading | Check `NEXT_PUBLIC_API_URL`; confirm backend is running on port 3001 |
| No sound on video | Browser autoplay policy requires a user gesture before un-muting |
| Port already in use | Change `PORT` in `backend/.env` and update `NEXT_PUBLIC_API_URL` accordingly |
| Rate limit hit | Wait 15 min or raise `RATE_LIMIT_MAX_REQUESTS` in `.env` |
| Slow / stuttery video | Verify only one video is active at a time; check Intersection Observer in DevTools |

---

## 🔒 Browser Requirements

- HTML5 video support
- ES6+ (Chrome 90+, Firefox 88+, Safari 14+)
- Intersection Observer API (all modern browsers)

---

## 🚀 Production Deployment

### Backend

```bash
cd backend
pnpm build
NODE_ENV=production pnpm start

# Recommended: use a process manager
pm2 start dist/index.js --name video-api
```

### Frontend

```bash
cd frontend
pnpm build
pnpm start
# Or deploy to Vercel — set NEXT_PUBLIC_API_URL to your backend's public URL
```

---

## 📝 Notes

- Backend uses **in-memory storage** for likes/shares — swap in a database (PostgreSQL, Redis) for production persistence
- All video assets are served from public CDN URLs with CORS enabled
- Anonymous user IDs are generated once per session via the Web Crypto API
- All frontend components are Client Components (`'use client'`) — SSR is used only for the shell layout

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Test on both mobile and desktop
4. Open a pull request
