import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

  if (authLoading || loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading workspace...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Creator & Resurrection Workspace</h1>
            <p className="mt-1 text-sm text-slate-400">
              Welcome back, {user?.fullName}{' '}
              <Link to={`/u/${user?.username}`} className="text-emerald-400 hover:underline">
                (@{user?.username})
              </Link>
            </p>
          </div>
          <Link
            to="/submit"
            className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            + Submit New Project or Idea
          </Link>
        </div>

        {/* Stats Summary */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-semibold uppercase text-slate-400">My Projects & Ideas</p>
            <p className="mt-2 text-3xl font-black text-white">{myProjects.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-semibold uppercase text-slate-400">Incoming Team Proposals</p>
            <p className="mt-2 text-3xl font-black text-emerald-400">{receivedProposals.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-semibold uppercase text-slate-400">Proposals I Sent</p>
            <p className="mt-2 text-3xl font-black text-indigo-400">{sentProposals.length}</p>
          </div>
        </div>

        {/* Incoming Team / Resurrection Proposals */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-white">Incoming Team & Resurrection Requests</h2>
          {receivedProposals.length === 0 ? (
            <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              No proposals received yet. Once builders request to revive your projects or join your ideas, they appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {receivedProposals.map((pr) => (
                <div key={pr.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs text-slate-400">
                        For project:{' '}
                        <Link to={`/projects/${pr.projectSlug}`} className="text-emerald-400 hover:underline">
                          {pr.projectTitle}
                        </Link>
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-white">{pr.title}</h3>
                      <p className="text-xs text-slate-400">
                        From{' '}
                        <Link to={`/u/${pr.applicantUsername}`} className="font-semibold text-slate-200 hover:text-emerald-400">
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
                        className="inline-block rounded-lg bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-400"
                      >
                        Open Team Room →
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
                <div key={proj.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase text-emerald-400">{proj.status.replace('_', ' ')}</span>
                    <span className="text-xs text-slate-400">{proj.category}</span>
                  </div>
                  <Link to={`/projects/${proj.slug}`}>
                    <h3 className="mt-2 text-lg font-bold text-white hover:text-emerald-400">{proj.title}</h3>
                  </Link>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">
                      ♥ {proj.likes.length} • 💬 {proj.commentsCount}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/workspace/${proj.id}`}
                        className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-400"
                      >
                        Open Team Room →
                      </Link>
                      {proj.status !== 'resurrected' && (
                        <button
                          onClick={() => handleMarkResurrected(proj.id)}
                          className="rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                        >
                          ⚡ Mark as RESURRECTED
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Proposals I Sent (Collaborations Joined) */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-white">Proposals I Sent</h2>
          {sentProposals.length === 0 ? (
            <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              You haven&apos;t sent any team or resurrection proposals yet.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {sentProposals.map((pr) => (
                <div key={pr.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-emerald-400">{pr.status}</span>
                    <Link to={`/projects/${pr.projectSlug}`} className="text-xs text-slate-400 hover:underline">
                      View Project ↗
                    </Link>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-white">{pr.projectTitle}</h3>
                  <p className="mt-1 text-xs text-slate-400">Pitch: {pr.title}</p>

                  {pr.status === 'accepted' && (
                    <Link
                      to={`/workspace/${pr.projectId}`}
                      className="mt-4 inline-block rounded-lg bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-400"
                    >
                      Open Team Room →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};