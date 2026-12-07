import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  Settings,
  Grid,
  Film,
  Bookmark,
  Activity,
  Trash2,
  LogOut,
  MapPin,
  Calendar,
  Plus,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth, User } from '../../contexts/AuthContext';

type TabKey = 'posts' | 'reels' | 'saved' | 'activity' | 'settings';

export const UserProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const targetUsername = username || user?.username;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('posts');

  // Editable Profile / Insta Bio & DP state
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [statusText, setStatusText] = useState('');
  const [location, setLocation] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const loadProfile = () => {
    if (!targetUsername) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiRequest(`/workspace/users/${targetUsername}`)
      .then((res: any) => {
        setData(res);
        setFullName(res.profile.fullName || '');
        setBio(res.profile.bio || '');
        setStatusText(res.profile.statusText || '');
        setLocation(res.profile.location || '');
        setAvatarUrl(res.profile.avatarUrl || '');
        setCoverUrl(res.profile.coverUrl || '');
        setSkillsInput((res.profile.skills || []).join(', '));
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, [targetUsername]);

  // Convert local device image to Data URL so DP changes immediately & stays visible to everyone
  const handleDpFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      alert('Please select an image under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await apiRequest<{ user: User }>('/workspace/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          bio,
          statusText,
          location,
          avatarUrl,
          coverUrl,
          skills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      updateUser(res.user);
      setSaveMsg('Profile, DP & Bio saved!');
      loadProfile();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (projectId: string, title: string) => {
    if (!window.confirm(`Delete "${title}" permanently from your feed?`)) return;
    try {
      await apiRequest(`/projects/${projectId}`, { method: 'DELETE' });
      loadProfile();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading profile...</div>;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-300">
        <p className="text-xl font-bold text-rose-400">Profile not found.</p>
        <Link to="/" className="mt-4 inline-block text-emerald-400 hover:underline">
          ← Back to Explore
        </Link>
      </div>
    );
  }

  const { profile, submittedProjects, savedProjects, likedProjects, userComments, collaborations } = data;
  const isOwnProfile = user?.uid === profile.uid;

  const standardProjects = submittedProjects.filter((p: any) => p.entryType !== 'reel');
  const reels = submittedProjects.filter((p: any) => p.entryType === 'reel');

  return (
    <div className="min-h-screen bg-slate-950 pb-20 text-slate-100">
      {/* Cover Banner */}
      <div className="relative h-40 w-full bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 sm:h-52">
        {profile.coverUrl && (
          <img src={profile.coverUrl} alt="Cover" className="h-full w-full object-cover opacity-75" />
        )}
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* DP & Name Header */}
        <div className="relative -mt-14 flex flex-col justify-between gap-4 sm:-mt-16 sm:flex-row sm:items-end">
          <div className="flex items-end gap-4">
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-slate-950 bg-slate-800 text-3xl font-black text-emerald-400 shadow-xl sm:h-32 sm:w-32">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={profile.fullName} className="h-full w-full object-cover" />
              ) : (
                profile.fullName.charAt(0).toUpperCase()
              )}
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  title="Change DP"
                  className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="pb-1">
              <h1 className="text-xl font-extrabold text-white sm:text-3xl">{profile.fullName}</h1>
              <p className="text-xs text-slate-400 sm:text-sm">@{profile.username}</p>
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('settings')}
                className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:border-emerald-500"
              >
                <Settings className="h-3.5 w-3.5" />
                Edit Profile
              </button>
              <Link
                to="/submit"
                className="flex items-center gap-1 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Plus className="h-3.5 w-3.5" />
                New Post
              </Link>
            </div>
          )}
        </div>

        {/* Public Bio & Status (Visible to Everyone) */}
        <div className="mt-5 space-y-3">
          {profile.statusText && (
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {profile.statusText}
            </div>
          )}

          {profile.bio ? (
            <p className="max-w-2xl whitespace-pre-line text-sm leading-relaxed text-slate-200">{profile.bio}</p>
          ) : (
            isOwnProfile && (
              <p className="text-xs italic text-slate-500">
                No bio yet — click Edit Profile to add your Instagram-style bio.
              </p>
            )
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            {profile.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {profile.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </span>
          </div>

          {profile.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.skills.map((skill: string) => (
                <span key={skill} className="rounded-md bg-slate-900 px-2.5 py-1 text-xs text-slate-300">
                  #{skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Stats Row */}
        <div className="mt-6 grid grid-cols-4 divide-x divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/50 py-3.5 text-center">
          <div>
            <p className="text-base font-extrabold text-white sm:text-lg">{standardProjects.length}</p>
            <p className="text-[11px] text-slate-400 sm:text-xs">Posts</p>
          </div>
          <div>
            <p className="text-base font-extrabold text-white sm:text-lg">{reels.length}</p>
            <p className="text-[11px] text-slate-400 sm:text-xs">Reels</p>
          </div>
          <div>
            <p className="text-base font-extrabold text-emerald-400 sm:text-lg">{collaborations.length}</p>
            <p className="text-[11px] text-slate-400 sm:text-xs">Teams</p>
          </div>
          <div>
            <p className="text-base font-extrabold text-amber-400 sm:text-lg">{savedProjects.length}</p>
            <p className="text-[11px] text-slate-400 sm:text-xs">Saved</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex gap-1 overflow-x-auto border-b border-slate-800 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-3 whitespace-nowrap transition ${
              activeTab === 'posts' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Posts ({standardProjects.length})
          </button>
          <button
            onClick={() => setActiveTab('reels')}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-3 whitespace-nowrap transition ${
              activeTab === 'reels' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            Reels ({reels.length})
          </button>
          {isOwnProfile && (
            <>
              <button
                onClick={() => setActiveTab('saved')}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-3 whitespace-nowrap transition ${
                  activeTab === 'saved' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                Saved ({savedProjects.length})
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-3 whitespace-nowrap transition ${
                  activeTab === 'activity' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                Activity
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-3 whitespace-nowrap transition ${
                  activeTab === 'settings' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Settings className="h-3.5 w-3.5" />
                Settings
              </button>
            </>
          )}
        </div>

        {/* Posts Tab */}
        {activeTab === 'posts' && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {standardProjects.length === 0 ? (
              <p className="col-span-2 py-12 text-center text-sm text-slate-500">No projects or ideas posted yet.</p>
            ) : (
              standardProjects.map((p: any) => (
                <div key={p.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="uppercase text-emerald-400">{p.status.replace('_', ' ')}</span>
                      <span className="text-slate-400">{p.category}</span>
                    </div>
                    <Link to={`/projects/${p.slug}`}>
                      <h3 className="mt-2 text-lg font-bold text-white hover:text-emerald-400">{p.title}</h3>
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{p.shortDescription}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
                    <span>♥ {p.likes.length} • 💬 {p.commentsCount}</span>
                    {isOwnProfile && (
                      <button
                        onClick={() => handleDeleteProject(p.id, p.title)}
                        className="flex items-center gap-1 font-semibold text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Reels Tab */}
        {activeTab === 'reels' && (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {reels.length === 0 ? (
              <div className="col-span-3 rounded-2xl border border-dashed border-slate-800 py-12 text-center">
                <p className="text-sm text-slate-400">No pitch reels posted yet.</p>
              </div>
            ) : (
              reels.map((r: any) => (
                <div key={r.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <div>
                    <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-300">
                      Pitch Reel
                    </span>
                    <Link to={`/projects/${r.slug}`}>
                      <h3 className="mt-2 font-bold text-white hover:text-emerald-400">{r.title}</h3>
                    </Link>
                    <p className="mt-1 line-clamp-3 text-xs text-slate-400">{r.shortDescription}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-2 text-xs text-slate-400">
                    <span>♥ {r.likes.length}</span>
                    {isOwnProfile && (
                      <button
                        onClick={() => handleDeleteProject(r.id, r.title)}
                        className="flex items-center gap-1 font-semibold text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Saved Tab */}
        {activeTab === 'saved' && isOwnProfile && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {savedProjects.length === 0 ? (
              <p className="col-span-2 py-12 text-center text-sm text-slate-500">No saved projects yet.</p>
            ) : (
              savedProjects.map((p: any) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.slug}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-amber-500/50"
                >
                  <span className="text-xs text-amber-400">Saved • {p.category}</span>
                  <h3 className="mt-1 text-lg font-bold text-white">{p.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{p.shortDescription}</p>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && isOwnProfile && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="text-sm font-bold uppercase text-slate-400">Liked Projects ({likedProjects.length})</h3>
              <div className="mt-3 space-y-2">
                {likedProjects.map((p: any) => (
                  <Link key={p.id} to={`/projects/${p.slug}`} className="block text-sm text-emerald-400 hover:underline">
                    ♥ {p.title}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="text-sm font-bold uppercase text-slate-400">Your Comments ({userComments.length})</h3>
              <div className="mt-3 space-y-2">
                {userComments.map((c: any) => (
                  <div key={c.id} className="rounded-lg bg-slate-950 p-3 text-xs text-slate-300">
                    &ldquo;{c.content}&rdquo;
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab (DP File Upload + Bio + Status) */}
        {activeTab === 'settings' && isOwnProfile && (
          <form onSubmit={handleSaveSettings} className="mt-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-bold text-white">Edit Profile, DP & Bio</h2>
            {saveMsg && <p className="text-xs font-semibold text-emerald-400">{saveMsg}</p>}

            {/* DP Picker from Device or URL */}
            <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-800 text-xl font-bold text-emerald-400">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  fullName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1 space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Upload New DP from Device (or paste image URL below)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDpFileUpload}
                  className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-slate-950"
                />
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Or paste DP image URL (https://...)"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-400">Display Name</label>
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
                  placeholder="Building an indie game..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400">Instagram-Style Bio (Public)</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a short bio everyone can see on your profile..."
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-400">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Mumbai, India"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400">Skills (comma separated)</label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="React, Unity, UI/UX"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        )}

        {/* Bottom Logout Option */}
        {isOwnProfile && (
          <div className="mt-14 border-t border-slate-800 pt-8 text-center">
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-8 py-3 text-sm font-bold text-rose-400 transition hover:bg-rose-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};