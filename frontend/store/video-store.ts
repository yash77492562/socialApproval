import { create } from 'zustand';
import type { Video } from '@/lib/types';

// Zustand owns CLIENT-SIDE UI state only.
// Server data (videos list, like/share counts) is owned by React Query.
interface VideoStore {
  selectedVideo: Video | null;
  likedVideoIds: Set<string>;
  setSelectedVideo: (video: Video | null) => void;
  toggleLike: (videoId: string, liked: boolean) => void;
}

export const useVideoStore = create<VideoStore>((set) => ({
  selectedVideo: null,
  likedVideoIds: new Set(),

  setSelectedVideo: (video) => set({ selectedVideo: video }),

  toggleLike: (videoId, liked) =>
    set((state) => {
      const likedVideoIds = new Set(state.likedVideoIds);

      if (liked) {
        likedVideoIds.add(videoId);
      } else {
        likedVideoIds.delete(videoId);
      }

      return { likedVideoIds };
    }),
}));
