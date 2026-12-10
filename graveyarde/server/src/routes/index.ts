import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import projectRoutes from './projects.routes.js';
import workspaceRoutes from './workspace.routes.js';
import notificationRoutes from './notifications.routes.js';
import chatRoutes from './chat.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/workspace', workspaceRoutes);
router.use('/notifications', notificationRoutes);
router.use('/chat', chatRoutes);

export default router;