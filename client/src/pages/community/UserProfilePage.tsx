import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Settings,
  Grid,
  Film,
  GitBranch,
  Repeat2,
  GraduationCap,
  Award,
  MapPin,
  LayoutDashboard,
  UserPlus,
  UserCheck,
  Pencil,
  ArrowLeftRight,
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

type ProfileTab = 'feeds' | 'glimpses' | 'repos' | 'reposts';

export const UserProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user, accounts, switchAccount } = useAuth();
  const navigate = useNavigate();

  const targetUsername = username || user?.username;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>('feeds');
  const [showSwitcher, setShowSwitcher] = useState(false);

  const loadProfile = () => {
    if (!targetUsername) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiRequest(`/workspace/users/${targetUsername}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, [targetUsername]);

  const handleFollowToggle = async () => {
    if (!user || !data?.profile) return;
    await apiRequest(`/workspace/users/${data.profile.username}/follow`, { method: 'POST' });
    loadProfile();
  };

  const handleRemoveRepost = async (projectId: string) => {
    if (!user) return;
    try {
      await apiRequest(`/projects/${projectId}/repost`, { method: 'POST' });
      loadProfile();
    } catch (err: any) {
      alert(err.message || 'Failed to remove repost.');
    }
  };

  const handleSwitchClick = () => {
    if (accounts.length > 1) {
      setShowSwitcher(!showSwitcher);
    } else {
      navigate('/auth?addAccount=true');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading profile...</div>;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-300">
        <p className="text-xl font-bold text-rose-400">Profile not found.</p>
        <Link to="/" className="mt-4 inline-block text-emerald-400 hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const { profile, submittedProjects, repostedProjects = [], followers = [], following = [] } = data;
  const isOwnProfile = user?.uid === profile.uid;
  const isFollowing = user ? followers.includes(user.uid) : false;

  const feeds = submittedProjects.filter((p: any) => p.entryType !== 'reel');
  const glimpses = submittedProjects.filter((p: any) => p.entryType === 'reel');
  const repos = submittedProjects.filter((p: any) => Boolean(p.repositoryUrl));

  const totalWorksCount = submittedProjects.length + repos.length;

  return (
    <div className="min-h-screen bg-slate-950 pb-16 text-slate-100">
      {/* Profile Top Bar: Switch Account on Left | Teams & Settings on Right */}
      <div className="mx-auto flex max-w-4xl items-center justify-between border-b border-slate-800/80 px-4 py-3.5 sm:px-6">
        {isOwnProfile ? (
          <div className="relative">
            <button
              onClick={handleSwitchClick}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-slate-100 hover:border-emerald-500"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" />
              Switch Account
            </button>

            {showSwitcher && (
              <div className="absolute left-0 z-50 mt-2 w-64 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-2xl">
                <p className="px-2 pb-2 text-[10px] font-bold uppercase text-slate-400">Saved Accounts</p>
                {accounts.map((acc) => (
                  <button
                    key={acc.user.uid}
                    onClick={() => {
                      switchAccount(acc.user.uid);
                      setShowSwitcher(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold ${
                      acc.user.uid === user?.uid ? 'bg-emerald-500/20 text-emerald-400' : 'hover:bg-slate-800'
                    }`}
                  >
                    <span>@{acc.user.username}</span>
                    {acc.user.uid === user?.uid && <span>✓</span>}
                  </button>
                ))}
                <Link
                  to="/auth?addAccount=true"
                  className="mt-2 block rounded-xl border border-dashed border-slate-700 py-2 text-center text-xs font-bold text-emerald-400 hover:border-emerald-500"
                >
                  + Add / Create Account
                </Link>
              </div>
            )}
          </div>
        ) : (
          <Link to="/" className="text-xs font-bold text-slate-400 hover:text-emerald-400">
            ← Back
          </Link>
        )}

        {isOwnProfile ? (
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-emerald-400" />
              Teams
            </Link>
            <Link
              to="/settings"
              title="Settings & Activity"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-200 transition hover:border-emerald-500"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          user && (
            <button
              onClick={handleFollowToggle}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                isFollowing
                  ? 'border border-slate-700 bg-slate-900 text-slate-200'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              }`}
            >
              {isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )
        )}
      </div>

      <div className="mx-auto mt-6 max-w-4xl px-4 sm:px-6">
        {/* DP + Stats */}
        <div className="flex items-center gap-5 sm:gap-10">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-500 bg-slate-800 text-2xl font-black text-emerald-400 sm:h-28 sm:w-28 sm:text-4xl">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.fullName} className="h-full w-full object-cover" />
            ) : (
              profile.fullName.charAt(0).toUpperCase()
            )}
          </div>

          <div className="grid flex-1 grid-cols-3 text-center">
            <div>
              <p className="text-lg font-extrabold text-white sm:text-2xl">{totalWorksCount}</p>
              <p className="text-[11px] text-slate-400 sm:text-xs">Works</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-white sm:text-2xl">{followers.length}</p>
              <p className="text-[11px] text-slate-400 sm:text-xs">Followers</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-white sm:text-2xl">{following.length}</p>
              <p className="text-[11px] text-slate-400 sm:text-xs">Following</p>
            </div>
          </div>
        </div>

        {/* Full Name + Pencil Button + Live Status | Username Below Name | Bio Below Username */}
        <div className="mt-5 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-extrabold text-white sm:text-xl">{profile.fullName}</h1>

            {isOwnProfile && (
              <Link
                to="/settings/account"
                title="Edit Account, DP & Qualifications"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Link>
            )}

            {profile.statusText && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                • {profile.statusText}
              </span>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-400">@{profile.username}</p>

          {profile.bio && (
            <p className="max-w-2xl whitespace-pre-line pt-1 text-sm leading-relaxed text-slate-200">
              {profile.bio}
            </p>
          )}

          <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-300">
            {profile.education && (
              <span className="flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-emerald-400" />
                {profile.education}
              </span>
            )}
            {profile.qualification && (
              <span className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-400" />
                {profile.qualification}
              </span>
            )}
            {profile.location && (
              <span className="flex items-center gap-1.5 text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                {profile.location}
              </span>
            )}
          </div>

          {profile.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {profile.skills.map((skill: string) => (
                <span
                  key={skill}
                  className="rounded-full border border-slate-800 bg-slate-900 px-3 py-0.5 text-xs font-medium text-emerald-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Icon-Only Tabs */}
        <div className="mt-8 grid grid-cols-4 border-t border-slate-800">
          <button
            onClick={() => setActiveTab('feeds')}
            aria-label="Feeds"
            className={`flex items-center justify-center border-t-2 py-3.5 transition ${
              activeTab === 'feeds' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <Grid className="h-5 w-5" />
          </button>

          <button
            onClick={() => setActiveTab('glimpses')}
            aria-label="Glimpses"
            className={`flex items-center justify-center border-t-2 py-3.5 transition ${
              activeTab === 'glimpses' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <Film className="h-5 w-5" />
          </button>

          <button
            onClick={() => setActiveTab('repos')}
            aria-label="Repos"
            className={`flex items-center justify-center border-t-2 py-3.5 transition ${
              activeTab === 'repos' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <GitBranch className="h-5 w-5" />
          </button>

          <button
            onClick={() => setActiveTab('reposts')}
            aria-label="Reposts"
            className={`flex items-center justify-center border-t-2 py-3.5 transition ${
              activeTab === 'reposts' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <Repeat2 className="h-5 w-5" />
          </button>
        </div>

        {/* Tab 1: Feeds */}
        {activeTab === 'feeds' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {feeds.length === 0 ? (
              <p className="col-span-2 py-12 text-center text-sm text-slate-500">No items yet.</p>
            ) : (
              feeds.map((p: any) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.slug}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/50"
                >
                  <span className="text-xs uppercase text-emerald-400">{p.category}</span>
                  <h3 className="mt-1 text-base font-bold text-white">{p.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{p.shortDescription}</p>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Glimpses */}
        {activeTab === 'glimpses' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {glimpses.length === 0 ? (
              <p className="col-span-3 py-12 text-center text-sm text-slate-500">No clips yet.</p>
            ) : (
              glimpses.map((g: any) => (
                <Link
                  key={g.id}
                  to={`/projects/${g.slug}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-4 hover:border-indigo-500/50"
                >
                  <h3 className="font-bold text-white">{g.title}</h3>
                  <p className="mt-1 line-clamp-3 text-xs text-slate-400">{g.shortDescription}</p>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Repos */}
        {activeTab === 'repos' && (
          <div className="mt-4 space-y-3">
            {repos.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">No repositories linked yet.</p>
            ) : (
              repos.map((repo: any) => (
                <div
                  key={repo.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
                >
                  <Link to={`/projects/${repo.slug}`} className="font-bold text-white hover:text-emerald-400">
                    {repo.title}
                  </Link>
                  <a
                    href={repo.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-emerald-400 hover:underline"
                  >
                    Open ↗
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Reposts (Click project to open OR click Repost toggle to remove immediately) */}
        {activeTab === 'reposts' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {repostedProjects.length === 0 ? (
              <p className="col-span-2 py-12 text-center text-sm text-slate-500">No reposted archives yet.</p>
            ) : (
              repostedProjects.map((rp: any) => (
                <div
                  key={rp.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/50"
                >
                  <Link to={`/projects/${rp.slug}`}>
                    <span className="text-[11px] font-bold text-emerald-400">
                      🔁 Reposted from @{rp.ownerUsername}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-white hover:text-emerald-400">{rp.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">{rp.shortDescription}</p>
                  </Link>

                  {isOwnProfile && (
                    <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                      <Link
                        to={`/projects/${rp.slug}`}
                        className="text-xs font-semibold text-slate-400 hover:text-white"
                      >
                        Open Project →
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveRepost(rp.id)}
                        title="Remove Repost"
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 transition hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Repeat2 className="h-3.5 w-3.5" />
                        Reposted • Remove
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};