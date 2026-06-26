# Video Carousel Backend API

A high-performance REST API backend for the video carousel application with social features like likes and shares.

## 🛠 Tech Stack

- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Validation**: Zod
- **Security**: Helmet, CORS, express-rate-limit
- **Logging**: Winston

## 📦 Prerequisites

- Node.js v18.x or higher
- npm or pnpm

## 🚀 Quick Start

1. **Install dependencies**

```bash
pnpm install
# or
npm install
```

2. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3002
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

3. **Start development server**

```bash
pnpm dev
# or
npm run dev
```

Server runs at: `http://localhost:3001`

## 📚 API Endpoints

### Base URL: `/api`

#### Health Check
```http
GET /api/health
```

#### Get All Videos
```http
GET /api/videos
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "video-1",
      "title": "Sample Video",
      "description": "Description",
      "url": "https://example.com/video.mp4",
      "thumbnailUrl": "https://example.com/thumb.jpg",
      "duration": 30,
      "likes": 1250,
      "shares": 340,
      "createdAt": "2024-01-15T00:00:00.000Z"
    }
  ],
  "count": 40
}
```

#### Like a Video
```http
POST /api/videos/like
Content-Type: application/json

{
  "videoId": "video-1",
  "userId": "user-123"
}
```

#### Share a Video
```http
POST /api/videos/share
Content-Type: application/json

{
  "videoId": "video-1",
  "platform": "whatsapp"
}
```

**Supported platforms**: `whatsapp`, `twitter`, `facebook`, `native`, `copy`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Environment configuration
│   ├── data/            # Mock video data (40 videos)
│   ├── lib/             # Utilities (logger, errors)
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── types/           # TypeScript types
│   ├── validators/      # Zod validation schemas
│   ├── app.ts           # Express app
│   └── index.ts         # Entry point
├── dist/                # Compiled output
└── package.json
```

## 📜 Scripts

```bash
pnpm dev          # Start development server with hot-reload
pnpm build        # Compile TypeScript to JavaScript
pnpm start        # Run production server
pnpm lint         # Run ESLint
pnpm type-check   # TypeScript type checking
```

## 🔒 Security Features

- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation with Zod
- Structured error handling

## 🚀 Production Deployment

1. **Build the app**
```bash
pnpm build
```

2. **Start production server**
```bash
NODE_ENV=production pnpm start
```

3. **Use a process manager** (recommended)
```bash
pm2 start dist/index.js --name video-api
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | Frontend URL | `http://localhost:3002` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests | `100` |

## 📝 Notes

- Mock video data is stored in `src/data/videos.data.ts`
- All videos have audio tracks
- Likes and shares are stored in-memory (use database in production)
- Videos use public CDN URLs with CORS enabled

## 🆘 Troubleshooting

**CORS errors**: Ensure `CORS_ORIGIN` matches your frontend URL

**Port already in use**: Change `PORT` in `.env`

**Rate limit hit**: Wait 15 minutes or adjust `RATE_LIMIT_MAX_REQUESTS`
