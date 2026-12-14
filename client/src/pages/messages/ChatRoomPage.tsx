import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Video,
  Settings,
  Send,
  Check,
  CheckCheck,
  Trash2,
  Ban,
  UserPlus,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';
import { encryptE2EEMessage, decryptE2EEMessage } from '../../utils/e2eeCrypto';

const GROUP_NAME_COLORS = [
  'text-amber-400',
  'text-indigo-400',
  'text-rose-400',
  'text-cyan-400',
  'text-fuchsia-400',
  'text-lime-400',
  'text-orange-400',
];

function getColorForUser(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = uid.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GROUP_NAME_COLORS[Math.abs(hash) % GROUP_NAME_COLORS.length];
}

export const ChatRoomPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuth();

  const [room, setRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [newMemberUsername, setNewMemberUsername] = useState('');
  const [callBanner, setCallBanner] = useState('');

  const chatPrefs = JSON.parse(
    localStorage.getItem('graveyarde_chat_prefs') ||
      '{"chatColor":"emerald","chatFont":"sans","chatFontSize":"base"}'
  );

  const loadRoom = async () => {
    if (!roomId) return;
    try {
      const res = await apiRequest<{ room: any; messages: any[]; members: any[] }>(
        `/chat/rooms/${roomId}/messages`
      );
      setRoom(res.room);
      setMembers(res.members);

      const decrypted = await Promise.all(
        res.messages.map(async (m) => {
          if (m.deleted) {
            return { ...m, text: 'This message was deleted' };
          }
          const out = await decryptE2EEMessage(m.ciphertext, m.iv, m.integrityHash, res.room.e2eeRoomKey);
          return { ...m, text: out.text };
        })
      );
      setMessages(decrypted);
    } catch (err: any) {
      alert(err.message);
    }
  };

  useEffect(() => {
    loadRoom();
    const onFocus = () => loadRoom();
    const interval = setInterval(() => loadRoom(), 1500);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [roomId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !room) return;
    const rawText = inputText.trim();
    setInputText('');

    const tempId = `temp-${Date.now()}`;
    const isOffline = !navigator.onLine;
    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        senderId: user!.uid,
        senderUsername: user!.username,
        senderName: user!.fullName,
        text: rawText,
        deliveryStatus: isOffline ? 'sent' : 'delivered',
        createdAt: new Date().toISOString(),
      },
    ]);

    try {
      const encrypted = await encryptE2EEMessage(rawText, room.e2eeRoomKey);
      await apiRequest(`/chat/rooms/${room.id}/messages`, {
        method: 'POST',
        body: JSON.stringify(encrypted),
      });
      loadRoom();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!window.confirm('Delete this message?')) return;
    await apiRequest(`/chat/messages/${messageId}`, { method: 'DELETE' });
    loadRoom();
  };

  const handleAdminUpdate = async (payload: any) => {
    if (!room) return;
    await apiRequest(`/chat/rooms/${room.id}/admin`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setNewMemberUsername('');
    loadRoom();
  };

  if (!room) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Opening encrypted chat...</div>;
  }

  const isDirect = room.type === 'direct';
  const isAdmin = room.adminId === user?.uid;
  const profileLink = isDirect && room.description ? `/u/${room.description.replace('@', '')}` : '#';

  const bubbleBg: Record<string, string> = {
    emerald: 'bg-emerald-600 text-white',
    indigo: 'bg-indigo-600 text-white',
    amber: 'bg-amber-500 text-slate-950',
    rose: 'bg-rose-600 text-white',
    cyan: 'bg-cyan-500 text-slate-950',
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-slate-950 text-slate-100">
      {/* Top Chat Header: Profile on Left; Call, Video Call & Settings on Right */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/messages" className="rounded-full p-1.5 text-slate-300 hover:bg-slate-800">
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <Link to={profileLink} className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 font-bold text-emerald-400">
              {room.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">{room.name}</p>
              <p className="text-[11px] text-emerald-400">
                {isDirect ? room.description : `${members.length} members • Code: ${room.inviteCode}`}
              </p>
            </div>
          </Link>
        </div>

        {/* Right Corner: Call, Video Call, Settings */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCallBanner(`Encrypted Voice Call ringing ${room.name}...`)}
            title="Voice Call"
            className="rounded-full bg-slate-800 p-2 text-slate-200 hover:text-emerald-400"
          >
            <Phone className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCallBanner(`Encrypted Video Call ringing ${room.name}...`)}
            title="Video Call"
            className="rounded-full bg-slate-800 p-2 text-slate-200 hover:text-emerald-400"
          >
            <Video className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
            title="Chat Settings"
            className="rounded-full bg-slate-800 p-2 text-slate-200 hover:text-emerald-400"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Active Call Toast */}
      {callBanner && (
        <div className="flex items-center justify-between bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
          <span>📞 {callBanner}</span>
          <button onClick={() => setCallBanner('')} className="underline">
            End
          </button>
        </div>
      )}

      {/* Group Settings Drawer */}
      {showSettingsDrawer && (
        <div className="border-b border-slate-800 bg-slate-900 p-4 text-xs">
          <p className="font-bold text-emerald-400">
            Invite Code: <span className="select-all text-white">{room.inviteCode}</span>
          </p>
          {isAdmin && !isDirect && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={newMemberUsername}
                onChange={(e) => setNewMemberUsername(e.target.value)}
                placeholder="Add @username..."
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
              />
              <button
                onClick={() => handleAdminUpdate({ addUsername: newMemberUsername })}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-slate-950"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Member
              </button>
              <label className="flex items-center gap-1.5 text-slate-300">
                <input
                  type="checkbox"
                  checked={room.adminOnlySend}
                  onChange={(e) => handleAdminUpdate({ adminOnlySend: e.target.checked })}
                />
                Only Admin Sends
              </label>
            </div>
          )}
        </div>
      )}

      {/* 50-50 Divided Full-Screen Text Area: Right 50% = My Messages | Left 50% = Opponent / Group Messages */}
      <div className="relative flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-6">
        {messages.map((m) => {
          const isMine = m.senderId === user?.uid;
          const senderColor = getColorForUser(m.senderId);

          return (
            <div key={m.id} className="grid w-full grid-cols-2 gap-2">
              {/* Left 50% Half: Opponent / Group Members */}
              <div className="flex flex-col items-start justify-start">
                {!isMine && (
                  <div className="max-w-full rounded-2xl rounded-tl-sm bg-slate-900 px-3.5 py-2 text-slate-100 shadow">
                    {!isDirect && (
                      <p className={`mb-0.5 text-[11px] font-bold ${senderColor}`}>
                        ~ {m.senderName} (@{m.senderUsername})
                      </p>
                    )}

                    {m.deleted ? (
                      <p className="flex items-center gap-1.5 text-xs italic opacity-75">
                        <Ban className="h-3.5 w-3.5" />
                        This message was deleted
                      </p>
                    ) : (
                      <p className="break-words text-sm leading-snug">{m.text}</p>
                    )}

                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] opacity-75">
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isAdmin && !m.deleted && (
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          title="Delete message"
                          className="ml-1 opacity-60 hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right 50% Half: My Sent Messages */}
              <div className="flex flex-col items-end justify-end">
                {isMine && (
                  <div
                    className={`max-w-full rounded-2xl rounded-tr-sm px-3.5 py-2 shadow ${
                      bubbleBg[chatPrefs.chatColor] || bubbleBg.emerald
                    }`}
                  >
                    {m.deleted ? (
                      <p className="flex items-center gap-1.5 text-xs italic opacity-75">
                        <Ban className="h-3.5 w-3.5" />
                        This message was deleted
                      </p>
                    ) : (
                      <p className="break-words text-sm leading-snug">{m.text}</p>
                    )}

                    <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] opacity-90">
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>

                      {!m.deleted && (
                        <>
                          {m.deliveryStatus === 'sent' && <Check className="h-3.5 w-3.5 text-slate-200" />}
                          {m.deliveryStatus === 'delivered' && (
                            <CheckCheck className="h-3.5 w-3.5 text-slate-200" />
                          )}
                          {m.deliveryStatus === 'read' && (
                            <CheckCheck className="h-3.5 w-3.5 text-amber-300" />
                          )}
                        </>
                      )}

                      {!m.deleted && (
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          title="Delete message"
                          className="ml-1 opacity-70 hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Message Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Message..."
          className="flex-1 rounded-full border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};