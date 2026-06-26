'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Video } from '@/lib/types';
import { Spinner } from '@/components/ui/spinner';
import { useVideoStore } from '@/store/video-store';
import { useLikeVideo, useShareVideo } from '@/hooks/useVideo';
import {
  X, Heart, Play, Pause, Volume2, VolumeX, Check,
  Share2, MessageCircle, Link2,
} from 'lucide-react';

import 'swiper/css';

// Anonymous userId — replace with real auth when available
const ANON_USER_ID = (() => {
  if (typeof window === 'undefined') return 'anon';
  const stored = localStorage.getItem('anon_uid');
  if (stored) return stored;
  const bytes = self.crypto.getRandomValues(new Uint8Array(16)) as Uint8Array;
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  localStorage.setItem('anon_uid', id);
  return id;
})();

interface InnerSliderProps {
  videos: Video[];
  startIndex: number;
  onClose: () => void;
}

export default function InnerSlider({ videos, startIndex, onClose }: InnerSliderProps) {
  const [activeIndex, setActiveIndex] = useState(startIndex);

  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Escape to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative h-[90vh] aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
          aria-label="Close"
        >
          <X className="size-4 text-white" />
        </button>

        <Swiper
          onSlideChange={(s) => setActiveIndex(s.activeIndex)}
          initialSlide={startIndex}
          direction="vertical"
          slidesPerView={1}
          spaceBetween={0}
          className="w-full h-full"
        >
          {videos.map((video, index) => (
            <SwiperSlide key={video.id} className="w-full h-full">
              {/*
                STRICT LAZY LOADING:
                - isActive=true  → only this slide gets video src + autoplay
                - isActive=false → NO src on video, NO src on img
                - Nothing is preloaded. Only the playing slide has any network activity.
              */}
              <ReelSlide
                video={video}
                isActive={index === activeIndex}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}

// ─── Reel Slide ──────────────────────────────────────────────────────────────
// Per spec: only the active (currently playing) slide loads its video and thumbnail.
// All other slides have NO src set — they are empty placeholders in the DOM.
// When a slide becomes active, src is assigned and video autoplays (muted).
// When a slide loses active, src is stripped immediately — network request cancelled,
// decoded frames released from GPU memory.
// ─────────────────────────────────────────────────────────────────────────────

interface ReelSlideProps {
  video: Video;
  isActive: boolean;
}

function ReelSlide({ video, isActive }: ReelSlideProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // Start unmuted
  const [isBuffering, setIsBuffering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  const { likedVideoIds } = useVideoStore();
  const { likeVideo } = useLikeVideo();
  const { shareVideo } = useShareVideo();
  const isLiked = likedVideoIds.has(video.id);

  const videoUrl = typeof window !== 'undefined'
    ? `${window.location.origin}?video=${video.id}`
    : '';

  // ── Strict lazy load: src assigned ONLY when this slide is active ───────────
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (isActive) {
      let cancelled = false;

      const onCanPlay = () => {
        if (cancelled) return;
        el.play()
          .then(() => { if (!cancelled) { setIsPlaying(true); setIsBuffering(false); } })
          .catch(() => { if (!cancelled) setIsBuffering(false); });
      };

      // Assign src and kick off load only now
      el.addEventListener('canplay', onCanPlay, { once: true });
      el.muted = true;
      setIsMuted(true);
      el.src = video.url;
      el.load();
      setIsBuffering(true);

      return () => {
        cancelled = true;
        el.removeEventListener('canplay', onCanPlay);
        // Strip src immediately — cancels any in-flight network request
        // and releases decoded frames from GPU memory
        el.pause();
        el.removeAttribute('src');
        el.load();
        setIsPlaying(false);
        setIsBuffering(false);
        setProgress(0);
      };
    }
    // Not active → do nothing. Video element stays with no src.
    // This is the key difference from the old code that preloaded ±1 slides.
  }, [isActive, video.url]);

  // ── Progress bar ────────────────────────────────────────────────────────────
  const handleTimeUpdate = useCallback(() => {
    const el = videoRef.current;
    if (!el?.duration) return;
    setProgress((el.currentTime / el.duration) * 100);
  }, []);

  // ── Tap to play / pause ─────────────────────────────────────────────────────
  const handleTap = useCallback(() => {
    const el = videoRef.current;
    if (!el || !isActive) return;
    if (el.paused) { el.play().catch(() => { }); setIsPlaying(true); }
    else { el.pause(); setIsPlaying(false); }
  }, [isActive]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await likeVideo({ videoId: video.id, userId: ANON_USER_ID });
  };

  // ── Share ───────────────────────────────────────────────────────────────────
  // Mobile: Web Share API → native OS sheet (WhatsApp, iMessage, etc.)
  // Desktop: custom dropdown with platform deep-links
  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (navigator.share) {
      try {
        await navigator.share({
          title: video.title,
          text: video.description || 'Check this out!',
          url: videoUrl,        // shared as a real hyperlink, not plain text
        });
        await shareVideo({ videoId: video.id, platform: 'native' });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        // fall through to custom menu
      }
    }

    setShowShareMenu((s) => !s);
  };

  const handlePlatformShare = async (platform: string) => {
    // FIX: encode URL separately and pass as the url= param, not concatenated
    // into the text= param. This ensures platforms render it as a clickable link.
    const encodedUrl = encodeURIComponent(videoUrl);
    const encodedText = encodeURIComponent(video.title || 'Check this out!');

    const links: Record<string, string> = {
      // WhatsApp: text param contains both message and URL — WA auto-linkifies URLs
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      // Twitter: url param is the link, text is the tweet copy
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      // Facebook: u param is the URL to share
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    };

    if (platform === 'copy') {
      try {
        await navigator.clipboard.writeText(videoUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch { }
    } else if (links[platform]) {
      window.open(links[platform], '_blank', 'noopener,noreferrer,width=600,height=400');
    }

    await shareVideo({ videoId: video.id, platform });
    setShowShareMenu(false);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el?.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    el.currentTime = ((e.clientX - rect.left) / rect.width) * el.duration;
  };

  return (
    <div
      className="relative w-full h-full bg-black select-none overflow-hidden"
      onClick={() => setShowShareMenu(false)}
    >
      {/*
        Thumbnail: src set ONLY when this slide is active.
        Inactive slides have no src — no network request at all.
        Fades out once video is playing.
      */}
      <img
        src={isActive ? video.thumbnailUrl : undefined}
        alt=""
        loading="lazy"
        draggable={false}
        className={[
          'absolute inset-0 w-full h-full object-cover pointer-events-none',
          'transition-opacity duration-200',
          isPlaying ? 'opacity-0' : 'opacity-100',
        ].join(' ')}
      />

      {/*
        Video: muted attribute required for browser autoplay policy.
        src is set imperatively in the useEffect above — only when isActive.
        When isActive becomes false, src is removed in the cleanup function.
      */}
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onTimeUpdate={handleTimeUpdate}
        onClick={handleTap}
        className="absolute inset-0 w-full h-full object-cover cursor-pointer"
      />
      {/* loading="lazy" equivalent for video is preload="none" above */}

      {/* Spinner — only shown while active slide is buffering */}
      {isBuffering && isActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Spinner className="size-8 text-white" />
        </div>
      )}

      {/* ── Right-side controls ────────────────────────────────────────────── */}
      <div className="absolute right-3 bottom-16 flex flex-col items-center gap-5 z-10">

        {/* Like */}
        <button
          onClick={handleLike}
          className="flex flex-col items-center gap-1"
          aria-label="Like"
        >
          <Heart className={[
            'size-7 transition-all duration-200 drop-shadow-md',
            isLiked ? 'fill-red-500 text-red-500 scale-110' : 'text-white',
          ].join(' ')} />
          <span className="text-white text-[10px] font-semibold drop-shadow">
            {video.likes.toLocaleString()}
          </span>
        </button>

        {/* Share */}
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={handleShare}
            aria-label="Share"
            className="flex flex-col items-center gap-1"
          >
            {copied
              ? <Check className="size-7 text-green-400 drop-shadow-md" />
              : <Share2 className="size-7 text-white drop-shadow-md" />
            }
            <span className="text-white text-[10px] font-semibold drop-shadow">
              {copied ? 'Copied!' : 'Share'}
            </span>
          </button>

          {/* Desktop share dropdown */}
          {showShareMenu && (
            <div
              className="absolute bottom-full right-0 mb-2 w-44 bg-zinc-900/95 border border-white/10 rounded-xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => handlePlatformShare('whatsapp')}
                className="flex items-center gap-3 w-full px-4 py-3 text-white text-sm hover:bg-white/10 transition-colors"
              >
                <MessageCircle className="size-4 text-green-400" />
                WhatsApp
              </button>
              <button
                onClick={() => handlePlatformShare('twitter')}
                className="flex items-center gap-3 w-full px-4 py-3 text-white text-sm hover:bg-white/10 transition-colors border-t border-white/10"
              >
                <svg className="size-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.736-8.857L2.25 2.25h6.934l4.26 5.631 5.8-5.631Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                Twitter / X
              </button>
              <button
                onClick={() => handlePlatformShare('facebook')}
                className="flex items-center gap-3 w-full px-4 py-3 text-white text-sm hover:bg-white/10 transition-colors border-t border-white/10"
              >
                <svg className="size-4 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9.198 21.5h4v-8.01h3.604l.396-3.98h-4V7.5a1 1 0 0 1 1-1h3v-4h-3a5 5 0 0 0-5 5v2.01h-2l-.396 3.98h2.396v8.01Z" />
                </svg>
                Facebook
              </button>
              <button
                onClick={() => handlePlatformShare('copy')}
                className="flex items-center gap-3 w-full px-4 py-3 text-white text-sm hover:bg-white/10 transition-colors border-t border-white/10"
              >
                <Link2 className="size-4 text-white/70" />
                {copied ? 'Copied!' : 'Copy link'}
              </button>
            </div>
          )}
        </div>

        {/* Mute */}
        <button
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="rounded-full bg-black/30 p-2 hover:bg-black/50 transition-colors"
        >
          {isMuted
            ? <VolumeX className="size-5 text-white" />
            : <Volume2 className="size-5 text-white" />
          }
        </button>

        {/* Play / Pause */}
        <button
          onClick={(e) => { e.stopPropagation(); handleTap(); }}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="rounded-full bg-black/30 p-2 hover:bg-black/50 transition-colors"
        >
          {isPlaying
            ? <Pause className="size-5 text-white" />
            : <Play className="size-5 text-white" />
          }
        </button>
      </div>

      {/* ── Progress bar ───────────────────────────────────────────────────── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 cursor-pointer z-10"
        onClick={handleScrub}
      >
        <div
          className="h-full bg-white transition-[width] duration-100 linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}