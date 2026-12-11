import { Router } from 'express';
import {
  listMyChatRooms,
  createChatRoom,
  joinRoomByInviteCode,
  getRoomMessages,
  sendEncryptedMessage,
  deleteChatMessage,
  manageChatRoomAdmin,
} from '../controllers/chatController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/rooms', requireAuth, listMyChatRooms);
router.post('/rooms', requireAuth, createChatRoom);
router.post('/rooms/join', requireAuth, joinRoomByInviteCode);
router.get('/rooms/:roomId/messages', requireAuth, getRoomMessages);
router.post('/rooms/:roomId/messages', requireAuth, sendEncryptedMessage);
router.delete('/messages/:messageId', requireAuth, deleteChatMessage);
router.patch('/rooms/:roomId/admin', requireAuth, manageChatRoomAdmin);

export default router;