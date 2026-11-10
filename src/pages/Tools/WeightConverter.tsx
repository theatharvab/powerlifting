import React, { useState } from 'react';
import { formatNumber } from '../../lib/utils';
import { ArrowLeftRight } from 'lucide-react';

const QUICK_KG = [20, 60, 100, 140, 180, 220, 260, 300];

export function WeightConverter() {
  const [kg, setKg] = useState<string>('100');
  const [lb, setLb] = useState<string>(formatNumber(100 * 2.20462, 2));

  function handleKg(v: string) {
    setKg(v);
    const n = parseFloat(v);
    if (!isNaN(n)) setLb(formatNumber(n * 2.20462, 2));
    else setLb('');
  }

  function handleLb(v: string) {
    setLb(v);
    const n = parseFloat(v);
    if (!isNaN(n)) setKg(formatNumber(n / 2.20462, 3));
    else setKg('');
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="label">Kilograms (kg)</label>
          <input
            type="number"
            className="input-field font-mono text-lg"
            value={kg}
            onChange={(e) => handleKg(e.target.value)}
          />
        </div>
        <div className="mb-2.5">
          <ArrowLeftRight size={18} className="text-text-muted" />
        </div>
        <div className="flex-1">
          <label className="label">Pounds (lb)</label>
          <input
            type="number"
            className="input-field font-mono text-lg"
            value={lb}
            onChange={(e) => handleLb(e.target.value)}
          />
        </div>
      </div>

      <div>
        <p className="label mb-2">Quick Reference</p>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-bg-elevated">
                <th className="text-right px-4 py-2 label">kg</th>
                <th className="text-right px-4 py-2 label">lb</th>
              </tr>
            </thead>
            <tbody>
              {QUICK_KG.map((v) => (
                <tr
                  key={v}
                  className="border-b border-border/40 last:border-0 hover:bg-bg-elevated cursor-pointer transition-colors"
                  onClick={() => handleKg(String(v))}
                >
                  <td className="px-4 py-2 font-mono text-right text-text-primary font-semibold">{v}</td>
                  <td className="px-4 py-2 font-mono text-right text-text-secondary">{formatNumber(v * 2.20462, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
