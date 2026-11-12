import React, { useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { useStore } from '../../store';
import { estimateOneRM } from '../../lib/calculations';
import { formatDate } from '../../lib/utils';

const LIFT_CFG = [
  { id: 'comp-squat',    label: 'SQ', color: 'var(--accent)' },
  { id: 'comp-bench',    label: 'BP', color: '#318CE7' },
  { id: 'comp-deadlift', label: 'DL', color: '#55A878' },
];

const RANGES = [
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '6M', days: 180 },
  { label: 'All', days: Infinity },
];

export function MiniStrengthChart() {
  const { sessions, settings } = useStore();
  const [range, setRange] = useState(90);
  const unit = settings.unit;

  const data = useMemo(() => {
    const cutoff = range === Infinity ? null : new Date(Date.now() - range * 86400000);
    const byDate: Record<string, Record<string, number>> = {};

    for (const session of sessions) {
      if (cutoff && new Date(session.date) < cutoff) continue;
      for (const we of session.exercises) {
        const cfg = LIFT_CFG.find((l) => l.id === we.exerciseId);
        if (!cfg) continue;
        for (const st of we.sets) {
          if (!st.completed || st.type === 'warmup' || !st.weight || !st.reps) continue;
          const e1rm = estimateOneRM(st.weight, st.reps) ?? 0;
          if (!byDate[session.date]) byDate[session.date] = {};
          if (!byDate[session.date][cfg.label] || e1rm > byDate[session.date][cfg.label]) {
            byDate[session.date][cfg.label] = Math.round(e1rm * 10) / 10;
          }
        }
      }
    }

    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({ date: formatDate(date, 'short'), ...vals }));
  }, [sessions, range]);

  // Determine which lifts have data
  const activeLifts = LIFT_CFG.filter((cfg) =>
    data.some((d) => d[cfg.label] != null)
  );

  if (data.length < 2) {
    return (
      <p className="text-xs text-text-muted text-center py-4">
        Log more sessions with competition lifts to see progression.
      </p>
    );
  }

  return (
    <div>
      {/* Range selector + legend row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {activeLifts.map((cfg) => (
            <div key={cfg.id} className="flex items-center gap-1">
              <span className="w-4 h-0.5 rounded" style={{ backgroundColor: cfg.color, display: 'inline-block' }} />
              <span className="text-2xs font-mono text-text-muted">{cfg.label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-0.5">
          {RANGES.map(({ label, days }) => (
            <button
              key={label}
              onClick={() => setRange(days)}
              className={`px-2 py-0.5 text-2xs font-mono font-semibold rounded transition-colors ${
                range === days ? 'bg-accent text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 2, right: 2, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="#30363B" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: '#626A71', fontSize: 9, fontFamily: 'IBM Plex Mono' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: '#626A71', fontSize: 9, fontFamily: 'IBM Plex Mono' }}
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={(v) => `${v}`}
          />
          <Tooltip
            contentStyle={{
              background: '#1D2125',
              border: '1px solid #30363B',
              borderRadius: 4,
              fontSize: 11,
              fontFamily: 'IBM Plex Mono',
              padding: '6px 10px',
            }}
            labelStyle={{ color: '#92999F', marginBottom: 4 }}
            itemStyle={{ color: '#F1F2F2' }}
            formatter={(value: number, name: string) => [`${value} ${unit}`, name]}
          />
          {activeLifts.map((cfg) => (
            <Line
              key={cfg.id}
              type="monotone"
              dataKey={cfg.label}
              stroke={cfg.color}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
