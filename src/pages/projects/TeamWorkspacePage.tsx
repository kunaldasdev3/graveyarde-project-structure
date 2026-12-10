import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Shield, Lock, VolumeX, Volume2, UserMinus, Send, CheckSquare, Square } from 'lucide-react';
import { apiRequest } from '../../api/http';

interface TeamMember {
  uid: string;
  username: string;
  name: string;
  role: string;
  isAdmin: boolean;
  isMuted: boolean;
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

interface AccessFlags {
  allowed: boolean;
  isAdmin: boolean;
  isMuted: boolean;
  adminOnlyChat: boolean;
}

export const TeamWorkspacePage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [projectTitle, setProjectTitle] = useState('');
  const [projectSlug, setProjectSlug] = useState('');
  const [access, setAccess] = useState<AccessFlags>({
    allowed: false,
    isAdmin: false,
    isMuted: false,
    adminOnlyChat: false,
  });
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
      access: AccessFlags;
      team: TeamMember[];
      messages: WorkspaceMessage[];
      milestones: Milestone[];
    }>(`/workspace/${projectId}`)
      .then((res) => {
        setProjectTitle(res.project.title);
        setProjectSlug(res.project.slug);
        setAccess(res.access);
        setTeam(res.team);
        setMessages(res.messages);
        setMilestones(res.milestones);
      })
      .catch((err) => setError(err.message || 'Private Team Room: Access Denied'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWorkspace();
  }, [projectId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !projectId) return;
    try {
      const res = await apiRequest<{ message: WorkspaceMessage }>(`/workspace/${projectId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: newMessage }),
      });
      setMessages([...messages, res.message]);
      setNewMessage('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateGroupSettings = async (payload: {
    adminOnlyChat?: boolean;
    toggleMuteUserId?: string;
    removeMemberUserId?: string;
  }) => {
    if (!projectId) return;
    try {
      await apiRequest(`/workspace/${projectId}/settings`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      fetchWorkspace();
    } catch (err: any) {
      alert(err.message);
    }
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
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Verifying team access...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8">
          <Lock className="mx-auto h-10 w-10 text-rose-400" />
          <h2 className="mt-3 text-xl font-bold text-white">Private Team Group</h2>
          <p className="mt-2 text-sm text-rose-300">{error}</p>
          <Link to="/" className="mt-6 inline-block rounded-lg bg-slate-800 px-5 py-2 text-xs font-bold text-white">
            ← Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const canSendChat = access.isAdmin || (!access.adminOnlyChat && !access.isMuted);

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Lock className="h-3.5 w-3.5" />
              Private Project Team Chat
            </span>
            <h1 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">{projectTitle}</h1>
          </div>
          <Link
            to={`/projects/${projectSlug}`}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500"
          >
            Project Page ↗
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Private Group Chat */}
          <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white sm:text-lg">Team Group Chat</h2>
              {access.adminOnlyChat && (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-300">
                  Admin-Only Mode Active
                </span>
              )}
            </div>

            <div className="mt-4 h-96 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-4">
              {messages.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-500">
                  Private room ready. Only approved team members can see and send messages here.
                </p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-xl bg-slate-900 p-3">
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

            {canSendChat ? (
              <form onSubmit={handleSendMessage} className="mt-4 flex gap-2 sm:gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Message your project team..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </form>
            ) : (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-center text-xs text-amber-300">
                {access.adminOnlyChat
                  ? 'Only the Group Admin can send messages right now.'
                  : 'The Group Admin has restricted your ability to send messages in this chat.'}
              </div>
            )}
          </div>

          {/* Right Column: Group Admin Settings, Members & Milestones */}
          <div className="space-y-6">
            {/* Group Admin Controls */}
            {access.isAdmin && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Shield className="h-4 w-4" />
                  Group Admin Chat Settings
                </div>
                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                  <span className="font-medium text-slate-200">Only Admin can send messages</span>
                  <input
                    type="checkbox"
                    checked={access.adminOnlyChat}
                    onChange={(e) => handleUpdateGroupSettings({ adminOnlyChat: e.target.checked })}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
              </div>
            )}

            {/* Team Roster with Admin Controls */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Team Members ({team.length})
              </h3>
              <ul className="mt-3 space-y-2.5">
                {team.map((member) => (
                  <li
                    key={member.uid}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                  >
                    <div>
                      <Link to={`/u/${member.username}`} className="font-bold text-white hover:text-emerald-400">
                        {member.name} (@{member.username})
                      </Link>
                      <p className="mt-0.5 text-[11px] text-slate-400">{member.role}</p>
                    </div>

                    {access.isAdmin && !member.isAdmin && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateGroupSettings({ toggleMuteUserId: member.uid })}
                          title={member.isMuted ? 'Unmute Member' : 'Mute Member Chat'}
                          className={`rounded-lg p-1.5 transition ${
                            member.isMuted
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-800 text-slate-300 hover:text-amber-300'
                          }`}
                        >
                          {member.isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Remove @${member.username} from the team?`)) {
                              handleUpdateGroupSettings({ removeMemberUserId: member.uid });
                            }
                          }}
                          title="Remove from Team"
                          className="rounded-lg bg-slate-800 p-1.5 text-rose-400 hover:bg-rose-500 hover:text-white"
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Milestones */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Milestones</h3>
              <form onSubmit={handleAddMilestone} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder="Add sprint task..."
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                >
                  + Add
                </button>
              </form>

              <ul className="mt-3 space-y-2">
                {milestones.map((ms) => (
                  <li
                    key={ms.id}
                    onClick={() => handleToggleMilestone(ms.id)}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs hover:border-slate-600"
                  >
                    {ms.completed ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500" />
                    )}
                    <span className={ms.completed ? 'text-slate-500 line-through' : 'text-slate-200'}>
                      {ms.title}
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