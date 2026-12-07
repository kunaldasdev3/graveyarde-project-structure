import { Router } from 'express';
import {
  listProjects,
  getProjectBySlug,
  createProject,
  toggleLikeProject,
  addComment,
  submitProposal,
  getDashboardData,
  updateProposalStatus,
  markProjectResurrected,
  deleteProject,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/requireAuth.js';


const router = Router();

router.get('/', listProjects);
router.get('/dashboard/me', requireAuth, getDashboardData);
router.get('/:slug', getProjectBySlug);
router.post('/', requireAuth, createProject);
router.post('/:id/like', requireAuth, toggleLikeProject);
router.post('/:id/comments', requireAuth, addComment);
router.post('/:id/proposals', requireAuth, submitProposal);
router.post('/:id/bookmark', requireAuth, toggleLikeProject);
router.patch('/proposals/:proposalId', requireAuth, updateProposalStatus);
router.patch('/:id/resurrect', requireAuth, markProjectResurrected);
router.delete('/:id', requireAuth, deleteProject);

export default router;