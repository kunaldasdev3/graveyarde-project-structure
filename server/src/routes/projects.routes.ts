import { Router } from 'express';
import {
  listProjects,
  getProjectBySlug,
  createProject,
  toggleLikeProject,
  toggleRepostProject,
  toggleBookmarkProject,
  addComment,
  submitProposal,
  getDashboardData,
  updateProposalStatus,
  markProjectResurrected,
  deleteProject,
  deleteComment,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', listProjects);
router.get('/dashboard/me', requireAuth, getDashboardData);
router.get('/:slug', getProjectBySlug);
router.post('/', requireAuth, createProject);
router.post('/:id/like', requireAuth, toggleLikeProject);
router.post('/:id/repost', requireAuth, toggleRepostProject);
router.post('/:id/bookmark', requireAuth, toggleBookmarkProject);
router.post('/:id/comments', requireAuth, addComment);
router.post('/:id/proposals', requireAuth, submitProposal);
router.patch('/proposals/:proposalId', requireAuth, updateProposalStatus);
router.patch('/:id/resurrect', requireAuth, markProjectResurrected);
router.delete('/:id', requireAuth, deleteProject);
router.delete('/:id/comments/:commentId', requireAuth, deleteComment);
export default router;