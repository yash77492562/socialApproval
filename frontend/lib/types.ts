// ─── Video Types ───────────────────────────────────────────────────────────
// Mirrors backend: src/types/video.types.ts

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  likes: number;
  shares: number;
  createdAt: string;
}

// ─── API Response Wrapper ──────────────────────────────────────────────────
// Matches backend ApiResponse<T> shape

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ─── Like Types ────────────────────────────────────────────────────────────

export interface LikeVideoRequest {
  videoId: string;
  userId: string;
}

export interface LikeVideoResponse {
  videoId: string;
  liked: boolean;
  likes: number;
}

// ─── Share Types ───────────────────────────────────────────────────────────

export interface ShareVideoRequest {
  videoId: string;
  platform?: string;
}

export interface ShareVideoResponse {
  videoId: string;
  shares: number;
}
