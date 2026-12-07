import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/http';

export interface ProjectItem {
  id: string;
  slug: string;
  ownerUsername: string;
  ownerName: string;
  title: string;
  shortDescription: string;
  category: string;
  tags: string[];
  status: string;
  openToResurrection: boolean;
  openToCollaboration: boolean;
  neededRoles: string[];
  likes: string[];
  commentsCount: number;
}

const STATUS_BADGES: Record<string, { label: string; color: string }> = {
  never_started: { label: 'Raw Idea • Seeking Team', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' },
  abandoned: { label: 'Abandoned • Open to Revival', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  unfinished: { label: 'Unfinished MVP', color: 'bg-orange-500/20 text-orange-300 border-orange-500/40' },
  failed: { label: 'Flop / Post-Mortem', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
  resurrected: { label: 'RESURRECTED', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
};

export const HomePage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('status', filter);
    if (search.trim()) params.set('q', search.trim());

    apiRequest<{ projects: ProjectItem[] }>(`/projects?${params.toString()}`)
      .then((res) => setProjects(res.projects))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter, search]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Where Forgotten Ideas Find New Life
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            NOTHING HAS TO STAY BURIED.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Share your stalled startups, flop projects, or unstarted game concepts. Connect with builders, form a team, and resurrect bold ideas together.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/submit"
              className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              + Submit a Project or Idea
            </Link>
            <a
              href="#explore"
              className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3 font-semibold text-slate-200 transition hover:border-slate-500"
            >
              Explore the Archive
            </a>
          </div>
        </div>
      </section>

      {/* Explore & Filter Section */}
      <section id="explore" className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Live Archive & Idea Vault</h2>
            <p className="text-sm text-slate-400">Discover projects seeking resurrection or new concepts recruiting founding teams.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search titles, tags, tech..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="never_started">Raw Ideas (Seeking Team)</option>
              <option value="abandoned">Abandoned Projects</option>
              <option value="failed">Flop / Post-Mortem</option>
              <option value="resurrected">Resurrected</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400">Loading archive...</div>
        ) : projects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-800 p-12 text-center">
            <p className="text-lg font-medium text-slate-300">No projects match your filter yet.</p>
            <Link to="/submit" className="mt-4 inline-block text-emerald-400 hover:underline">
              Be the first to post an idea or project →
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const badge = STATUS_BADGES[project.status] || {
                label: project.status.toUpperCase(),
                color: 'bg-slate-800 text-slate-300 border-slate-700',
              };

              return (
                <div
                  key={project.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6 transition hover:border-emerald-500/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full border px-3 py-1 text-xs font-medium ${badge.color}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs text-slate-400">{project.category}</span>
                    </div>

                    <Link to={`/projects/${project.slug}`}>
                      <h3 className="mt-4 text-xl font-bold text-white transition hover:text-emerald-400">
                        {project.title}
                      </h3>
                    </Link>

                    <p className="mt-2 line-clamp-3 text-sm text-slate-400">{project.shortDescription}</p>

                    {project.neededRoles.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Team Roles Needed:</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {project.neededRoles.map((role) => (
                            <span key={role} className="rounded bg-slate-800 px-2 py-0.5 text-xs text-emerald-300">
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 border-t border-slate-800/80 pt-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>by @{project.ownerUsername}</span>
                      <span>♥ {project.likes.length} • 💬 {project.commentsCount}</span>
                    </div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="mt-4 block w-full rounded-lg bg-slate-800 py-2 text-center text-sm font-semibold text-white transition hover:bg-emerald-500 hover:text-slate-950"
                    >
                      View Details & Propose Team →
                    </Link>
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