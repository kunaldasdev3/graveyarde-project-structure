import { Router } from 'express';
import {
  getWorkspace,
  postWorkspaceMessage,
  updateGroupChatSettings,
  addMilestone,
  toggleMilestone,
  updateMyProfile,
  getPublicUserProfile,
  toggleFollowUser,
} from '../controllers/workspaceController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/users/:username', getPublicUserProfile);
router.patch('/users/me', requireAuth, updateMyProfile);
router.get('/:projectId', requireAuth, getWorkspace);
router.post('/:projectId/messages', requireAuth, postWorkspaceMessage);
router.patch('/:projectId/settings', requireAuth, updateGroupChatSettings);
router.post('/:projectId/milestones', requireAuth, addMilestone);
router.patch('/:projectId/milestones/:milestoneId', requireAuth, toggleMilestone);
router.post('/users/:username/follow', requireAuth, toggleFollowUser);
export default router;