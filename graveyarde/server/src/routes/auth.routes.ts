import { Router } from 'express';
import { registerUser, loginUser, logoutSession, getMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', requireAuth, logoutSession);
router.get('/me', requireAuth, getMe);

export default router;