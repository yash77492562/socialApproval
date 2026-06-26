import type { Video, VideoStats } from '../types/video.types';
import { mockVideos } from '../data/videos.data';
import { NotFoundError } from '../lib/errors';
import { logger } from '../lib/logger';

// O(1) lookup map built once from mock data
const videoMap = new Map<string, Video>(mockVideos.map((v) => [v.id, v]));

// In-memory stats store — resets on server restart.
// For production, replace with Redis (e.g. Upstash) for persistence.
class VideoStatsStore {
  private stats = new Map<string, VideoStats>();

  // Initialize stats from mock data
  constructor() {
    mockVideos.forEach((video) => {
      this.stats.set(video.id, {
        likes: video.likes,
        shares: video.shares,
        likedBy: new Set(),
      });
    });
  }

  getStats(videoId: string): VideoStats | undefined {
    return this.stats.get(videoId);
  }

  getLikes(videoId: string): number {
    return this.stats.get(videoId)?.likes ?? 0;
  }

  getShares(videoId: string): number {
    return this.stats.get(videoId)?.shares ?? 0;
  }

  hasLiked(videoId: string, userId: string): boolean {
    const stats = this.stats.get(videoId);
    return stats ? stats.likedBy.has(userId) : false;
  }

  addLike(videoId: string, userId: string): boolean {
    const stats = this.stats.get(videoId);
    if (!stats) {
      throw new NotFoundError(`Video ${videoId} not found`);
    }

    if (stats.likedBy.has(userId)) {
      return false; // Already liked
    }

    stats.likedBy.add(userId);
    stats.likes++;
    logger.info(`Like added: videoId=${videoId}, userId=${userId}, totalLikes=${stats.likes}`);
    return true;
  }

  removeLike(videoId: string, userId: string): boolean {
    const stats = this.stats.get(videoId);
    if (!stats) {
      throw new NotFoundError(`Video ${videoId} not found`);
    }

    if (!stats.likedBy.has(userId)) {
      return false; // Not liked yet
    }

    stats.likedBy.delete(userId);
    stats.likes = Math.max(0, stats.likes - 1);
    logger.info(`Like removed: videoId=${videoId}, userId=${userId}, totalLikes=${stats.likes}`);
    return true;
  }

  incrementShares(videoId: string): void {
    const stats = this.stats.get(videoId);
    if (!stats) {
      throw new NotFoundError(`Video ${videoId} not found`);
    }

    stats.shares++;
    logger.info(`Share recorded: videoId=${videoId}, totalShares=${stats.shares}`);
  }
}

export const videoStatsStore = new VideoStatsStore();

export class VideoService {
  // Get all videos with current stats
  async getAllVideos(): Promise<Video[]> {
    const videosWithStats = mockVideos.map((video) => ({
      ...video,
      likes: videoStatsStore.getLikes(video.id),
      shares: videoStatsStore.getShares(video.id),
    }));

    logger.debug(`Fetched ${videosWithStats.length} videos`);
    return videosWithStats;
  }

  // Get a single video by ID — O(1) via Map
  async getVideoById(videoId: string): Promise<Video> {
    const video = videoMap.get(videoId);
    
    if (!video) {
      throw new NotFoundError(`Video with ID ${videoId} not found`);
    }

    return {
      ...video,
      likes: videoStatsStore.getLikes(video.id),
      shares: videoStatsStore.getShares(video.id),
    };
  }

  // Toggle like — if already liked, unlike; otherwise like
  async toggleLike(videoId: string, userId: string): Promise<{ liked: boolean; likes: number }> {
    const video = videoMap.get(videoId);
    if (!video) {
      throw new NotFoundError(`Video with ID ${videoId} not found`);
    }

    const alreadyLiked = videoStatsStore.hasLiked(videoId, userId);

    if (alreadyLiked) {
      videoStatsStore.removeLike(videoId, userId);
    } else {
      videoStatsStore.addLike(videoId, userId);
    }

    return {
      liked: !alreadyLiked,
      likes: videoStatsStore.getLikes(videoId),
    };
  }

  // Record a share — O(1) via Map
  async recordShare(videoId: string, platform?: string): Promise<{ shares: number }> {
    const video = videoMap.get(videoId);
    if (!video) {
      throw new NotFoundError(`Video with ID ${videoId} not found`);
    }

    videoStatsStore.incrementShares(videoId);
    
    logger.info(`Video shared: ${videoId}${platform ? ` on ${platform}` : ''}`);

    return {
      shares: videoStatsStore.getShares(videoId),
    };
  }
}

export const videoService = new VideoService();
