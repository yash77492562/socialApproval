import { Router, type Request, type Response, type NextFunction, type IRouter } from 'express';
import { videoService } from '../services/video.service';
import { likeVideoSchema, shareVideoSchema } from '../validators/video.validator';
import { interactionRateLimit } from '../middleware/rateLimit';

export const videoRouter: IRouter = Router();

// GET /api/videos - Get all videos
videoRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const videos = await videoService.getAllVideos();
    res.json({
      success: true,
      data: videos,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/videos/:id - Get single video
videoRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const videoId = String(req.params.id);
    const video = await videoService.getVideoById(videoId);
    res.json({
      success: true,
      data: video,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/videos/like - Toggle like on a video
videoRouter.post(
  '/like',
  interactionRateLimit,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = likeVideoSchema.parse(req.body);
      const result = await videoService.toggleLike(input.videoId, input.userId);
      
      res.json({
        success: true,
        data: {
          videoId: input.videoId,
          liked: result.liked,
          likes: result.likes,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/videos/share - Record a share
videoRouter.post(
  '/share',
  interactionRateLimit,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = shareVideoSchema.parse(req.body);
      const result = await videoService.recordShare(input.videoId, input.platform);
      
      res.json({
        success: true,
        data: {
          videoId: input.videoId,
          shares: result.shares,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);
