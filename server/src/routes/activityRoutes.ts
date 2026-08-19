import { Router } from 'express';
import { listActivities, createActivity, getActivityById, deleteActivity, calculatePreview } from '../controllers/activityController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.post('/preview', calculatePreview);
router.get('/', listActivities);
router.post('/', createActivity);
router.get('/:id', getActivityById);
router.delete('/:id', deleteActivity);

export default router;
