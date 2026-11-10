import React, { useState } from 'react';
import { calculateDOTS, calculateWilks } from '../../lib/calculations';
import { formatNumber } from '../../lib/utils';

export function DOTSCalc() {
  const [squat, setSquat] = useState('');
  const [bench, setBench] = useState('');
  const [deadlift, setDeadlift] = useState('');
  const [bw, setBw] = useState('');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');

  function toKg(v: string) {
    const n = parseFloat(v) || 0;
    return unit === 'lb' ? n / 2.20462 : n;
  }

  const squatKg = toKg(squat);
  const benchKg = toKg(bench);
  const dlKg = toKg(deadlift);
  const bwKg = toKg(bw);
  const totalKg = squatKg + benchKg + dlKg;
  const dots = calculateDOTS(totalKg, bwKg, sex);
  const wilks = calculateWilks(totalKg, bwKg, sex);
  const hasData = totalKg > 0 && bwKg > 0;
  const displayTotal = unit === 'lb' ? totalKg * 2.20462 : totalKg;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Unit</label>
          <select className="input-field" value={unit} onChange={(e) => setUnit(e.target.value as 'kg' | 'lb')}>
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </select>
        </div>
        <div>
          <label className="label">Sex</label>
          <select className="input-field" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label">Squat ({unit})</label>
          <input type="number" className="input-field font-mono" value={squat} onChange={(e) => setSquat(e.target.value)} placeholder="0" />
        </div>
        <div>
          <label className="label">Bench ({unit})</label>
          <input type="number" className="input-field font-mono" value={bench} onChange={(e) => setBench(e.target.value)} placeholder="0" />
        </div>
        <div>
          <label className="label">Deadlift ({unit})</label>
          <input type="number" className="input-field font-mono" value={deadlift} onChange={(e) => setDeadlift(e.target.value)} placeholder="0" />
        </div>
      </div>
      <div>
        <label className="label">Bodyweight ({unit})</label>
        <input type="number" className="input-field font-mono" value={bw} onChange={(e) => setBw(e.target.value)} placeholder="0" />
      </div>

      {hasData && (
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-4 text-center">
            <p className="label mb-2">Total</p>
            <p className="font-heading font-bold text-2xl text-text-primary">{formatNumber(displayTotal, 1)}</p>
            <p className="text-xs text-text-muted">{unit}</p>
          </div>
          <div className="card p-4 text-center">
            <p className="label mb-2">DOTS</p>
            <p className="font-heading font-bold text-2xl text-accent">{formatNumber(dots, 2)}</p>
            <p className="text-xs text-text-muted">points</p>
          </div>
          <div className="card p-4 text-center">
            <p className="label mb-2">Wilks</p>
            <p className="font-heading font-bold text-2xl text-text-primary">{formatNumber(wilks, 2)}</p>
            <p className="text-xs text-text-muted">points</p>
          </div>
        </div>
      )}
    </div>
  );
}
