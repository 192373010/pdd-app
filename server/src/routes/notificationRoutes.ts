import { Router } from 'express';
import { getNotifications, markAllAsRead, markAsRead } from '../controllers/notificationController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/', getNotifications);
router.post('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);

export default router;
