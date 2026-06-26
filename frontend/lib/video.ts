import { api } from './api';
import type {
  Video,
  ApiSuccessResponse,
  LikeVideoRequest,
  LikeVideoResponse,
  ShareVideoRequest,
  ShareVideoResponse,
} from './types';

// ─── GET /videos ───────────────────────────────────────────────────────────

export async function getAllVideos(): Promise<Video[]> {
  const res = await api.get<ApiSuccessResponse<Video[]>>('/videos');
  return res.data.data;
}

// ─── GET /videos/:id ──────────────────────────────────────────────────────

export async function getVideoById(videoId: string): Promise<Video> {
  const res = await api.get<ApiSuccessResponse<Video>>(`/videos/${videoId}`);
  return res.data.data;
}

// ─── POST /videos/like ─────────────────────────────────────────────────────

export async function likeVideo(body: LikeVideoRequest): Promise<LikeVideoResponse> {
  const res = await api.post<ApiSuccessResponse<LikeVideoResponse>>('/videos/like', body);
  return res.data.data;
}

// ─── POST /videos/share ────────────────────────────────────────────────────

export async function shareVideo(body: ShareVideoRequest): Promise<ShareVideoResponse> {
  const res = await api.post<ApiSuccessResponse<ShareVideoResponse>>('/videos/share', body);
  return res.data.data;
}
