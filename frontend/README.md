# Video Carousel Frontend

A high-performance video carousel application with TikTok-style interactions, built with Next.js and React.

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui
- **Carousel**: Swiper.js
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **HTTP Client**: Axios

## 📦 Prerequisites

- Node.js v18.x or higher
- npm or pnpm
- Backend API running (see `../backend/README.md`)

## 🚀 Quick Start

1. **Install dependencies**

```bash
pnpm install
# or
npm install
```

2. **Set up environment variables**

Create `.env` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

3. **Start development server**

```bash
pnpm dev
# or
npm run dev
```

App runs at: `http://localhost:3002`

## ✨ Features

### Outer Carousel
- Grid view of 20-30 video thumbnails
- Lazy loading with Intersection Observer
- Click to open full-screen modal

### Inner Slider (Modal)
- Vertical swipe navigation (like TikTok/Instagram Reels)
- Strict lazy loading - only active slide loads video
- Auto-play with sound
- Video controls:
  - Play/Pause
  - Mute/Unmute
  - Progress bar with scrubbing
  - Like button
  - Share button (WhatsApp, Twitter, Facebook, Copy link)
- Mobile-optimized with native share API
- Loading spinner while buffering
- Keyboard navigation (Arrow keys, Escape to close)

### Performance Optimizations
- Videos load only when visible (Intersection Observer)
- Inactive slides have no video source (memory efficient)
- GPU-accelerated video rendering
- Automatic video pause when out of view
- Optimized re-renders with React.memo

## 📁 Project Structure

```
frontend/
├── app/
│   ├── globals.css        # Global styles + Tailwind
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── providers/         # React context providers
│   ├── OuterCarousel.tsx  # Main grid view
│   ├── InnerSlider.tsx    # Full-screen modal slider
│   └── query-provider.tsx # React Query setup
├── hooks/
│   └── useVideo.ts        # API hooks (useVideos, useLikeVideo, useShareVideo)
├── lib/
│   ├── api.ts             # Axios instance
│   └── types.ts           # TypeScript types
├── store/
│   └── video-store.ts     # Zustand store (liked videos)
├── public/                # Static assets
└── package.json
```

## 📜 Scripts

```bash
pnpm dev        # Start development server (port 3002)
pnpm build      # Build for production
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

## 🎨 Styling

Using **Tailwind CSS** with custom configuration:

- Mobile-first responsive design
- Dark mode support
- Custom animations for video interactions
- shadcn/ui components for consistent design

## 🔌 API Integration

The frontend connects to the backend API:

```typescript
// hooks/useVideo.ts

// Fetch all videos
const { data: videos } = useVideos();

// Like a video
const { mutate: likeVideo } = useLikeVideo();
likeVideo({ videoId: 'video-1', userId: 'user-123' });

// Share a video
const { mutate: shareVideo } = useShareVideo();
shareVideo({ videoId: 'video-1', platform: 'whatsapp' });
```

## 🚀 Production Deployment

### Build for Production

```bash
pnpm build
```

### Start Production Server

```bash
pnpm start
```

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Import project to Vercel
3. Set environment variable:
   - `NEXT_PUBLIC_API_URL`: Your backend API URL
4. Deploy

### Deploy to Other Platforms

The built app is in `.next/` directory. Can be deployed to:
- Vercel
- Netlify
- AWS Amplify
- Docker container

## 🔧 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3001/api` |

⚠️ **Important**: `NEXT_PUBLIC_` prefix makes the variable accessible in browser

## 📱 Mobile Support

- Touch gestures for video navigation
- Native share API on mobile devices
- Optimized for portrait mode (9:16 aspect ratio)
- Swipe up/down to change videos
- Pull to close modal

## ⚡ Performance Features

### Lazy Loading Strategy
```typescript
// Only the active slide loads its video source
// Other slides have no src attribute = zero network activity
useEffect(() => {
  if (isActive) {
    videoElement.src = videoUrl;
    videoElement.load();
  } else {
    videoElement.removeAttribute('src');
    videoElement.load(); // Cancels network request
  }
}, [isActive]);
```

### Memory Management
- Videos removed from DOM when modal closes
- Thumbnail lazy loading with `loading="lazy"`
- Automatic cleanup of video resources

## 🐛 Troubleshooting

**Videos have no sound**
- Ensure backend is serving videos with audio tracks
- Check browser autoplay policy (may require user interaction)

**CORS errors**
- Verify backend `CORS_ORIGIN` matches frontend URL
- Check video CDN URLs support CORS

**Videos not loading**
- Check `NEXT_PUBLIC_API_URL` is correct
- Verify backend is running
- Check browser console for errors

**Slow performance**
- Ensure only one video is active at a time
- Check network tab for unnecessary requests
- Verify Intersection Observer is working

## 🔒 Browser Requirements

- Modern browsers with HTML5 video support
- ES6+ JavaScript support
- Recommended: Chrome 90+, Firefox 88+, Safari 14+

## 🆘 Development Tips

### Adding New Features

1. **New UI Component**: Add to `components/`
2. **API Integration**: Add hooks to `hooks/useVideo.ts`
3. **Global State**: Use Zustand store in `store/`
4. **Styling**: Use Tailwind utility classes

### Debugging

```bash
# Check API connection
console.log(process.env.NEXT_PUBLIC_API_URL);

# Check video load events
videoElement.addEventListener('loadstart', () => console.log('Loading...'));
videoElement.addEventListener('canplay', () => console.log('Can play'));
```

## 📝 Notes

- Uses Next.js App Router (not Pages Router)
- All components are Client Components (`'use client'`)
- Video autoplay requires muted start (browser policy)
- Share functionality uses native API when available
- Anonymous user IDs generated via crypto API

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test on mobile and desktop
4. Submit pull request
