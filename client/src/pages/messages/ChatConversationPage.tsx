import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  PhoneCall,
  Video,
  Settings,
  Search,
  FolderArchive,
  Eraser,
  Palette,
  Paperclip,
  SendHorizonal,
  Check,
  CheckCheck,
  Ban,
  Reply,
  Pencil,
  Trash2,
  Download,
  Forward,
  X,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';
import { encryptE2EEMessage, decryptE2EEMessage } from '../../utils/e2eeCrypto';

const GROUP_MEMBER_COLORS = [
  'text-amber-400',
  'text-indigo-400',
  'text-rose-400',
  'text-cyan-400',
  'text-fuchsia-400',
  'text-lime-400',
];

function getMemberColor(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = uid.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GROUP_MEMBER_COLORS[Math.abs(hash) % GROUP_MEMBER_COLORS.length];
}

export const ChatConversationPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [allRooms, setAllRooms] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [callBanner, setCallBanner] = useState('');

  // Top-right Settings dropdown & In-chat search
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Reply, Edit, Forward & Context Menu states
  const [replyTarget, setReplyTarget] = useState<any | null>(null);
  const [editingMsg, setEditingMsg] = useState<any | null>(null);
  const [forwardMsg, setForwardMsg] = useState<any | null>(null);
  const [contextMsg, setContextMsg] = useState<{ msg: any; x: number; y: number } | null>(null);
  const [deleteDialogMsg, setDeleteDialogMsg] = useState<any | null>(null);

  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const chatPrefs = JSON.parse(
    localStorage.getItem('graveyarde_chat_prefs') ||
      '{"chatColor":"emerald","chatFont":"sans","chatFontSize":"base"}'
  );

  const loadConversation = async () => {
    if (!roomId) return;
    try {
      const res = await apiRequest<{ room: any; messages: any[] }>(`/chat/rooms/${roomId}/messages`);
      setRoom(res.room);

      const decrypted = await Promise.all(
        res.messages.map(async (m) => {
          if (m.deleted) return { ...m, text: 'This message was deleted' };
          const out = await decryptE2EEMessage(m.ciphertext, m.iv, m.integrityHash, res.room.e2eeRoomKey);
          return { ...m, text: out.text };
        })
      );
      setMessages(decrypted);
    } catch (err: any) {
      alert(err.message);
      navigate('/messages');
    }
  };

  useEffect(() => {
    loadConversation();
    apiRequest<{ rooms: any[] }>('/chat/rooms')
      .then((res) => setAllRooms(res.rooms))
      .catch(() => {});

    const interval = setInterval(loadConversation, 1800);
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSendOrEdit = async (e: React.FormEvent, customText?: string, attachmentMeta?: any) => {
    e.preventDefault();
    const textToSend = (customText ?? inputText).trim();
    if (!textToSend || !room) return;

    if (!customText) setInputText('');

    // Editing an existing message
    if (editingMsg) {
      const encrypted = await encryptE2EEMessage(textToSend, room.e2eeRoomKey);
      await apiRequest(`/chat/messages/${editingMsg.id}`, {
        method: 'PATCH',
        body: JSON.stringify(encrypted),
      });
      setEditingMsg(null);
      loadConversation();
      return;
    }

    const encrypted = await encryptE2EEMessage(textToSend, room.e2eeRoomKey);
    await apiRequest(`/chat/rooms/${room.id}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        ...encrypted,
        replyTo: replyTarget
          ? { id: replyTarget.id, senderName: replyTarget.senderName, text: replyTarget.text }
          : undefined,
        attachmentMeta,
      }),
    });

    setReplyTarget(null);
    loadConversation();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !room) return;
    if (file.size > 3 * 1024 * 1024) {
      alert('Please pick a file under 3 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const kind = file.type.startsWith('image/')
        ? 'image'
        : file.type.startsWith('audio/')
        ? 'audio'
        : 'doc';
      handleSendOrEdit(e as unknown as React.FormEvent, file.name, {
        name: file.name,
        kind,
        dataUrl,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteChoice = async (mode: 'everyone' | 'me') => {
    if (!deleteDialogMsg) return;
    await apiRequest(`/chat/messages/${deleteDialogMsg.id}?mode=${mode}`, { method: 'DELETE' });
    setDeleteDialogMsg(null);
    loadConversation();
  };

  const handleClearChat = async () => {
    if (!room) return;
    if (!window.confirm('Clear all messages, media, and files from this chat for a fresh start?')) return;
    await apiRequest(`/chat/rooms/${room.id}/clear`, { method: 'POST' });
    setShowChatMenu(false);
    loadConversation();
  };

  const handleForwardToRoom = async (targetRoom: any) => {
    if (!forwardMsg) return;
    const encrypted = await encryptE2EEMessage(`↪ Forwarded: ${forwardMsg.text}`, targetRoom.e2eeRoomKey);
    await apiRequest(`/chat/rooms/${targetRoom.id}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        ...encrypted,
        attachmentMeta: forwardMsg.attachmentMeta,
      }),
    });
    setForwardMsg(null);
    alert(`Forwarded to ${targetRoom.name}`);
  };

  const handleDownloadAttachment = (msg: any) => {
    const url = msg.attachmentMeta?.dataUrl;
    if (!url) {
      alert('No downloadable media file attached to this message.');
      return;
    }
    const a = document.createElement('a');
    a.href = url;
    a.download = msg.attachmentMeta.name || 'graveyarde-media';
    a.click();
  };

  const openMessageContext = (e: React.MouseEvent, msg: any) => {
    e.preventDefault();
    setContextMsg({ msg, x: Math.min(e.clientX, window.innerWidth - 210), y: Math.min(e.clientY, window.innerHeight - 260) });
  };

  if (!room) {
    return <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400">Loading chat...</div>;
  }

  const isDirect = room.type === 'direct';
  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.text?.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  const bubbleBg: Record<string, string> = {
    emerald: 'bg-emerald-600 text-white',
    indigo: 'bg-indigo-600 text-white',
    amber: 'bg-amber-500 text-slate-950',
    rose: 'bg-rose-600 text-white',
    cyan: 'bg-cyan-500 text-slate-950',
  };

  return (
    <div
      onClick={() => {
        setContextMsg(null);
        setShowChatMenu(false);
      }}
      className="flex h-screen flex-col bg-slate-950 text-slate-100"
    >
      {/* Top Header: Profile on Left -> Routes to /messages/room/:roomId/info | Call, Video Call & Settings on Right */}
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-3 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Link to="/messages" className="rounded-full p-1.5 text-slate-300 hover:bg-slate-800">
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <Link to={`/messages/room/${room.id}/info`} className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-emerald-500/20 font-extrabold text-emerald-400">
              {room.otherAvatar ? (
                <img src={room.otherAvatar} alt={room.name} className="h-full w-full object-cover" />
              ) : (
                room.name.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-white sm:text-base">{room.name}</h1>
              <p className="text-[11px] text-emerald-400">Tap for info, media & vault</p>
            </div>
          </Link>
        </div>

        {/* Right Corner: Call, Video Call, and Settings (Replaces Search & Panel Icons) */}
        <div className="relative flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setCallBanner(`Voice Call ringing ${room.name}...`)}
            title="Voice Call"
            className="rounded-full bg-slate-800 p-2 text-slate-200 hover:text-emerald-400"
          >
            <PhoneCall className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCallBanner(`Video Call ringing ${room.name}...`)}
            title="Video Call"
            className="rounded-full bg-slate-800 p-2 text-slate-200 hover:text-emerald-400"
          >
            <Video className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowChatMenu(!showChatMenu)}
            title="Chat Options"
            className="rounded-full bg-slate-800 p-2 text-slate-200 hover:text-emerald-400"
          >
            <Settings className="h-4 w-4" />
          </button>

          {showChatMenu && (
            <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-slate-800 bg-slate-900 p-2 text-xs font-bold shadow-2xl">
              <button
                onClick={() => {
                  setShowChatMenu(false);
                  setShowSearchBar(!showSearchBar);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-slate-200 hover:bg-slate-800"
              >
                <Search className="h-4 w-4 text-emerald-400" />
                Search Messages
              </button>
              <Link
                to={`/messages/room/${room.id}/info`}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-200 hover:bg-slate-800"
              >
                <FolderArchive className="h-4 w-4 text-indigo-400" />
                Shared Vault (Media & Docs)
              </Link>
              <Link
                to="/settings/chats"
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-200 hover:bg-slate-800"
              >
                <Palette className="h-4 w-4 text-amber-400" />
                Chat Theme & Font
              </Link>
              <button
                onClick={handleClearChat}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-rose-400 hover:bg-slate-800"
              >
                <Eraser className="h-4 w-4" />
                Clear Chat
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Call Toast */}
      {callBanner && (
        <div className="flex items-center justify-between bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
          <span>{callBanner}</span>
          <button onClick={() => setCallBanner('')} className="underline">
            End
          </button>
        </div>
      )}

      {/* Search Bar */}
      {showSearchBar && (
        <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in conversation..."
            className="flex-1 bg-transparent text-xs text-white focus:outline-none"
          />
          <button onClick={() => { setSearchQuery(''); setShowSearchBar(false); }}>
            <X className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      )}

      {/* Tight-Spaced 50-50 Divided Message Feed (No extra vertical gap between messages) */}
      <div className="flex-1 space-y-1 overflow-y-auto px-3 py-3 sm:px-5">
        {filteredMessages.map((m) => {
          if (m.isSystemEvent) {
            return (
              <div key={m.id} className="py-1.5 text-center">
                <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-400">
                  {m.text}
                </span>
              </div>
            );
          }

          const isMine = m.senderId === user?.uid;
          const senderColor = getMemberColor(m.senderId);

          return (
            <div key={m.id} className="grid w-full grid-cols-2 gap-1.5">
              {/* LEFT 50%: Opponent / Group Members */}
              <div className="flex flex-col items-start justify-start">
                {!isMine && (
                  <div
                    onContextMenu={(e) => openMessageContext(e, m)}
                    onTouchStart={() => {
                      pressTimer.current = setTimeout(() => setContextMsg({ msg: m, x: 30, y: 240 }), 500);
                    }}
                    onTouchEnd={() => {
                      if (pressTimer.current) clearTimeout(pressTimer.current);
                    }}
                    className="max-w-full cursor-pointer rounded-2xl rounded-tl-sm bg-slate-900 px-3 py-1.5 text-slate-100 shadow-sm"
                  >
                    {!isDirect && (
                      <p className={`text-[11px] font-extrabold leading-tight ${senderColor}`}>
                        ~ {m.senderName} (@{m.senderUsername})
                      </p>
                    )}

                    {m.replyTo && (
                      <div className="my-1 rounded-lg border-l-2 border-emerald-400 bg-slate-950/80 px-2 py-1 text-[11px] text-slate-300">
                        <p className="font-bold text-emerald-400">{m.replyTo.senderName}</p>
                        <p className="truncate">{m.replyTo.text}</p>
                      </div>
                    )}

                    {m.deleted ? (
                      <p className="flex items-center gap-1.5 text-xs italic text-slate-400">
                        <Ban className="h-3.5 w-3.5" />
                        This message was deleted
                      </p>
                    ) : (
                      <>
                        {m.attachmentMeta?.kind === 'image' && m.attachmentMeta.dataUrl && (
                          <img
                            src={m.attachmentMeta.dataUrl}
                            alt={m.attachmentMeta.name}
                            className="my-1 max-h-44 rounded-xl object-cover"
                          />
                        )}
                        <p className="break-words text-sm leading-snug">{m.text}</p>
                      </>
                    )}

                    <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                      {m.edited && <span>(edited)</span>}
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT 50%: My Sent Messages */}
              <div className="flex flex-col items-end justify-end">
                {isMine && (
                  <div
                    onContextMenu={(e) => openMessageContext(e, m)}
                    onTouchStart={() => {
                      pressTimer.current = setTimeout(() => setContextMsg({ msg: m, x: 140, y: 240 }), 500);
                    }}
                    onTouchEnd={() => {
                      if (pressTimer.current) clearTimeout(pressTimer.current);
                    }}
                    className={`max-w-full cursor-pointer rounded-2xl rounded-tr-sm px-3 py-1.5 shadow-sm ${
                      bubbleBg[chatPrefs.chatColor] || bubbleBg.emerald
                    }`}
                  >
                    {m.replyTo && (
                      <div className="my-1 rounded-lg border-l-2 border-white/70 bg-black/20 px-2 py-1 text-[11px]">
                        <p className="font-bold">{m.replyTo.senderName}</p>
                        <p className="truncate opacity-85">{m.replyTo.text}</p>
                      </div>
                    )}

                    {m.deleted ? (
                      <p className="flex items-center gap-1.5 text-xs italic opacity-85">
                        <Ban className="h-3.5 w-3.5" />
                        This message was deleted
                      </p>
                    ) : (
                      <>
                        {m.attachmentMeta?.kind === 'image' && m.attachmentMeta.dataUrl && (
                          <img
                            src={m.attachmentMeta.dataUrl}
                            alt={m.attachmentMeta.name}
                            className="my-1 max-h-44 rounded-xl object-cover"
                          />
                        )}
                        <p className="break-words text-sm leading-snug">{m.text}</p>
                      </>
                    )}

                    <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px] opacity-90">
                      {m.edited && <span>(edited)</span>}
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {!m.deleted && (
                        <>
                          {m.deliveryStatus === 'sent' && <Check className="h-3.5 w-3.5" />}
                          {m.deliveryStatus === 'delivered' && <CheckCheck className="h-3.5 w-3.5" />}
                          {m.deliveryStatus === 'read' && <CheckCheck className="h-3.5 w-3.5 text-amber-300" />}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Reply or Edit Preview Banner */}
      {(replyTarget || editingMsg) && (
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900 px-4 py-2 text-xs">
          <div className="truncate">
            <span className="font-bold text-emerald-400">
              {editingMsg ? 'Editing message:' : `Replying to ${replyTarget.senderName}:`}
            </span>{' '}
            <span className="text-slate-300">{editingMsg ? editingMsg.text : replyTarget.text}</span>
          </div>
          <button
            onClick={() => {
              setReplyTarget(null);
              setEditingMsg(null);
              setInputText('');
            }}
          >
            <X className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      )}

      {/* Bottom Input Bar (Zero Bottom Nav-Bar Below It) */}
      <form
        onSubmit={handleSendOrEdit}
        className="flex items-center gap-2 border-t border-slate-800 bg-slate-900 px-3 py-2.5 sm:px-5"
      >
        <input ref={fileInputRef} type="file" onChange={handleFileUpload} className="hidden" />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Attach Photo, PDF, Doc or Audio"
          className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-emerald-400"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={editingMsg ? 'Edit your message...' : 'Message...'}
          className="flex-1 rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />

        <button
          type="submit"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"
        >
          <SendHorizonal className="h-4 w-4" />
        </button>
      </form>

      {/* Right-Click / Long-Press Context Menu on Any Message */}
      {contextMsg && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: contextMsg.y, left: contextMsg.x }}
          className="fixed z-50 w-48 rounded-2xl border border-slate-700 bg-slate-900 p-1.5 text-xs font-bold shadow-2xl"
        >
          <button
            onClick={() => {
              setReplyTarget(contextMsg.msg);
              setContextMsg(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <Reply className="h-4 w-4 text-emerald-400" />
            Reply
          </button>

          {contextMsg.msg.senderId === user?.uid && !contextMsg.msg.deleted && (
            <button
              onClick={() => {
                setEditingMsg(contextMsg.msg);
                setInputText(contextMsg.msg.text);
                setContextMsg(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
            >
              <Pencil className="h-4 w-4 text-amber-400" />
              Edit
            </button>
          )}

          <button
            onClick={() => {
              setForwardMsg(contextMsg.msg);
              setContextMsg(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <Forward className="h-4 w-4 text-indigo-400" />
            Forward
          </button>

          {contextMsg.msg.attachmentMeta?.dataUrl && (
            <button
              onClick={() => {
                handleDownloadAttachment(contextMsg.msg);
                setContextMsg(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
            >
              <Download className="h-4 w-4 text-cyan-400" />
              Download Media
            </button>
          )}

          <button
            onClick={() => {
              setDeleteDialogMsg(contextMsg.msg);
              setContextMsg(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-rose-400 hover:bg-slate-800"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      )}

      {/* Delete Options Modal: Delete for Everyone | Delete for Me | Cancel */}
      {deleteDialogMsg && (
        <div
          onClick={() => setDeleteDialogMsg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs space-y-2 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-xs font-bold"
          >
            <p className="pb-2 text-sm text-white">Delete message?</p>
            {(deleteDialogMsg.senderId === user?.uid || room.adminId === user?.uid) && !deleteDialogMsg.deleted && (
              <button
                onClick={() => handleDeleteChoice('everyone')}
                className="w-full rounded-xl bg-rose-600 py-2.5 text-white hover:bg-rose-500"
              >
                Delete for Everyone
              </button>
            )}
            <button
              onClick={() => handleDeleteChoice('me')}
              className="w-full rounded-xl bg-slate-800 py-2.5 text-slate-200 hover:bg-slate-700"
            >
              Delete for Me
            </button>
            <button
              onClick={() => setDeleteDialogMsg(null)}
              className="w-full rounded-xl py-2 text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Forward Message Modal */}
      {forwardMsg && (
        <div
          onClick={() => setForwardMsg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 text-xs"
          >
            <h3 className="text-sm font-extrabold text-white">Forward to...</h3>
            <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto">
              {allRooms.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleForwardToRoom(r)}
                  className="flex w-full items-center justify-between rounded-xl bg-slate-950 px-3.5 py-2.5 font-bold text-slate-200 hover:bg-emerald-500 hover:text-slate-950"
                >
                  <span>{r.name}</span>
                  <span>Send →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};