import { Router } from 'express';
import { register, login, getMe, updateProfile, getLoginHistory } from '../controllers/authController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getMe);
router.get('/login-history', requireAuth, getLoginHistory);
router.put('/profile', requireAuth, updateProfile);

export default router;
