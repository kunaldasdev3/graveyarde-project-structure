import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Lock, Globe, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [inviteCode, setInviteCode] = useState('');

  const loadInbox = () => {
    apiRequest<{ rooms: any[]; users: any[] }>('/chat/rooms')
      .then((res) => {
        setRooms(res.rooms);
        setContacts(res.users);
      })
      .catch(console.error);
  };

  useEffect(() => {
    if (user) loadInbox();
  }, [user]);

  const startDirectChat = async (targetUserId: string) => {
    const res = await apiRequest<{ room: { id: string } }>('/chat/rooms', {
      method: 'POST',
      body: JSON.stringify({ type: 'direct', targetUserId }),
    });
    navigate(`/messages/room/${res.room.id}`);
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    try {
      const res = await apiRequest<{ room: { id: string } }>('/chat/rooms/join', {
        method: 'POST',
        body: JSON.stringify({ inviteCode: inviteCode.trim() }),
      });
      navigate(`/messages/room/${res.room.id}`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const groupRooms = rooms.filter((r) => r.type !== 'direct');
  const directRooms = rooms.filter((r) => r.type === 'direct');

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Header: Title + Single "Create Group" Button */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">Messages</h1>
            <p className="flex items-center gap-1 text-[11px] text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              E2EE Protected • 1-on-1 & Project Groups
            </p>
          </div>

          <Link
            to="/messages/new-group"
            title="Create New Group"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Create Group
          </Link>
        </div>

        {/* Join Group via Link / Code */}
        <form onSubmit={handleJoinGroup} className="mt-4 flex gap-2">
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="Paste group invite code to join..."
            className="flex-1 rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-emerald-400 hover:border-emerald-500"
          >
            Join Group
          </button>
        </form>

        {/* Instagram-Style Followers & Following 1-on-1 Strip */}
        <div className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Quick 1-on-1 Chat (Followers & Innovators)
          </h2>
          <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
            {contacts.map((c) => (
              <button
                key={c.uid}
                onClick={() => startDirectChat(c.uid)}
                className="flex shrink-0 flex-col items-center gap-1.5 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-500/70 bg-slate-800 text-base font-bold text-emerald-400">
                  {c.avatarUrl ? (
                    <img src={c.avatarUrl} alt={c.username} className="h-full w-full object-cover" />
                  ) : (
                    c.fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <span className="max-w-[72px] truncate text-[11px] font-medium text-slate-200">
                  @{c.username}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Active 1-on-1 Direct Conversations */}
        {directRooms.length > 0 && (
          <div className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Direct Chats</h2>
            <div className="mt-2.5 space-y-2">
              {directRooms.map((r) => (
                <Link
                  key={r.id}
                  to={`/messages/room/${r.id}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-emerald-500"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/20 font-bold text-indigo-400">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{r.name}</p>
                      <p className="text-xs text-slate-400">Tap to open 1-on-1 encrypted chat</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Public & Private Project Groups */}
        <div className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Project & Community Groups ({groupRooms.length})
          </h2>
          <div className="mt-2.5 space-y-2.5">
            {groupRooms.map((r) => (
              <Link
                key={r.id}
                to={`/messages/room/${r.id}`}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-emerald-500"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    {r.type === 'private_team' ? <Lock className="h-5 w-5" /> : <Globe className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{r.name}</p>
                    <p className="text-[11px] uppercase text-slate-400">
                      {r.type === 'private_team' ? 'Private Team Group' : 'Public Group'} • Code: {r.inviteCode}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};