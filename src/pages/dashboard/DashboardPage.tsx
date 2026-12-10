import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Users, Zap, Plus } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  likes: string[];
  commentsCount: number;
}

interface DashboardProposal {
  id: string;
  projectId: string;
  projectTitle: string;
  projectSlug: string;
  applicantUsername: string;
  applicantName: string;
  title: string;
  motivation: string;
  contributionPlan: string;
  relevantSkills: string[];
  estimatedTimeline: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
}

export const DashboardPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [myProjects, setMyProjects] = useState<DashboardProject[]>([]);
  const [receivedProposals, setReceivedProposals] = useState<DashboardProposal[]>([]);
  const [sentProposals, setSentProposals] = useState<DashboardProposal[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = () => {
    setLoading(true);
    apiRequest<{
      myProjects: DashboardProject[];
      receivedProposals: DashboardProposal[];
      sentProposals: DashboardProposal[];
    }>('/projects/dashboard/me')
      .then((res) => {
        setMyProjects(res.myProjects);
        setReceivedProposals(res.receivedProposals);
        setSentProposals(res.sentProposals);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (user) {
      loadDashboard();
    }
  }, [user, authLoading, navigate]);

  const handleProposalDecision = async (proposalId: string, status: 'accepted' | 'rejected') => {
    try {
      await apiRequest(`/projects/proposals/${proposalId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleMarkResurrected = async (projectId: string) => {
    try {
      await apiRequest(`/projects/${projectId}/resurrect`, {
        method: 'PATCH',
      });
      loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteProject = async (projectId: string, title: string) => {
    if (!window.confirm(`Permanently delete "${title}" from the platform?`)) return;
    try {
      await apiRequest(`/projects/${projectId}`, { method: 'DELETE' });
      loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading workspace...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Creator & Team Dashboard</h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage your projects, approve teammates, and open private team chats.
            </p>
          </div>
          <Link
            to="/submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            New Project / Idea
          </Link>
        </div>

        {/* Stats Summary */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-semibold uppercase text-slate-400">My Projects & Ideas</p>
            <p className="mt-2 text-3xl font-black text-white">{myProjects.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-semibold uppercase text-slate-400">Incoming Team Requests</p>
            <p className="mt-2 text-3xl font-black text-emerald-400">{receivedProposals.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-semibold uppercase text-slate-400">Teams I Applied To</p>
            <p className="mt-2 text-3xl font-black text-indigo-400">{sentProposals.length}</p>
          </div>
        </div>

        {/* Incoming Team / Resurrection Proposals */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-white">Incoming Team & Resurrection Requests</h2>
          {receivedProposals.length === 0 ? (
            <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              No proposals received yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {receivedProposals.map((pr) => (
                <div key={pr.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs text-slate-400">
                        Project:{' '}
                        <Link to={`/projects/${pr.projectSlug}`} className="text-emerald-400 hover:underline">
                          {pr.projectTitle}
                        </Link>
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-white">{pr.title}</h3>
                      <p className="text-xs text-slate-400">
                        From{' '}
                        <Link to={`/u/${pr.applicantUsername}`} className="font-semibold text-emerald-300 hover:underline">
                          {pr.applicantName} (@{pr.applicantUsername})
                        </Link>{' '}
                        • Timeline: {pr.estimatedTimeline}
                      </p>
                    </div>
                    <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-bold uppercase text-emerald-400">
                      {pr.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-300">
                    <strong>Plan:</strong> {pr.contributionPlan}
                  </p>

                  {pr.status === 'pending' && (
                    <div className="mt-4 flex gap-3">
                      <button
                        onClick={() => handleProposalDecision(pr.id, 'accepted')}
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        ✓ Accept into Team
                      </button>
                      <button
                        onClick={() => handleProposalDecision(pr.id, 'rejected')}
                        className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {pr.status === 'accepted' && (
                    <div className="mt-4">
                      <Link
                        to={`/workspace/${pr.projectId}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-emerald-400 hover:bg-slate-700"
                      >
                        <Users className="h-3.5 w-3.5" />
                        Open Private Team Chat →
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Submitted Projects */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-white">My Submitted Projects & Ideas</h2>
          {myProjects.length === 0 ? (
            <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              You haven&apos;t posted any projects or ideas yet.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {myProjects.map((proj) => (
                <div key={proj.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase text-emerald-400">{proj.status.replace('_', ' ')}</span>
                      <span className="text-xs text-slate-400">{proj.category}</span>
                    </div>
                    <Link to={`/projects/${proj.slug}`}>
                      <h3 className="mt-2 text-lg font-bold text-white hover:text-emerald-400">{proj.title}</h3>
                    </Link>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
                    <span className="text-xs text-slate-400">
                      ♥ {proj.likes.length} • 💬 {proj.commentsCount}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/workspace/${proj.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500"
                      >
                        <Users className="h-3.5 w-3.5" />
                        Team Chat
                      </Link>
                      {proj.status !== 'resurrected' && (
                        <button
                          onClick={() => handleMarkResurrected(proj.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                        >
                          <Zap className="h-3.5 w-3.5" />
                          Resurrect
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteProject(proj.id, proj.title)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-400 hover:bg-rose-500 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Teams I Joined (Sent Proposals) */}
        {sentProposals.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-white">Teams I Applied To</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {sentProposals.map((pr) => (
                <div key={pr.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-emerald-400">{pr.status}</span>
                    <Link to={`/projects/${pr.projectSlug}`} className="text-xs text-slate-400 hover:underline">
                      View Project ↗
                    </Link>
                  </div>
                  <h3 className="mt-1 font-bold text-white">{pr.projectTitle}</h3>
                  <p className="mt-1 text-xs text-slate-400">{pr.title}</p>
                  {pr.status === 'accepted' && (
                    <Link
                      to={`/workspace/${pr.projectId}`}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <Users className="h-3.5 w-3.5" />
                      Enter Private Team Chat →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};