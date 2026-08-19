import { Router } from 'express';
import { getChallenges, joinChallenge, updateProgress, claimReward } from '../controllers/challengeController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/', getChallenges);
router.post('/:id/join', joinChallenge);
router.post('/:id/progress', updateProgress);
router.post('/:id/claim', claimReward);

export default router;
