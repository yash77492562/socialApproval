'use client';

import { useEffect } from 'react';
import { X, Coins, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UnlockContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void;
  contentTitle: string;
  contentDescription?: string;
  contentType: 'image' | 'video';
  price: number;
  userBalance: number;
  influencerUsername?: string;
  emoji?: string;
  isUnlocking?: boolean;
}

export function UnlockContentModal({
  isOpen,
  onClose,
  onUnlock,
  contentTitle,
  contentDescription,
  contentType,
  price,
  userBalance,
  influencerUsername,
  emoji,
  isUnlocking = false,
}: UnlockContentModalProps) {
  // Handle ESC key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasEnoughBalance = userBalance >= price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal Content */}
      <div
        className="relative w-full max-w-md rounded-3xl bg-card p-6 sm:p-8 shadow-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 sm:right-6 sm:top-6 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>

        {/* Content Info */}
        <div className="mb-6 text-center pt-2">
          <h3 className="text-lg sm:text-xl font-bold text-foreground">
            {contentTitle} {emoji && <span>{emoji}</span>}
          </h3>
          {contentDescription && (
            <p className="mt-2 text-sm text-muted-foreground">
              {contentDescription}
            </p>
          )}
          {influencerUsername && (
            <p className="mt-1 text-sm text-muted-foreground">
              by @{influencerUsername}
            </p>
          )}
        </div>

        {/* Pricing Info */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-4 sm:px-5 py-3.5 sm:py-4">
            <span className="text-sm text-muted-foreground">
              This {contentType} costs
            </span>
            <div className="flex items-center gap-2 text-base sm:text-lg font-semibold text-foreground">
              <Coins className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
              <span>{price}</span>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-4 sm:px-5 py-3.5 sm:py-4">
            <span className="text-sm text-muted-foreground">Your balance</span>
            <div className="flex items-center gap-2 text-base sm:text-lg font-semibold text-foreground">
              <Coins className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
              <span>{userBalance}</span>
            </div>
          </div>
        </div>

        {/* Insufficient Balance Warning */}
        {!hasEnoughBalance && (
          <div className="mb-6 rounded-xl bg-destructive/10 border border-destructive/20 p-4 text-center">
            <p className="text-sm font-medium text-destructive">
              Insufficient balance. Please recharge your account.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          {/* Unlock Button - Primary Action */}
          <button
            onClick={onUnlock}
            disabled={!hasEnoughBalance || isUnlocking}
            className={cn(
              'w-full flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-semibold transition-all',
              hasEnoughBalance && !isUnlocking
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/20'
                : 'cursor-not-allowed bg-muted text-muted-foreground'
            )}
          >
            {isUnlocking ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Unlocking...</span>
              </>
            ) : (
              <>
                <span>Unlock for</span>
                <Coins className="h-5 w-5" />
                <span>{price}</span>
              </>
            )}
          </button>

          {/* Cancel Button - Secondary Action */}
          <button
            onClick={onClose}
            disabled={isUnlocking}
            className="w-full rounded-full border-2 border-border bg-card px-6 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
