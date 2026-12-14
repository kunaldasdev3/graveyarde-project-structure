import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CalendarDays, Flame, HeartOff, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';
import { SettingsLayout } from './SettingsLayout';

function getDateOffsetKey(daysAgo: number): { key: string; shortLabel: string; dayNum: string } {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  return {
    key: `${y}-${m}-${day}`,
    shortLabel: weekday,
    dayNum: `${day}/${m}`,
  };
}

export const ActivityLogPage: React.FC = () => {
  const { user, usageAnalytics } = useAuth();
  const [profileData, setProfileData] = useState<any>(null);

  // Hover states for interactive chart tooltips
  const [hoveredWeekDay, setHoveredWeekDay] = useState<{
    key: string;
    shortLabel: string;
    hours: number;
    mins: number;
  } | null>(null);

  const [hoveredMonthPoint, setHoveredMonthPoint] = useState<{
    key: string;
    dayNum: string;
    hours: number;
    mins: number;
  } | null>(null);

  const loadActivity = () => {
    if (!user) return;
    apiRequest(`/workspace/users/${user.username}`).then(setProfileData);
  };

  useEffect(() => {
    loadActivity();
  }, [user]);

  const handleRemoveLike = async (projectId: string) => {
    await apiRequest(`/projects/${projectId}/like`, { method: 'POST' });
    loadActivity();
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    await apiRequest(`/projects/comments/${commentId}`, { method: 'DELETE' });
    loadActivity();
  };

  // Weekly 7-Day Series
  const weeklySeries = Array.from({ length: 7 }, (_, idx) => {
    const info = getDateOffsetKey(6 - idx);
    const mins = usageAnalytics.dailyMinutes[info.key] || 0;
    const hours = Number((mins / 60).toFixed(2));
    return { ...info, mins, hours };
  });

  // Monthly 30-Day Series
  const monthlySeries = Array.from({ length: 30 }, (_, idx) => {
    const info = getDateOffsetKey(29 - idx);
    const mins = usageAnalytics.dailyMinutes[info.key] || 0;
    const hours = Number((mins / 60).toFixed(2));
    return { ...info, mins, hours };
  });

  const maxWeeklyHours = Math.max(1, ...weeklySeries.map((d) => d.hours));
  const maxMonthlyHours = Math.max(1, ...monthlySeries.map((d) => d.hours));
  const totalMonthlyHours = monthlySeries.reduce((sum, d) => sum + d.hours, 0).toFixed(2);

  const todayKey = getDateOffsetKey(0).key;
  const yesterdayKey = getDateOffsetKey(1).key;
  const todayMins = usageAnalytics.dailyMinutes[todayKey] || 0;
  const yesterdayMins = usageAnalytics.dailyMinutes[yesterdayKey] || 0;

  // Peak 24-hour slot
  const hourEntries = Object.entries(usageAnalytics.hourlyMinutes || {});
  let peakHourLabel = 'No peak recorded yet';
  if (hourEntries.length > 0) {
    hourEntries.sort((a, b) => b[1] - a[1]);
    const topHr = hourEntries[0][0];
    const nextHr = String((Number(topHr) + 1) % 24).padStart(2, '0');
    peakHourLabel = `${topHr}:00 – ${nextHr}:00 (${hourEntries[0][1]} mins)`;
  }

  const svgW = 600;
  const svgH = 160;
  const linePoints = monthlySeries
    .map((pt, idx) => {
      const x = (idx / 29) * (svgW - 24) + 12;
      const y = svgH - 20 - (pt.hours / maxMonthlyHours) * (svgH - 40);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <SettingsLayout title="Activity Log & App Time">
      <div className="space-y-8">
        {/* Top Metrics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-400">
              <Clock className="h-4 w-4" />
              Today (Resets 00:00)
            </div>
            <p className="mt-2 text-2xl font-black text-white">
              {todayMins} mins{' '}
              <span className="text-xs font-normal text-slate-400">({(todayMins / 60).toFixed(2)} hrs)</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400">
              <CalendarDays className="h-4 w-4 text-indigo-400" />
              Yesterday
            </div>
            <p className="mt-2 text-2xl font-black text-white">
              {yesterdayMins} mins{' '}
              <span className="text-xs font-normal text-slate-400">({(yesterdayMins / 60).toFixed(2)} hrs)</span>
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-400">
              <Flame className="h-4 w-4" />
              Peak Usage Time (24h)
            </div>
            <p className="mt-2 text-sm font-extrabold text-white">{peakHourLabel}</p>
          </div>
        </div>

        {/* Simultaneous Weekly Bar Chart & Monthly Line Chart with Hover Readouts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Weekly Bar Chart */}
          <div className="relative rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">Weekly Usage (Bar Chart)</h3>
              {hoveredWeekDay ? (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  {hoveredWeekDay.shortLabel} ({hoveredWeekDay.key}): {hoveredWeekDay.hours} hrs ({hoveredWeekDay.mins}m)
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">Hover a bar for hours</span>
              )}
            </div>

            <div className="mt-5 flex h-44 items-end justify-between gap-2 border-b border-slate-800 pb-2">
              {weeklySeries.map((day) => {
                const heightPct = Math.max(8, Math.round((day.hours / maxWeeklyHours) * 100));
                const isHovered = hoveredWeekDay?.key === day.key;
                return (
                  <div
                    key={day.key}
                    onMouseEnter={() => setHoveredWeekDay(day)}
                    onMouseLeave={() => setHoveredWeekDay(null)}
                    className="group relative flex flex-1 cursor-pointer flex-col items-center gap-1.5"
                  >
                    {isHovered && (
                      <div className="absolute -top-9 z-20 whitespace-nowrap rounded-lg border border-emerald-500/50 bg-slate-900 px-2 py-1 text-[10px] font-bold text-emerald-300 shadow-lg">
                        {day.hours} hrs ({day.mins}m)
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-slate-300">{day.hours}h</span>
                    <div className="flex h-32 w-full items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[30px] rounded-t-lg transition-all ${
                          isHovered ? 'bg-emerald-400 scale-x-105' : 'bg-emerald-500/80'
                        }`}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">{day.shortLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Line Chart */}
          <div className="relative rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">Monthly Usage (Line Chart)</h3>
              {hoveredMonthPoint ? (
                <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
                  {hoveredMonthPoint.dayNum}: {hoveredMonthPoint.hours} hrs ({hoveredMonthPoint.mins}m)
                </span>
              ) : (
                <span className="text-[11px] font-bold text-indigo-400">
                  30d Total: {totalMonthlyHours} hrs
                </span>
              )}
            </div>

            <div className="mt-5">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-44 w-full overflow-visible">
                <line x1="12" y1={svgH - 20} x2={svgW - 12} y2={svgH - 20} stroke="#334155" strokeWidth="1" />
                <polyline
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={linePoints}
                />
                {monthlySeries.map((pt, idx) => {
                  const x = (idx / 29) * (svgW - 24) + 12;
                  const y = svgH - 20 - (pt.hours / maxMonthlyHours) * (svgH - 40);
                  const isHovered = hoveredMonthPoint?.key === pt.key;
                  return (
                    <g
                      key={pt.key}
                      onMouseEnter={() => setHoveredMonthPoint(pt)}
                      onMouseLeave={() => setHoveredMonthPoint(null)}
                      className="cursor-pointer"
                    >
                      {/* Invisible wider hit target for smooth hovering */}
                      <circle cx={x} cy={y} r="10" fill="transparent" />
                      <circle
                        cx={x}
                        cy={y}
                        r={isHovered ? '6' : '3.5'}
                        fill={isHovered ? '#34d399' : '#10b981'}
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>{monthlySeries[0]?.dayNum}</span>
                <span>{monthlySeries[14]?.dayNum}</span>
                <span>Today ({monthlySeries[29]?.dayNum})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Today's 24-Hour App Open Timestamps */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
          <h3 className="text-sm font-extrabold text-white">Today&apos;s Open Log (24-Hour Format)</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {(usageAnalytics.todaySessions || []).map((sess) => (
              <span
                key={sess.id}
                className="rounded-full border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200"
              >
                Opened at <strong className="text-emerald-400">{sess.openedAt}</strong> • {sess.minutes} min
              </span>
            ))}
          </div>
        </div>

        {/* Liked Items (Remove Like) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
          <h3 className="text-sm font-extrabold text-white">
            Liked Projects & Ideas ({(profileData?.likedProjects || []).length})
          </h3>
          <div className="mt-3 space-y-2.5">
            {(profileData?.likedProjects || []).length === 0 ? (
              <p className="text-xs text-slate-500">No liked items yet.</p>
            ) : (
              profileData.likedProjects.map((p: any) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3 text-xs"
                >
                  <div>
                    <Link to={`/projects/${p.slug}`} className="font-bold text-white hover:text-emerald-400">
                      {p.title}
                    </Link>
                    <p className="text-slate-400">by @{p.ownerUsername}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveLike(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 font-bold text-rose-400 hover:bg-rose-500 hover:text-white"
                  >
                    <HeartOff className="h-3.5 w-3.5" />
                    Remove Like
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Comments History (Delete Comment) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
          <h3 className="text-sm font-extrabold text-white">
            Your Comments ({(profileData?.userComments || []).length})
          </h3>
          <div className="mt-3 space-y-2.5">
            {(profileData?.userComments || []).length === 0 ? (
              <p className="text-xs text-slate-500">No comments posted yet.</p>
            ) : (
              profileData.userComments.map((c: any) => (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-xs"
                >
                  <div className="space-y-1">
                    <p className="text-slate-400">
                      To <strong className="text-emerald-400">@{c.recipientUsername}</strong> on{' '}
                      <Link to={`/projects/${c.projectSlug}`} className="font-bold text-white hover:underline">
                        {c.projectTitle}
                      </Link>
                    </p>
                    <p className="text-sm text-slate-100">&ldquo;{c.content}&rdquo;</p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(c.createdAt).toLocaleString([], { hour12: false })}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteComment(c.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 font-bold text-rose-400 hover:bg-rose-500 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </SettingsLayout>
  );
};