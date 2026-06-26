'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, Minimize, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface FullViewProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'image' | 'video';
  url: string | string[]; // Support single URL or array of URLs
  title?: string;
  emoji?: string;
  initialIndex?: number; // For multi-image, which image to start with
}

export function FullView({ isOpen, onClose, type, url, title, emoji, initialIndex = 0 }: FullViewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(initialIndex);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Determine if we have multiple images
  const images = Array.isArray(url) ? url : [url];
  const isMultiImage = type === 'image' && images.length > 1;
  const currentUrl = type === 'image' ? images[currentImageIndex] : url as string;

  // Handle ESC key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    // Handle arrow keys for multi-image navigation
    const handleArrowKeys = (e: KeyboardEvent) => {
      if (!isOpen || !isMultiImage) return;
      
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNext();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('keydown', handleArrowKeys);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('keydown', handleArrowKeys);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, isMultiImage, currentImageIndex]);

  // Reset image index when opening
  useEffect(() => {
    if (isOpen) {
      setCurrentImageIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  // Navigation functions
  const goToNext = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Video controls
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!isFullscreen) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Reset video state when closing
  useEffect(() => {
    if (!isOpen && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        className="relative h-full w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 h-10 w-10 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white"
        >
          <X className="h-6 w-6" />
        </Button>

        {/* Title */}
        {title && (
          <div className="absolute left-4 top-4 z-10 rounded-lg bg-black/50 px-4 py-2 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white">
              {title} {emoji && <span>{emoji}</span>}
            </h3>
          </div>
        )}

        {/* Image Counter (for multi-image) */}
        {isMultiImage && (
          <div className="absolute right-4 bottom-4 z-10 rounded-lg bg-black/50 px-3 py-1.5 backdrop-blur-sm">
            <span className="text-sm font-medium text-white">
              {currentImageIndex + 1} / {images.length}
            </span>
          </div>
        )}

        {/* Content Container */}
        <div className="flex h-full w-full items-center justify-center p-4">
          {type === 'image' ? (
            // Image View
            <div className="relative h-full w-full flex items-center justify-center">
              <Image
                key={currentUrl} // Force re-render on image change
                src={currentUrl}
                alt={title || `Image ${currentImageIndex + 1}`}
                fill
                className="object-contain"
                priority
                unoptimized
              />

              {/* Navigation Arrows (for multi-image) */}
              {isMultiImage && (
                <>
                  {/* Previous Button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={goToPrevious}
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white"
                  >
                    <ChevronLeft className="h-8 w-8" />
                  </Button>

                  {/* Next Button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={goToNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white"
                  >
                    <ChevronRight className="h-8 w-8" />
                  </Button>

                  {/* Thumbnail Strip */}
                  <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2 rounded-lg bg-black/50 p-2 backdrop-blur-sm">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`relative h-16 w-16 overflow-hidden rounded-lg transition-all ${
                          idx === currentImageIndex
                            ? 'ring-2 ring-amber-500 scale-110'
                            : 'opacity-60 hover:opacity-100'
                        }`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          fill
                          loading="lazy"
                          className="object-contain"
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            // Video View
            <div className="relative h-full w-full">
              <video
                key={currentUrl}
                ref={videoRef}
                className="h-full w-full"
                style={{ objectFit: 'contain' }}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                onClick={togglePlay}
                onError={(e) => {
                  console.error('Video error:', e);
                  console.error('Video URL:', currentUrl);
                  console.error('Video element:', videoRef.current);
                }}
                playsInline
                preload="metadata"
              >
                <source src={currentUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Video Controls */}
              <div className="absolute bottom-8 left-1/2 w-full max-w-3xl -translate-x-1/2 space-y-2 rounded-lg bg-black/70 p-4 backdrop-blur-sm">
                {/* Progress Bar */}
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={handleSeek}
                  className="h-1 w-full cursor-pointer appearance-none rounded-lg bg-white/30 accent-amber-500"
                  style={{
                    background: `linear-gradient(to right, rgb(245 158 11) 0%, rgb(245 158 11) ${
                      (currentTime / duration) * 100
                    }%, rgba(255,255,255,0.3) ${(currentTime / duration) * 100}%, rgba(255,255,255,0.3) 100%)`,
                  }}
                />

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* Play/Pause */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={togglePlay}
                      className="h-8 w-8 text-white hover:bg-white/20 hover:text-white"
                    >
                      {isPlaying ? (
                        <Pause className="h-5 w-5" />
                      ) : (
                        <Play className="h-5 w-5" />
                      )}
                    </Button>

                    {/* Mute/Unmute */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleMute}
                      className="h-8 w-8 text-white hover:bg-white/20 hover:text-white"
                    >
                      {isMuted ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </Button>

                    {/* Time Display */}
                    <span className="text-sm text-white">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  {/* Fullscreen */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleFullscreen}
                    className="h-8 w-8 text-white hover:bg-white/20 hover:text-white"
                  >
                    {isFullscreen ? (
                      <Minimize className="h-5 w-5" />
                    ) : (
                      <Maximize className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Play Button Overlay (when paused) */}
              {!isPlaying && (
                <button
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="rounded-full bg-white/90 p-6 backdrop-blur-sm transition-transform hover:scale-110">
                    <Play className="h-12 w-12 fill-black text-black" />
                  </div>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
