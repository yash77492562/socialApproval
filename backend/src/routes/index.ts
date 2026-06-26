import { Router, type IRouter } from 'express';
import { videoRouter } from './video.routes';
import { apiRateLimit } from '../middleware/rateLimit';

export const apiRouter: IRouter = Router();

// Apply general rate limiting to all API routes
apiRouter.use(apiRateLimit);

// Mount video routes
apiRouter.use('/videos', videoRouter);

// Health check endpoint
apiRouter.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
});
