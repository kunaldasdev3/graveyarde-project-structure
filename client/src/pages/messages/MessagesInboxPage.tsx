import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Settings,
  Bookmark,
  SlidersHorizontal,
  UsersRound,
  KeyRound,
  Search,
  Lock,
  Globe,
  VolumeX,
  Trash2,
  ShieldBan,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export const MessagesInboxPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  // Context Menu on Right-Click or Long-Press (Mute for hours, Delete Chat, Block)
  const [contextRoom, setContextRoom] = useState<{ room: any; x: number; y: number } | null>(null);
  const [mutedUntil, setMutedUntil] = useState<Record<string, number>>(() =>
    JSON.parse(localStorage.getItem('graveyarde_muted_rooms') || '{}')
  );
  const [deletedRoomIds, setDeletedRoomIds] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem('graveyarde_deleted_rooms') || '[]')
  );
  const [blockedRoomIds, setBlockedRoomIds] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem('graveyarde_blocked_rooms') || '[]')
  );

  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const openDirectChat = async (targetUserId: string) => {
    const res = await apiRequest<{ room: { id: string } }>('/chat/rooms', {
      method: 'POST',
      body: JSON.stringify({ type: 'direct', targetUserId }),
    });
    // Unhide if previously deleted from inbox
    const nextDel = deletedRoomIds.filter((id) => id !== res.room.id);
    setDeletedRoomIds(nextDel);
    localStorage.setItem('graveyarde_deleted_rooms', JSON.stringify(nextDel));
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
      setShowJoinModal(false);
      setInviteCode('');
      navigate(`/messages/room/${res.room.id}`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, room: any) => {
    e.preventDefault();
    setContextRoom({ room, x: Math.min(e.clientX, window.innerWidth - 210), y: e.clientY });
  };

  const handleTouchStart = (room: any) => {
    pressTimer.current = setTimeout(() => {
      setContextRoom({ room, x: 40, y: 220 });
    }, 550);
  };

  const handleTouchEnd = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  const handleMuteHours = (roomId: string, hours: number) => {
    const next = { ...mutedUntil, [roomId]: Date.now() + hours * 3600 * 1000 };
    setMutedUntil(next);
    localStorage.setItem('graveyarde_muted_rooms', JSON.stringify(next));
    setContextRoom(null);
  };

  const handleDeleteChat = (roomId: string) => {
    const next = [...deletedRoomIds, roomId];
    setDeletedRoomIds(next);
    localStorage.setItem('graveyarde_deleted_rooms', JSON.stringify(next));
    setContextRoom(null);
  };

  const handleToggleBlock = (roomId: string) => {
    const next = blockedRoomIds.includes(roomId)
      ? blockedRoomIds.filter((id) => id !== roomId)
      : [...blockedRoomIds, roomId];
    setBlockedRoomIds(next);
    localStorage.setItem('graveyarde_blocked_rooms', JSON.stringify(next));
    setContextRoom(null);
  };

  const visibleRooms = rooms.filter((r) => {
    if (deletedRoomIds.includes(r.id)) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
  });

  return (
    <div
      onClick={() => {
        setContextRoom(null);
        setShowHeaderMenu(false);
      }}
      className="min-h-screen bg-slate-950 px-4 pt-5 pb-28 text-slate-100 sm:px-6"
    >
      <div className="mx-auto max-w-3xl">
        {/* Top Bar: Team Messages Title on Left + Settings Dropdown on Top-Right */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">Team Messages</h1>
            <p className="flex items-center gap-1 text-[11px] text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              E2EE Protected Chats
            </p>
          </div>

          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowHeaderMenu(!showHeaderMenu)}
              aria-label="Messages Settings"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-200 transition hover:border-emerald-500 hover:text-emerald-400"
            >
              <Settings className="h-5 w-5" />
            </button>

            {showHeaderMenu && (
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-800 bg-slate-900 p-2 text-xs font-bold shadow-2xl">
                <Link
                  to="/messages/new-group"
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-emerald-400 hover:bg-slate-800"
                >
                  <UsersRound className="h-4 w-4" />
                  Create New Group
                </Link>
                <button
                  onClick={() => {
                    setShowHeaderMenu(false);
                    setShowJoinModal(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-slate-200 hover:bg-slate-800"
                >
                  <KeyRound className="h-4 w-4 text-amber-400" />
                  Join Group via Code
                </button>
                <Link
                  to="/settings/saved"
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-200 hover:bg-slate-800"
                >
                  <Bookmark className="h-4 w-4 text-indigo-400" />
                  Saved Items
                </Link>
                <Link
                  to="/settings/chats"
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-200 hover:bg-slate-800"
                >
                  <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
                  Chat Settings & Style
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Join Group Modal */}
        {showJoinModal && (
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleJoinGroup}
            className="mt-4 flex gap-2 rounded-2xl border border-emerald-500/40 bg-slate-900 p-3"
          >
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Enter group invite code..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950"
            >
              Join
            </button>
            <button
              type="button"
              onClick={() => setShowJoinModal(false)}
              className="px-2 text-xs text-slate-400"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Search People & Chats */}
        <div className="relative mt-4">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people or chats..."
            className="w-full rounded-full border border-slate-800 bg-slate-900 py-2 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* People You Follow / May Message in Future (Horizontal Row) */}
        {contacts.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Start 1-on-1 Chat
            </p>
            <div className="mt-2.5 flex gap-4 overflow-x-auto pb-2">
              {contacts.map((c) => (
                <button
                  key={c.uid}
                  onClick={() => openDirectChat(c.uid)}
                  className="flex shrink-0 flex-col items-center gap-1.5 text-center"
                >
                  <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-500/70 bg-slate-800 text-base font-bold text-emerald-400">
                    {c.avatarUrl ? (
                      <img src={c.avatarUrl} alt={c.username} className="h-full w-full object-cover" />
                    ) : (
                      c.fullName.charAt(0).toUpperCase()
                    )}
                    <span className="msg-online-pulse absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
                  </div>
                  <span className="max-w-[70px] truncate text-[11px] font-semibold text-slate-200">
                    @{c.username}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Chats & Groups List */}
        <div className="mt-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Recent Conversations (Hold or Right-Click for Options)
          </p>

          {visibleRooms.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-500">
              No active conversations yet. Tap any creator above to start messaging!
            </p>
          ) : (
            visibleRooms.map((room) => {
              const isMuted = (mutedUntil[room.id] || 0) > Date.now();
              const isBlocked = blockedRoomIds.includes(room.id);

              return (
                <div
                  key={room.id}
                  onClick={() => navigate(`/messages/room/${room.id}`)}
                  onContextMenu={(e) => handleContextMenu(e, room)}
                  onTouchStart={() => handleTouchStart(room)}
                  onTouchEnd={handleTouchEnd}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-800/90 bg-slate-900/70 p-3.5 transition hover:border-emerald-500/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-800 text-base font-extrabold text-emerald-400">
                      {room.otherAvatar ? (
                        <img src={room.otherAvatar} alt={room.name} className="h-full w-full object-cover" />
                      ) : room.type === 'private_team' ? (
                        <Lock className="h-5 w-5 text-amber-400" />
                      ) : room.type === 'public_group' ? (
                        <Globe className="h-5 w-5 text-emerald-400" />
                      ) : (
                        room.name.charAt(0).toUpperCase()
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-extrabold text-white">{room.name}</p>
                        {isMuted && <VolumeX className="h-3.5 w-3.5 text-amber-400" />}
                        {isBlocked && (
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                            Blocked
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {room.type === 'direct'
                          ? room.description || 'Tap to message'
                          : `${room.type === 'private_team' ? 'Private Team' : 'Public Group'} • Code: ${room.inviteCode}`}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Hold / Right-Click Context Menu on Chat Row */}
      {contextRoom && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: contextRoom.y, left: contextRoom.x }}
          className="fixed z-50 w-52 rounded-2xl border border-slate-700 bg-slate-900 p-2 text-xs font-bold shadow-2xl"
        >
          <button
            onClick={() => handleMuteHours(contextRoom.room.id, 8)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-slate-200 hover:bg-slate-800"
          >
            <VolumeX className="h-4 w-4 text-amber-400" />
            Mute for 8 Hours
          </button>
          <button
            onClick={() => handleMuteHours(contextRoom.room.id, 24)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-slate-200 hover:bg-slate-800"
          >
            <VolumeX className="h-4 w-4 text-amber-400" />
            Mute for 24 Hours
          </button>
          <button
            onClick={() => handleDeleteChat(contextRoom.room.id)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-rose-400 hover:bg-slate-800"
          >
            <Trash2 className="h-4 w-4" />
            Delete Chat
          </button>
          <button
            onClick={() => handleToggleBlock(contextRoom.room.id)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-rose-400 hover:bg-slate-800"
          >
            <ShieldBan className="h-4 w-4" />
            {blockedRoomIds.includes(contextRoom.room.id) ? 'Unblock' : 'Block'}
          </button>
        </div>
      )}
    </div>
  );
};