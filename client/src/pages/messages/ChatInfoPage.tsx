import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Eye,
  FolderOpen,
  UserPlus,
  LogOut,
  FileText,
  Image as ImageIcon,
  Music,
  Download,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';
import { encryptE2EEMessage, decryptE2EEMessage } from '../../utils/e2eeCrypto';

export const ChatInfoPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [mediaVault, setMediaVault] = useState<any[]>([]);
  const [starredItems, setStarredItems] = useState<any[]>([]);
  const [activeSection, setActiveSection] = useState<'vault' | 'starred'>('vault');
  const [mediaVisibility, setMediaVisibility] = useState<'yes' | 'no'>(() =>
    (localStorage.getItem(`graveyarde_media_vis_${roomId}`) as 'yes' | 'no') || 'yes'
  );
  const [newUsername, setNewUsername] = useState('');

  const loadDetails = async () => {
    if (!roomId) return;
    const res = await apiRequest<{ room: any; messages: any[]; members: any[] }>(
      `/chat/rooms/${roomId}/messages`
    );
    setRoom(res.room);
    setMembers(res.members);

    const starredIds: string[] = JSON.parse(localStorage.getItem('graveyarde_starred_msgs') || '[]');
    const decrypted = await Promise.all(
      res.messages.map(async (m) => {
        if (m.deleted) return null;
        const out = await decryptE2EEMessage(m.ciphertext, m.iv, m.integrityHash, res.room.e2eeRoomKey);
        return { ...m, text: out.text };
      })
    );

    const valid = decrypted.filter(Boolean);
    setMediaVault(valid.filter((m) => m.attachmentMeta || /https?:\/\/\S+/.test(m.text)));
    setStarredItems(valid.filter((m) => starredIds.includes(m.id)));
  };

  useEffect(() => {
    loadDetails();
  }, [roomId]);

  const handleMediaVisibilityChange = (val: 'yes' | 'no') => {
    setMediaVisibility(val);
    localStorage.setItem(`graveyarde_media_vis_${roomId}`, val);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !room) return;
    try {
      await apiRequest(`/chat/rooms/${room.id}/admin`, {
        method: 'PATCH',
        body: JSON.stringify({ addUsername: newUsername.trim() }),
      });
      setNewUsername('');
      loadDetails();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLeaveGroup = async () => {
    if (!room || !user) return;
    if (!window.confirm(`Leave "${room.name}"?`)) return;

    // Post system notification message in the group before leaving
    const leaveNotice = `@${user.username} left the group`;
    const encrypted = await encryptE2EEMessage(leaveNotice, room.e2eeRoomKey);
    await apiRequest(`/chat/rooms/${room.id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ ...encrypted, isSystemEvent: true }),
    }).catch(() => {});

    await apiRequest(`/chat/rooms/${room.id}/leave`, { method: 'POST' });
    navigate('/messages');
  };

  if (!room) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading details...</div>;
  }

  const isDirect = room.type === 'direct';
  const isAdmin = room.adminId === user?.uid;

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 pb-20 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <Link to={`/messages/room/${room.id}`} className="rounded-full bg-slate-900 p-2 text-slate-300">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-extrabold text-white">
            {isDirect ? 'Contact Info & Media' : 'Group Info & Vault'}
          </h1>
        </div>

        {/* Profile DP + Username Header */}
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-500 bg-slate-800 text-3xl font-black text-emerald-400">
            {room.otherAvatar ? (
              <img src={room.otherAvatar} alt={room.name} className="h-full w-full object-cover" />
            ) : (
              room.name.charAt(0).toUpperCase()
            )}
          </div>
          <h2 className="mt-3 text-xl font-extrabold text-white">{room.name}</h2>
          <p className="text-xs font-semibold text-emerald-400">
            {isDirect ? room.description : `${members.length} Members • Code: ${room.inviteCode}`}
          </p>
          {isDirect && room.description && (
            <Link
              to={`/u/${room.description.replace('@', '')}`}
              className="mt-3 rounded-full border border-slate-700 px-4 py-1.5 text-xs font-bold text-slate-200 hover:border-emerald-500"
            >
              View Full Creator Profile ↗
            </Link>
          )}
        </div>

        {/* Action Buttons: Vault (Docs/Images/PDF/Audio) vs Starred in This Chat */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={() => setActiveSection('vault')}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-bold ${
              activeSection === 'vault'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                : 'border-slate-800 bg-slate-900 text-slate-300'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Shared Vault ({mediaVault.length})
          </button>

          <button
            onClick={() => setActiveSection('starred')}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-bold ${
              activeSection === 'starred'
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-slate-800 bg-slate-900 text-slate-300'
            }`}
          >
            <Star className="h-4 w-4" />
            Starred in Chat ({starredItems.length})
          </button>
        </div>

        {/* Media Visibility Setting: Yes or No */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-3.5 text-xs">
          <span className="flex items-center gap-2 font-bold text-slate-200">
            <Eye className="h-4 w-4 text-emerald-400" />
            Media Visibility (Show downloaded media in gallery)
          </span>
          <div className="flex gap-1.5">
            {(['yes', 'no'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => handleMediaVisibilityChange(opt)}
                className={`rounded-lg px-3 py-1 font-bold uppercase ${
                  mediaVisibility === opt
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-950 text-slate-400'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Vault / Starred Content List */}
        <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          {activeSection === 'vault' ? (
            mediaVault.length === 0 ? (
              <p className="text-center text-xs text-slate-500">
                No images, PDFs, docs, audio, or repo links shared in this chat yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {mediaVault.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {item.attachmentMeta?.kind === 'image' ? (
                        <ImageIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : item.attachmentMeta?.kind === 'audio' ? (
                        <Music className="h-4 w-4 shrink-0 text-amber-400" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 text-indigo-400" />
                      )}
                      <span className="truncate font-semibold text-slate-200">{item.text}</span>
                    </div>
                    {item.attachmentMeta?.dataUrl && (
                      <a
                        href={item.attachmentMeta.dataUrl}
                        download={item.attachmentMeta.name}
                        className="text-emerald-400 hover:underline"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : starredItems.length === 0 ? (
            <p className="text-center text-xs text-slate-500">No starred messages in this chat.</p>
          ) : (
            <div className="space-y-2">
              {starredItems.map((s) => (
                <div key={s.id} className="rounded-xl bg-slate-950 p-3 text-xs text-slate-200">
                  <p className="font-bold text-amber-400">@{s.senderUsername}</p>
                  <p className="mt-0.5">{s.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Group Members, Add Member (Admin / Public Rules) & Leave Group */}
        {!isDirect && (
          <div className="mt-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Group Members ({members.length})
            </h3>

            {(isAdmin || room.type === 'public_group') && (
              <form onSubmit={handleAddMember} className="flex gap-2">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Add @username to group..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            )}

            <ul className="space-y-1.5 text-xs">
              {members.map((m) => (
                <li key={m.uid} className="flex items-center justify-between rounded-xl bg-slate-950 px-3.5 py-2.5">
                  <Link to={`/u/${m.username}`} className="font-bold text-white hover:text-emerald-400">
                    {m.fullName} (@{m.username})
                  </Link>
                  {m.isAdmin && (
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      Group Admin
                    </span>
                  )}
                </li>
              ))}
            </ul>

            {/* Leave Group Option */}
            <button
              onClick={handleLeaveGroup}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 py-3 text-xs font-bold text-rose-400 transition hover:bg-rose-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Leave Group
            </button>
          </div>
        )}
      </div>
    </div>
  );
};