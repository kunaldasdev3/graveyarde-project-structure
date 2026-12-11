import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Globe } from 'lucide-react';
import { apiRequest } from '../../api/http';

export const CreateGroupPage: React.FC = () => {
  const navigate = useNavigate();
  const [type, setType] = useState<'private_team' | 'public_group'>('private_team');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [usernames, setUsernames] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await apiRequest<{ room: { id: string } }>('/chat/rooms', {
        method: 'POST',
        body: JSON.stringify({
          type,
          name,
          description,
          initialMemberUsernames: usernames.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      navigate(`/messages/room/${res.room.id}`);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <Link to="/messages" className="rounded-full bg-slate-950 p-2 text-slate-300">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-xl font-extrabold text-white">Create Encrypted Group</h1>
        </div>

        <form onSubmit={handleCreate} className="mt-6 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('private_team')}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left ${
                type === 'private_team' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-slate-950'
              }`}
            >
              <Lock className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white">Private Team Group</span>
              <span className="text-[11px] text-slate-400">3–5 members at creation; unlimited after</span>
            </button>

            <button
              type="button"
              onClick={() => setType('public_group')}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left ${
                type === 'public_group' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-slate-950'
              }`}
            >
              <Globe className="h-5 w-5 text-emerald-400" />
              <span className="text-sm font-bold text-white">Public Community Group</span>
              <span className="text-[11px] text-slate-400">Open to anyone via link or invite</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Group Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Chronos Game Dev Squad"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              {type === 'private_team'
                ? 'Add 2 to 4 Teammates (3 to 5 total members including you)'
                : 'Initial Members (optional, comma separated)'}
            </label>
            <input
              type="text"
              required={type === 'private_team'}
              value={usernames}
              onChange={(e) => setUsernames(e.target.value)}
              placeholder="user1, user2, user3"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-full bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            {creating ? 'Creating E2EE Group...' : 'Create Group'}
          </button>
        </form>
      </div>
    </div>
  );
};