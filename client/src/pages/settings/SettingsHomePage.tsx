import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserCog,
  Bookmark,
  Activity,
  Archive,
  Sun,
  MessageSquare,
  Bell,
  Globe,
  LogOut,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export const SettingsHomePage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // proceed with local cleanup
    }
    logout();
    navigate('/auth');
  };

  const menuItems = [
    { to: '/settings/account', label: 'Account, DP & Qualifications', icon: <UserCog className="h-4 w-4 text-emerald-400" /> },
    { to: '/settings/saved', label: 'Saved Items', icon: <Bookmark className="h-4 w-4 text-amber-400" /> },
    { to: '/settings/activity', label: 'Activity Log & App Time', icon: <Activity className="h-4 w-4 text-indigo-400" /> },
    { to: '/settings/archive', label: 'Archive & Status History', icon: <Archive className="h-4 w-4 text-cyan-400" /> },
    { to: '/settings/themes', label: 'Themes (Light & Dark)', icon: <Sun className="h-4 w-4 text-amber-400" /> },
    { to: '/settings/chats', label: 'Chats (Color, Font & Size)', icon: <MessageSquare className="h-4 w-4 text-emerald-400" /> },
    { to: '/settings/notifications', label: 'Notifications', icon: <Bell className="h-4 w-4 text-rose-400" /> },
    { to: '/settings/language', label: 'App Language (World)', icon: <Globe className="h-4 w-4 text-indigo-400" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <Link to="/profile" className="rounded-full bg-slate-900 p-2 text-slate-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-xl font-extrabold text-white sm:text-2xl">Settings & Activity</h1>
        </div>

        <div className="mt-6 space-y-2.5">
          {menuItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 px-5 py-4 text-sm font-bold text-white transition hover:border-emerald-500"
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </Link>
          ))}

          {/* 9th Action: Logout */}
          <button
            onClick={handleLogout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 py-4 text-sm font-bold text-rose-400 transition hover:bg-rose-500 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};