import React, { useMemo } from 'react';
import { Trophy, Zap, BarChart2, Clock, ChevronRight, Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { formatNumber } from '../../lib/utils';
import { formatDuration } from '../../lib/calculations';
import type { WorkoutSession } from '../../types';
import { useStore } from '../../store';

interface Props {
  session: WorkoutSession;
  onClose: () => void;
}

export function WorkoutSummaryModal({ session, onClose }: Props) {
  const { exercises, personalRecords } = useStore();

  // Compute stats from the just-completed session
  const totalSets = session.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0);
  const totalVolume = session.exercises.reduce((a, e) =>
    a + e.sets.filter(s => s.completed).reduce((sv, s) => sv + (s.weight ?? 0) * (s.reps ?? 0), 0), 0);
  const duration = session.duration ?? 0;
  const unit = session.unit;

  // Find PRs from this session (look at personalRecords that reference this sessionId)
  const sessionPRs = useMemo(() => {
    return personalRecords.filter(pr => pr.sessionId === session.id).map(pr => {
      const ex = exercises.find(e => e.id === pr.exerciseId);
      return { pr, exerciseName: ex?.name ?? 'Unknown' };
    });
  }, [personalRecords, session.id, exercises]);

  // Top set across all exercises
  const topSets = useMemo(() => {
    return session.exercises.flatMap(we => {
      const ex = exercises.find(e => e.id === we.exerciseId);
      return we.sets
        .filter(s => s.completed && s.type !== 'warmup' && s.weight != null && s.reps != null && s.reps > 0)
        .map(s => ({ exerciseName: ex?.name ?? '—', weight: s.weight!, reps: s.reps!, e1rm: s.estimatedOneRM }));
    }).sort((a, b) => (b.weight * b.reps) - (a.weight * a.reps)).slice(0, 3);
  }, [session, exercises]);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full md:max-w-sm bg-bg-secondary border border-border rounded-t-2xl md:rounded-card shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="shrink-0 px-5 pt-5 pb-4 text-center border-b border-border">
          <div className="w-12 h-12 rounded-full bg-success/15 border border-success/30 flex items-center justify-center mx-auto mb-3">
            <Check size={22} className="text-success" />
          </div>
          <h2 className="font-heading font-bold text-2xl text-text-primary">Workout Complete</h2>
          <p className="text-sm text-text-muted mt-0.5">{session.name}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-2">
            <div className="card p-3 text-center">
              <Clock size={14} className="text-text-muted mx-auto mb-1" />
              <p className="font-mono font-semibold text-sm tabular-nums text-text-primary">{formatDuration(duration)}</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wide mt-0.5">Duration</p>
            </div>
            <div className="card p-3 text-center">
              <BarChart2 size={14} className="text-text-muted mx-auto mb-1" />
              <p className="font-mono font-semibold text-sm tabular-nums text-text-primary">{totalSets}</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wide mt-0.5">Sets</p>
            </div>
            <div className="card p-3 text-center">
              <Zap size={14} className="text-text-muted mx-auto mb-1" />
              <p className="font-mono font-semibold text-sm tabular-nums text-text-primary">
                {totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : formatNumber(totalVolume, 0)}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wide mt-0.5">Volume ({unit})</p>
            </div>
          </div>

          {/* PRs */}
          {sessionPRs.length > 0 && (
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-warning/10 border-b border-warning/20">
                <Trophy size={13} className="text-warning" />
                <p className="text-xs font-semibold uppercase tracking-widest text-warning">
                  {sessionPRs.length} Personal Record{sessionPRs.length !== 1 ? 's' : ''}
                </p>
              </div>
              {sessionPRs.map(({ pr, exerciseName }, i) => (
                <div key={pr.id} className="flex items-center gap-3 px-3 py-2.5 border-b border-border/40 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{exerciseName}</p>
                    <p className="text-xs text-text-muted">
                      {formatNumber(pr.weight)} {pr.unit} × {pr.reps}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold text-accent tabular-nums">
                      {formatNumber(pr.estimatedOneRM ?? 0)}
                    </p>
                    <p className="text-[9px] text-text-muted uppercase tracking-wide">e1RM</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Top sets */}
          {topSets.length > 0 && (
            <div className="card overflow-hidden">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-xs font-semibold uppercase tracking-widest text-text-muted">Top Sets</p>
              </div>
              {topSets.map((ts, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2.5 border-b border-border/40 last:border-0">
                  <span className="w-5 font-mono text-xs text-text-muted text-right">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{ts.exerciseName}</p>
                  </div>
                  <p className="font-mono text-sm text-text-secondary tabular-nums">
                    {formatNumber(ts.weight)} × {ts.reps}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Exercises done */}
          <div className="card p-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-2">
              {session.exercises.length} Exercise{session.exercises.length !== 1 ? 's' : ''}
            </p>
            <div className="space-y-1">
              {session.exercises.map(we => {
                const ex = exercises.find(e => e.id === we.exerciseId);
                const done = we.sets.filter(s => s.completed).length;
                return (
                  <div key={we.id} className="flex items-center justify-between">
                    <p className="text-xs text-text-secondary truncate">{ex?.name ?? 'Unknown'}</p>
                    <p className="font-mono text-xs text-text-muted tabular-nums">{done} sets</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 pb-5 pt-3 border-t border-border safe-bottom">
          <Button variant="primary" fullWidth onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
