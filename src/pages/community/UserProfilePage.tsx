import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../../api/http';

export const UserProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    apiRequest(`/workspace/users/${username}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-slate-400">Loading profile...</div>;
  }

  if (!data) {
    return <div className="min-h-screen bg-slate-950 py-20 text-center text-rose-400">Creator not found.</div>;
  }

  const { profile, submittedProjects, collaborations } = data;

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
          <h1 className="text-3xl font-extrabold text-white">{profile.fullName}</h1>
          <p className="text-sm text-emerald-400">@{profile.username}</p>
          {profile.bio && <p className="mt-4 text-sm text-slate-300">{profile.bio}</p>}

          {profile.skills?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.skills.map((skill: string) => (
                <span key={skill} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-white">Submitted Projects ({submittedProjects.length})</h2>
            <div className="mt-3 space-y-3">
              {submittedProjects.map((p: any) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.slug}`}
                  className="block rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-emerald-500/50"
                >
                  <p className="font-bold text-white">{p.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{p.status.replace('_', ' ')} • {p.category}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">Active Collaborations ({collaborations.length})</h2>
            <div className="mt-3 space-y-3">
              {collaborations.map((p: any) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.slug}`}
                  className="block rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-emerald-500/50"
                >
                  <p className="font-bold text-white">{p.title}</p>
                  <p className="mt-1 text-xs text-emerald-400">Collaborator</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};