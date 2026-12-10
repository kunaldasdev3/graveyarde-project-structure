import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, PlaySquare, Send, Search, UserCircle2, Bell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiRequest } from '../../api/http';

export const SiteLayout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [isScrolling, setIsScrolling] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Apply persisted Light/Dark theme on load
  useEffect(() => {
    const savedTheme = localStorage.getItem('graveyarde_theme');
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, []);

  // Poll unread notifications count for the top-right Bell badge
  useEffect(() => {
    if (!user) return;
    const fetchUnread = () => {
      apiRequest<{ unreadCount: number }>('/notifications')
        .then((res) => setUnreadCount(res.unreadCount))
        .catch(() => {});
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 15000);
    return () => clearInterval(timer);
  }, [user, location.pathname]);

  // Hide top navbar, bottom pill navbar & side scrollbar while actively scrolling; show when steady
  useEffect(() => {
    let scrollTimer: ReturnType<typeof setTimeout>;
    const handleScroll = () => {
      setIsScrolling(true);
      document.documentElement.classList.add('is-scrolling');
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        setIsScrolling(false);
        document.documentElement.classList.remove('is-scrolling');
      }, 280);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimer);
    };
  }, []);

  const isActive = (path: string) => location.pathname === path;

  // Hide bottom pill dock inside full-screen chat rooms for pure messaging focus
  const isFullChatRoom = location.pathname.startsWith('/messages/room/');

  return (
    <div className="min-h-screen bg-slate-950 pb-24 text-slate-100 transition-colors duration-200">
      {/* Top Bar: GRAVEYARDE + Continuous Blinking Dot on Left, Bell Routing to /notifications on Right */}
      <header
        className={`sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur transition-transform duration-300 ${
          isScrolling ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-black tracking-wider text-white sm:text-xl">
            <span className="graveyarde-dot-blink inline-block h-3 w-3 rounded-full bg-emerald-400" />
            <span>GRAVEYARDE</span>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/notifications"
                aria-label="Notifications"
                title="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-100 transition hover:border-emerald-500"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-extrabold text-slate-950">
                    {unreadCount}
                  </span>
                )}
              </Link>
            ) : (
              <Link
                to="/auth"
                className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Sign In / Join
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      {/* Floating Rounded Pill Bottom Navigation (Matches Image 1 & Auto-Hides on Scroll) */}
      {!isFullChatRoom && (
        <div
          className={`fixed bottom-4 left-0 right-0 z-50 flex justify-center px-4 transition-all duration-300 ${
            isScrolling ? 'translate-y-24 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
          }`}
        >
          <nav
            aria-label="Floating Bottom Dock"
            className="flex w-full max-w-md items-center justify-between rounded-full border border-slate-800 bg-slate-900/95 px-3 py-2 shadow-2xl backdrop-blur"
          >
            {/* 1. Home */}
            <Link
              to="/"
              title="Home"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                isActive('/')
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Home className="h-5 w-5" />
            </Link>

            {/* 2. Post (Project / Idea / Reel) */}
            <Link
              to="/submit"
              title="Post Project, Idea or Glimpse"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                isActive('/submit')
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <PlaySquare className="h-5 w-5" />
            </Link>

            {/* 3. Messages (Paper-Plane Icon) */}
            <Link
              to={user ? '/messages' : '/auth'}
              title="Messages"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                location.pathname.startsWith('/messages')
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Send className="h-5 w-5" />
            </Link>

            {/* 4. Search */}
            <Link
              to="/?search=1#explore"
              title="Search Projects, Repos & Profiles"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                location.hash === '#explore'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Search className="h-5 w-5" />
            </Link>

            {/* 5. Profile DP */}
            <Link
              to={user ? '/profile' : '/auth'}
              title="Profile"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                isActive('/profile') || location.pathname.startsWith('/settings')
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-emerald-400"
                />
              ) : (
                <UserCircle2 className="h-6 w-6" />
              )}
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
};