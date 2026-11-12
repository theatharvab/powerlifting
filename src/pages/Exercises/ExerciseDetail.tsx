import React, { useMemo, useState } from 'react';
import {
  ArrowLeft, Trophy, BarChart2, Calendar, Pencil, Trash2, ChevronRight, Plus,
} from 'lucide-react';
import { useStore } from '../../store';
import { CATEGORY_LABEL, formatDate, formatNumber } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { estimateOneRM } from '../../lib/calculations';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  exerciseId: string;
  onBack: () => void;
}

function categoryColor(cat: string) {
  if (cat === 'competition') return 'text-accent border-accent/40 bg-accent-muted';
  if (cat === 'variation') return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
  return 'text-text-muted border-border bg-bg-elevated';
}

type TimeRange = '1M' | '3M' | '6M' | 'All';

const TIME_RANGES: TimeRange[] = ['1M', '3M', '6M', 'All'];

function cutoffForRange(range: TimeRange): Date {
  const d = new Date();
  if (range === '1M') d.setMonth(d.getMonth() - 1);
  else if (range === '3M') d.setMonth(d.getMonth() - 3);
  else if (range === '6M') d.setMonth(d.getMonth() - 6);
  else d.setFullYear(d.getFullYear() - 10);
  return d;
}

export default function ExerciseDetailPage({ exerciseId, onBack }: Props) {
  const { exercises, sessions, personalRecords, settings, deleteExercise } = useStore();
  const [timeRange, setTimeRange] = useState<TimeRange>('3M');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const ex = exercises.find((e) => e.id === exerciseId);
  if (!ex) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-text-muted">Exercise not found.</p>
        <Button variant="ghost" onClick={onBack}>← Back</Button>
      </div>
    );
  }

  const unit = settings.unit;

  // ── PR data ──────────────────────────────────────────────────────────────
  const prs = personalRecords.filter((pr) => pr.exerciseId === exerciseId);
  const e1rmPR = prs.find((pr) => pr.type === 'estimated1rm');
  const bestE1RM = e1rmPR?.estimatedOneRM ?? null;

  // ── Session history for this exercise ───────────────────────────────────
  const exSessions = useMemo(() => {
    return sessions
      .filter((s) => s.exercises.some((we) => we.exerciseId === exerciseId))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [sessions, exerciseId]);

  const lastSession = exSessions[exSessions.length - 1] ?? null;
  const sessionCount = exSessions.length;

  // ── Chart data ───────────────────────────────────────────────────────────
  const chartData = useMemo(() => {
    const cutoff = cutoffForRange(timeRange);
    return exSessions
      .filter((s) => new Date(s.date) >= cutoff)
      .map((s) => {
        const we = s.exercises.find((e) => e.exerciseId === exerciseId);
        if (!we) return null;
        const best = we.sets
          .filter((st) => st.completed && st.type !== 'warmup' && st.weight != null && st.reps != null && st.reps > 0)
          .reduce((best, st) => {
            const e1 = st.estimatedOneRM ?? estimateOneRM(st.weight!, st.reps!);
            return e1 != null && (best == null || e1 > best) ? e1 : best;
          }, null as number | null);
        if (best == null) return null;
        return { date: s.date, e1rm: best };
      })
      .filter(Boolean) as Array<{ date: string; e1rm: number }>;
  }, [exSessions, exerciseId, timeRange]);

  // ── Recent sets from last 5 sessions ─────────────────────────────────────
  const recentSessions = useMemo(() => {
    return exSessions.slice(-5).reverse().map((s) => {
      const we = s.exercises.find((e) => e.exerciseId === exerciseId);
      return { session: s, we: we! };
    });
  }, [exSessions, exerciseId]);

  // ── Top sets across all history ──────────────────────────────────────────
  const topSets = useMemo(() => {
    const sets: Array<{ weight: number; reps: number; e1rm: number; date: string }> = [];
    for (const s of exSessions) {
      const we = s.exercises.find((e) => e.exerciseId === exerciseId);
      if (!we) continue;
      for (const st of we.sets) {
        if (!st.completed || st.type === 'warmup' || st.weight == null || st.reps == null || st.reps <= 0) continue;
        const e1 = st.estimatedOneRM ?? estimateOneRM(st.weight, st.reps);
        if (e1 != null) sets.push({ weight: st.weight, reps: st.reps, e1rm: e1, date: s.date });
      }
    }
    return sets.sort((a, b) => b.e1rm - a.e1rm).slice(0, 5);
  }, [exSessions, exerciseId]);

  function handleDelete() {
    if (!ex.isCustom) return;
    deleteExercise(exerciseId);
    onBack();
  }

  return (
    <div className="flex flex-col h-full bg-bg-primary overflow-y-auto">
      {/* ── Header ── */}
      <div className="shrink-0 bg-bg-secondary border-b border-border">
        <div className="flex items-center gap-3 px-4 pt-4 pb-3">
          <button
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted capitalize">
              {ex.parentLift ?? 'Accessory'} · {ex.equipment}
            </p>
            <h1 className="font-heading font-bold text-xl leading-tight truncate">{ex.name}</h1>
          </div>
          {ex.isCustom && (
            <button
              onClick={() => setConfirmDelete((v) => !v)}
              className="w-8 h-8 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-red-400 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>

        {/* Category + Custom badges */}
        <div className="flex items-center gap-2 px-4 pb-3">
          <span className={`text-[10px] font-semibold uppercase tracking-wide border rounded px-2 py-0.5 ${categoryColor(ex.category)}`}>
            {CATEGORY_LABEL(ex.category)}
          </span>
          {ex.isCustom && (
            <span className="badge badge-accent text-[9px]">CUSTOM</span>
          )}
          {ex.isCompetitionLift && (
            <span className="text-[10px] font-semibold uppercase tracking-wide border rounded px-2 py-0.5 text-warning border-warning/30 bg-warning/10">
              Competition Lift
            </span>
          )}
        </div>
      </div>

      {/* ── Delete confirm ── */}
      {confirmDelete && ex.isCustom && (
        <div className="mx-4 mt-3 p-3 bg-red-900/20 border border-red-500/30 rounded-card">
          <p className="text-sm text-text-primary font-medium mb-2">Delete this exercise?</p>
          <p className="text-xs text-text-muted mb-3">This cannot be undone. History logged with this exercise will be preserved.</p>
          <div className="flex gap-2">
            <button onClick={handleDelete} className="btn-primary text-xs px-3 py-1.5 bg-red-600 hover:bg-red-500">
              Delete
            </button>
            <button onClick={() => setConfirmDelete(false)} className="btn-secondary text-xs px-3 py-1.5">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="px-4 py-4 space-y-4">
        {/* ── Stat grid ── */}
        <div className="grid grid-cols-2 gap-2">
          <div className="card p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Trophy size={12} className="text-warning" />
              <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted">PR · e1RM</p>
            </div>
            {bestE1RM != null ? (
              <p className="font-heading font-bold text-2xl text-accent tabular-nums">
                {formatNumber(bestE1RM)}<span className="text-sm font-normal text-text-muted ml-1">{unit}</span>
              </p>
            ) : (
              <p className="font-mono text-sm text-text-muted">—</p>
            )}
            {e1rmPR && (
              <p className="text-[10px] text-text-muted mt-0.5">{formatDate(e1rmPR.date, 'short')}</p>
            )}
          </div>

          <div className="card p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <BarChart2 size={12} className="text-text-muted" />
              <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted">Sessions</p>
            </div>
            <p className="font-heading font-bold text-2xl text-text-primary tabular-nums">{sessionCount}</p>
            {lastSession && (
              <p className="text-[10px] text-text-muted mt-0.5">Last: {formatDate(lastSession.date, 'relative')}</p>
            )}
          </div>
        </div>

        {/* ── e1RM Chart ── */}
        {chartData.length >= 2 && (
          <div className="card p-3">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-text-muted">e1RM Progress</p>
              <div className="flex gap-1">
                {TIME_RANGES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded transition-colors ${
                      timeRange === r
                        ? 'bg-accent text-white'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => {
                      const d = new Date(v + 'T00:00:00');
                      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }}
                    tick={{ fill: '#626A71', fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fill: '#626A71', fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                    tickFormatter={(v) => `${v}`}
                  />
                  <Tooltip
                    contentStyle={{ background: '#1D2125', border: '1px solid #30363B', borderRadius: 4, fontSize: 11 }}
                    labelStyle={{ color: '#92999F', marginBottom: 2 }}
                    labelFormatter={(v) => new Date(v + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    formatter={(val: number) => [`${formatNumber(val)} ${unit}`, 'e1RM']}
                  />
                  <Line
                    type="monotone"
                    dataKey="e1rm"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    dot={{ r: 3, fill: 'var(--accent)', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: 'var(--accent-highlight)' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── Top sets ── */}
        {topSets.length > 0 && (
          <div className="card overflow-hidden">
            <div className="px-3 py-2 border-b border-border">
              <p className="text-xs font-semibold uppercase tracking-widest text-text-muted">Top Sets</p>
            </div>
            {topSets.map((ts, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5 border-b border-border/40 last:border-0">
                <span className="w-5 text-xs font-mono text-text-muted text-right">{i + 1}</span>
                <div className="flex-1">
                  <p className="font-mono text-sm font-semibold text-text-primary tabular-nums">
                    {formatNumber(ts.weight)} {unit} × {ts.reps}
                  </p>
                  <p className="text-[10px] text-text-muted">{formatDate(ts.date, 'short')}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-text-secondary tabular-nums">{formatNumber(ts.e1rm)}</p>
                  <p className="text-[9px] text-text-muted uppercase tracking-wide">e1RM</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Recent sessions ── */}
        {recentSessions.length > 0 ? (
          <div className="card overflow-hidden">
            <div className="px-3 py-2 border-b border-border">
              <p className="text-xs font-semibold uppercase tracking-widest text-text-muted">Recent Sessions</p>
            </div>
            {recentSessions.map(({ session, we }) => {
              const completedSets = we.sets.filter((st) => st.completed);
              const topSet = completedSets.reduce((best, st) => {
                if (st.weight == null || st.reps == null) return best;
                if (!best || (st.weight > best.weight || (st.weight === best.weight && st.reps > best.reps))) return st;
                return best;
              }, null as typeof completedSets[0] | null);

              return (
                <div key={session.id} className="flex items-center gap-3 px-3 py-2.5 border-b border-border/40 last:border-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text-primary">{session.name}</p>
                    <p className="text-[10px] text-text-muted">{formatDate(session.date, 'relative')} · {completedSets.length} sets</p>
                  </div>
                  {topSet && topSet.weight != null && topSet.reps != null && (
                    <p className="font-mono text-xs text-text-secondary tabular-nums">
                      {formatNumber(topSet.weight)} × {topSet.reps}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card p-6 flex flex-col items-center gap-2 text-center">
            <Calendar size={28} className="text-text-muted opacity-30" />
            <p className="text-sm text-text-muted">No sessions logged yet</p>
            <p className="text-xs text-text-muted">Start a workout to log this exercise</p>
          </div>
        )}

        {/* Notes */}
        {ex.notes && (
          <div className="card p-3">
            <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted mb-1.5">Notes</p>
            <p className="text-sm text-text-secondary">{ex.notes}</p>
          </div>
        )}

        <div className="pb-safe h-4" />
      </div>
    </div>
  );
}
