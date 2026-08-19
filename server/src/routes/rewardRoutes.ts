import { Router } from 'express';
import { getRewards, redeemReward, getMyRedemptions } from '../controllers/rewardController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/', getRewards);
router.post('/:id/redeem', redeemReward);
router.get('/redemptions', getMyRedemptions);

export default router;
