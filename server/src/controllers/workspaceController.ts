import { Request, Response } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, DbWorkspaceMessage, DbMilestone } from '../config/localDb.js';
import { createNotification } from '../utils/notify.js';

function getMemberAccess(projectId: string, uid: string): {
  allowed: boolean;
  isAdmin: boolean;
  isMuted: boolean;
  adminOnlyChat: boolean;
} {
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) {
    return { allowed: false, isAdmin: false, isMuted: false, adminOnlyChat: false };
  }

  if (project.ownerId === uid) {
    return { allowed: true, isAdmin: true, isMuted: false, adminOnlyChat: Boolean(project.adminOnlyChat) };
  }

  const isAcceptedMember = db.proposals.some(
    (pr) => pr.projectId === projectId && pr.applicantId === uid && pr.status === 'accepted'
  );

  if (!isAcceptedMember) {
    return { allowed: false, isAdmin: false, isMuted: false, adminOnlyChat: false };
  }

  const mutedList = project.mutedMemberIds || [];
  return {
    allowed: true,
    isAdmin: false,
    isMuted: mutedList.includes(uid),
    adminOnlyChat: Boolean(project.adminOnlyChat),
  };
}

export function getWorkspace(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in required.' });
    return;
  }

  const projectId = String(req.params.projectId);
  const access = getMemberAccess(projectId, req.user.uid);
  if (!access.allowed) {
    res.status(403).json({ message: 'Private Team Room: Only approved project team members can enter.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const acceptedProposals = db.proposals.filter(
    (pr) => pr.projectId === projectId && pr.status === 'accepted'
  );
  const mutedList = project.mutedMemberIds || [];

  const team = [
    {
      uid: project.ownerId,
      username: project.ownerUsername,
      name: project.ownerName,
      role: 'Group Admin • Creator',
      isAdmin: true,
      isMuted: false,
    },
    ...acceptedProposals.map((pr) => ({
      uid: pr.applicantId,
      username: pr.applicantUsername,
      name: pr.applicantName,
      role: pr.title,
      isAdmin: false,
      isMuted: mutedList.includes(pr.applicantId),
    })),
  ];

  const messages = db.workspaceMessages.filter((m) => m.projectId === projectId);
  const milestones = db.milestones.filter((ms) => ms.projectId === projectId);

  res.json({
    project,
    access,
    team,
    messages,
    milestones,
  });
}

export function postWorkspaceMessage(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const projectId = String(req.params.projectId);
  const access = getMemberAccess(projectId, req.user.uid);

  if (!access.allowed) {
    res.status(403).json({ message: 'Private Team Room: Outsiders cannot send messages.' });
    return;
  }

  if (!access.isAdmin && access.adminOnlyChat) {
    res.status(403).json({ message: 'Group Admin has enabled Admin-Only messaging.' });
    return;
  }

  if (!access.isAdmin && access.isMuted) {
    res.status(403).json({ message: 'Group Admin has muted your chat permissions in this group.' });
    return;
  }

  const { content } = req.body;
  if (!content || !String(content).trim()) {
    res.status(400).json({ message: 'Message cannot be empty.' });
    return;
  }

  const db = readDb();
  const msg: DbWorkspaceMessage = {
    id: crypto.randomUUID(),
    projectId,
    senderId: req.user.uid,
    senderUsername: req.user.username,
    senderName: req.user.fullName,
    content: String(content).trim(),
    createdAt: new Date().toISOString(),
  };

  db.workspaceMessages.push(msg);
  writeDb(db);
  res.status(201).json({ message: msg });
}

export function updateGroupChatSettings(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const projectId = String(req.params.projectId);
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId);

  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  if (project.ownerId !== req.user.uid) {
    res.status(403).json({ message: 'Only the Group Admin can change chat permissions.' });
    return;
  }

  const { adminOnlyChat, toggleMuteUserId, removeMemberUserId } = req.body;

  if (typeof adminOnlyChat === 'boolean') {
    project.adminOnlyChat = adminOnlyChat;
  }

  if (toggleMuteUserId) {
    const current = project.mutedMemberIds || [];
    if (current.includes(toggleMuteUserId)) {
      project.mutedMemberIds = current.filter((id) => id !== toggleMuteUserId);
    } else {
      project.mutedMemberIds = [...current, toggleMuteUserId];
    }
  }

  if (removeMemberUserId) {
    const prop = db.proposals.find(
      (pr) => pr.projectId === projectId && pr.applicantId === removeMemberUserId && pr.status === 'accepted'
    );
    if (prop) {
      prop.status = 'rejected';
      prop.ownerFeedback = 'Removed from group by Admin.';
    }
    project.mutedMemberIds = (project.mutedMemberIds || []).filter((id) => id !== removeMemberUserId);
  }

  writeDb(db);
  res.json({ success: true });
}

export function addMilestone(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const projectId = String(req.params.projectId);
  if (!getMemberAccess(projectId, req.user.uid).allowed) {
    res.status(403).json({ message: 'Access denied.' });
    return;
  }

  const { title } = req.body;
  if (!title || !String(title).trim()) {
    res.status(400).json({ message: 'Milestone title is required.' });
    return;
  }

  const db = readDb();
  const milestone: DbMilestone = {
    id: crypto.randomUUID(),
    projectId,
    title: String(title).trim(),
    completed: false,
    updatedBy: req.user.username,
    createdAt: new Date().toISOString(),
  };

  db.milestones.push(milestone);
  writeDb(db);
  res.status(201).json({ milestone });
}

export function toggleMilestone(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const projectId = String(req.params.projectId);
  const milestoneId = String(req.params.milestoneId);
  if (!getMemberAccess(projectId, req.user.uid).allowed) {
    res.status(403).json({ message: 'Access denied.' });
    return;
  }

  const db = readDb();
  const ms = db.milestones.find((m) => m.id === milestoneId && m.projectId === projectId);
  if (!ms) {
    res.status(404).json({ message: 'Milestone not found.' });
    return;
  }

  ms.completed = !ms.completed;
  ms.updatedBy = req.user.username;
  writeDb(db);
  res.json({ milestone: ms });
}

export function updateMyProfile(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const {
    fullName,
    bio,
    education,
    qualification,
    statusText,
    location,
    avatarUrl,
    coverUrl,
    skills,
    preferences,
  } = req.body;

  const db = readDb();
  const user = db.users.find((u) => u.uid === req.user!.uid);

  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  if (fullName !== undefined) user.fullName = String(fullName).trim();
  if (bio !== undefined) user.bio = String(bio).trim();
  if (education !== undefined) user.education = String(education).trim();
  if (qualification !== undefined) user.qualification = String(qualification).trim();
  if (statusText !== undefined) {
    const trimmed = String(statusText).trim();
    if (trimmed && trimmed !== user.statusText) {
      user.statusHistory = [
        { text: trimmed, createdAt: new Date().toISOString() },
        ...(user.statusHistory || []),
      ].slice(0, 20);
    }
    user.statusText = trimmed;
  }
  if (location !== undefined) user.location = String(location).trim();
  if (avatarUrl !== undefined) user.avatarUrl = String(avatarUrl).trim();
  if (coverUrl !== undefined) user.coverUrl = String(coverUrl).trim();
  if (Array.isArray(skills)) user.skills = skills;
  if (preferences && typeof preferences === 'object') {
    user.preferences = {
      theme: preferences.theme || user.preferences?.theme || 'dark',
      language: preferences.language || user.preferences?.language || 'English (US)',
      chatColor: preferences.chatColor || user.preferences?.chatColor || 'emerald',
      chatFont: preferences.chatFont || user.preferences?.chatFont || 'sans',
      chatFontSize: preferences.chatFontSize || user.preferences?.chatFontSize || 'base',
      notifications: {
        likes: preferences.notifications?.likes ?? true,
        comments: preferences.notifications?.comments ?? true,
        proposals: preferences.notifications?.proposals ?? true,
        messages: preferences.notifications?.messages ?? true,
      },
    };
  }

  writeDb(db);
  const { passwordHash: _, ...safeUser } = user;
  res.json({ user: safeUser });
}

export function getPublicUserProfile(req: Request, res: Response): void {
  const username = String(req.params.username).toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.username === username);

  if (!user) {
    res.status(404).json({ message: 'User profile not found.' });
    return;
  }

  const allUserProjects = db.projects.filter((p) => p.ownerId === user.uid);
  const submittedProjects = allUserProjects.filter((p) => !p.archived);
  const archivedProjects = allUserProjects.filter((p) => Boolean(p.archived));
  const savedProjects = db.projects.filter((p) => (p.bookmarks || []).includes(user.uid));
  const repostedProjects = db.projects.filter((p) => (p.reposts || []).includes(user.uid));
  const likedProjects = db.projects.filter((p) => (p.likes || []).includes(user.uid));

  const userComments = db.comments
    .filter((c) => c.authorId === user.uid)
    .map((c) => {
      const targetProject = db.projects.find((p) => p.id === c.projectId);
      return {
        ...c,
        projectTitle: targetProject?.title || 'Deleted Project',
        projectSlug: targetProject?.slug || '',
        recipientUsername: targetProject?.ownerUsername || 'unknown',
        recipientName: targetProject?.ownerName || 'Unknown Creator',
      };
    });

  const collaborations = db.proposals
    .filter((pr) => pr.applicantId === user.uid && pr.status === 'accepted')
    .map((pr) => db.projects.find((p) => p.id === pr.projectId))
    .filter(Boolean);

  res.json({
    profile: {
      uid: user.uid,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      bio: user.bio,
      education: user.education || '',
      qualification: user.qualification || '',
      statusText: user.statusText || 'Open to collaborate',
      statusHistory: user.statusHistory || [],
      location: user.location || '',
      avatarUrl: user.avatarUrl || '',
      coverUrl: user.coverUrl || '',
      skills: user.skills,
      preferences: user.preferences || {
        theme: 'dark',
        language: 'English (US)',
        chatColor: 'emerald',
        chatFont: 'sans',
        chatFontSize: 'base',
        notifications: { likes: true, comments: true, proposals: true, messages: true },
      },
      createdAt: user.createdAt,
    },
    submittedProjects,
    archivedProjects,
    savedProjects,
    repostedProjects,
    likedProjects,
    userComments,
    collaborations,
    followers: user.followers || [],
    following: user.following || [],
  });
}

export function toggleFollowUser(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in to follow creators.' });
    return;
  }

  const targetUsername = String(req.params.username).toLowerCase();
  const db = readDb();
  const currentUser = db.users.find((u) => u.uid === req.user!.uid);
  const targetUser = db.users.find((u) => u.username === targetUsername);

  if (!currentUser || !targetUser) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  if (currentUser.uid === targetUser.uid) {
    res.status(400).json({ message: 'You cannot follow yourself.' });
    return;
  }

  const isFollowing = currentUser.following.includes(targetUser.uid);
  if (isFollowing) {
    currentUser.following = currentUser.following.filter((id) => id !== targetUser.uid);
    targetUser.followers = targetUser.followers.filter((id) => id !== currentUser.uid);
  } else {
    currentUser.following.push(targetUser.uid);
    targetUser.followers.push(currentUser.uid);
    createNotification({
      recipientId: targetUser.uid,
      type: 'follow',
      title: 'New Follower',
      message: `@${currentUser.username} started following you`,
      link: `/u/${currentUser.username}`,
    });
  }

  writeDb(db);
  res.json({
    following: !isFollowing,
    followersCount: targetUser.followers.length,
  });
}