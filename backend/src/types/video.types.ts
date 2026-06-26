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

export interface VideoStats {
  likes: number;
  shares: number;
  likedBy: Set<string>; // IP addresses or user identifiers
}

export interface LikeRequest {
  videoId: string;
  userId: string; // IP address or user identifier
}

export interface ShareRequest {
  videoId: string;
  platform?: string; // optional: 'facebook', 'twitter', 'whatsapp', etc.
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
