'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useVideoStore } from '@/store/video-store';
import * as videoClient from '@/lib/video';
import { likeVideoSchema, shareVideoSchema } from '@/validators/video.validator';
import type { LikeVideoRequest, ShareVideoRequest, Video } from '@/lib/types';

// ─── Query keys ────────────────────────────────────────────────────────────

const videoKeys = {
  all: ['videos'] as const,
  detail: (id: string) => ['videos', id] as const,
};

// ─── Fetch all videos ──────────────────────────────────────────────────────
// React Query owns the videos list — not Zustand.

export function useVideos() {
  return useQuery({
    queryKey: videoKeys.all,
    queryFn: () => videoClient.getAllVideos(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ─── Fetch single video ────────────────────────────────────────────────────

export function useVideo(videoId: string) {
  const { setSelectedVideo } = useVideoStore();

  return useQuery({
    queryKey: videoKeys.detail(videoId),
    queryFn: async () => {
      const video = await videoClient.getVideoById(videoId);
      setSelectedVideo(video);
      return video;
    },
    enabled: !!videoId,
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Like a video (optimistic) ─────────────────────────────────────────────

export function useLikeVideo() {
  const qc = useQueryClient();
  const { toggleLike } = useVideoStore();

  const mutation = useMutation({
    mutationFn: (body: LikeVideoRequest) => {
      likeVideoSchema.parse(body);
      return videoClient.likeVideo(body);
    },

    // Fires BEFORE API call — instant UI response
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: videoKeys.all });
      const previous = qc.getQueryData<Video[]>(videoKeys.all);

      // Optimistically flip heart in Zustand immediately
      const currentlyLiked = useVideoStore.getState().likedVideoIds.has(body.videoId);
      toggleLike(body.videoId, !currentlyLiked);

      return { previous };
    },

    // Server confirmed — correct state with real count
    onSuccess: (data) => {
      toggleLike(data.videoId, data.liked);
      qc.invalidateQueries({ queryKey: videoKeys.all });
      qc.invalidateQueries({ queryKey: videoKeys.detail(data.videoId) });
    },

    // API failed — roll back
    onError: (_err, body, context) => {
      if (context?.previous) {
        qc.setQueryData(videoKeys.all, context.previous);
      }
      // Undo the optimistic flip
      const currentlyLiked = useVideoStore.getState().likedVideoIds.has(body.videoId);
      toggleLike(body.videoId, !currentlyLiked);
    },
  });

  const handleLike = async (body: LikeVideoRequest) => {
    try {
      await mutation.mutateAsync(body);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to like video';
      throw new Error(message);
    }
  };

  return {
    likeVideo: handleLike,
    isLiking: mutation.isPending,
    error: mutation.error,
  };
}

// ─── Share a video ─────────────────────────────────────────────────────────

export function useShareVideo() {
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (body: ShareVideoRequest) => {
      shareVideoSchema.parse(body);
      return videoClient.shareVideo(body);
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: videoKeys.all });
      qc.invalidateQueries({ queryKey: videoKeys.detail(data.videoId) });
    },
  });

  const handleShare = async (body: ShareVideoRequest) => {
    try {
      await mutation.mutateAsync(body);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to share video';
      throw new Error(message);
    }
  };

  return {
    shareVideo: handleShare,
    isSharing: mutation.isPending,
    error: mutation.error,
  };
}
