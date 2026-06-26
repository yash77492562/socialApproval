'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AudioPlayerProps {
  audioUrl: string;
  duration?: string;
  className?: string;
  variant?: 'fan' | 'influencer';
  onPlay?: () => void;
}

export function AudioPlayer({
  audioUrl,
  duration = '0:00',
  className,
  variant = 'fan',
  onPlay,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setAudioDuration(audio.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      // Notify parent to stop other audio players
      if (onPlay) {
        onPlay();
      }
      audio.play();
      setIsPlaying(true);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-2xl px-4 py-3',
        variant === 'fan' ? 'bg-amber-500' : 'bg-white border border-gray-200',
        className
      )}
    >
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      
      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        className={cn(
          'flex-shrink-0 rounded-full p-2 transition-colors',
          variant === 'fan'
            ? 'bg-white/20 hover:bg-white/30'
            : 'bg-gray-100 hover:bg-gray-200'
        )}
      >
        {isPlaying ? (
          <Pause
            className={cn(
              'h-5 w-5',
              variant === 'fan' ? 'text-white fill-white' : 'text-gray-700 fill-gray-700'
            )}
          />
        ) : (
          <Play
            className={cn(
              'h-5 w-5',
              variant === 'fan' ? 'text-white fill-white' : 'text-gray-700 fill-gray-700'
            )}
          />
        )}
      </button>

      {/* Waveform/Progress Bar */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="relative h-8 flex items-center overflow-hidden">
          {/* Waveform bars */}
          <div className="flex items-center gap-[2px] h-full w-full">
            {Array.from({ length: 40 }).map((_, i) => {
              const height = Math.random() * 60 + 40;
              const isPassed = (i / 40) * 100 < progress;
              return (
                <div
                  key={i}
                  className={cn(
                    'flex-1 min-w-[2px] rounded-full transition-all',
                    variant === 'fan'
                      ? isPassed
                        ? 'bg-white'
                        : 'bg-white/40'
                      : isPassed
                      ? 'bg-blue-500'
                      : 'bg-gray-300'
                  )}
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Time Display */}
      <span
        className={cn(
          'text-sm font-medium flex-shrink-0',
          variant === 'fan' ? 'text-white' : 'text-gray-700'
        )}
      >
        {formatTime(currentTime)}
      </span>
    </div>
  );
}
