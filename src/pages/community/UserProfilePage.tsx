import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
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
} from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

type ProfileTab = 'feeds' | 'glimpses' | 'repos' | 'reposts';

export const UserProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();

  const targetUsername = username || user?.username;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>('feeds');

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
    if (!user || !profile) return;
    await apiRequest(`/workspace/users/${profile.username}/follow`, { method: 'POST' });
    loadProfile();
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

  // Combined total of Posts + Feeds + Repos ("Works")
  const totalWorksCount = submittedProjects.length + repos.length;

  return (
    <div className="min-h-screen bg-slate-950 pb-16 text-slate-100">
      {/* Top Bar with Settings Gear in Right Corner */}
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 pt-6 sm:px-6">
        <span className="text-sm font-bold text-slate-300">@{profile.username}</span>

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
              to="/settings/account"
              title="Settings"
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
        {/* DP + Combined Works (Posts+Feeds+Repos), Followers, Following */}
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

        {/* Bio, Education, Qualifications & Skills */}
        <div className="mt-5 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-extrabold text-white sm:text-xl">{profile.fullName}</h1>
            {profile.statusText && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                • {profile.statusText}
              </span>
            )}
          </div>

          {profile.bio && (
            <p className="max-w-2xl whitespace-pre-line text-sm leading-relaxed text-slate-200">{profile.bio}</p>
          )}

          <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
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

        {/* 4 Tabs: Feeds | Glimpses | Repos | Reposts */}
        <div className="mt-8 grid grid-cols-4 border-t border-slate-800 text-[11px] font-bold uppercase tracking-wider sm:text-xs">
          <button
            onClick={() => setActiveTab('feeds')}
            className={`flex items-center justify-center gap-1.5 border-t-2 py-3.5 transition ${
              activeTab === 'feeds' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <Grid className="h-4 w-4" />
            Feeds ({feeds.length})
          </button>

          <button
            onClick={() => setActiveTab('glimpses')}
            className={`flex items-center justify-center gap-1.5 border-t-2 py-3.5 transition ${
              activeTab === 'glimpses' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <Film className="h-4 w-4" />
            Glimpses ({glimpses.length})
          </button>

          <button
            onClick={() => setActiveTab('repos')}
            className={`flex items-center justify-center gap-1.5 border-t-2 py-3.5 transition ${
              activeTab === 'repos' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <GitBranch className="h-4 w-4" />
            Repos ({repos.length})
          </button>

          <button
            onClick={() => setActiveTab('reposts')}
            className={`flex items-center justify-center gap-1.5 border-t-2 py-3.5 transition ${
              activeTab === 'reposts' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400'
            }`}
          >
            <Repeat2 className="h-4 w-4" />
            Reposts ({repostedProjects.length})
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'feeds' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {feeds.map((p: any) => (
              <Link
                key={p.id}
                to={`/projects/${p.slug}`}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/50"
              >
                <span className="text-xs uppercase text-emerald-400">{p.category}</span>
                <h3 className="mt-1 text-base font-bold text-white">{p.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{p.shortDescription}</p>
              </Link>
            ))}
          </div>
        )}

        {activeTab === 'glimpses' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {glimpses.map((g: any) => (
              <Link
                key={g.id}
                to={`/projects/${g.slug}`}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4 hover:border-indigo-500/50"
              >
                <h3 className="font-bold text-white">{g.title}</h3>
                <p className="mt-1 line-clamp-3 text-xs text-slate-400">{g.shortDescription}</p>
              </Link>
            ))}
          </div>
        )}

        {activeTab === 'repos' && (
          <div className="mt-4 space-y-3">
            {repos.map((repo: any) => (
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
                  Open Repo ↗
                </a>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reposts' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {repostedProjects.length === 0 ? (
              <p className="col-span-2 py-12 text-center text-sm text-slate-500">No reposted projects yet.</p>
            ) : (
              repostedProjects.map((rp: any) => (
                <Link
                  key={rp.id}
                  to={`/projects/${rp.slug}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/50"
                >
                  <span className="text-[11px] font-bold text-emerald-400">
                    🔁 Reposted from @{rp.ownerUsername}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-white">{rp.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{rp.shortDescription}</p>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};