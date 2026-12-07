import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Compass, PlusSquare, LayoutDashboard, UserCircle2, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { NotificationBell } from '../navigation/NotificationBell';

export const SiteLayout: React.FC = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Left: Brand Logo */}
          <Link to="/" className="flex items-center gap-2 text-lg font-black tracking-wider text-white sm:text-xl">
            <span className="inline-block h-3 w-3 rounded-full bg-emerald-400" />
            GRAVEYARDE
          </Link>

          {/* Center/Right: Desktop Navigation */}
          <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
            <Link to="/" className="flex items-center gap-1.5 text-slate-300 transition hover:text-white">
              <Compass className="h-4 w-4 text-slate-400" />
              Explore
            </Link>
            <Link
              to="/submit"
              className="flex items-center gap-1.5 text-emerald-400 transition hover:text-emerald-300"
            >
              <PlusSquare className="h-4 w-4" />
              Submit Idea
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-slate-300 transition hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4 text-slate-400" />
                Dashboard
              </Link>
            )}
          </nav>

          {/* Far Top-Right Corner: Bell Sticker + Instagram Profile Sticker (or Sign In) */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <NotificationBell />

                {/* Instagram-style Profile DP Sticker at Top-Right */}
                <Link
                  to="/profile"
                  title={`@${user.username} • Profile`}
                  className="group relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-500/80 bg-slate-800 text-xs font-black text-emerald-300 shadow-md transition hover:scale-105 hover:border-emerald-400"
                >
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.username} className="h-full w-full object-cover" />
                  ) : user.fullName ? (
                    user.fullName.charAt(0).toUpperCase()
                  ) : (
                    <UserCircle2 className="h-5 w-5" />
                  )}
                </Link>
              </>
            ) : (
              <Link
                to="/auth"
                className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 sm:text-sm"
              >
                Sign In / Join
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-300 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Dropdown Menu */}
        {mobileOpen && (
          <div className="space-y-2 border-t border-slate-800 bg-slate-950 px-4 py-4 md:hidden">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900"
            >
              <Compass className="h-4 w-4 text-emerald-400" />
              Explore Archive
            </Link>
            <Link
              to="/submit"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-emerald-400 hover:bg-slate-900"
            >
              <PlusSquare className="h-4 w-4" />
              Submit Idea / Project
            </Link>
            {user && (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                  Creator Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-900"
                >
                  <UserCircle2 className="h-4 w-4 text-emerald-400" />
                  My Profile (@{user.username})
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
};