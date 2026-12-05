import { Request, Response } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, DbWorkspaceMessage, DbMilestone } from '../config/localDb.js';

function isAuthorizedMember(projectId: string, uid: string): { allowed: boolean; isOwner: boolean } {
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return { allowed: false, isOwner: false };
  if (project.ownerId === uid) return { allowed: true, isOwner: true };

  const accepted = db.proposals.some(
    (pr) => pr.projectId === projectId && pr.applicantId === uid && pr.status === 'accepted'
  );
  return { allowed: accepted, isOwner: false };
}

export function getWorkspace(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const { projectId } = req.params;
  const access = isAuthorizedMember(projectId, req.user.uid);
  if (!access.allowed) {
    res.status(403).json({ message: 'Access denied. Only approved team members can enter this workspace.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId);
  const acceptedProposals = db.proposals.filter(
    (pr) => pr.projectId === projectId && pr.status === 'accepted'
  );
  const messages = db.workspaceMessages.filter((m) => m.projectId === projectId);
  const milestones = db.milestones.filter((ms) => ms.projectId === projectId);

  res.json({
    project,
    team: [
      { uid: project?.ownerId, username: project?.ownerUsername, name: project?.ownerName, role: 'Creator / Lead' },
      ...acceptedProposals.map((pr) => ({
        uid: pr.applicantId,
        username: pr.applicantUsername,
        name: pr.applicantName,
        role: pr.title,
      })),
    ],
    messages,
    milestones,
  });
}

export function postWorkspaceMessage(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const { projectId } = req.params;
  if (!isAuthorizedMember(projectId, req.user.uid).allowed) {
    res.status(403).json({ message: 'Access denied.' });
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

export function addMilestone(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const { projectId } = req.params;
  if (!isAuthorizedMember(projectId, req.user.uid).allowed) {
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

  const { projectId, milestoneId } = req.params;
  if (!isAuthorizedMember(projectId, req.user.uid).allowed) {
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

export function getPublicUserProfile(req: Request, res: Response): void {
  const username = String(req.params.username).toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.username === username);

  if (!user) {
    res.status(404).json({ message: 'User profile not found.' });
    return;
  }

  const submittedProjects = db.projects.filter((p) => p.ownerId === user.uid);
  const collaborations = db.proposals
    .filter((pr) => pr.applicantId === user.uid && pr.status === 'accepted')
    .map((pr) => db.projects.find((p) => p.id === pr.projectId))
    .filter(Boolean);

  res.json({
    profile: {
      uid: user.uid,
      username: user.username,
      fullName: user.fullName,
      bio: user.bio,
      skills: user.skills,
      createdAt: user.createdAt,
    },
    submittedProjects,
    collaborations,
  });
}