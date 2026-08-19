import { Router } from 'express';
import { getAnalyticsOverview } from '../controllers/analyticsController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/overview', getAnalyticsOverview);

export default router;
