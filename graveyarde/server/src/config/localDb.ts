import fs from 'fs';
import path from 'path';

export interface DbUser {
  uid: string;
  email: string;
  username: string;
  fullName: string;
  passwordHash: string;
  bio: string;
  skills: string[];
  role: 'user' | 'admin';
  createdAt: string;
}

export interface DbProject {
  id: string;
  slug: string;
  ownerId: string;
  ownerUsername: string;
  ownerName: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  category: string;
  tags: string[];
  status: 'abandoned' | 'unfinished' | 'failed' | 'on_hold' | 'never_started' | 'experimental' | 'discontinued' | 'resurrected';
  abandonmentReasons: string[];
  abandonmentStory: string;
  problemSolved: string;
  originalObjective: string;
  technologies: string[];
  repositoryUrl?: string;
  demoUrl?: string;
  openToResurrection: boolean;
  openToCollaboration: boolean;
  neededRoles: string[];
  likes: string[];
  bookmarks: string[];
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DbProposal {
  id: string;
  projectId: string;
  projectTitle: string;
  projectSlug: string;
  projectOwnerId: string;
  applicantId: string;
  applicantUsername: string;
  applicantName: string;
  title: string;
  motivation: string;
  proposedImprovements: string;
  contributionPlan: string;
  relevantSkills: string[];
  estimatedTimeline: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  ownerFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbComment {
  id: string;
  projectId: string;
  authorId: string;
  authorUsername: string;
  authorName: string;
  content: string;
  createdAt: string;
}

// Add these two interfaces to server/src/config/localDb.ts:
export interface DbWorkspaceMessage {
  id: string;
  projectId: string;
  senderId: string;
  senderUsername: string;
  senderName: string;
  content: string;
  createdAt: string;
}

export interface DbMilestone {
  id: string;
  projectId: string;
  title: string;
  completed: boolean;
  updatedBy: string;
  createdAt: string;
}
interface DatabaseSchema {
  users: DbUser[];
  projects: DbProject[];
  proposals: DbProposal[];
  comments: DbComment[];
  workspaceMessages: DbWorkspaceMessage[];
  milestones: DbMilestone[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const initialData: DatabaseSchema = {
  users: [],
  projects: [],
  proposals: [],
  comments: [],
  workspaceMessages: [],
  milestones: [],
};

function ensureDb(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

export function readDb(): DatabaseSchema {
  ensureDb();
  const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  return {
    users: raw.users || [],
    projects: raw.projects || [],
    proposals: raw.proposals || [],
    comments: raw.comments || [],
    workspaceMessages: raw.workspaceMessages || [],
    milestones: raw.milestones || [],
  };
}

export function writeDb(data: DatabaseSchema): void {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}