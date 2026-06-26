/**
 * ⚠️ IMPORTANT: Keep this file in sync with backend validation
 * Backend: src/validators/video.validator.ts
 *
 * Any changes to validation rules must be reflected in both frontend and backend
 * to ensure consistent validation across the application.
 */

import { z } from 'zod';

export const likeVideoSchema = z.object({
  videoId: z.string().min(1, 'Video ID is required'),
  userId: z.string().min(1, 'User ID is required'),
});

export const shareVideoSchema = z.object({
  videoId: z.string().min(1, 'Video ID is required'),
  platform: z.string().optional(),
});

// Types
export type LikeVideoInput = z.infer<typeof likeVideoSchema>;
export type ShareVideoInput = z.infer<typeof shareVideoSchema>;
