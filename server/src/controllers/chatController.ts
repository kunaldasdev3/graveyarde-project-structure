import { Request, Response } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, DbChatRoom, DbChatMessage } from '../config/localDb.js';

function seedPublicLobby(): void {
  const db = readDb();
  if (db.chatRooms.some((r) => r.id === 'public-global-lobby')) return;

  db.chatRooms.unshift({
    id: 'public-global-lobby',
    type: 'public_group',
    name: 'GRAVEYARDE Innovators Lounge (Public)',
    description: 'Open community chat for pitching ideas, science practicals, funding, and finding teammates.',
    adminId: 'system-seed',
    memberIds: [],
    mutedMemberIds: [],
    adminOnlySend: false,
    inviteCode: 'BUILDERS2026',
    e2eeRoomKey: crypto.randomBytes(32).toString('base64'),
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
}

export function listMyChatRooms(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in required.' });
    return;
  }

  seedPublicLobby();
  const db = readDb();
  const uid = req.user.uid;
  const currentUser = db.users.find((u) => u.uid === uid);

  const rooms = db.chatRooms.filter(
    (r) => r.type === 'public_group' || r.memberIds.includes(uid) || r.adminId === uid
  );

  const connectedIds = new Set<string>([
    ...(currentUser?.followers || []),
    ...(currentUser?.following || []),
  ]);

  const allOtherUsers = db.users
    .filter((u) => u.uid !== uid)
    .map((u) => ({
      uid: u.uid,
      username: u.username,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl || '',
      statusText: u.statusText || 'Available',
      isFollowerOrFollowing: connectedIds.has(u.uid),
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

  // 1. Direct 1-on-1 Chat (opened when clicking any follower/following/user)
  if (type === 'direct') {
    if (!targetUserId) {
      res.status(400).json({ message: 'Target user is required.' });
      return;
    }
    const existing = db.chatRooms.find(
      (r) =>
        r.type === 'direct' &&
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

  // Group Creation (Public or Private Team)
  const rawNames: string[] = Array.isArray(initialMemberUsernames) ? initialMemberUsernames : [];
  const resolvedMemberIds = new Set<string>([creatorId]);

  for (const uname of rawNames) {
    const clean = String(uname).trim().replace(/^@/, '').toLowerCase();
    const found = db.users.find((u) => u.username === clean);
    if (found) {
      resolvedMemberIds.add(found.uid);
    }
  }

  if (type === 'private_team') {
    if (!name || !String(name).trim()) {
      res.status(400).json({ message: 'Private team group name is required.' });
      return;
    }
    if (resolvedMemberIds.size < 3 || resolvedMemberIds.size > 5) {
      res.status(400).json({
        message:
          'Private Project Groups require 3 to 5 initial members (including you) at creation. Once created, you can add unlimited members.',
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
    res.status(404).json({ message: 'Invalid invite link or code.' });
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
    res.status(403).json({ message: 'E2EE Private Room: Access denied to non-members.' });
    return;
  }

  // Mark messages sent by others as 'read' when opened by recipient
  let updated = false;
  db.chatMessages.forEach((m) => {
    if (m.roomId === room.id && m.senderId !== uid) {
      if (!m.readBy) m.readBy = [];
      if (!m.readBy.includes(uid)) {
        m.readBy.push(uid);
        m.deliveryStatus = 'read';
        updated = true;
      }
    }
  });
  if (updated) writeDb(db);

  const messages = db.chatMessages.filter((m) => m.roomId === room.id);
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

  // For direct chats, resolve the other participant's name & avatar dynamically
  let displayRoom = { ...room };
  if (room.type === 'direct') {
    const otherId = room.memberIds.find((id) => id !== uid);
    const otherUser = db.users.find((u) => u.uid === otherId);
    if (otherUser) {
      displayRoom.name = otherUser.fullName;
      displayRoom.description = `@${otherUser.username}`;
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

  const { ciphertext, iv, integrityHash } = req.body;
  if (!ciphertext || !iv || !integrityHash) {
    res.status(400).json({ message: 'E2EE ciphertext, IV, and SHA-256 integrity hash are required.' });
    return;
  }

  if (room.type === 'public_group' && !room.memberIds.includes(uid)) {
    room.memberIds.push(uid);
  }

  const msg: DbChatMessage = {
    id: crypto.randomUUID(),
    roomId: room.id,
    senderId: uid,
    senderUsername: req.user.username,
    senderName: req.user.fullName,
    ciphertext: String(ciphertext),
    iv: String(iv),
    integrityHash: String(integrityHash),
    deliveryStatus: 'delivered',
    readBy: [uid],
    deleted: false,
    createdAt: new Date().toISOString(),
  };

  db.chatMessages.push(msg);
  writeDb(db);
  res.status(201).json({ message: msg });
}

export function deleteChatMessage(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const msg = db.chatMessages.find((m) => m.id === req.params.messageId);
  if (!msg) {
    res.status(404).json({ message: 'Message not found.' });
    return;
  }

  const room = db.chatRooms.find((r) => r.id === msg.roomId);
  if (msg.senderId !== req.user.uid && room?.adminId !== req.user.uid) {
    res.status(403).json({ message: 'You can only delete your own messages.' });
    return;
  }

  msg.deleted = true;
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