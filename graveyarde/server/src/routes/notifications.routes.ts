import { Router, Request, Response } from 'express';
import { readDb, writeDb } from '../config/localDb.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', requireAuth, (req: Request, res: Response) => {
  const db = readDb();
  const mine = db.notifications.filter((n) => n.recipientId === req.user!.uid);
  const unreadCount = mine.filter((n) => !n.read).length;
  res.json({ notifications: mine, unreadCount });
});

router.patch('/read-all', requireAuth, (req: Request, res: Response) => {
  const db = readDb();
  db.notifications.forEach((n) => {
    if (n.recipientId === req.user!.uid) {
      n.read = true;
    }
  });
  writeDb(db);
  res.json({ success: true });
});

export default router;