import React, { useState } from 'react';
import { formatNumber } from '../../lib/utils';

export function AttemptCalc() {
  const [opener, setOpener] = useState<string>('');
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');

  const o = parseFloat(opener) || 0;
  const increment = unit === 'kg' ? 2.5 : 5;

  const attempts = o > 0
    ? [
        { n: 1, weight: o, label: 'Opener' },
        { n: 2, weight: Math.round(o * 1.03 / increment) * increment, label: '2nd Attempt' },
        { n: 3, weight: Math.round(o * 1.065 / increment) * increment, label: '3rd Attempt' },
      ]
    : [];

  return (
    <div className="space-y-4">
      <p className="text-xs text-text-muted">Enter your planned opener — 2nd and 3rd attempts are estimated at +3% and +6.5% respectively.</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Opener ({unit})</label>
          <input
            type="number"
            className="input-field font-mono text-lg"
            value={opener}
            onChange={(e) => setOpener(e.target.value)}
            placeholder={unit === 'kg' ? 'e.g. 230' : 'e.g. 500'}
          />
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input-field" value={unit} onChange={(e) => setUnit(e.target.value as 'kg' | 'lb')}>
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </select>
        </div>
      </div>

      {attempts.length > 0 && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-bg-elevated">
                <th className="text-left px-4 py-2 label">Attempt</th>
                <th className="text-right px-4 py-2 label">Weight ({unit})</th>
                <th className="text-right px-4 py-2 label">Jump</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a, i) => (
                <tr key={a.n} className="border-b border-border/40 last:border-0">
                  <td className="px-4 py-2 font-semibold text-text-primary">{a.label}</td>
                  <td className={`px-4 py-2 font-mono text-right font-bold ${i === 2 ? 'text-accent text-lg' : 'text-text-primary'}`}>
                    {formatNumber(a.weight, 2)}
                  </td>
                  <td className="px-4 py-2 font-mono text-right text-text-muted text-xs">
                    {i > 0 ? `+${formatNumber(a.weight - attempts[i - 1].weight, 2)}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
