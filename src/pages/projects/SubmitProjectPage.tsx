import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';

export const SubmitProjectPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [entryType, setEntryType] = useState<'project' | 'reel' | 'repo'>('project');
  const [status, setStatus] = useState('never_started');
  const [category, setCategory] = useState('Science & BioTech Practicals');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [abandonmentStory, setAbandonmentStory] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [neededRoles, setNeededRoles] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaKind, setMediaKind] = useState<'image' | 'video'>('image');
  const [seekingFunding, setSeekingFunding] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-slate-950 px-6 py-20 text-center text-slate-200">
        <h2 className="text-2xl font-bold">Sign in required</h2>
        <button
          onClick={() => navigate('/auth')}
          className="mt-6 rounded-full bg-emerald-500 px-6 py-2.5 font-semibold text-slate-950"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  const handleMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert('Please pick an image or short clip under 3 MB, or paste a video/image link below.');
      return;
    }
    setMediaKind(file.type.startsWith('video/') ? 'video' : 'image');
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') setMediaUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ project: { slug: string } }>('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title,
          entryType,
          status,
          category,
          shortDescription,
          detailedDescription,
          abandonmentStory,
          technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean),
          neededRoles: neededRoles.split(',').map((r) => r.trim()).filter(Boolean),
          repositoryUrl: repositoryUrl.trim() || undefined,
          mediaUrl: mediaUrl.trim() || undefined,
          mediaKind,
          seekingFunding,
        }),
      });
      navigate(`/projects/${res.project.slug}`);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Post an Innovation, Idea, or Stalled Project</h1>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Not just for coders—built for science practicals, hardware prototypes, startups seeking funding, and raw ideas ready to become reality.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Post Format</label>
              <select
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as any)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="project">Full Idea / Feed</option>
                <option value="reel">Project Glimpse / Reel</option>
                <option value="repo">Code / Lab Repo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Field / Domain</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="Science & BioTech Practicals">Science & BioTech Practicals</option>
                <option value="Software & SaaS">Software & SaaS</option>
                <option value="Hardware & Robotics">Hardware & Robotics</option>
                <option value="Game Development">Game Development</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Social Impact & Sustainability">Social Impact & Sustainability</option>
                <option value="Startup & Funding Pitch">Startup & Funding Pitch</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Current Stage</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="never_started">Raw Idea (Ready to Build)</option>
                <option value="unfinished">Unfinished Prototype / Practical</option>
                <option value="abandoned">Abandoned / Paused</option>
                <option value="failed">Flop / Needs Pivot</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Title of Innovation / Project</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Low-Cost Solar Desalination Unit or AI Study Companion"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Short Pitch</label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="What problem does it solve and what help/funding do you need?"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          {/* Add Project Glimpse (Image or Video) */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <label className="block text-xs font-semibold uppercase text-slate-300">
              Add Project Glimpse (Photo or Demo Video)
            </label>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleMediaFile}
              className="mt-2 block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-slate-950"
            />
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Or paste an image / video URL (https://...)"
              className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">Full Innovation Details & Methodology</label>
            <textarea
              rows={4}
              required
              value={detailedDescription}
              onChange={(e) => setDetailedDescription(e.target.value)}
              placeholder="Describe your experiment, prototype results, architecture, or vision..."
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Team Roles Needed</label>
              <input
                type="text"
                value={neededRoles}
                onChange={(e) => setNeededRoles(e.target.value)}
                placeholder="Lab Partner, CAD Designer, Investor, Dev"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">Tools / Materials / Stack</label>
              <input
                type="text"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
                placeholder="Arduino, Bio-Polymers, React, Python"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-amber-300">
              <input
                type="checkbox"
                checked={seekingFunding}
                onChange={(e) => setSeekingFunding(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
              Open to Seed Funding / Grants / Sponsorships
            </label>

            <input
              type="url"
              value={repositoryUrl}
              onChange={(e) => setRepositoryUrl(e.target.value)}
              placeholder="Repo / Research Doc URL (optional)"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-emerald-500 py-3 font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            {submitting ? 'Publishing...' : 'Publish to GRAVEYARDE'}
          </button>
        </form>
      </div>
    </div>
  );
};