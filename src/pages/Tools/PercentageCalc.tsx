import React, { useState } from 'react';
import { formatNumber } from '../../lib/utils';

const DEFAULT_PERCENTAGES = [50, 55, 60, 65, 70, 75, 80, 85, 87.5, 90, 92.5, 95, 97.5, 100];

export function PercentageCalc() {
  const [oneRM, setOneRM] = useState<string>('200');
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [rounding, setRounding] = useState(2.5);

  const rm = parseFloat(oneRM) || 0;

  function rounded(val: number) {
    if (rounding <= 0) return val;
    return Math.round(val / rounding) * rounding;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">1RM / Training Max ({unit})</label>
          <input type="number" className="input-field font-mono text-lg" value={oneRM} onChange={(e) => setOneRM(e.target.value)} />
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input-field" value={unit} onChange={(e) => setUnit(e.target.value as 'kg' | 'lb')}>
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label">Round to nearest ({unit})</label>
        <select className="input-field w-40" value={rounding} onChange={(e) => setRounding(Number(e.target.value))}>
          {[0, 1, 2.5, 5].map((v) => (
            <option key={v} value={v}>{v === 0 ? 'No rounding' : `${v} ${unit}`}</option>
          ))}
        </select>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-elevated">
              <th className="text-left px-4 py-2 label">%</th>
              <th className="text-right px-4 py-2 label">Exact ({unit})</th>
              <th className="text-right px-4 py-2 label">Rounded</th>
            </tr>
          </thead>
          <tbody>
            {DEFAULT_PERCENTAGES.map((p) => {
              const exact = rm * p / 100;
              const round = rounded(exact);
              return (
                <tr key={p} className="border-b border-border/40 last:border-0 hover:bg-bg-elevated transition-colors">
                  <td className="px-4 py-2 font-mono font-semibold text-accent">{p}%</td>
                  <td className="px-4 py-2 font-mono text-right text-text-secondary">{formatNumber(exact, 1)}</td>
                  <td className="px-4 py-2 font-mono text-right text-text-primary font-semibold">{formatNumber(round, 2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
