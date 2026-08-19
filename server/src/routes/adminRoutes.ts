import { Router } from 'express';
import {
  getAdminStats,
  getEmissionFactors,
  createEmissionFactor,
  updateEmissionFactor,
  deleteEmissionFactor,
  createAdminChallenge,
  createAdminReward
} from '../controllers/adminController';
import { requireAdmin } from '../middleware/auth';

const router = Router();

router.use(requireAdmin);

router.get('/stats', getAdminStats);
router.get('/factors', getEmissionFactors);
router.post('/factors', createEmissionFactor);
router.put('/factors/:id', updateEmissionFactor);
router.delete('/factors/:id', deleteEmissionFactor);
router.post('/challenges', createAdminChallenge);
router.post('/rewards', createAdminReward);

export default router;
