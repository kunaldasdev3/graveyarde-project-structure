import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { NotificationBell } from '../navigation/NotificationBell';

export const SiteLayout: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-wider text-white">
            <span className="inline-block h-3 w-3 rounded-full bg-emerald-400" />
            GRAVEYARDE
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" className="text-slate-300 hover:text-white">
              Explore
            </Link>
            <Link to="/submit" className="text-emerald-400 hover:text-emerald-300">
              + Submit Idea / Project
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="text-slate-300 hover:text-white">
                  Dashboard (@{user.username})
                </Link>
                <NotificationBell />
                <button
                  onClick={logout}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Sign In / Join
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};