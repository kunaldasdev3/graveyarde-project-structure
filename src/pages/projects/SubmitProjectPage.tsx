import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export const SubmitProjectPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('abandoned');
  const [category, setCategory] = useState('Software & SaaS');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [abandonmentStory, setAbandonmentStory] = useState('');
  const [reasons, setReasons] = useState<string[]>([]);
  const [technologies, setTechnologies] = useState('');
  const [neededRoles, setNeededRoles] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-slate-950 px-6 py-20 text-center text-slate-200">
        <h2 className="text-2xl font-bold">Sign in required</h2>
        <p className="mt-2 text-slate-400">You need an account to submit a project or pitch a new idea.</p>
        <button
          onClick={() => navigate('/auth')}
          className="mt-6 rounded-lg bg-emerald-500 px-6 py-2.5 font-semibold text-slate-950"
        >
          Go to Sign In / Register
        </button>
      </div>
    );
  }

  const toggleReason = (reason: string) => {
    setReasons((prev) => (prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await apiRequest<{ project: { slug: string } }>('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title,
          status,
          category,
          shortDescription,
          detailedDescription,
          abandonmentStory,
          abandonmentReasons: reasons,
          technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean),
          neededRoles: neededRoles.split(',').map((r) => r.trim()).filter(Boolean),
          repositoryUrl: repositoryUrl.trim() || undefined,
          openToResurrection: true,
          openToCollaboration: true,
        }),
      });

      navigate(`/projects/${res.project.slug}`);
    } catch (err: any) {
      setError(err.message || 'Failed to publish project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
        <h1 className="text-3xl font-bold text-white">Submit a Project or Idea</h1>
        <p className="mt-1 text-sm text-slate-400">
          Post an unfinished/flop project to find a revival team, or pitch a brand-new game/startup idea to recruit co-builders.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Entry Type / Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="abandoned">Abandoned / Stalled Project</option>
                <option value="failed">Flop Project (Needs Pivot/Revival)</option>
                <option value="unfinished">Unfinished Prototype / MVP</option>
                <option value="never_started">Raw Idea (Never Started — Seeking Team)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Industry / Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="Software & SaaS">Software & SaaS</option>
                <option value="Game Development">Game Development</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Mobile App">Mobile App</option>
                <option value="Hardware & IoT">Hardware & IoT</option>
                <option value="E-Commerce & Startup">E-Commerce & Startup</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Project or Idea Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Cyber-Mumbai 2099 (Indie Action Game Concept)"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">One-Line Pitch</label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Summarize what this project/idea does and why it deserves a team."
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Full Vision & Details</label>
            <textarea
              rows={4}
              required
              value={detailedDescription}
              onChange={(e) => setDetailedDescription(e.target.value)}
              placeholder="Explain the core mechanics, features already built, or your complete idea roadmap..."
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              {status === 'never_started' ? 'Why haven’t you started yet?' : 'Why did it flop or stall?'}
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {['Lack of time', 'Lack of funding', 'Lack of expertise', 'No team', 'Technical difficulties', 'Marketing / Growth'].map(
                (reason) => (
                  <button
                    type="button"
                    key={reason}
                    onClick={() => toggleReason(reason)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      reasons.includes(reason)
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    {reason}
                  </button>
                )
              )}
            </div>
            <textarea
              rows={2}
              value={abandonmentStory}
              onChange={(e) => setAbandonmentStory(e.target.value)}
              placeholder="Share the honest backstory or roadblocks..."
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Team Roles Needed (comma separated)
              </label>
              <input
                type="text"
                value={neededRoles}
                onChange={(e) => setNeededRoles(e.target.value)}
                placeholder="Unity Developer, 3D Artist, Backend Dev"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Tech Stack / Engine (comma separated)
              </label>
              <input
                type="text"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
                placeholder="Unity, C#, React, Node.js"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              GitHub / Figma / Design Doc Link (Optional)
            </label>
            <input
              type="url"
              value={repositoryUrl}
              onChange={(e) => setRepositoryUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-500 py-3 font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {submitting ? 'Publishing to Archive...' : 'Publish to GRAVEYARDE'}
          </button>
        </form>
      </div>
    </div>
  );
};