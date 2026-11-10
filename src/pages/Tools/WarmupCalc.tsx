import React, { useState } from 'react';
import { generateWarmups } from '../../lib/calculations';
import { formatNumber } from '../../lib/utils';

export function WarmupCalc() {
  const [working, setWorking] = useState<string>('140');
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [numSets, setNumSets] = useState(4);
  const [barWeight, setBarWeight] = useState(20);

  const kgBars = [20, 15];
  const lbBars = [45, 35];
  const bars = unit === 'kg' ? kgBars : lbBars;
  const warmups = generateWarmups(parseFloat(working) || 0, barWeight, numSets);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Working Weight ({unit})</label>
          <input type="number" className="input-field font-mono text-lg" value={working} onChange={(e) => setWorking(e.target.value)} />
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input-field" value={unit} onChange={(e) => {
            const u = e.target.value as 'kg' | 'lb';
            setUnit(u);
            setBarWeight(u === 'kg' ? 20 : 45);
          }}>
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </select>
        </div>
        <div>
          <label className="label">Warm-up Sets</label>
          <select className="input-field" value={numSets} onChange={(e) => setNumSets(Number(e.target.value))}>
            {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} sets</option>)}
          </select>
        </div>
        <div>
          <label className="label">Bar Weight</label>
          <select className="input-field" value={barWeight} onChange={(e) => setBarWeight(Number(e.target.value))}>
            {bars.map((b) => <option key={b} value={b}>{b} {unit}</option>)}
          </select>
        </div>
      </div>

      {warmups.length > 0 ? (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-bg-elevated">
                <th className="text-left px-4 py-2 label">Set</th>
                <th className="text-right px-4 py-2 label">%</th>
                <th className="text-right px-4 py-2 label">Weight ({unit})</th>
                <th className="text-right px-4 py-2 label">Reps</th>
              </tr>
            </thead>
            <tbody>
              {warmups.map((w, i) => (
                <tr key={i} className="border-b border-border/40 last:border-0">
                  <td className="px-4 py-2 font-mono text-text-muted">W{i + 1}</td>
                  <td className="px-4 py-2 font-mono text-right text-accent">{w.percentage}%</td>
                  <td className="px-4 py-2 font-mono text-right text-text-primary font-semibold">{formatNumber(w.weight, 2)}</td>
                  <td className="px-4 py-2 font-mono text-right text-text-secondary">{w.reps}</td>
                </tr>
              ))}
              <tr className="border-t border-border bg-bg-elevated">
                <td className="px-4 py-2 font-mono text-accent font-semibold">Work</td>
                <td className="px-4 py-2 font-mono text-right text-accent">100%</td>
                <td className="px-4 py-2 font-mono text-right text-accent font-bold">{formatNumber(parseFloat(working) || 0, 2)}</td>
                <td className="px-4 py-2 font-mono text-right text-text-secondary">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-text-muted">Enter a working weight above the bar weight to generate warm-up sets.</p>
      )}
    </div>
  );
}
