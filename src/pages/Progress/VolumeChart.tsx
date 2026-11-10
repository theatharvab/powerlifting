import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useStore } from '../../store';

export function VolumeChart() {
  const { sessions, settings } = useStore();
  const unit = settings.unit;

  const data = useMemo(() => {
    // Weekly volume for last 12 weeks
    const weeks: Record<string, number> = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      const weekStart = new Date(d);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const key = `W${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      weeks[key] = 0;
    }

    for (const s of sessions) {
      const d = new Date(s.date);
      const weekStart = new Date(d);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - 84);
      if (d < cutoff) continue;
      const key = `W${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      const vol = s.exercises.reduce(
        (t, e) => t + e.sets.filter((st) => st.completed).reduce((sv, st) => sv + (st.weight ?? 0) * (st.reps ?? 0), 0),
        0,
      );
      if (key in weeks) weeks[key] += vol;
    }

    return Object.entries(weeks).map(([week, volume]) => ({ week, volume: Math.round(volume) }));
  }, [sessions]);

  return (
    <div>
      <p className="font-heading font-bold text-lg mb-4">Weekly Training Volume (12 Weeks)</p>
      <div className="card p-4">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363B" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#626A71', fontSize: 10 }} tickLine={false} axisLine={{ stroke: '#30363B' }} />
            <YAxis tick={{ fill: '#626A71', fontSize: 11 }} tickLine={false} axisLine={false} unit={` ${unit}`} width={64} />
            <Tooltip
              contentStyle={{ background: '#1D2125', border: '1px solid #30363B', borderRadius: 4, fontSize: 12 }}
              labelStyle={{ color: '#92999F' }}
              cursor={{ fill: 'rgba(214,40,50,0.08)' }}
            />
            <Bar dataKey="volume" fill="var(--accent)" radius={[2, 2, 0, 0]} name={`Volume (${unit})`} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
