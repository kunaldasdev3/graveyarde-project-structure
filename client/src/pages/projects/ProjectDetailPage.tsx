import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Repeat2 } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

interface ProjectDetail {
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
  status: string;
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
  reposts: string[];
  commentsCount: number;
  createdAt: string;
}

interface CommentItem {
  id: string;
  authorUsername: string;
  authorName: string;
  content: string;
  createdAt: string;
}

interface ProposalSummary {
  id: string;
  applicantUsername: string;
  applicantName: string;
  title: string;
  status: string;
  createdAt: string;
}

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [proposals, setProposals] = useState<ProposalSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Comment state
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  // Resurrection / Team Proposal Modal state
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [propTitle, setPropTitle] = useState('');
  const [motivation, setMotivation] = useState('');
  const [proposedImprovements, setProposedImprovements] = useState('');
  const [contributionPlan, setContributionPlan] = useState('');
  const [relevantSkills, setRelevantSkills] = useState('');
  const [estimatedTimeline, setEstimatedTimeline] = useState('4-6 weeks');
  const [propSubmitting, setPropSubmitting] = useState(false);
  const [propSuccess, setPropSuccess] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiRequest<{ project: ProjectDetail; comments: CommentItem[]; proposals: ProposalSummary[] }>(
      `/projects/${slug}`
    )
      .then((res) => {
        setProject(res.project);
        setComments(res.comments);
        setProposals(res.proposals);
      })
      .catch((err) => setError(err.message || 'Failed to load project'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleLike = async () => {
    if (!project || !user) return;
    try {
      const res = await apiRequest<{ likes: string[] }>(`/projects/${project.id}/like`, {
        method: 'POST',
      });
      setProject({ ...project, likes: res.likes });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRepost = async () => {
    if (!project || !user) return;
    try {
      const res = await apiRequest<{ reposts: string[] }>(`/projects/${project.id}/repost`, {
        method: 'POST',
      });
      setProject({ ...project, reposts: res.reposts });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleBookmark = async () => {
    if (!project || !user) return;
    try {
      const res = await apiRequest<{ bookmarks: string[] }>(`/projects/${project.id}/bookmark`, {
        method: 'POST',
      });
      setProject({ ...project, bookmarks: res.bookmarks });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !commentText.trim()) return;
    setCommentLoading(true);
    try {
      const res = await apiRequest<{ comment: CommentItem }>(`/projects/${project.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: commentText }),
      });
      setComments([...comments, res.comment]);
      setProject({ ...project, commentsCount: project.commentsCount + 1 });
      setCommentText('');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setPropSubmitting(true);
    try {
      const res = await apiRequest<{ proposal: ProposalSummary }>(`/projects/${project.id}/proposals`, {
        method: 'POST',
        body: JSON.stringify({
          title: propTitle,
          motivation,
          proposedImprovements,
          contributionPlan,
          relevantSkills: relevantSkills.split(',').map((s) => s.trim()).filter(Boolean),
          estimatedTimeline,
        }),
      });
      setProposals([res.proposal, ...proposals]);
      setPropSuccess('Your resurrection / team proposal has been sent to the creator!');
      setShowProposalForm(false);
      setPropTitle('');
      setMotivation('');
      setProposedImprovements('');
      setContributionPlan('');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setPropSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading project archive...</div>;
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-300">
        <p className="text-xl font-bold text-rose-400">{error || 'Project not found'}</p>
        <Link to="/" className="mt-4 inline-block text-emerald-400 hover:underline">
          ← Back to Archive
        </Link>
      </div>
    );
  }

  const isLiked = user ? project.likes.includes(user.uid) : false;
  const isReposted = user ? (project.reposts || []).includes(user.uid) : false;
  const isBookmarked = user ? (project.bookmarks || []).includes(user.uid) : false;
  const isOwner = user?.uid === project.ownerId;

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="text-sm text-slate-400 hover:text-emerald-400">
          ← Back to Explore
        </Link>

        {/* Header Card */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                {project.status.replace('_', ' ')}
              </span>
              <span className="text-sm text-slate-400">{project.category}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleLike}
                disabled={!user}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  isLiked
                    ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                }`}
              >
                ♥ {project.likes.length} {isLiked ? 'Liked' : 'Like'}
              </button>

              <button
                onClick={handleRepost}
                disabled={!user}
                title={isReposted ? 'Click to remove repost from your profile' : 'Repost to your profile'}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  isReposted
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Repeat2 className="h-4 w-4" />
                {(project.reposts || []).length} {isReposted ? 'Reposted' : 'Repost'}
              </button>

              <button
                onClick={handleBookmark}
                disabled={!user}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  isBookmarked
                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                }`}
              >
                🔖 {(project.bookmarks || []).length} {isBookmarked ? 'Saved' : 'Save'}
              </button>

              {!isOwner && (project.openToResurrection || project.openToCollaboration) && (
                <button
                  onClick={() => {
                    if (!user) {
                      alert('Please sign in first to submit a team or resurrection proposal.');
                      return;
                    }
                    setShowProposalForm(!showProposalForm);
                  }}
                  className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  {showProposalForm ? 'Close Proposal Form' : '⚡ Propose Resurrection / Join Team'}
                </button>
              )}
            </div>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold text-white sm:text-4xl">{project.title}</h1>
          <p className="mt-2 text-sm text-slate-400">
            Posted by{' '}
            <Link to={`/u/${project.ownerUsername}`} className="font-semibold text-slate-200 hover:text-emerald-400">
              {project.ownerName}
            </Link>{' '}
            (@{project.ownerUsername})
          </p>
          <p className="mt-4 text-lg text-slate-300">{project.shortDescription}</p>

          {propSuccess && (
            <div className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-sm text-emerald-300">
              {propSuccess}
            </div>
          )}

          {/* Resurrection / Team Proposal Form */}
          {showProposalForm && (
            <form
              onSubmit={handleProposalSubmit}
              className="mt-8 space-y-4 rounded-xl border border-emerald-500/40 bg-slate-950 p-6"
            >
              <h3 className="text-lg font-bold text-emerald-400">
                Submit a Resurrection or Team Collaboration Proposal
              </h3>
              <p className="text-xs text-slate-400">
                Explain how you (or your group) can revive this project or help build this idea from scratch.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300">Proposal Headline</label>
                <input
                  type="text"
                  required
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  placeholder="e.g., Unity Developer + 3D Artist duo ready to build the playable prototype"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Why are you interested in this project/idea?
                </label>
                <textarea
                  rows={2}
                  required
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  What will you contribute & how will you execute it?
                </label>
                <textarea
                  rows={3}
                  required
                  value={contributionPlan}
                  onChange={(e) => setContributionPlan(e.target.value)}
                  placeholder="Describe your exact role, technical approach, or team members joining..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Your Relevant Skills</label>
                  <input
                    type="text"
                    value={relevantSkills}
                    onChange={(e) => setRelevantSkills(e.target.value)}
                    placeholder="Unity, C#, Blender, Product Strategy"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Estimated Milestone Timeline</label>
                  <input
                    type="text"
                    value={estimatedTimeline}
                    onChange={(e) => setEstimatedTimeline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={propSubmitting}
                className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                {propSubmitting ? 'Sending Proposal...' : 'Send Proposal to Creator'}
              </button>
            </form>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="space-y-6 md:col-span-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="text-lg font-bold text-white">Full Vision & Architecture</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {project.detailedDescription}
              </p>
            </div>

            {project.abandonmentStory && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
                <h2 className="text-lg font-bold text-amber-300">Post-Mortem & Roadblocks</h2>
                {project.abandonmentReasons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.abandonmentReasons.map((r) => (
                      <span
                        key={r}
                        className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-0.5 text-xs text-amber-200"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{project.abandonmentStory}</p>
              </div>
            )}

            {/* Discussion Section */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="text-lg font-bold text-white">Community Discussion ({comments.length})</h2>

              {user ? (
                <form onSubmit={handleCommentSubmit} className="mt-4 flex gap-3">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share feedback, revival ideas, or questions..."
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white"
                  />
                  <button
                    type="submit"
                    disabled={commentLoading}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Post
                  </button>
                </form>
              ) : (
                <p className="mt-3 text-xs text-slate-400">
                  <Link to="/auth" className="text-emerald-400 underline">
                    Sign in
                  </Link>{' '}
                  to join the discussion.
                </p>
              )}

              <div className="mt-6 space-y-4">
                {comments.length === 0 ? (
                  <p className="text-sm text-slate-500">No comments yet. Start the conversation!</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-semibold text-slate-200">
                          {c.authorName} (@{c.authorUsername})
                        </span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-300">{c.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Team Roles Needed</h3>
              {project.neededRoles.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.neededRoles.map((role) => (
                    <span key={role} className="rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                      {role}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">Open to general collaborators</p>
              )}

              <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Tech Stack / Tools</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span key={tech} className="rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                    {tech}
                  </span>
                ))}
              </div>

              {project.repositoryUrl && (
                <div className="mt-6">
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full rounded-lg border border-slate-700 py-2 text-center text-xs font-semibold text-slate-200 hover:border-emerald-500"
                  >
                    View Repository / Docs ↗
                  </a>
                </div>
              )}
            </div>

            {/* Active Proposals Count */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Resurrection Activity ({proposals.length})
              </h3>
              {proposals.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No proposals submitted yet.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {proposals.map((pr) => (
                    <li key={pr.id} className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
                      <p className="font-semibold text-slate-200">{pr.title}</p>
                      <div className="mt-1 flex justify-between text-slate-400">
                        <span>@{pr.applicantUsername}</span>
                        <span className="uppercase text-emerald-400">{pr.status}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};