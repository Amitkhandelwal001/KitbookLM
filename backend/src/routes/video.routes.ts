import { Router } from 'express';
import { generateHighlightsHandler } from '../controllers/video.controller';
import { protect } from '../middleware/auth.middleware';
import { dailyLimit } from '../middleware/dailyLimit.middleware';

const router = Router();

// Protect video routes
router.use(protect);

router.post('/highlights', dailyLimit('video'), generateHighlightsHandler);

export default router;
