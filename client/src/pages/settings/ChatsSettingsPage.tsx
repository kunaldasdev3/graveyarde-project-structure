import React, { useState } from 'react';
import { apiRequest } from '../../api/http';
import { SettingsLayout } from './SettingsLayout';

export const ChatsSettingsPage: React.FC = () => {
  const saved = JSON.parse(
    localStorage.getItem('graveyarde_chat_prefs') ||
      '{"chatColor":"emerald","chatFont":"sans","chatFontSize":"base"}'
  );
  const [chatColor, setChatColor] = useState(saved.chatColor);
  const [chatFont, setChatFont] = useState<'sans' | 'mono' | 'serif'>(saved.chatFont);
  const [chatFontSize, setChatFontSize] = useState<'sm' | 'base' | 'lg'>(saved.chatFontSize);
  const [toast, setToast] = useState('');

  const handleSave = async () => {
    localStorage.setItem('graveyarde_chat_prefs', JSON.stringify({ chatColor, chatFont, chatFontSize }));
    await apiRequest('/workspace/users/me', {
      method: 'PATCH',
      body: JSON.stringify({ preferences: { chatColor, chatFont, chatFontSize } }),
    }).catch(() => {});
    setToast('Chat style saved!');
  };

  return (
    <SettingsLayout title="Chats Settings" toast={toast}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400">Bubble Color</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {['emerald', 'indigo', 'amber', 'rose', 'cyan'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChatColor(c)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize ${
                  chatColor === c ? 'bg-emerald-500 text-slate-950' : 'bg-slate-950 text-slate-400'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-400">Font Style</label>
            <select
              value={chatFont}
              onChange={(e) => setChatFont(e.target.value as any)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="sans">Sans-Serif</option>
              <option value="mono">Monospace</option>
              <option value="serif">Serif</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400">Font Size</label>
            <select
              value={chatFontSize}
              onChange={(e) => setChatFontSize(e.target.value as any)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="sm">Small</option>
              <option value="base">Medium</option>
              <option value="lg">Large</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-bold text-slate-950"
        >
          Save Chat Style
        </button>
      </div>
    </SettingsLayout>
  );
};