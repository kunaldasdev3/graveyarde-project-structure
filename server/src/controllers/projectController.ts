import { Request, Response } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, DbProject, DbProposal, DbComment } from '../config/localDb.js';
import { createNotification } from '../utils/notify.js';

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') +
    '-' +
    crypto.randomBytes(2).toString('hex')
  );
}

function seedIfEmpty(): void {
  const db = readDb();
  if (db.projects.length > 0) return;

  const now = new Date().toISOString();
  db.projects = [
    {
      id: 'proj-seed-1',
      slug: 'chronos-vr-time-loop-rpg',
      ownerId: 'system-seed',
      ownerUsername: 'arjun_dev',
      ownerName: 'Arjun Mehta',
      title: 'Chronos: Echoes of Mumbai (Sci-Fi Action RPG Concept)',
      shortDescription:
        'An open-world sci-fi game concept set in 2099 Mumbai where players rewind 30-second combat loops. Looking for Unity devs & 3D artists.',
      detailedDescription:
        'I wrote the full game design document, combat mechanics, and narrative script for a time-loop action RPG set in futuristic Mumbai. I have zero 3D modeling or Unity C# experience, so I am posting the concept here to build a passionate indie team from scratch.',
      category: 'Game Development',
      tags: ['Unity', 'Sci-Fi', 'Game Design', 'Indie Game', '3D'],
      entryType: 'project',
      seekingFunding: true,
      status: 'never_started',
      abandonmentReasons: ['Lack of expertise', 'No team'],
      abandonmentStory:
        'Completed the 40-page Game Design Document and storyboards, but lacked technical game dev teammates to build the playable prototype.',
      problemSolved: 'Brings authentic Indian cyberpunk world-building into tactical time-loop RPG combat.',
      originalObjective: 'Build a playable 15-minute vertical slice demo for Steam Next Fest.',
      technologies: ['Unity', 'C#', 'Blender'],
      openToResurrection: true,
      openToCollaboration: true,
      neededRoles: ['Unity C# Developer', '3D Environment Artist', 'Sound Designer'],
      likes: ['u1', 'u2', 'u3'],
      bookmarks: ['u1'],
      reposts: [],
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'proj-seed-2',
      slug: 'bio-polymer-water-filter-lab',
      ownerId: 'system-seed',
      ownerUsername: 'dr_kavita_lab',
      ownerName: 'Dr. Kavita Nair',
      title: 'Moringa-Silica Low-Cost Heavy Metal Water Filter (Science Practical)',
      shortDescription:
        'Lab-tested bio-adsorbent water cartridge removing 94% lead & arsenic using agricultural waste. Seeking industrial design & seed funding.',
      detailedDescription:
        'Developed during our environmental chemistry practicals. The prototype cartridge works in bench-top filtration tests, but we need mechanical engineers to mold a durable household housing and grant/seed partners to scale field testing.',
      category: 'Science & BioTech Practicals',
      tags: ['Chemistry', 'CleanWater', 'Hardware', 'Sustainability', 'GrantReady'],
      entryType: 'project',
      seekingFunding: true,
      status: 'unfinished',
      abandonmentReasons: ['Lack of funding', 'No team'],
      abandonmentStory:
        'Lab spectroscopy confirmed heavy-metal binding efficiency, but lab grant expired before productizing the filter casing.',
      problemSolved: 'Affordable rural water purification without electricity.',
      originalObjective: 'Produce 200 field-trial units for rural schools.',
      technologies: ['Bio-Adsorption', 'CAD Prototyping', 'Spectroscopy'],
      openToResurrection: true,
      openToCollaboration: true,
      neededRoles: ['CAD Product Designer', 'Seed Funding Partner', 'Field Ops'],
      likes: ['u1', 'u2', 'u3', 'u4'],
      bookmarks: [],
      reposts: [],
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'proj-seed-3',
      slug: 'kirana-pulse-hyperlocal-inventory',
      ownerId: 'system-seed',
      ownerUsername: 'neha_builds',
      ownerName: 'Neha Sharma',
      title: 'KiranaPulse — Voice-First Inventory SaaS (Paused MVP)',
      shortDescription:
        'Built 70% of a Hindi/Marathi voice-enabled billing & stock tracker for local grocery stores before running out of runway.',
      detailedDescription:
        'KiranaPulse lets neighborhood shopkeepers speak items into their phone to update stock and print GST bills. The React Native frontend and Node API work, but speech-to-text accuracy needed fine-tuning.',
      category: 'SaaS & FinTech',
      tags: ['React Native', 'Node.js', 'Voice AI', 'RetailTech'],
      entryType: 'repo',
      seekingFunding: true,
      status: 'abandoned',
      abandonmentReasons: ['Lack of funding', 'Business challenges'],
      abandonmentStory:
        'Piloted with 12 shops in Thane & Mumbai. Users loved the idea, but cloud voice API costs exceeded our bootstrap budget.',
      problemSolved: 'Eliminates manual barcode scanning for small Indian retail stores.',
      originalObjective: 'Onboard 500 local stores with offline-first voice billing.',
      technologies: ['React Native', 'TypeScript', 'Node.js', 'Whisper API'],
      repositoryUrl: 'https://github.com/example/kiranapulse-archive',
      openToResurrection: true,
      openToCollaboration: true,
      neededRoles: ['AI/ML Speech Engineer', 'Growth Co-Founder'],
      likes: ['u1', 'u2', 'u3', 'u4', 'u5'],
      bookmarks: ['u2'],
      reposts: [],
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];
  writeDb(db);
}

export function listProjects(req: Request, res: Response): void {
  seedIfEmpty();
  const db = readDb();
  const { q, status, category } = req.query;

  let results = db.projects.filter((p) => !p.archived);
  let matchedUsers: any[] = [];

  if (q && typeof q === 'string' && q.trim()) {
    const term = q.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term)) ||
        p.ownerUsername.toLowerCase().includes(term) ||
        (p.repositoryUrl && p.repositoryUrl.toLowerCase().includes(term))
    );

    matchedUsers = db.users
      .filter(
        (u) =>
          u.username.toLowerCase().includes(term) ||
          u.fullName.toLowerCase().includes(term) ||
          u.skills.some((s) => s.toLowerCase().includes(term))
      )
      .map((u) => ({
        uid: u.uid,
        username: u.username,
        fullName: u.fullName,
        avatarUrl: u.avatarUrl || '',
        bio: u.bio,
        skills: u.skills,
      }));
  }

  if (status && typeof status === 'string' && status !== 'all') {
    results = results.filter((p) => p.status === status);
  }

  if (category && typeof category === 'string' && category !== 'all') {
    results = results.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ projects: results, matchedUsers });
}

export function getProjectBySlug(req: Request, res: Response): void {
  seedIfEmpty();
  const db = readDb();
  const project = db.projects.find((p) => p.slug === req.params.slug || p.id === req.params.slug);

  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const comments = db.comments.filter((c) => c.projectId === project.id);
  const proposals = db.proposals.filter((pr) => pr.projectId === project.id);

  res.json({ project, comments, proposals });
}

export function createProject(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const {
    title,
    shortDescription,
    detailedDescription,
    category,
    tags,
    entryType,
    mediaUrl,
    mediaKind,
    seekingFunding,
    status,
    abandonmentReasons,
    abandonmentStory,
    problemSolved,
    originalObjective,
    technologies,
    repositoryUrl,
    demoUrl,
    openToResurrection,
    openToCollaboration,
    neededRoles,
  } = req.body;

  if (!title || !shortDescription || !category) {
    res.status(400).json({ message: 'Title, short description, and field/category are required.' });
    return;
  }

  const db = readDb();
  const now = new Date().toISOString();

  const newProject: DbProject = {
    id: crypto.randomUUID(),
    slug: slugify(String(title)),
    ownerId: req.user.uid,
    ownerUsername: req.user.username,
    ownerName: req.user.fullName,
    title: String(title).trim(),
    shortDescription: String(shortDescription).trim(),
    detailedDescription: detailedDescription ? String(detailedDescription).trim() : String(shortDescription).trim(),
    category: String(category).trim(),
    tags: Array.isArray(tags) ? tags : [],
    entryType: entryType || (repositoryUrl ? 'repo' : 'project'),
    mediaUrl: mediaUrl ? String(mediaUrl).trim() : undefined,
    mediaKind: mediaKind || undefined,
    seekingFunding: Boolean(seekingFunding),
    status: status || 'never_started',
    abandonmentReasons: Array.isArray(abandonmentReasons) ? abandonmentReasons : [],
    abandonmentStory: abandonmentStory ? String(abandonmentStory).trim() : '',
    problemSolved: problemSolved ? String(problemSolved).trim() : '',
    originalObjective: originalObjective ? String(originalObjective).trim() : '',
    technologies: Array.isArray(technologies) ? technologies : [],
    repositoryUrl: repositoryUrl ? String(repositoryUrl).trim() : undefined,
    demoUrl: demoUrl ? String(demoUrl).trim() : undefined,
    openToResurrection: openToResurrection !== false,
    openToCollaboration: openToCollaboration !== false,
    neededRoles: Array.isArray(neededRoles) ? neededRoles : [],
    likes: [],
    bookmarks: [],
    reposts: [],
    commentsCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  db.projects.unshift(newProject);
  writeDb(db);

  res.status(201).json({ project: newProject });
}

export function toggleLikeProject(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in to like.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const idx = project.likes.indexOf(req.user.uid);
  if (idx === -1) {
    project.likes.push(req.user.uid);
    if (project.ownerId !== req.user.uid) {
      createNotification({
        recipientId: project.ownerId,
        type: 'like',
        title: 'New Like',
        message: `@${req.user.username} liked "${project.title}"`,
        link: `/projects/${project.slug}`,
      });
    }
  } else {
    project.likes.splice(idx, 1);
  }

  writeDb(db);
  res.json({ likes: project.likes });
}

export function toggleRepostProject(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in to repost.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  if (!project.reposts) project.reposts = [];
  const idx = project.reposts.indexOf(req.user.uid);
  if (idx === -1) {
    project.reposts.push(req.user.uid);
    if (project.ownerId !== req.user.uid) {
      createNotification({
        recipientId: project.ownerId,
        type: 'repost',
        title: 'Project Reposted!',
        message: `@${req.user.username} reposted "${project.title}" to their profile`,
        link: `/projects/${project.slug}`,
      });
    }
  } else {
    project.reposts.splice(idx, 1);
  }

  writeDb(db);
  res.json({ reposts: project.reposts });
}

export function toggleBookmarkProject(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in to save projects.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const idx = project.bookmarks.indexOf(req.user.uid);
  if (idx === -1) {
    project.bookmarks.push(req.user.uid);
  } else {
    project.bookmarks.splice(idx, 1);
  }

  writeDb(db);
  res.json({ bookmarks: project.bookmarks });
}

export function addComment(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in to comment.' });
    return;
  }

  const { content } = req.body;
  if (!content || !String(content).trim()) {
    res.status(400).json({ message: 'Comment cannot be empty.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const cleanContent = String(content).trim();
  const comment: DbComment = {
    id: crypto.randomUUID(),
    projectId: project.id,
    authorId: req.user.uid,
    authorUsername: req.user.username,
    authorName: req.user.fullName,
    content: cleanContent,
    createdAt: new Date().toISOString(),
  };

  db.comments.push(comment);
  project.commentsCount = db.comments.filter((c) => c.projectId === project.id).length;

  // Notify owner
  if (project.ownerId !== req.user.uid) {
    createNotification({
      recipientId: project.ownerId,
      type: 'comment',
      title: 'New Comment',
      message: `@${req.user.username} commented on "${project.title}"`,
      link: `/projects/${project.slug}`,
    });
  }

  // Notify any @mentioned users
  const mentions = cleanContent.match(/@([a-zA-Z0-9_]+)/g) || [];
  for (const m of mentions) {
    const mentionedUsername = m.slice(1).toLowerCase();
    const target = db.users.find((u) => u.username === mentionedUsername);
    if (target && target.uid !== req.user.uid) {
      createNotification({
        recipientId: target.uid,
        type: 'tag',
        title: 'You were tagged!',
        message: `@${req.user.username} tagged you in "${project.title}"`,
        link: `/projects/${project.slug}`,
      });
    }
  }

  writeDb(db);
  res.status(201).json({ comment });
}

export function submitProposal(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Sign in to submit a proposal.' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const { title, motivation, proposedImprovements, contributionPlan, relevantSkills, estimatedTimeline } = req.body;
  if (!title || !motivation || !contributionPlan) {
    res.status(400).json({ message: 'Proposal title, motivation, and contribution plan are required.' });
    return;
  }

  const now = new Date().toISOString();
  const proposal: DbProposal = {
    id: crypto.randomUUID(),
    projectId: project.id,
    projectTitle: project.title,
    projectSlug: project.slug,
    projectOwnerId: project.ownerId,
    applicantId: req.user.uid,
    applicantUsername: req.user.username,
    applicantName: req.user.fullName,
    title: String(title).trim(),
    motivation: String(motivation).trim(),
    proposedImprovements: proposedImprovements ? String(proposedImprovements).trim() : '',
    contributionPlan: String(contributionPlan).trim(),
    relevantSkills: Array.isArray(relevantSkills) ? relevantSkills : [],
    estimatedTimeline: estimatedTimeline ? String(estimatedTimeline).trim() : '4-6 weeks',
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  db.proposals.unshift(proposal);
  createNotification({
    recipientId: project.ownerId,
    type: 'proposal_received',
    title: 'New Team / Resurrection Request!',
    message: `@${req.user.username} proposed to join/revive "${project.title}"`,
    link: `/dashboard`,
  });
  writeDb(db);

  res.status(201).json({ proposal });
}

export function getDashboardData(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  seedIfEmpty();
  const db = readDb();
  const uid = req.user.uid;

  const myProjects = db.projects.filter((p) => p.ownerId === uid);
  const sentProposals = db.proposals.filter((pr) => pr.applicantId === uid);
  const receivedProposals = db.proposals.filter((pr) => pr.projectOwnerId === uid);

  res.json({
    myProjects,
    sentProposals,
    receivedProposals,
  });
}

export function updateProposalStatus(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const { status, ownerFeedback } = req.body;
  if (!['accepted', 'rejected', 'withdrawn'].includes(status)) {
    res.status(400).json({ message: 'Invalid status.' });
    return;
  }

  const db = readDb();
  const proposal = db.proposals.find((pr) => pr.id === req.params.proposalId);
  if (!proposal) {
    res.status(404).json({ message: 'Proposal not found.' });
    return;
  }

  if (proposal.projectOwnerId !== req.user.uid && proposal.applicantId !== req.user.uid) {
    res.status(403).json({ message: 'Not authorized.' });
    return;
  }

  proposal.status = status;
  if (ownerFeedback) proposal.ownerFeedback = String(ownerFeedback);
  proposal.updatedAt = new Date().toISOString();

  if (status === 'accepted' || status === 'rejected') {
    createNotification({
      recipientId: proposal.applicantId,
      type: status === 'accepted' ? 'proposal_accepted' : 'proposal_rejected',
      title: status === 'accepted' ? 'Team Request Accepted!' : 'Proposal Update',
      message:
        status === 'accepted'
          ? `You joined the team for "${proposal.projectTitle}"!`
          : `Your proposal for "${proposal.projectTitle}" was declined.`,
      link: status === 'accepted' ? `/workspace/${proposal.projectId}` : `/dashboard`,
    });
  }

  writeDb(db);
  res.json({ proposal });
}

export function markProjectResurrected(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  if (project.ownerId !== req.user.uid) {
    res.status(403).json({ message: 'Only the original creator can mark this project as Resurrected.' });
    return;
  }

  project.status = 'resurrected';
  project.updatedAt = new Date().toISOString();
  writeDb(db);

  res.json({ project });
}

export function deleteProject(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const index = db.projects.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }

  const project = db.projects[index];
  if (project.ownerId !== req.user.uid && req.user.role !== 'admin') {
    res.status(403).json({ message: 'You can only delete your own posts.' });
    return;
  }

  db.projects.splice(index, 1);
  db.comments = db.comments.filter((c) => c.projectId !== project.id);
  db.proposals = db.proposals.filter((pr) => pr.projectId !== project.id);
  writeDb(db);

  res.json({ success: true });
}
export function deleteComment(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const commentIndex = db.comments.findIndex((c) => c.id === req.params.commentId);
  if (commentIndex === -1) {
    res.status(404).json({ message: 'Comment not found.' });
    return;
  }

  const comment = db.comments[commentIndex];
  if (comment.authorId !== req.user.uid && req.user.role !== 'admin') {
    res.status(403).json({ message: 'You can only delete your own comments.' });
    return;
  }

  db.comments.splice(commentIndex, 1);

  const project = db.projects.find((p) => p.id === comment.projectId);
  if (project) {
    project.commentsCount = db.comments.filter((c) => c.projectId === project.id).length;
  }

  writeDb(db);
  res.json({ success: true, deletedCommentId: comment.id });
}