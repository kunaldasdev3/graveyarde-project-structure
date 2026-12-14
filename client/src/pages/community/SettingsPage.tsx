import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Activity,
  Archive,
  Sun,
  Moon,
  UserCog,
  MessageSquare,
  Bell,
  Globe,
  LogOut,
  ArrowLeft,
  ChevronRight,
  Clock,
  UserPlus,
  ArrowLeftRight,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth, User } from '../../contexts/AuthContext';

const WORLD_LANGUAGES = [
  'English (US)',
  'English (UK)',
  'हिन्दी (Hindi)',
  'मराठी (Marathi)',
  'বাংলা (Bengali)',
  'தமிழ் (Tamil)',
  'తెలుగు (Telugu)',
  'ગુજરાતી (Gujarati)',
  'ಕನ್ನಡ (Kannada)',
  'മലയാളം (Malayalam)',
  'ਪੰਜਾਬੀ (Punjabi)',
  'Español (Spanish)',
  'Français (French)',
  'Deutsch (German)',
  'Português (Portuguese)',
  'Italiano (Italian)',
  'Русский (Russian)',
  'العربية (Arabic)',
  '中文 (Simplified Chinese)',
  '日本語 (Japanese)',
  '한국어 (Korean)',
  'Türkçe (Turkish)',
  'Tiếng Việt (Vietnamese)',
  'Bahasa Indonesia',
  'Kiswahili (Swahili)',
];

export const SettingsPage: React.FC = () => {
  const { section } = useParams<{ section?: string }>();
  const { user, accounts, switchAccount, updateUser, logout, appUsageSeconds } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  // Account fields
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [qualification, setQualification] = useState('');
  const [statusText, setStatusText] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [skillsInput, setSkillsInput] = useState('');

  // App & Chat Preferences
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [language, setLanguage] = useState('English (US)');
  const [chatColor, setChatColor] = useState('emerald');
  const [chatFont, setChatFont] = useState<'sans' | 'mono' | 'serif'>('sans');
  const [chatFontSize, setChatFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [notifLikes, setNotifLikes] = useState(true);
  const [notifComments, setNotifComments] = useState(true);
  const [notifProposals, setNotifProposals] = useState(true);
  const [notifMessages, setNotifMessages] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    apiRequest(`/workspace/users/${user.username}`).then((res: any) => {
      setProfileData(res);
      const p = res.profile;
      setFullName(p.fullName || '');
      setBio(p.bio || '');
      setEducation(p.education || '');
      setQualification(p.qualification || '');
      setStatusText(p.statusText || '');
      setAvatarUrl(p.avatarUrl || '');
      setSkillsInput((p.skills || []).join(', '));

      if (p.preferences) {
        setTheme(p.preferences.theme || 'dark');
        setLanguage(p.preferences.language || 'English (US)');
        setChatColor(p.preferences.chatColor || 'emerald');
        setChatFont(p.preferences.chatFont || 'sans');
        setChatFontSize(p.preferences.chatFontSize || 'base');
        if (p.preferences.notifications) {
          setNotifLikes(p.preferences.notifications.likes);
          setNotifComments(p.preferences.notifications.comments);
          setNotifProposals(p.preferences.notifications.proposals);
          setNotifMessages(p.preferences.notifications.messages);
        }
      }
    });
  }, [user, navigate]);

  const handleDpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      alert('Please select an image under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAll = async (customTheme?: 'dark' | 'light') => {
    setSaving(true);
    setToast('');
    const activeTheme = customTheme || theme;
    try {
      const res = await apiRequest<{ user: User }>('/workspace/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          bio,
          education,
          qualification,
          statusText,
          avatarUrl,
          skills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
          preferences: {
            theme: activeTheme,
            language,
            chatColor,
            chatFont,
            chatFontSize,
            notifications: {
              likes: notifLikes,
              comments: notifComments,
              proposals: notifProposals,
              messages: notifMessages,
            },
          },
        }),
      });
      updateUser(res.user);
      localStorage.setItem('graveyarde_theme', activeTheme);
      localStorage.setItem('graveyarde_lang', language);
      localStorage.setItem(
        'graveyarde_chat_prefs',
        JSON.stringify({ chatColor, chatFont, chatFontSize })
      );
      if (activeTheme === 'light') {
        document.documentElement.classList.add('light-theme');
      } else {
        document.documentElement.classList.remove('light-theme');
      }
      setToast('Saved!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // continue local cleanup
    }
    logout();
    navigate('/auth');
  };

  const menuRoutes = [
    { slug: 'account', label: 'Account, DP & Qualifications', icon: <UserCog className="h-4 w-4 text-emerald-400" /> },
    { slug: 'saved', label: 'Saved Items', icon: <Bookmark className="h-4 w-4 text-amber-400" /> },
    { slug: 'activity', label: 'Activity Log & App Time', icon: <Activity className="h-4 w-4 text-indigo-400" /> },
    { slug: 'archive', label: 'Archive & Status History', icon: <Archive className="h-4 w-4 text-cyan-400" /> },
    { slug: 'themes', label: 'Themes (Light & Dark)', icon: <Sun className="h-4 w-4 text-amber-400" /> },
    { slug: 'chats', label: 'Chats (Color, Font & Size)', icon: <MessageSquare className="h-4 w-4 text-emerald-400" /> },
    { slug: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4 text-rose-400" /> },
    { slug: 'language', label: 'App Language (World)', icon: <Globe className="h-4 w-4 text-indigo-400" /> },
  ];

  // Format total app usage into Hours & Minutes
  const usageHours = Math.floor(appUsageSeconds / 3600);
  const usageMinutes = Math.floor((appUsageSeconds % 3600) / 60);

  // Main Settings & Activity Directory (/settings)
  if (!section) {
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
            {menuRoutes.map((item) => (
              <Link
                key={item.slug}
                to={`/settings/${item.slug}`}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 px-5 py-4 text-sm font-bold text-white transition hover:border-emerald-500"
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
            ))}

            <button
              onClick={handleLogout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 py-4 text-sm font-bold text-rose-400 hover:bg-rose-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <Link to="/settings" className="rounded-full bg-slate-900 p-2 text-slate-300 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl font-extrabold capitalize text-white">{section}</h1>
          </div>
          {toast && <span className="text-xs font-bold text-emerald-400">{toast}</span>}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          {/* 1. ACCOUNT, DP & QUALIFICATIONS + ADD / SWITCH ACCOUNT AT BOTTOM */}
          {section === 'account' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-800 text-xl font-bold text-emerald-400">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="DP" className="h-full w-full object-cover" />
                  ) : (
                    fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Change Profile Photo (DP)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDpUpload}
                    className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-1 file:text-xs file:font-bold file:text-slate-950"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-400">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400">Live Status</label>
                  <input
                    type="text"
                    value={statusText}
                    onChange={(e) => setStatusText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-400">Education</label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400">Qualification</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400">Skills (comma separated)</label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <button
                onClick={() => handleSaveAll()}
                disabled={saving}
                className="w-full rounded-full bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                {saving ? 'Saving...' : 'Save Account Changes'}
              </button>

              {/* Add Account & Switch Account Options at Bottom */}
              <div className="mt-6 border-t border-slate-800 pt-5 space-y-3">
                <p className="text-xs font-bold uppercase text-slate-400">Multi-Account Controls</p>

                {accounts.length > 1 && (
                  <div className="space-y-1.5">
                    {accounts.map((acc) => (
                      <button
                        key={acc.user.uid}
                        type="button"
                        onClick={() => {
                          switchAccount(acc.user.uid);
                          navigate('/profile');
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-bold ${
                          acc.user.uid === user?.uid
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                            : 'border-slate-800 bg-slate-950 text-slate-200'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          Switch to @{acc.user.username}
                        </span>
                        {acc.user.uid === user?.uid && <span>Active</span>}
                      </button>
                    ))}
                  </div>
                )}

                <Link
                  to="/auth?addAccount=true"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 py-3 text-xs font-bold text-emerald-400 hover:border-emerald-500"
                >
                  <UserPlus className="h-4 w-4" />
                  Add Account / Create New Account (Keep Current Logged In)
                </Link>
              </div>
            </div>
          )}

          {/* 2. SAVED ITEMS */}
          {section === 'saved' && (
            <div className="space-y-3">
              {(profileData?.savedProjects || []).length === 0 ? (
                <p className="text-sm text-slate-400">No saved items yet.</p>
              ) : (
                profileData.savedProjects.map((p: any) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.slug}`}
                    className="block rounded-xl border border-slate-800 bg-slate-950 p-4 hover:border-emerald-500"
                  >
                    <p className="font-bold text-white">{p.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{p.shortDescription}</p>
                  </Link>
                ))
              )}
            </div>
          )}

          {/* 3. ACTIVITY LOG + APP-USING TIME */}
          {section === 'activity' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="flex items-center gap-3">
                  <Clock className="h-7 w-7 text-emerald-400" />
                  <div>
                    <p className="text-xs font-bold uppercase text-emerald-400">App-Using Time</p>
                    <p className="text-2xl font-black text-white">
                      {usageHours} hrs {usageMinutes} mins
                    </p>
                  </div>
                </div>
                <span className="text-xs text-slate-400">Live tracked</span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-slate-950 p-4">
                  <p className="text-xl font-black text-emerald-400">
                    {profileData?.submittedProjects?.length || 0}
                  </p>
                  <p className="text-xs text-slate-400">Posts</p>
                </div>
                <div className="rounded-xl bg-slate-950 p-4">
                  <p className="text-xl font-black text-rose-400">
                    {profileData?.likedProjects?.length || 0}
                  </p>
                  <p className="text-xs text-slate-400">Likes</p>
                </div>
                <div className="rounded-xl bg-slate-950 p-4">
                  <p className="text-xl font-black text-indigo-400">
                    {profileData?.userComments?.length || 0}
                  </p>
                  <p className="text-xs text-slate-400">Comments</p>
                </div>
              </div>
            </div>
          )}

          {/* 4. ARCHIVE */}
          {section === 'archive' && (
            <div className="space-y-2">
              {(profileData?.profile?.statusHistory || []).length === 0 ? (
                <p className="text-sm text-slate-400">No archived status updates yet.</p>
              ) : (
                profileData.profile.statusHistory.map((st: any, i: number) => (
                  <div key={i} className="flex justify-between rounded-lg bg-slate-950 p-3 text-xs">
                    <span>{st.text}</span>
                    <span className="text-slate-400">{new Date(st.createdAt).toLocaleDateString()}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 5. THEMES */}
          {section === 'themes' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setTheme('dark');
                  handleSaveAll('dark');
                }}
                className={`flex items-center gap-3 rounded-2xl border p-5 text-left ${
                  theme === 'dark' ? 'border-emerald-500 bg-slate-950' : 'border-slate-800 bg-slate-950/40'
                }`}
              >
                <Moon className="h-6 w-6 text-emerald-400" />
                <div>
                  <p className="font-bold">Dark Theme</p>
                  <p className="text-xs opacity-75">High-contrast nocturnal mode</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTheme('light');
                  handleSaveAll('light');
                }}
                className={`flex items-center gap-3 rounded-2xl border p-5 text-left ${
                  theme === 'light' ? 'border-emerald-500 bg-white text-slate-900' : 'border-slate-800 bg-slate-950/40'
                }`}
              >
                <Sun className="h-6 w-6 text-amber-500" />
                <div>
                  <p className="font-bold">Light Theme</p>
                  <p className="text-xs opacity-75">Full daylight high-contrast mode</p>
                </div>
              </button>
            </div>
          )}

          {/* 6. CHATS */}
          {section === 'chats' && (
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
                onClick={() => handleSaveAll()}
                className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-bold text-slate-950"
              >
                Save Chat Style
              </button>
            </div>
          )}

          {/* 7. NOTIFICATIONS */}
          {section === 'notifications' && (
            <div className="space-y-3">
              {[
                { label: 'Likes', val: notifLikes, set: setNotifLikes },
                { label: 'Comments & Tags', val: notifComments, set: setNotifComments },
                { label: 'Team Proposals', val: notifProposals, set: setNotifProposals },
                { label: 'Direct & Group Messages', val: notifMessages, set: setNotifMessages },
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
                onClick={() => handleSaveAll()}
                className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-bold text-slate-950"
              >
                Save Notifications
              </button>
            </div>
          )}

          {/* 8. LANGUAGE */}
          {section === 'language' && (
            <div className="space-y-4">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm"
              >
                {WORLD_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleSaveAll()}
                className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-bold text-slate-950"
              >
                Apply Language
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};