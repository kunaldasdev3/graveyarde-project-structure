export type UserRole = 'guest' | 'user' | 'admin';

export type ProjectStatus =
  | 'abandoned'
  | 'unfinished'
  | 'failed'
  | 'on_hold'
  | 'never_started' // For raw ideas like a new game concept
  | 'experimental'
  | 'discontinued'
  | 'resurrected';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type ProposalStatus =
  | 'pending'
  | 'under_review'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  fullName: string;
  bio: string;
  avatarUrl?: string;
  skills: string[];
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectCollaborationPrefs {
  openToResurrection: boolean;
  openToCollaboration: boolean;
  willingToGuide: boolean;
  remainInvolved: boolean;
  openToCommercial: boolean;
  neededRoles: string[]; // e.g., ["Unity Developer", "3D Artist", "Backend Engineer"]
}

export interface Project {
  id: string;
  slug: string;
  ownerId: string;
  ownerUsername: string;
  ownerName: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  category: string;
  subcategory?: string;
  tags: string[];
  thumbnailUrl?: string;
  background: {
    problemSolved: string;
    inspiration: string;
    originalObjective: string;
    intendedAudience: string;
  };
  status: ProjectStatus;
  abandonmentReasons: string[];
  abandonmentStory?: string;
  technicalDetails: {
    technologies: string[];
    repositoryUrl?: string;
    demoUrl?: string;
    customFields?: Record<string, string>;
  };
  collaboration: ProjectCollaborationPrefs;
  moderationStatus: ModerationStatus;
  stats: {
    likesCount: number;
    commentsCount: number;
    bookmarksCount: number;
    viewsCount: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ResurrectionProposal {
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
  proposedTeamRoles?: string;
  commercialIntent: boolean;
  status: ProposalStatus;
  ownerFeedback?: string;
  createdAt: string;
  updatedAt: string;
}