import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Repeat2, Share2, Banknote, Search, UserCheck } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export interface ProjectItem {
  id: string;
  slug: string;
  ownerUsername: string;
  ownerName: string;
  title: string;
  shortDescription: string;
  category: string;
  tags?: string[];
  status: string;
  mediaUrl?: string;
  mediaKind?: 'image' | 'video';
  seekingFunding?: boolean;
  openToResurrection?: boolean;
  openToCollaboration?: boolean;
  neededRoles?: string[];
  likes?: string[];
  reposts?: string[];
  commentsCount?: number;
}

const STATUS_BADGES: Record<string, { label: string; color: string }> = {
  never_started: { label: 'Raw Idea • Seeking Team', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' },
  abandoned: { label: 'Abandoned • Open to Revival', color: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
  unfinished: { label: 'Unfinished Prototype', color: 'bg-orange-500/20 text-orange-400 border-orange-500/40' },
  failed: { label: 'Flop / Post-Mortem', color: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  resurrected: { label: 'RESURRECTED', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
};

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [matchedUsers, setMatchedUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string>('');

  const fetchFeed = () => {
    setLoading(true);
    setFetchError('');
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('status', filter);
    if (category !== 'all') params.set('category', category);
    if (search.trim()) params.set('q', search.trim());

    apiRequest<{ projects?: ProjectItem[]; matchedUsers?: any[] }>(`/projects?${params.toString()}`)
      .then((res) => {
        setProjects(Array.isArray(res?.projects) ? res.projects : []);
        setMatchedUsers(Array.isArray(res?.matchedUsers) ? res.matchedUsers : []);
      })
      .catch((err: any) => {
        setProjects([]);
        setMatchedUsers([]);
        setFetchError(err.message || 'Could not load projects from server.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFeed();
  }, [filter, category, search]);

  const handleLike = async (projectId: string) => {
    if (!user) return alert('Sign in to like.');
    try {
      const res = await apiRequest<{ likes?: string[] }>(`/projects/${projectId}/like`, { method: 'POST' });
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, likes: Array.isArray(res?.likes) ? res.likes : [] } : p))
      );
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRepost = async (projectId: string) => {
    if (!user) return alert('Sign in to repost.');
    try {
      const res = await apiRequest<{ reposts?: string[] }>(`/projects/${projectId}/repost`, { method: 'POST' });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, reposts: Array.isArray(res?.reposts) ? res.reposts : [] } : p
        )
      );
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleShare = (slug: string, title: string) => {
    const url = `${window.location.origin}/projects/${slug}`;
    navigator.clipboard?.writeText(url);
    alert(`Share link copied for "${title}":\n${url}`);
  };

  const safeProjects = Array.isArray(projects) ? projects : [];
  const safeMatchedUsers = Array.isArray(matchedUsers) ? matchedUsers : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero Section */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 px-6 py-16">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Where Forgotten Ideas Find New Life
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            NOTHING HAS TO STAY BURIED.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-400 sm:text-lg">
            Whether it&apos;s software, a science practical, hardware innovation, or a startup seeking funding—give your raw idea or stalled project a chance to become reality.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/submit"
              className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              + Post Your Idea / Innovation
            </Link>
            <a
              href="#explore"
              className="rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
            >
              Explore Archive
            </a>
          </div>
        </div>
      </section>

      {/* Explore & Search Section */}
      <section id="explore" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Live Archive & Idea Vault</h2>
            <p className="text-sm text-slate-400">Search any creator profile, science innovation, repo, or raw idea.</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search profiles, repos, ideas..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-full border border-slate-800 bg-slate-900 py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-white"
            >
              <option value="all">All Fields</option>
              <option value="Software & SaaS">Software & SaaS</option>
              <option value="Science & BioTech Practicals">Science & BioTech Practicals</option>
              <option value="Game Development">Game Development</option>
              <option value="Hardware & Robotics">Hardware & Robotics</option>
              <option value="AI & Machine Learning">AI & Machine Learning</option>
              <option value="Social Impact & Sustainability">Social Impact & Sustainability</option>
              <option value="Startup & Funding Pitch">Startup & Funding Pitch</option>
            </select>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-white"
            >
              <option value="all">All Stages</option>
              <option value="never_started">Raw Ideas</option>
              <option value="abandoned">Abandoned</option>
              <option value="unfinished">Unfinished</option>
              <option value="failed">Flop / Post-Mortem</option>
              <option value="resurrected">Resurrected</option>
            </select>
          </div>
        </div>

        {/* Matched Creator Profiles when searching */}
        {safeMatchedUsers.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Matching Innovators</h3>
            <div className="mt-2.5 flex gap-3 overflow-x-auto pb-2">
              {safeMatchedUsers.map((u) => (
                <Link
                  key={u.uid}
                  to={`/u/${u.username}`}
                  className="flex shrink-0 items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 hover:border-emerald-500"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 font-bold text-emerald-400">
                    {(u.fullName || u.username || '?').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{u.fullName || u.username}</p>
                    <p className="text-xs text-slate-400">@{u.username}</p>
                  </div>
                  <UserCheck className="h-4 w-4 text-emerald-400" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Projects & Ideas Grid */}
        {loading ? (
          <div className="py-20 text-center text-slate-400">Loading archive...</div>
        ) : fetchError ? (
          <div className="mt-10 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-8 text-center">
            <p className="text-sm font-semibold text-rose-300">{fetchError}</p>
            <button
              onClick={fetchFeed}
              className="mt-4 rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950"
            >
              Retry Connection
            </button>
          </div>
        ) : safeProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-800 p-12 text-center">
            <p className="text-lg font-medium text-slate-300">No entries match your search yet.</p>
            <Link to="/submit" className="mt-4 inline-block text-emerald-400 hover:underline">
              Post the first idea or innovation →
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {safeProjects.map((project) => {
              const badge = STATUS_BADGES[project.status] || {
                label: (project.status || 'PROJECT').toUpperCase(),
                color: 'bg-slate-800 text-slate-300 border-slate-700',
              };
              const likesList = Array.isArray(project.likes) ? project.likes : [];
              const repostsList = Array.isArray(project.reposts) ? project.reposts : [];
              const isLiked = user ? likesList.includes(user.uid) : false;
              const isReposted = user ? repostsList.includes(user.uid) : false;

              return (
                <div
                  key={project.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 transition hover:border-emerald-500/50"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold ${badge.color}`}>
                        {badge.label}
                      </span>
                      {project.seekingFunding && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                          <Banknote className="h-3 w-3" />
                          Seeking Funding
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[11px] font-medium text-slate-400">{project.category}</p>

                    {/* Project Glimpse (Image or Video) */}
                    {project.mediaUrl && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                        {project.mediaKind === 'video' ? (
                          <video src={project.mediaUrl} controls className="max-h-44 w-full object-cover" />
                        ) : (
                          <img src={project.mediaUrl} alt={project.title} className="max-h-44 w-full object-cover" />
                        )}
                      </div>
                    )}

                    <Link to={`/projects/${project.slug}`}>
                      <h3 className="mt-3 text-lg font-bold text-white transition hover:text-emerald-400">
                        {project.title}
                      </h3>
                    </Link>

                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-400">
                      {project.shortDescription}
                    </p>
                  </div>

                  {/* Social Action Bar: Like, Comment, Repost, Share */}
                  <div className="mt-5 border-t border-slate-800/80 pt-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <Link to={`/u/${project.ownerUsername}`} className="font-semibold hover:text-emerald-400">
                        @{project.ownerUsername}
                      </Link>
                      <Link to={`/projects/${project.slug}`} className="font-bold text-emerald-400 hover:underline">
                        Open →
                      </Link>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-800/50 pt-2.5 text-xs">
                      <button
                        onClick={() => handleLike(project.id)}
                        className={`flex items-center gap-1 transition ${
                          isLiked ? 'font-bold text-rose-400' : 'text-slate-400 hover:text-rose-400'
                        }`}
                      >
                        <Heart className="h-4 w-4" />
                        {likesList.length}
                      </button>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="flex items-center gap-1 text-slate-400 hover:text-white"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {project.commentsCount ?? 0}
                      </Link>

                      <button
                        onClick={() => handleRepost(project.id)}
                        className={`flex items-center gap-1 transition ${
                          isReposted ? 'font-bold text-emerald-400' : 'text-slate-400 hover:text-emerald-400'
                        }`}
                      >
                        <Repeat2 className="h-4 w-4" />
                        {repostsList.length}
                      </button>

                      <button
                        onClick={() => handleShare(project.slug, project.title)}
                        className="flex items-center gap-1 text-slate-400 hover:text-indigo-400"
                      >
                        <Share2 className="h-4 w-4" />
                        Share
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};