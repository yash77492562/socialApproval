'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { useVideos } from '@/hooks/useVideo';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import type { Video } from '@/lib/types';
import InnerSlider from '@/components/InnerSlider';

import 'swiper/css';

export default function OuterCarousel() {
  const { data: videos, isLoading, error } = useVideos();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const swiperRef = useRef<SwiperType | null>(null);

  const handleSlideChange = useCallback((swiper: SwiperType) => {
    setActiveIndex(swiper.activeIndex);
  }, []);

  // ─── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="w-full py-8">
        <h2 className="text-xl font-semibold mb-4 px-4">Socially Approved</h2>
        <div className="flex gap-3 px-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="shrink-0 w-[calc(25%-12px)] aspect-[9/16] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // ─── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="w-full py-8 px-4">
        <h2 className="text-xl font-semibold mb-4">Socially Approved</h2>
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="size-4" />
          <AlertTitle>Failed to load videos</AlertTitle>
          <AlertDescription>{error.message || 'Please try again later.'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!videos || videos.length === 0) return null;

  return (
    <>
      <section className="w-full py-8">
        <h2 className="text-xl font-semibold mb-4 px-4">Socially Approved</h2>

        <Swiper
          onSwiper={(swiper) => { swiperRef.current = swiper; }}
          onSlideChange={handleSlideChange}
          centeredSlides
          grabCursor
          breakpoints={{
            0: { slidesPerView: 2.6, spaceBetween: 8 },
            1024: { slidesPerView: 3.6, spaceBetween: 12 },
          }}
          className="!px-0"
        >
          {videos.map((video, index) => (
            <SwiperSlide key={video.id}>
              <ReelCard
                video={video}
                isActive={index === activeIndex}
                onClick={() => setSelectedIndex(index)}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {selectedIndex !== null && (
        <InnerSlider
          videos={videos}
          startIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </>
  );
}

// ─── Reel Card ───────────────────────────────────────────────────────────────
// Per spec: OuterCarousel shows thumbnails only.
// - Thumbnail src is set ONLY when the card enters the viewport (IntersectionObserver).
// - Cards outside the viewport have no src at all — zero network requests.
// - No video element here. Video plays only inside InnerSlider after a click.
// ─────────────────────────────────────────────────────────────────────────────

interface ReelCardProps {
  video: Video;
  isActive: boolean;
  onClick: () => void;
}

function ReelCard({ video, isActive, onClick }: ReelCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // 1% of card visible → set inView = true → thumbnail src is assigned.
  // Card scrolls fully out → inView = false → src cleared, image dropped from memory.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      className={[
        'relative aspect-[9/16] rounded-2xl overflow-hidden cursor-pointer',
        'transition-all duration-300 ease-out',
        isActive ? 'scale-100 brightness-100' : 'scale-95 brightness-[0.55]',
      ].join(' ')}
    >
      {/*
        src is undefined until the card enters the viewport.
        The browser requests nothing for off-screen cards.
        When inView flips back to false (scroll away), React sets src to
        undefined, the browser aborts any in-flight request, and the decoded
        image bitmap is released from memory.
      */}
      <img
        src={inView ? video.thumbnailUrl : undefined}
        alt={video.title}
        loading="lazy"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}