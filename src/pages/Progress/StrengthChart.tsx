import React, { useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useStore } from '../../store';
import { estimateOneRM } from '../../lib/calculations';
import { formatDate } from '../../lib/utils';

const LIFT_CONFIG = [
  { exerciseId: 'comp-squat',    label: 'Squat',     color: 'var(--accent)' },
  { exerciseId: 'comp-bench',    label: 'Bench',     color: '#318CE7' },
  { exerciseId: 'comp-deadlift', label: 'Deadlift',  color: '#55A878' },
];

const TIME_RANGES = [
  { label: '3M',  days: 90 },
  { label: '6M',  days: 180 },
  { label: '1Y',  days: 365 },
  { label: 'All', days: Infinity },
];

export function StrengthChart() {
  const { sessions, settings } = useStore();
  const [range, setRange] = useState(365);
  const unit = settings.unit;

  const data = useMemo(() => {
    const cutoff = range === Infinity ? null : new Date(Date.now() - range * 86400000);
    const byDate: Record<string, Record<string, number>> = {};

    for (const session of sessions) {
      if (cutoff && new Date(session.date) < cutoff) continue;
      for (const we of session.exercises) {
        const liftCfg = LIFT_CONFIG.find((l) => l.exerciseId === we.exerciseId);
        if (!liftCfg) continue;
        for (const st of we.sets) {
          if (!st.completed || st.type === 'warmup' || !st.weight || !st.reps) continue;
          const e1rm = estimateOneRM(st.weight, st.reps) ?? 0;
          if (!byDate[session.date]) byDate[session.date] = {};
          if (!byDate[session.date][liftCfg.label] || e1rm > byDate[session.date][liftCfg.label]) {
            byDate[session.date][liftCfg.label] = e1rm;
          }
        }
      }
    }

    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({ date: formatDate(date, 'short'), ...vals }));
  }, [sessions, range]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="font-heading font-bold text-lg">Estimated 1RM Progression</p>
        <div className="flex gap-1">
          {TIME_RANGES.map(({ label, days }) => (
            <button
              key={label}
              onClick={() => setRange(days)}
              className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-colors ${
                range === days ? 'bg-accent text-white' : 'bg-bg-elevated text-text-muted hover:text-text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {data.length < 2 ? (
        <div className="card p-8 text-center">
          <p className="text-text-muted text-sm">Not enough data yet. Log more sessions with competition lifts.</p>
        </div>
      ) : (
        <div className="card p-4">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363B" />
              <XAxis dataKey="date" tick={{ fill: '#626A71', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#30363B' }} />
              <YAxis tick={{ fill: '#626A71', fontSize: 11 }} tickLine={false} axisLine={false} unit={` ${unit}`} width={56} />
              <Tooltip
                contentStyle={{ background: '#1D2125', border: '1px solid #30363B', borderRadius: 4, fontSize: 12 }}
                labelStyle={{ color: '#92999F' }}
                itemStyle={{ color: '#F1F2F2' }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: '#92999F' }} />
              {LIFT_CONFIG.map(({ label, color }) => (
                <Line
                  key={label}
                  type="monotone"
                  dataKey={label}
                  stroke={color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
