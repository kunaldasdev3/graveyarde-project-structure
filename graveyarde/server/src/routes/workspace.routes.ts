import { Router } from 'express';
import {
  getWorkspace,
  postWorkspaceMessage,
  addMilestone,
  toggleMilestone,
  getPublicUserProfile,
} from '../controllers/workspaceController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/users/:username', getPublicUserProfile);
router.get('/:projectId', requireAuth, getWorkspace);
router.post('/:projectId/messages', requireAuth, postWorkspaceMessage);
router.post('/:projectId/milestones', requireAuth, addMilestone);
router.patch('/:projectId/milestones/:milestoneId', requireAuth, toggleMilestone);

export default router;