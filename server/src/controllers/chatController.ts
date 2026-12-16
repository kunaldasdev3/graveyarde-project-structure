import { Request, Response } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, DbChatRoom, DbChatMessage } from '../config/localDb.js';

function ensureDefaultsForUser(uid: string): void {
  const db = readDb();
  let changed = false;

  if (!db.chatRooms.some((r) => r.id === 'public-global-lobby')) {
    db.chatRooms.unshift({
      id: 'public-global-lobby',
      type: 'public_group',
      name: 'GRAVEYARDE Innovators Lounge',
      description: 'Open community chat for pitching ideas, science practicals, funding, and finding teammates.',
      adminId: 'system-seed',
      memberIds: [],
      mutedMemberIds: [],
      adminOnlySend: false,
      inviteCode: 'BUILDERS2026',
      e2eeRoomKey: crypto.randomBytes(32).toString('base64'),
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }

  // Ensure WhatsApp-style "You (Self Chat)" exists for this user
  const selfRoomId = `self-${uid}`;
  const me = db.users.find((u) => u.uid === uid);
  if (me && !db.chatRooms.some((r) => r.id === selfRoomId)) {
    db.chatRooms.unshift({
      id: selfRoomId,
      type: 'direct',
      name: `${me.fullName} (You)`,
      description: 'Message yourself • Save notes, docs & links',
      adminId: uid,
      memberIds: [uid],
      mutedMemberIds: [],
      adminOnlySend: false,
      inviteCode: `SELF-${uid.slice(0, 6).toUpperCase()}`,
      e2eeRoomKey: crypto.randomBytes(32).toString('base64'),
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }

  if (changed) writeDb(db);
}

export function listMyChatRooms(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in required.' });
    return;
  }

  const uid = req.user.uid;
  ensureDefaultsForUser(uid);

  const db = readDb();
  const rooms = db.chatRooms
    .filter((r) => r.type === 'public_group' || r.memberIds.includes(uid) || r.adminId === uid)
    .map((r) => {
      // Count messages in this room not sent by me and not yet in readBy
      const unreadCount = db.chatMessages.filter(
        (m: any) =>
          m.roomId === r.id &&
          m.senderId !== uid &&
          !m.deleted &&
          !(m.hiddenFor || []).includes(uid) &&
          !(m.readBy || []).includes(uid)
      ).length;

      if (r.id === `self-${uid}`) {
        const me = db.users.find((u) => u.uid === uid);
        return {
          ...r,
          unreadCount: 0,
          isSelfChat: true,
          name: `${me?.fullName || req.user!.fullName} (You)`,
          description: 'Message yourself • Save notes, docs & links',
          otherAvatar: me?.avatarUrl || '',
        };
      }
      if (r.type === 'direct') {
        const otherId = r.memberIds.find((id) => id !== uid);
        const otherUser = db.users.find((u) => u.uid === otherId);
        if (otherUser) {
          return {
            ...r,
            unreadCount,
            name: otherUser.fullName,
            description: `@${otherUser.username}`,
            otherAvatar: otherUser.avatarUrl || '',
          };
        }
      }
      return { ...r, unreadCount };
    });

  rooms.sort((a: any, b: any) => (a.isSelfChat ? -1 : b.isSelfChat ? 1 : 0));

  const allOtherUsers = db.users
    .filter((u) => u.uid !== uid)
    .map((u) => ({
      uid: u.uid,
      username: u.username,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl || '',
      statusText: u.statusText || 'Available',
    }));

  res.json({ rooms, users: allOtherUsers });
}

export function createChatRoom(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const { type, name, description, initialMemberUsernames, targetUserId } = req.body;
  const db = readDb();
  const creatorId = req.user.uid;

  if (type === 'direct') {
    if (!targetUserId) {
      res.status(400).json({ message: 'Target user is required.' });
      return;
    }

    if (targetUserId === creatorId) {
      ensureDefaultsForUser(creatorId);
      const selfRoom = readDb().chatRooms.find((r) => r.id === `self-${creatorId}`);
      res.json({ room: selfRoom });
      return;
    }

    const existing = db.chatRooms.find(
      (r) =>
        r.type === 'direct' &&
        r.memberIds.length === 2 &&
        r.memberIds.includes(creatorId) &&
        r.memberIds.includes(targetUserId)
    );
    if (existing) {
      res.json({ room: existing });
      return;
    }

    const targetUser = db.users.find((u) => u.uid === targetUserId);
    if (!targetUser) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    const room: DbChatRoom = {
      id: crypto.randomUUID(),
      type: 'direct',
      name: targetUser.fullName,
      description: `@${targetUser.username}`,
      adminId: creatorId,
      memberIds: [creatorId, targetUserId],
      mutedMemberIds: [],
      adminOnlySend: false,
      inviteCode: crypto.randomBytes(4).toString('hex').toUpperCase(),
      e2eeRoomKey: crypto.randomBytes(32).toString('base64'),
      createdAt: new Date().toISOString(),
    };

    db.chatRooms.unshift(room);
    writeDb(db);
    res.status(201).json({ room });
    return;
  }

  const rawNames: string[] = Array.isArray(initialMemberUsernames) ? initialMemberUsernames : [];
  const resolvedMemberIds = new Set<string>([creatorId]);

  for (const uname of rawNames) {
    const clean = String(uname).trim().replace(/^@/, '').toLowerCase();
    const found = db.users.find((u) => u.username === clean);
    if (found) resolvedMemberIds.add(found.uid);
  }

  if (type === 'private_team') {
    if (!name || !String(name).trim()) {
      res.status(400).json({ message: 'Private team group name is required.' });
      return;
    }
    if (resolvedMemberIds.size < 3 || resolvedMemberIds.size > 5) {
      res.status(400).json({
        message: 'Private Project Groups require 3 to 5 initial members (including you) at creation.',
      });
      return;
    }
  }

  if (type === 'public_group' && (!name || !String(name).trim())) {
    res.status(400).json({ message: 'Public group name is required.' });
    return;
  }

  const newRoom: DbChatRoom = {
    id: crypto.randomUUID(),
    type: type === 'private_team' ? 'private_team' : 'public_group',
    name: String(name).trim(),
    description: description ? String(description).trim() : '',
    adminId: creatorId,
    memberIds: Array.from(resolvedMemberIds),
    mutedMemberIds: [],
    adminOnlySend: false,
    inviteCode: crypto.randomBytes(4).toString('hex').toUpperCase(),
    e2eeRoomKey: crypto.randomBytes(32).toString('base64'),
    createdAt: new Date().toISOString(),
  };

  db.chatRooms.unshift(newRoom);
  writeDb(db);
  res.status(201).json({ room: newRoom });
}

export function joinRoomByInviteCode(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const code = String(req.body.inviteCode || '').trim().toUpperCase();
  const db = readDb();
  const room = db.chatRooms.find((r) => r.inviteCode === code);

  if (!room) {
    res.status(404).json({ message: 'Invalid invite code.' });
    return;
  }

  if (!room.memberIds.includes(req.user.uid)) {
    room.memberIds.push(req.user.uid);
    writeDb(db);
  }

  res.json({ room });
}

export function getRoomMessages(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const room = db.chatRooms.find((r) => r.id === req.params.roomId);
  if (!room) {
    res.status(404).json({ message: 'Chat room not found.' });
    return;
  }

  const uid = req.user.uid;
  if (room.type !== 'public_group' && !room.memberIds.includes(uid) && room.adminId !== uid) {
    res.status(403).json({ message: 'Private Room: Access denied to non-members.' });
    return;
  }

  let updated = false;
  db.chatMessages.forEach((m) => {
    if (m.roomId === room.id && (m.senderId !== uid || room.id === `self-${uid}`)) {
      if (!m.readBy) m.readBy = [];
      if (!m.readBy.includes(uid) || room.id === `self-${uid}`) {
        if (!m.readBy.includes(uid)) m.readBy.push(uid);
        m.deliveryStatus = 'read';
        updated = true;
      }
    }
  });
  if (updated) writeDb(db);

  const messages = db.chatMessages.filter(
    (m: any) => m.roomId === room.id && !(m.hiddenFor || []).includes(uid)
  );

  const members = db.users
    .filter((u) => room.memberIds.includes(u.uid))
    .map((u) => ({
      uid: u.uid,
      username: u.username,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl || '',
      isAdmin: room.adminId === u.uid,
      isMuted: room.mutedMemberIds.includes(u.uid),
    }));

  let displayRoom: any = { ...room };
  if (room.id === `self-${uid}`) {
    const me = db.users.find((u) => u.uid === uid);
    displayRoom.isSelfChat = true;
    displayRoom.name = `${me?.fullName || req.user.fullName} (You)`;
    displayRoom.description = 'Message yourself • Save notes, docs & links';
    displayRoom.otherAvatar = me?.avatarUrl || '';
  } else if (room.type === 'direct') {
    const otherId = room.memberIds.find((id) => id !== uid);
    const otherUser = db.users.find((u) => u.uid === otherId);
    if (otherUser) {
      displayRoom.name = otherUser.fullName;
      displayRoom.description = `@${otherUser.username}`;
      displayRoom.otherAvatar = otherUser.avatarUrl || '';
    }
  }

  res.json({ room: displayRoom, messages, members });
}

export function sendEncryptedMessage(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const room = db.chatRooms.find((r) => r.id === req.params.roomId);
  if (!room) {
    res.status(404).json({ message: 'Chat room not found.' });
    return;
  }

  const uid = req.user.uid;
  const isAdmin = room.adminId === uid;

  if (room.type !== 'public_group' && !room.memberIds.includes(uid) && !isAdmin) {
    res.status(403).json({ message: 'Private Group: Only invited members can chat.' });
    return;
  }

  if (!isAdmin && room.adminOnlySend) {
    res.status(403).json({ message: 'Group Admin has enabled Admin-Only messaging.' });
    return;
  }

  if (!isAdmin && room.mutedMemberIds.includes(uid)) {
    res.status(403).json({ message: 'You have been muted by the Group Admin.' });
    return;
  }

  const { ciphertext, iv, integrityHash, replyTo, attachmentMeta, isSystemEvent } = req.body;
  if (!ciphertext || !iv || !integrityHash) {
    res.status(400).json({ message: 'E2EE payload required.' });
    return;
  }

  if (room.type === 'public_group' && !room.memberIds.includes(uid)) {
    room.memberIds.push(uid);
  }

  const msg: DbChatMessage & {
    replyTo?: any;
    attachmentMeta?: any;
    isSystemEvent?: boolean;
    edited?: boolean;
    hiddenFor?: string[];
  } = {
    id: crypto.randomUUID(),
    roomId: room.id,
    senderId: uid,
    senderUsername: req.user.username,
    senderName: req.user.fullName,
    ciphertext: String(ciphertext),
    iv: String(iv),
    integrityHash: String(integrityHash),
    deliveryStatus: room.id === `self-${uid}` ? 'read' : 'delivered',
    readBy: [uid],
    deleted: false,
    edited: false,
    hiddenFor: [],
    replyTo: replyTo || undefined,
    attachmentMeta: attachmentMeta || undefined,
    isSystemEvent: Boolean(isSystemEvent),
    createdAt: new Date().toISOString(),
  };

  db.chatMessages.push(msg as DbChatMessage);
  writeDb(db);
  res.status(201).json({ message: msg });
}

export function editChatMessage(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const msg: any = db.chatMessages.find((m) => m.id === req.params.messageId);
  if (!msg) {
    res.status(404).json({ message: 'Message not found.' });
    return;
  }

  if (msg.senderId !== req.user.uid) {
    res.status(403).json({ message: 'You can only edit your own messages.' });
    return;
  }

  const { ciphertext, iv, integrityHash } = req.body;
  msg.ciphertext = String(ciphertext);
  msg.iv = String(iv);
  msg.integrityHash = String(integrityHash);
  msg.edited = true;
  writeDb(db);
  res.json({ success: true });
}

export function deleteChatMessage(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const mode = String(req.query.mode || 'everyone');
  const db = readDb();
  const msg: any = db.chatMessages.find((m) => m.id === req.params.messageId);
  if (!msg) {
    res.status(404).json({ message: 'Message not found.' });
    return;
  }

  if (mode === 'me') {
    if (!msg.hiddenFor) msg.hiddenFor = [];
    if (!msg.hiddenFor.includes(req.user.uid)) {
      msg.hiddenFor.push(req.user.uid);
    }
    writeDb(db);
    res.json({ success: true });
    return;
  }

  const room = db.chatRooms.find((r) => r.id === msg.roomId);
  if (msg.senderId !== req.user.uid && room?.adminId !== req.user.uid) {
    res.status(403).json({ message: 'Not authorized to delete for everyone.' });
    return;
  }

  msg.deleted = true;
  writeDb(db);
  res.json({ success: true });
}

export function clearRoomForMe(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const uid = req.user.uid;
  db.chatMessages.forEach((m: any) => {
    if (m.roomId === req.params.roomId) {
      if (!m.hiddenFor) m.hiddenFor = [];
      if (!m.hiddenFor.includes(uid)) {
        m.hiddenFor.push(uid);
      }
    }
  });
  writeDb(db);
  res.json({ success: true });
}

export function leaveGroupRoom(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const room = db.chatRooms.find((r) => r.id === req.params.roomId);
  if (!room) {
    res.status(404).json({ message: 'Group not found.' });
    return;
  }

  const uid = req.user.uid;
  room.memberIds = room.memberIds.filter((id) => id !== uid);
  room.mutedMemberIds = room.mutedMemberIds.filter((id) => id !== uid);

  if (room.adminId === uid && room.memberIds.length > 0) {
    room.adminId = room.memberIds[0];
  }

  writeDb(db);
  res.json({ success: true });
}

export function manageChatRoomAdmin(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const room = db.chatRooms.find((r) => r.id === req.params.roomId);
  if (!room) {
    res.status(404).json({ message: 'Chat room not found.' });
    return;
  }

  if (room.adminId !== req.user.uid) {
    res.status(403).json({ message: 'Only the Group Admin can manage members or chat settings.' });
    return;
  }

  const { addUsername, toggleMuteUserId, removeUserId, adminOnlySend } = req.body;

  if (typeof adminOnlySend === 'boolean') {
    room.adminOnlySend = adminOnlySend;
  }

  if (addUsername) {
    const clean = String(addUsername).trim().replace(/^@/, '').toLowerCase();
    const userToAdd = db.users.find((u) => u.username === clean);
    if (!userToAdd) {
      res.status(404).json({ message: `User @${clean} not found.` });
      return;
    }
    if (!room.memberIds.includes(userToAdd.uid)) {
      room.memberIds.push(userToAdd.uid);
    }
  }

  if (toggleMuteUserId) {
    if (room.mutedMemberIds.includes(toggleMuteUserId)) {
      room.mutedMemberIds = room.mutedMemberIds.filter((id) => id !== toggleMuteUserId);
    } else {
      room.mutedMemberIds.push(toggleMuteUserId);
    }
  }

  if (removeUserId && removeUserId !== room.adminId) {
    room.memberIds = room.memberIds.filter((id) => id !== removeUserId);
    room.mutedMemberIds = room.mutedMemberIds.filter((id) => id !== removeUserId);
  }

  writeDb(db);
  res.json({ room });
}