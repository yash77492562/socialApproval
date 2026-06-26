'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lock, Unlock, Coins, Play, Images } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export interface ContentGridItem {
  id: string;
  title: string;
  amount: number;
  isLocked: boolean;
  imageUrl: string | null;
  type?: 'image' | 'video';
  emoji?: string;
  unlocks?: number; // Optional: Number of times content was unlocked
  imageCount?: number; // Optional: Number of images in multi-image post
}

interface ContentGridProps {
  items: ContentGridItem[];
  desktopColumns?: 1 | 2 | 3 | 4;
  mobileColumns?: 1 | 2;
  onItemClick?: (item: ContentGridItem) => void;
  showUnlocks?: boolean; // Optional: Show unlock count badge
  hideTitle?: boolean; // Optional: Hide title in chat context
  hideAmount?: boolean; // Optional: Hide amount badge
}

export function ContentGrid({
  items,
  desktopColumns = 4,
  mobileColumns = 2,
  onItemClick,
  showUnlocks = false,
  hideTitle = false,
  hideAmount = false,
}: ContentGridProps) {
  // Generate grid classes based on column configuration
  const getGridClasses = () => {
    const mobileClass = mobileColumns === 1 ? 'grid-cols-1' : 'grid-cols-2';
    
    let desktopClass = '';
    switch (desktopColumns) {
      case 1:
        desktopClass = 'md:grid-cols-1';
        break;
      case 2:
        desktopClass = 'md:grid-cols-2';
        break;
      case 3:
        desktopClass = 'md:grid-cols-3';
        break;
      case 4:
        desktopClass = 'md:grid-cols-4';
        break;
      default:
        desktopClass = 'md:grid-cols-4';
    }
    
    return `grid ${mobileClass} ${desktopClass} gap-4`;
  };

  const handleItemClick = (item: ContentGridItem) => {
    if (onItemClick) {
      onItemClick(item);
    }
  };

  return (
    <div className={getGridClasses()}>
      {items.map((item) => (
        <Card
          key={item.id}
          className={cn(
            'group relative overflow-hidden border py-0 transition-all duration-200 hover:shadow-md',
            !item.isLocked ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-pointer'
          )}
          onClick={() => handleItemClick(item)}
        >
          <CardContent className="p-0">
            {/* Thumbnail/Preview Area */}
            <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900">
              {/* LOCKED STATE - Show lock icon */}
              {item.isLocked && (
                <>
                  {/* Background pattern */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_50%)]" />
                  
                  {/* Lock Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="rounded-full bg-white/10 p-4 backdrop-blur-sm">
                        <Lock className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* UNLOCKED STATE - Show image or video thumbnail */}
              {!item.isLocked && (
                <>
                  {item.imageUrl ? (
                    // Show actual image
                    <>
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                      
                      {/* Play Button Overlay for Videos */}
                      {item.type === 'video' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <div className="rounded-full bg-white/90 p-3 backdrop-blur-sm transition-transform hover:scale-110">
                            <Play className="h-8 w-8 fill-black text-black" />
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    // Placeholder when no image URL
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                      <div className="text-center">
                        {item.emoji && <span className="text-6xl">{item.emoji}</span>}
                        <p className="mt-2 text-xs text-white/70">
                          {item.type === 'video' ? 'Video Preview' : 'Image Preview'}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Multi-Image Indicator */}
              {item.imageCount && item.imageCount > 1 && (
                <div className="absolute left-2 top-2 z-[5]">
                  <Badge className="gap-1 bg-black/70 text-white hover:bg-black/80">
                    <Images className="h-3 w-3" />
                    {item.imageCount}
                  </Badge>
                </div>
              )}
            </div>

            {/* Content Info */}
            {!hideTitle && (
              <div className="p-3 sm:p-4">
                {/* Title */}
                <h4 className="text-sm font-medium text-foreground truncate mb-1">
                  {item.title}
                  {item.emoji && <span className="ml-1">{item.emoji}</span>}
                </h4>

                {/* Bottom Info Row */}
                <div className="flex items-center justify-between gap-2">
                  {/* Price Badge - Show for locked content */}
                  {!hideAmount && item.isLocked && item.amount > 0 && (
                    <div className="flex items-center gap-1 text-amber-500">
                      <Coins className="h-3.5 w-3.5" />
                      <span className="text-sm font-semibold">{item.amount}</span>
                    </div>
                  )}

                  {/* Unlocks Count - Show for unlocked content when enabled */}
                  {!item.isLocked && showUnlocks && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Unlock className="h-3.5 w-3.5" />
                      <span className="text-xs font-medium">
                        {item.unlocks ?? 0} {(item.unlocks ?? 0) === 1 ? 'unlock' : 'unlocks'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Show amount badge overlay for locked content when title is hidden (chat context) */}
            {hideTitle && item.isLocked && item.amount > 0 && !hideAmount && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                <div className="flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1.5">
                  <Coins className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-semibold text-white">{item.amount}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
