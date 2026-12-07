import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../../api/http';

interface TeamMember {
  uid: string;
  username: string;
  name: string;
  role: string;
}

interface WorkspaceMessage {
  id: string;
  senderUsername: string;
  senderName: string;
  content: string;
  createdAt: string;
}

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  updatedBy: string;
}

export const TeamWorkspacePage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [projectTitle, setProjectTitle] = useState('');
  const [projectSlug, setProjectSlug] = useState('');
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [messages, setMessages] = useState<WorkspaceMessage[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [newMessage, setNewMessage] = useState('');
  const [newMilestone, setNewMilestone] = useState('');

  const fetchWorkspace = () => {
    if (!projectId) return;
    apiRequest<{
      project: { title: string; slug: string };
      team: TeamMember[];
      messages: WorkspaceMessage[];
      milestones: Milestone[];
    }>(`/workspace/${projectId}`)
      .then((res) => {
        setProjectTitle(res.project.title);
        setProjectSlug(res.project.slug);
        setTeam(res.team);
        setMessages(res.messages);
        setMilestones(res.milestones);
      })
      .catch((err) => setError(err.message || 'Access denied'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWorkspace();
  }, [projectId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !projectId) return;
    const res = await apiRequest<{ message: WorkspaceMessage }>(`/workspace/${projectId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content: newMessage }),
    });
    setMessages([...messages, res.message]);
    setNewMessage('');
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestone.trim() || !projectId) return;
    const res = await apiRequest<{ milestone: Milestone }>(`/workspace/${projectId}/milestones`, {
      method: 'POST',
      body: JSON.stringify({ title: newMilestone }),
    });
    setMilestones([...milestones, res.milestone]);
    setNewMilestone('');
  };

  const handleToggleMilestone = async (milestoneId: string) => {
    if (!projectId) return;
    const res = await apiRequest<{ milestone: Milestone }>(
      `/workspace/${projectId}/milestones/${milestoneId}`,
      { method: 'PATCH' }
    );
    setMilestones(milestones.map((m) => (m.id === milestoneId ? res.milestone : m)));
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading team room...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 py-20 text-center">
        <p className="text-lg font-bold text-rose-400">{error}</p>
        <Link to="/dashboard" className="mt-4 inline-block text-emerald-400 hover:underline">
          ← Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Private Resurrection Team Room
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-white">{projectTitle}</h1>
          </div>
          <Link
            to={`/projects/${projectSlug}`}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500"
          >
            View Public Project Page ↗
          </Link>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Team Chat */}
          <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2">
            <h2 className="text-lg font-bold text-white">Team Discussion & Coordination</h2>

            <div className="mt-4 h-96 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-4">
              {messages.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-500">
                  No messages yet. Kick off the revival plan with your team!
                </p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-slate-900 p-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-semibold text-emerald-400">
                        {m.senderName} (@{m.senderUsername})
                      </span>
                      <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-200">{m.content}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="mt-4 flex gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write a message to your team..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                Send
              </button>
            </form>
          </div>

          {/* Right Column: Team Roster & Milestones */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Active Squad ({team.length})
              </h3>
              <ul className="mt-3 space-y-2.5">
                {team.map((member) => (
                  <li key={member.uid} className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
                    <Link to={`/u/${member.username}`} className="font-bold text-white hover:text-emerald-400">
                      {member.name} (@{member.username})
                    </Link>
                    <p className="mt-0.5 text-slate-400">{member.role}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Resurrection Milestones</h3>
              <form onSubmit={handleAddMilestone} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder="e.g., Build playable prototype"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                >
                  + Add
                </button>
              </form>

              <ul className="mt-4 space-y-2">
                {milestones.map((ms) => (
                  <li
                    key={ms.id}
                    onClick={() => handleToggleMilestone(ms.id)}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs hover:border-slate-600"
                  >
                    <span className={ms.completed ? 'text-slate-500 line-through' : 'text-slate-200'}>
                      {ms.completed ? '☑' : '☐'} {ms.title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};