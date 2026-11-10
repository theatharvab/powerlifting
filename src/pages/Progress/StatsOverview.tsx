import React, { useMemo } from 'react';
import { useStore } from '../../store';
import { MetricCard } from '../../components/ui/MetricCard';
import { formatNumber } from '../../lib/utils';

export function StatsOverview() {
  const { sessions, settings } = useStore();
  const unit = settings.unit;

  const stats = useMemo(() => {
    const totalVolume = sessions.reduce(
      (t, s) => t + s.exercises.reduce(
        (et, e) => et + e.sets.filter((st) => st.completed).reduce(
          (sv, st) => sv + (st.weight ?? 0) * (st.reps ?? 0), 0
        ), 0
      ), 0
    );
    const totalSets = sessions.reduce(
      (t, s) => t + s.exercises.reduce((et, e) => et + e.sets.filter((st) => st.completed).length, 0), 0
    );
    const totalReps = sessions.reduce(
      (t, s) => t + s.exercises.reduce(
        (et, e) => et + e.sets.filter((st) => st.completed).reduce((sr, st) => sr + (st.reps ?? 0), 0), 0
      ), 0
    );
    const rpeValues = sessions.flatMap((s) =>
      s.exercises.flatMap((e) =>
        e.sets.filter((st) => st.completed && st.rpe != null).map((st) => st.rpe as number)
      )
    );
    const avgRPE = rpeValues.length > 0 ? rpeValues.reduce((a, b) => a + b, 0) / rpeValues.length : null;
    return { totalVolume, totalSets, totalReps, avgRPE, sessionCount: sessions.length };
  }, [sessions]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      <MetricCard label="Total Sessions" value={stats.sessionCount} />
      <MetricCard label="Total Sets" value={stats.totalSets} />
      <MetricCard label="Total Reps" value={stats.totalReps} />
      <MetricCard label="Total Volume" value={formatNumber(stats.totalVolume, 0)} unit={unit} />
      <MetricCard label="Avg RPE" value={stats.avgRPE != null ? stats.avgRPE.toFixed(1) : '—'} />
    </div>
  );
}
