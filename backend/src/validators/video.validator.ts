import { z } from 'zod';

export const likeVideoSchema = z.object({
  videoId: z.string().min(1, 'Video ID is required'),
  userId: z.string().min(1, 'User ID is required'),
});

export const shareVideoSchema = z.object({
  videoId: z.string().min(1, 'Video ID is required'),
  platform: z.string().optional(),
});

export type LikeVideoInput = z.infer<typeof likeVideoSchema>;
export type ShareVideoInput = z.infer<typeof shareVideoSchema>;
