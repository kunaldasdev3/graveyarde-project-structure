import { Router } from 'express';
import {
  listMyChatRooms,
  createChatRoom,
  joinRoomByInviteCode,
  getRoomMessages,
  sendEncryptedMessage,
  editChatMessage,
  deleteChatMessage,
  clearRoomForMe,
  leaveGroupRoom,
  manageChatRoomAdmin,
} from '../controllers/chatController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/rooms', requireAuth, listMyChatRooms);
router.post('/rooms', requireAuth, createChatRoom);
router.post('/rooms/join', requireAuth, joinRoomByInviteCode);
router.get('/rooms/:roomId/messages', requireAuth, getRoomMessages);
router.post('/rooms/:roomId/messages', requireAuth, sendEncryptedMessage);
router.post('/rooms/:roomId/clear', requireAuth, clearRoomForMe);
router.post('/rooms/:roomId/leave', requireAuth, leaveGroupRoom);
router.patch('/messages/:messageId', requireAuth, editChatMessage);
router.delete('/messages/:messageId', requireAuth, deleteChatMessage);
router.patch('/rooms/:roomId/admin', requireAuth, manageChatRoomAdmin);

export default router;