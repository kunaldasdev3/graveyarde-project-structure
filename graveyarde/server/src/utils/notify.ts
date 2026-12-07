import crypto from 'crypto';
import { readDb, writeDb, DbNotification } from '../config/localDb.js';

export function createNotification(params: {
  recipientId: string;
  type: DbNotification['type'];
  title: string;
  message: string;
  link: string;
}): void {
  if (!params.recipientId || params.recipientId === 'system-seed') return;

  const db = readDb();
  const notif: DbNotification = {
    id: crypto.randomUUID(),
    recipientId: params.recipientId,
    type: params.type,
    title: params.title,
    message: params.message,
    link: params.link,
    read: false,
    createdAt: new Date().toISOString(),
  };

  db.notifications.unshift(notif);
  writeDb(db);
}