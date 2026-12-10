import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { apiRequest } from '../../api/http';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = () => {
    setLoading(true);
    apiRequest<{ notifications: NotificationItem[] }>('/notifications')
      .then((res) => setItems(res.notifications))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const markAllRead = async () => {
    await apiRequest('/notifications/read-all', { method: 'PATCH' });
    setItems(items.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-emerald-400" />
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">Activity & Notifications</h1>
          </div>

          {items.some((i) => !i.read) && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-emerald-400 hover:border-emerald-500"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-slate-400">Loading notifications...</p>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-800 p-12 text-center text-sm text-slate-400">
            No notifications yet. When someone tags you, likes/reposts your idea, follows you, or sends a team proposal, it appears here.
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {items.map((n) => (
              <Link
                key={n.id}
                to={n.link}
                className={`flex items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                  n.read
                    ? 'border-slate-800 bg-slate-900/50 text-slate-400'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-slate-100'
                }`}
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    {n.type.replace('_', ' ')}
                  </span>
                  <p className="mt-0.5 text-sm font-bold text-white">{n.title}</p>
                  <p className="mt-0.5 text-xs">{n.message}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-500">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};