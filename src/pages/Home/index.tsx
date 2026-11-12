import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus, Dumbbell, TrendingUp, Trophy, Calendar, ChevronRight,
  Zap, ArrowRight, Clock, BarChart2, Settings,
} from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import { formatDate, formatNumber } from '../../lib/utils';
import { estimateOneRM } from '../../lib/calculations';
import { MiniStrengthChart } from './MiniStrengthChart';

export default function HomePage() {
  const {
    athlete, sessions, personalRecords, plannedWorkouts,
    activeSession, startWorkout, exercises, settings,
  } = useStore();
  const navigate = useNavigate();
  const unit = settings.unit;

  // ── Strength ───────────────────────────────────────────────────────────────
  function getBest1RM(exerciseId: string): number | null {
    const prs = personalRecords.filter((pr) => pr.exerciseId === exerciseId && pr.type === 'estimated1rm');
    if (prs.length === 0) return null;
    return Math.max(...prs.map((pr) => pr.estimatedOneRM ?? 0));
  }

  const squat1RM    = getBest1RM('comp-squat');
  const bench1RM    = getBest1RM('comp-bench');
  const deadlift1RM = getBest1RM('comp-deadlift');
  const total       = (squat1RM ?? 0) + (bench1RM ?? 0) + (deadlift1RM ?? 0);
  const hasTotal    = !!(squat1RM && bench1RM && deadlift1RM);

  // ── Weekly stats ───────────────────────────────────────────────────────────
  const oneWeekAgo = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() - 7); return d;
  }, []);

  const thisWeekSessions = useMemo(
    () => sessions.filter((s) => new Date(s.date) >= oneWeekAgo),
    [sessions, oneWeekAgo],
  );

  const weeklyVolume = useMemo(() =>
    thisWeekSessions.reduce((t, s) =>
      t + s.exercises.reduce((et, e) =>
        et + e.sets.filter((st) => st.completed)
                   .reduce((sv, st) => sv + (st.weight ?? 0) * (st.reps ?? 0), 0), 0), 0),
    [thisWeekSessions],
  );

  const weeklyFreq = thisWeekSessions.length;

  // ── Upcoming planned ───────────────────────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10);
  const nextPlanned = plannedWorkouts
    .filter((pw) => pw.status === 'scheduled' && pw.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;

  // ── Recent sessions & PRs ─────────────────────────────────────────────────
  const recentSessions = sessions.slice(0, 4);
  const recentPRs      = [...personalRecords]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  // ── Days trained this week label ──────────────────────────────────────────
  const daysLabel = weeklyFreq === 0 ? 'No sessions yet' : `${weeklyFreq} session${weeklyFreq > 1 ? 's' : ''} this week`;

  // ── New user empty state ──────────────────────────────────────────────────
  if (sessions.length === 0 && !athlete) {
    return (
      <div className="flex flex-col h-full">
        {/* Mobile header */}
        <div className="flex items-center justify-between px-4 pt-safe pt-4 pb-3 bg-bg-secondary border-b border-border">
          <div>
            <span className="font-heading font-black text-xl tracking-widest text-text-primary">LOCKOUT</span>
          </div>
          <Link to="/settings" className="text-text-muted hover:text-text-primary p-1">
            <Settings size={18} />
          </Link>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6">
          <div>
            <div className="w-16 h-16 bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto mb-4"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 80%, 80% 100%, 0 100%)' }}>
              <Zap size={28} className="text-accent" />
            </div>
            <h1 className="font-heading font-black text-4xl text-text-primary tracking-widest mb-2">LOCKOUT</h1>
            <p className="text-sm text-text-muted max-w-xs">
              Powerlifting performance tracking for competitive athletes.
            </p>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <Button variant="primary" fullWidth onClick={() => { startWorkout(); navigate('/train'); }}>
              <Dumbbell size={16} /> Start First Workout
            </Button>
            <Link to="/settings" className="block">
              <Button variant="secondary" fullWidth>Setup Athlete Profile</Button>
            </Link>
          </div>

          <p className="text-2xs text-text-muted font-mono">AB LABS · v1.0</p>
        </div>
      </div>
    );
  }

  // ── Main dashboard ────────────────────────────────────────────────────────
  const greeting = athlete?.name
    ? `${athlete.name.split(' ')[0].toUpperCase()}`
    : null;

  return (
    <div className="flex flex-col min-h-full bg-bg-primary">

      {/* ── A. Mobile Header ──────────────────────────────────────────── */}
      <div className="bg-bg-secondary border-b border-border px-4 pt-safe">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <div>
              <span className="font-heading font-black text-lg tracking-widest text-text-primary leading-none">LOCKOUT</span>
              {greeting && (
                <p className="text-xs text-text-muted leading-none mt-0.5">
                  {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  {' · '}
                  <span className="text-text-secondary">{greeting}</span>
                </p>
              )}
              {!greeting && (
                <p className="text-xs text-text-muted leading-none mt-0.5">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              )}
            </div>
          </div>
          <Link to="/settings" className="text-text-muted hover:text-text-primary p-1 -mr-1">
            <Settings size={18} />
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto">

          {/* ── B. Strength Overview ──────────────────────────────────── */}
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted">Estimated Strength</h2>
              <Link to="/progress" className="text-xs text-text-muted hover:text-accent transition-colors flex items-center gap-0.5">
                Details <ChevronRight size={12} />
              </Link>
            </div>

            {/* 2×2 grid on mobile, 4-col on sm+ */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <E1RMCell label="SQ" value={squat1RM} unit={unit} />
              <E1RMCell label="BP" value={bench1RM} unit={unit} />
              <E1RMCell label="DL" value={deadlift1RM} unit={unit} />
              <E1RMCell label="TOTAL" value={hasTotal ? total : null} unit={unit} isTotal />
            </div>
          </div>

          {/* ── C. Quick Actions ──────────────────────────────────────── */}
          <div className="px-4 pb-3">
            {activeSession ? (
              <Link to="/train" className="block">
                <div className="flex items-center gap-3 p-3.5 border border-accent/40 bg-accent/5 rounded"
                  style={{ borderRadius: 4 }}>
                  <div className="w-8 h-8 bg-accent flex items-center justify-center rounded shrink-0">
                    <Dumbbell size={16} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-text-primary">Resume Workout</p>
                    <p className="text-xs text-text-muted">{activeSession.name}</p>
                  </div>
                  <ArrowRight size={16} className="text-accent" />
                </div>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { startWorkout(); navigate('/train'); }}
                  className="flex items-center gap-2.5 p-3.5 bg-accent text-white font-semibold text-sm rounded transition-opacity hover:opacity-90 active:scale-[0.98]"
                  style={{ borderRadius: 4 }}
                >
                  <Plus size={16} className="shrink-0" />
                  Start Workout
                </button>
                <Link to="/programs" className="flex items-center gap-2.5 p-3.5 card font-semibold text-sm text-text-secondary hover:text-text-primary transition-colors">
                  <Calendar size={16} className="shrink-0 text-text-muted" />
                  Programs
                </Link>
                <Link to="/history" className="flex items-center gap-2.5 p-3.5 card font-semibold text-sm text-text-secondary hover:text-text-primary transition-colors">
                  <History size={16} className="shrink-0 text-text-muted" />
                  History
                </Link>
                <Link to="/progress" className="flex items-center gap-2.5 p-3.5 card font-semibold text-sm text-text-secondary hover:text-text-primary transition-colors">
                  <BarChart2 size={16} className="shrink-0 text-text-muted" />
                  Progress
                </Link>
              </div>
            )}
          </div>

          {/* ── D. Weekly Overview ───────────────────────────────────── */}
          <div className="px-4 pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-2.5">This Week</h2>
            <div className="card p-3 grid grid-cols-3 divide-x divide-border">
              <div className="text-center px-2">
                <p className="font-heading font-bold text-2xl text-text-primary tabular-nums">{weeklyFreq}</p>
                <p className="text-xs text-text-muted mt-0.5">Sessions</p>
              </div>
              <div className="text-center px-2">
                <p className="font-heading font-bold text-2xl text-text-primary tabular-nums">
                  {weeklyVolume > 0 ? (weeklyVolume >= 1000 ? `${(weeklyVolume / 1000).toFixed(1)}k` : formatNumber(weeklyVolume, 0)) : '—'}
                </p>
                <p className="text-xs text-text-muted mt-0.5">Volume · {unit}</p>
              </div>
              <div className="text-center px-2">
                <p className="font-heading font-bold text-2xl text-text-primary tabular-nums">{sessions.length}</p>
                <p className="text-xs text-text-muted mt-0.5">All Time</p>
              </div>
            </div>
          </div>

          {/* ── E. Next Planned Session ──────────────────────────────── */}
          {nextPlanned ? (
            <div className="px-4 pb-3">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-2.5">Next Session</h2>
              <div className="card p-3.5 border-l-2 border-l-accent">
                <div className="flex items-start gap-3">
                  <div className="shrink-0 w-9 h-9 bg-bg-elevated flex flex-col items-center justify-center rounded">
                    <span className="font-mono text-xs font-bold text-accent leading-none">
                      {new Date(nextPlanned.date + 'T00:00:00').getDate()}
                    </span>
                    <span className="font-mono text-2xs text-text-muted leading-none">
                      {new Date(nextPlanned.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-text-primary">{nextPlanned.name}</p>
                    <p className="text-xs text-text-muted">{formatDate(nextPlanned.date, 'long')}</p>
                    {nextPlanned.exercises.length > 0 && (
                      <p className="text-xs text-text-muted mt-1 truncate">
                        {nextPlanned.exercises
                          .slice(0, 3)
                          .map((pe) => exercises.find((e) => e.id === pe.exerciseId)?.name)
                          .filter(Boolean)
                          .join(' · ')}
                        {nextPlanned.exercises.length > 3 && ` +${nextPlanned.exercises.length - 3}`}
                      </p>
                    )}
                  </div>
                  <Link to="/train">
                    <button className="shrink-0 px-3 py-1.5 bg-accent text-white text-xs font-semibold rounded transition-opacity hover:opacity-90"
                      style={{ borderRadius: 4 }}>
                      Start
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            sessions.length > 0 && (
              <div className="px-4 pb-3">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-2.5">Next Session</h2>
                <div className="card p-3.5 flex items-center gap-3">
                  <Calendar size={16} className="text-text-muted shrink-0" />
                  <p className="text-sm text-text-muted flex-1">No session planned</p>
                  <Link to="/programs" className="text-xs text-accent hover:opacity-80 transition-opacity">
                    Schedule →
                  </Link>
                </div>
              </div>
            )
          )}

          {/* ── F. Strength Progression Mini Chart ──────────────────── */}
          {sessions.length >= 2 && (squat1RM || bench1RM || deadlift1RM) && (
            <div className="px-4 pb-3">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted">Strength Trend</h2>
                <Link to="/progress" className="text-xs text-text-muted hover:text-accent transition-colors flex items-center gap-0.5">
                  Full chart <ChevronRight size={12} />
                </Link>
              </div>
              <div className="card p-3">
                <MiniStrengthChart />
              </div>
            </div>
          )}

          {/* ── G. Recent Activity ───────────────────────────────────── */}
          <div className="px-4 pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {/* Recent workouts */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted">Recent Workouts</h2>
                  <Link to="/history" className="text-xs text-text-muted hover:text-accent transition-colors">All</Link>
                </div>
                {recentSessions.length === 0 ? (
                  <p className="text-xs text-text-muted py-2">No sessions yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {recentSessions.map((s) => {
                      const setCount = s.exercises.reduce((t, e) => t + e.sets.filter((st) => st.completed).length, 0);
                      const vol = s.exercises.reduce(
                        (t, e) => t + e.sets.filter((st) => st.completed).reduce((sv, st) => sv + (st.weight ?? 0) * (st.reps ?? 0), 0), 0
                      );
                      return (
                        <div key={s.id} className="card px-3 py-2.5 flex items-center gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary truncate leading-tight">{s.name}</p>
                            <p className="text-xs text-text-muted font-mono leading-tight mt-0.5">
                              {formatDate(s.date, 'relative')} · {setCount}s · {formatNumber(vol, 0)}{unit}
                            </p>
                          </div>
                          <Clock size={12} className="text-text-muted shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent PRs */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-text-muted">Recent PRs</h2>
                  <Link to="/progress?tab=records" className="text-xs text-text-muted hover:text-accent transition-colors">All</Link>
                </div>
                {recentPRs.length === 0 ? (
                  <p className="text-xs text-text-muted py-2">No PRs logged yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {recentPRs.map((pr) => {
                      const ex = exercises.find((e) => e.id === pr.exerciseId);
                      return (
                        <div key={pr.id} className="card px-3 py-2.5 flex items-center gap-2">
                          <Trophy size={12} className="text-warning shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary truncate leading-tight">{ex?.name ?? '—'}</p>
                            <p className="text-xs font-mono text-text-muted leading-tight mt-0.5">
                              {pr.weight}{unit} × {pr.reps}
                              {pr.rpe != null ? ` @ ${pr.rpe}` : ''}
                              {pr.estimatedOneRM ? ` → ${formatNumber(pr.estimatedOneRM, 1)}` : ''}
                            </p>
                          </div>
                          <span className="text-xs text-text-muted whitespace-nowrap">{formatDate(pr.date, 'short')}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer attribution */}
          <div className="px-4 pb-6 pt-2 border-t border-border">
            <p className="text-2xs text-text-muted font-mono text-center">LOCKOUT v1.0 · AB LABS</p>
          </div>

        </div>
      </div>
    </div>
  );
}

// ── E1RM Cell component ────────────────────────────────────────────────────
function E1RMCell({
  label, value, unit, isTotal = false,
}: {
  label: string;
  value: number | null;
  unit: string;
  isTotal?: boolean;
}) {
  const hasValue = value !== null && value > 0;
  return (
    <div className={`card p-3 flex flex-col gap-0.5 ${isTotal ? 'col-span-1 sm:col-span-1' : ''}`}>
      <span className="text-2xs font-mono font-semibold text-text-muted uppercase tracking-wider">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className={`font-heading font-bold tabular-nums leading-none ${
          hasValue
            ? isTotal ? 'text-2xl text-text-primary' : 'text-2xl text-accent'
            : 'text-xl text-text-muted'
        }`}>
          {hasValue ? formatNumber(value!, 0) : '—'}
        </span>
        {hasValue && (
          <span className="text-xs text-text-muted font-mono">{unit}</span>
        )}
      </div>
      {!hasValue && (
        <span className="text-2xs text-text-muted">No data</span>
      )}
    </div>
  );
}

// Need to import History icon locally since it was removed from main imports
function History({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
      <path d="M12 7v5l4 2"/>
    </svg>
  );
}
