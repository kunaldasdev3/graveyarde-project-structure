import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
  UserCheck,
  Pin,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export const DesktopChatSidebar: React.FC<{ isMobileFullPage?: boolean }> = ({
  isMobileFullPage = false,
}) => {
  const { roomId: activeRoomId } = useParams<{ roomId?: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  const [contextRoom, setContextRoom] = useState<{ room: any; x: number; y: number } | null>(null);
  const [pinnedRoomIds, setPinnedRoomIds] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem('graveyarde_pinned_rooms') || '[]')
  );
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
    if (!user) return;
    loadInbox();
    const interval = setInterval(loadInbox, 2500);
    return () => clearInterval(interval);
  }, [user, activeRoomId]);

  const openDirectChat = async (targetUserId: string) => {
    const res = await apiRequest<{ room: { id: string } }>('/chat/rooms', {
      method: 'POST',
      body: JSON.stringify({ type: 'direct', targetUserId }),
    });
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

  const handleTogglePinRoom = (roomId: string) => {
    const next = pinnedRoomIds.includes(roomId)
      ? pinnedRoomIds.filter((id) => id !== roomId)
      : [roomId, ...pinnedRoomIds];
    setPinnedRoomIds(next);
    localStorage.setItem('graveyarde_pinned_rooms', JSON.stringify(next));
    setContextRoom(null);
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

  // Sort: Self-chat first -> Pinned chats second -> Remaining chats
  const visibleRooms = rooms
    .filter((r) => {
      if (deletedRoomIds.includes(r.id)) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (a.isSelfChat) return -1;
      if (b.isSelfChat) return 1;
      const aPinned = pinnedRoomIds.includes(a.id) ? 1 : 0;
      const bPinned = pinnedRoomIds.includes(b.id) ? 1 : 0;
      return bPinned - aPinned;
    });

  return (
    <aside
      onClick={() => {
        setContextRoom(null);
        setShowHeaderMenu(false);
      }}
      className={`${
        isMobileFullPage ? 'flex w-full md:w-[30%]' : 'hidden md:flex md:w-[30%]'
      } h-full shrink-0 flex-col border-r border-slate-800 bg-slate-900/60 px-4 pt-4 pb-24 md:pb-4`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div>
          <h1 className="text-lg font-extrabold text-white">Team Messages</h1>
          <p className="flex items-center gap-1 text-[11px] text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            E2EE Protected
          </p>
        </div>

        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setShowHeaderMenu(!showHeaderMenu)}
            aria-label="Messages Settings"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-800 bg-slate-950 text-slate-200 transition hover:border-emerald-500 hover:text-emerald-400"
          >
            <Settings className="h-4 w-4" />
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

      {/* Join Modal */}
      {showJoinModal && (
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleJoinGroup}
          className="mt-3 flex gap-1.5 rounded-xl border border-emerald-500/40 bg-slate-950 p-2.5"
        >
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="Invite code..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
          <button type="submit" className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950">
            Join
          </button>
        </form>
      )}

      {/* Search */}
      <div className="relative mt-3">
        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search people or chats..."
          className="w-full rounded-full border border-slate-800 bg-slate-950 py-1.5 pl-9 pr-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {/* Quick 1-on-1 Contacts */}
      {contacts.length > 0 && (
        <div className="mt-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Start 1-on-1 Chat</p>
          <div className="mt-2 flex gap-3 overflow-x-auto pb-1.5">
            {contacts.map((c) => (
              <button
                key={c.uid}
                onClick={() => openDirectChat(c.uid)}
                className="flex shrink-0 flex-col items-center gap-1 text-center"
              >
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-emerald-500/70 bg-slate-800 text-xs font-bold text-emerald-400">
                  {c.avatarUrl ? (
                    <img src={c.avatarUrl} alt={c.username} className="h-full w-full object-cover" />
                  ) : (
                    c.fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <span className="max-w-[60px] truncate text-[10px] font-semibold text-slate-300">
                  @{c.username}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation List with +count Unread Badge & Pin Indicator */}
      <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {visibleRooms.map((room) => {
          const isSelected = room.id === activeRoomId;
          const isPinned = pinnedRoomIds.includes(room.id);
          const isMuted = (mutedUntil[room.id] || 0) > Date.now();
          const isBlocked = blockedRoomIds.includes(room.id);
          const unread = isSelected ? 0 : Number(room.unreadCount || 0);

          return (
            <div
              key={room.id}
              onClick={() => navigate(`/messages/room/${room.id}`)}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextRoom({ room, x: Math.min(e.clientX, 240), y: e.clientY });
              }}
              onTouchStart={() => {
                pressTimer.current = setTimeout(() => setContextRoom({ room, x: 40, y: 220 }), 550);
              }}
              onTouchEnd={() => {
                if (pressTimer.current) clearTimeout(pressTimer.current);
              }}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3 transition ${
                isSelected
                  ? 'border-emerald-500/60 bg-emerald-500/15'
                  : 'border-slate-800/80 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-800 text-sm font-extrabold text-emerald-400">
                  {room.otherAvatar ? (
                    <img src={room.otherAvatar} alt={room.name} className="h-full w-full object-cover" />
                  ) : room.isSelfChat ? (
                    <UserCheck className="h-4 w-4 text-emerald-400" />
                  ) : room.type === 'private_team' ? (
                    <Lock className="h-4 w-4 text-amber-400" />
                  ) : room.type === 'public_group' ? (
                    <Globe className="h-4 w-4 text-emerald-400" />
                  ) : (
                    room.name.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-extrabold text-white">{room.name}</p>
                    {isPinned && <Pin className="h-3 w-3 shrink-0 rotate-45 text-emerald-400" />}
                    {isMuted && <VolumeX className="h-3 w-3 shrink-0 text-amber-400" />}
                    {isBlocked && (
                      <span className="rounded bg-rose-500/20 px-1 text-[9px] font-bold text-rose-400">
                        Blocked
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-slate-400">
                    {room.isSelfChat
                      ? 'Message yourself • Docs & Notes'
                      : room.type === 'direct'
                      ? room.description
                      : `${room.type === 'private_team' ? 'Private Team' : 'Public'} • ${room.inviteCode}`}
                  </p>
                </div>
              </div>

              {/* Right-Aligned Unread Count Badge (+count) */}
              {unread > 0 && (
                <span className="flex h-5 min-w-[24px] shrink-0 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[11px] font-black text-slate-950 shadow">
                  +{unread}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Hold / Right-Click Context Menu (Pin Chat, Mute, Delete, Block) */}
      {contextRoom && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: contextRoom.y, left: contextRoom.x }}
          className="fixed z-50 w-48 rounded-2xl border border-slate-700 bg-slate-900 p-1.5 text-xs font-bold shadow-2xl"
        >
          {!contextRoom.room.isSelfChat && (
            <button
              onClick={() => handleTogglePinRoom(contextRoom.room.id)}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-emerald-400 hover:bg-slate-800"
            >
              <Pin className="h-3.5 w-3.5" />
              {pinnedRoomIds.includes(contextRoom.room.id) ? 'Unpin Chat' : 'Pin Chat to Top'}
            </button>
          )}
          <button
            onClick={() => handleMuteHours(contextRoom.room.id, 8)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <VolumeX className="h-3.5 w-3.5 text-amber-400" />
            Mute for 8 Hours
          </button>
          <button
            onClick={() => handleMuteHours(contextRoom.room.id, 24)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <VolumeX className="h-3.5 w-3.5 text-amber-400" />
            Mute for 24 Hours
          </button>
          {!contextRoom.room.isSelfChat && (
            <>
              <button
                onClick={() => handleDeleteChat(contextRoom.room.id)}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-400 hover:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Chat
              </button>
              <button
                onClick={() => handleToggleBlock(contextRoom.room.id)}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-400 hover:bg-slate-800"
              >
                <ShieldBan className="h-3.5 w-3.5" />
                {blockedRoomIds.includes(contextRoom.room.id) ? 'Unblock' : 'Block'}
              </button>
            </>
          )}
        </div>
      )}
    </aside>
  );
};