import React from 'react';
import { ShieldCheck, MessageSquareText } from 'lucide-react';
import { DesktopChatSidebar } from '../../components/messages/DesktopChatSidebar';

export const MessagesInboxPage: React.FC = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Left 30% on Desktop | 100% on Mobile */}
      <DesktopChatSidebar isMobileFullPage={true} />

      {/* Right 70% Empty State on Desktop */}
      <div className="hidden flex-col items-center justify-center bg-slate-950 p-8 text-center md:flex md:w-[70%]">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          <MessageSquareText className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-white">GRAVEYARDE Encrypted Messenger</h2>
        <p className="mt-1.5 max-w-md text-xs text-slate-400">
          Select a conversation, your personal <strong>(You)</strong> self-chat, or a project team group on the left to start messaging.
        </p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3.5 py-1 text-[11px] text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          End-to-End Encrypted • 30% / 70% Desktop Split View
        </p>
      </div>
    </div>
  );
};