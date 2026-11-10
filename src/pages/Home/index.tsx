import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Dumbbell, TrendingUp, Trophy, Calendar, Zap } from 'lucide-react';
import { useStore } from '../../store';
import { MetricCard } from '../../components/ui/MetricCard';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDate, formatNumber } from '../../lib/utils';
import { estimateOneRM, formatWeight } from '../../lib/calculations';

export default function HomePage() {
  const { athlete, sessions, personalRecords, plannedWorkouts, activeSession, startWorkout, exercises, settings } = useStore();
  const unit = settings.unit;

  // Get best estimated 1RM for competition lifts
  function getBest1RM(exerciseId: string): number | null {
    const prs = personalRecords.filter((pr) => pr.exerciseId === exerciseId && pr.type === 'estimated1rm');
    if (prs.length === 0) return null;
    return Math.max(...prs.map((pr) => pr.estimatedOneRM ?? 0));
  }

  const squatEx = exercises.find((e) => e.id === 'comp-squat');
  const benchEx = exercises.find((e) => e.id === 'comp-bench');
  const deadliftEx = exercises.find((e) => e.id === 'comp-deadlift');

  const squat1RM = getBest1RM('comp-squat');
  const bench1RM = getBest1RM('comp-bench');
  const deadlift1RM = getBest1RM('comp-deadlift');
  const total = (squat1RM ?? 0) + (bench1RM ?? 0) + (deadlift1RM ?? 0);
  const hasTotal = squat1RM && bench1RM && deadlift1RM;

  const recentSessions = sessions.slice(0, 5);
  const upcoming = plannedWorkouts
    .filter((pw) => pw.status === 'scheduled')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  // Weekly volume (last 7 days)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const weeklyVolume = sessions
    .filter((s) => new Date(s.date) >= oneWeekAgo)
    .reduce((total, s) =>
      total + s.exercises.reduce((et, e) =>
        et + e.sets.filter((st) => st.completed).reduce((sv, st) => sv + (st.weight ?? 0) * (st.reps ?? 0), 0)
      , 0)
    , 0);

  const weeklyFreq = sessions.filter((s) => new Date(s.date) >= oneWeekAgo).length;

  const recentPRs = personalRecords
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  if (sessions.length === 0 && !athlete) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading font-bold text-4xl text-text-primary tracking-tight">IRONLOG</h1>
          <p className="text-text-muted mt-1">Industrial performance tracking for competitive powerlifters.</p>
        </div>
        <EmptyState
          icon={<Zap size={48} />}
          title="Welcome to IronLog"
          description="Start your first workout to begin tracking your performance."
          action={
            <div className="flex gap-3 flex-wrap justify-center">
              <Button variant="primary" onClick={() => startWorkout()}>
                <Plus size={16} /> Start First Workout
              </Button>
              <Link to="/settings">
                <Button variant="secondary">Setup Profile</Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">
            {athlete?.name ? `${athlete.name.toUpperCase()}` : 'DASHBOARD'}
          </h1>
          <p className="text-sm text-text-muted">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {activeSession ? (
          <Link to="/train">
            <Button variant="primary"><Dumbbell size={14} /> Resume Workout</Button>
          </Link>
        ) : (
          <Link to="/train">
            <Button variant="primary"><Plus size={14} /> New Workout</Button>
          </Link>
        )}
      </div>

      {/* Strength Overview */}
      <div>
        <p className="section-header">Estimated Strength</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard
            label="Squat E1RM"
            value={squat1RM ? formatNumber(squat1RM, 1) : '—'}
            unit={squat1RM ? unit : undefined}
            highlight={!!squat1RM}
            subValue="Estimated"
          />
          <MetricCard
            label="Bench E1RM"
            value={bench1RM ? formatNumber(bench1RM, 1) : '—'}
            unit={bench1RM ? unit : undefined}
            highlight={!!bench1RM}
            subValue="Estimated"
          />
          <MetricCard
            label="Deadlift E1RM"
            value={deadlift1RM ? formatNumber(deadlift1RM, 1) : '—'}
            unit={deadlift1RM ? unit : undefined}
            highlight={!!deadlift1RM}
            subValue="Estimated"
          />
          <MetricCard
            label="Total"
            value={hasTotal ? formatNumber(total, 0) : '—'}
            unit={hasTotal ? unit : undefined}
            highlight={!!hasTotal}
            subValue="SBD Combined"
          />
        </div>
      </div>

      {/* Training Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <MetricCard
          label="Weekly Volume"
          value={weeklyVolume > 0 ? formatNumber(weeklyVolume, 0) : '0'}
          unit={weeklyVolume > 0 ? unit : undefined}
          subValue="Last 7 days"
          icon={<TrendingUp size={14} />}
        />
        <MetricCard
          label="Weekly Sessions"
          value={weeklyFreq}
          subValue="Last 7 days"
          icon={<Calendar size={14} />}
        />
        <MetricCard
          label="Total Sessions"
          value={sessions.length}
          subValue="All time"
          icon={<Dumbbell size={14} />}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Workouts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="section-header mb-0">Recent Workouts</p>
            <Link to="/history" className="text-xs text-text-muted hover:text-accent transition-colors">View all</Link>
          </div>
          {recentSessions.length === 0 ? (
            <p className="text-sm text-text-muted">No sessions recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((s) => {
                const volume = s.exercises.reduce(
                  (t, e) => t + e.sets.filter((st) => st.completed).reduce((sv, st) => sv + (st.weight ?? 0) * (st.reps ?? 0), 0), 0
                );
                const setCount = s.exercises.reduce((t, e) => t + e.sets.filter((st) => st.completed).length, 0);
                return (
                  <div key={s.id} className="card p-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{s.name}</p>
                      <p className="text-xs text-text-muted">{formatDate(s.date, 'relative')} · {setCount} sets · {formatNumber(volume, 0)} {unit}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent PRs */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="section-header mb-0">Recent PRs</p>
            <Link to="/progress" className="text-xs text-text-muted hover:text-accent transition-colors">View all</Link>
          </div>
          {recentPRs.length === 0 ? (
            <p className="text-sm text-text-muted">No personal records yet.</p>
          ) : (
            <div className="space-y-2">
              {recentPRs.map((pr) => {
                const ex = exercises.find((e) => e.id === pr.exerciseId);
                return (
                  <div key={pr.id} className="card p-3 flex items-center gap-3">
                    <Trophy size={14} className="text-warning shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{ex?.name}</p>
                      <p className="text-xs text-text-muted font-mono">
                        {pr.weight}{unit} × {pr.reps}
                        {pr.rpe != null ? ` @ RPE ${pr.rpe}` : ''}
                        {pr.estimatedOneRM ? ` → E1RM ${formatNumber(pr.estimatedOneRM, 1)}${unit}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-text-muted">{formatDate(pr.date, 'short')}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Planned */}
      {upcoming.length > 0 && (
        <div>
          <p className="section-header">Upcoming Workouts</p>
          <div className="space-y-2">
            {upcoming.map((pw) => (
              <div key={pw.id} className="card p-3 flex items-center gap-3">
                <Calendar size={14} className="text-text-muted shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-text-primary">{pw.name}</p>
                  <p className="text-xs text-text-muted">{formatDate(pw.date, 'long')}</p>
                </div>
                <Link to="/train">
                  <Button variant="ghost" size="xs">Start</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
