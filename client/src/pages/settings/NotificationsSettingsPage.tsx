import React, { useState } from 'react';
import { apiRequest } from '../../api/http';
import { SettingsLayout } from './SettingsLayout';

export const NotificationsSettingsPage: React.FC = () => {
  const [likes, setLikes] = useState(true);
  const [comments, setComments] = useState(true);
  const [proposals, setProposals] = useState(true);
  const [messages, setMessages] = useState(true);
  const [toast, setToast] = useState('');

  const handleSave = async () => {
    await apiRequest('/workspace/users/me', {
      method: 'PATCH',
      body: JSON.stringify({
        preferences: { notifications: { likes, comments, proposals, messages } },
      }),
    }).catch(() => {});
    setToast('Notification preferences saved!');
  };

  return (
    <SettingsLayout title="Notification Settings" toast={toast}>
      <div className="space-y-3">
        {[
          { label: 'Likes', val: likes, set: setLikes },
          { label: 'Comments & Tags', val: comments, set: setComments },
          { label: 'Team Proposals', val: proposals, set: setProposals },
          { label: 'Direct & Group Messages', val: messages, set: setMessages },
        ].map((item) => (
          <label
            key={item.label}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm"
          >
            <span>{item.label}</span>
            <input
              type="checkbox"
              checked={item.val}
              onChange={(e) => item.set(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>
        ))}
        <button
          onClick={handleSave}
          className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-bold text-slate-950"
        >
          Save Notifications
        </button>
      </div>
    </SettingsLayout>
  );
};