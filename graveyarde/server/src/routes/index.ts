import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import projectRoutes from './projects.routes.js';
import workspaceRoutes from './workspace.routes.js';
import notificationRoutes from './notifications.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/workspace', workspaceRoutes);
router.use('/notifications', notificationRoutes);

export default router;