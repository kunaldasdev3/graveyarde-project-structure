import React, { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, PlaySquare, Send, Search, UserCircle2, Bell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiRequest } from '../../api/http';

export const SiteLayout: React.FC = () => {
  const { user, accounts, switchAccount } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [hideTopNav, setHideTopNav] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const savedTheme = localStorage.getItem('graveyarde_theme');
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, []);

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

// Scroll down -> hide top navbar | Slight scroll up -> show top navbar
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY <= 20) {
        setHideTopNav(false);
      } else if (currentY > lastScrollY.current + 6) {
        // Scrolling down -> hide top navbar
        setHideTopNav(true);
      } else if (currentY < lastScrollY.current - 6) {
        // Slight scroll up -> show top navbar
        setHideTopNav(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  // Show the Home top navbar ONLY on the Home page ('/')
  const showHomeTopBar = location.pathname === '/';

  // Hide bottom pill dock only inside full-screen chat rooms
  const isFullChatRoom = location.pathname.startsWith('/messages/room/');

  // Double-clicking Profile icon switches to the next logged-in account
  const handleProfileDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    if (accounts.length > 1) {
      const currentIdx = accounts.findIndex((a) => a.user.uid === user.uid);
      const nextAccount = accounts[(currentIdx + 1) % accounts.length];
      switchAccount(nextAccount.user.uid);
      navigate('/profile');
    } else {
      navigate('/auth?addAccount=true');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-24 text-slate-100 transition-colors duration-200">
      {/* Top Bar: ONLY shown on Home Page ('/') */}
      {showHomeTopBar && (
        <header
          className={`sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur transition-transform duration-300 ${
            hideTopNav ? '-translate-y-full' : 'translate-y-0'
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
      )}

      <main>
        <Outlet />
      </main>

      {/* Constant Fixed Bottom Pill Navigation Bar */}
      {!isFullChatRoom && (
        <div className="fixed bottom-4 left-0 right-0 z-50 flex justify-center px-4">
          <nav
            aria-label="Floating Bottom Dock"
            className="flex w-full max-w-md items-center justify-between rounded-full border border-slate-800 bg-slate-900/95 px-3 py-2 shadow-2xl backdrop-blur"
          >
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

            <Link
              to="/submit"
              title="Post"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                isActive('/submit')
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <PlaySquare className="h-5 w-5" />
            </Link>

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

            <Link
              to="/?search=1#explore"
              title="Search"
              className={`flex h-11 w-14 items-center justify-center rounded-full transition ${
                location.hash === '#explore'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Search className="h-5 w-5" />
            </Link>

            <Link
              to={user ? '/profile' : '/auth'}
              onDoubleClick={handleProfileDoubleClick}
              title="Profile (Double-click to switch account)"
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