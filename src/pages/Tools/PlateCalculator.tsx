import React, { useState, useCallback, useMemo } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { KG_PLATES, LB_PLATES, calculatePlates, type PlateConfig } from '../../lib/calculations';
import { Button } from '../../components/ui/Button';
import { formatNumber } from '../../lib/utils';

const KG_BARS = [{ weight: 20, label: '20 kg Men\'s' }, { weight: 15, label: '15 kg Women\'s' }];
const LB_BARS = [{ weight: 45, label: '45 lb Standard' }, { weight: 35, label: '35 lb Women\'s' }];

const PCT_PRESETS = [50, 60, 70, 75, 80, 85, 90, 95, 100];

type Mode = 'calculate' | 'build';

export function PlateCalculator() {
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [mode, setMode] = useState<Mode>('calculate');
  const [target, setTarget] = useState<string>('140');
  const [pct, setPct] = useState(100);
  const [barIdx, setBarIdx] = useState(0);
  const [manualPlates, setManualPlates] = useState<number[]>([]);

  const bars = unit === 'kg' ? KG_BARS : LB_BARS;
  const plates = unit === 'kg' ? KG_PLATES : LB_PLATES;
  const bar = bars[barIdx]?.weight ?? bars[0].weight;

  const result = useMemo(() => {
    if (mode === 'build') {
      const sideTotal = manualPlates.reduce((a, b) => a + b, 0);
      const total = bar + 2 * sideTotal;
      return { side: [...manualPlates].sort((a, b) => b - a), total, bar, remainder: 0, belowBar: false };
    }
    const targetNum = parseFloat(target) || 0;
    return calculatePlates(targetNum, bar, plates, pct);
  }, [mode, target, bar, plates, pct, manualPlates]);

  function addPlate(weight: number) {
    if (manualPlates.length < 14) setManualPlates((p) => [...p, weight]);
  }
  function undoPlate() { setManualPlates((p) => p.slice(0, -1)); }
  function clearPlates() { setManualPlates([]); }

  const otherUnit = unit === 'kg' ? 'lb' : 'kg';
  const otherTotal = unit === 'kg' ? result.total * 2.20462 : result.total / 2.20462;

  // Count plates per weight for display
  const plateCounts = result.side.reduce((acc: Record<number, number>, w) => {
    acc[w] = (acc[w] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {/* Unit and mode toggles */}
      <div className="flex gap-2 flex-wrap">
        <div className="flex gap-1 p-1 bg-bg-elevated rounded-btn">
          {(['kg', 'lb'] as const).map((u) => (
            <button
              key={u}
              onClick={() => { setUnit(u); setBarIdx(0); setManualPlates([]); setTarget(u === 'kg' ? '140' : '315'); }}
              className={`px-4 py-1.5 rounded text-sm font-semibold transition-colors ${unit === u ? 'bg-accent text-white' : 'text-text-muted hover:text-text-primary'}`}
            >
              {u.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="flex gap-1 p-1 bg-bg-elevated rounded-btn">
          {(['calculate', 'build'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded text-sm font-semibold transition-colors capitalize ${mode === m ? 'bg-accent text-white' : 'text-text-muted hover:text-text-primary'}`}
            >
              {m === 'calculate' ? 'Calculate' : 'Build'}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Barbell Visualization */}
      <div className="card p-4">
        <BarbellSVG side={result.side} plates={plates} />
        <div className="mt-3 text-center">
          <p className="font-heading font-bold text-4xl text-accent tabular-nums">
            {formatNumber(result.total, 2)} <span className="text-xl text-text-muted">{unit}</span>
          </p>
          <p className="text-sm text-text-muted font-mono">{formatNumber(otherTotal, 1)} {otherUnit}</p>
          {result.belowBar && <p className="text-warning text-sm mt-1">Target is below the empty bar ({bar} {unit})</p>}
          {!result.belowBar && result.remainder > 0.001 && (
            <p className="text-warning text-sm mt-1">Closest loadable: {formatNumber(result.total, 2)} {unit} ({formatNumber(result.remainder * 2, 2)} {unit} under target)</p>
          )}
        </div>
        {/* Per-side breakdown */}
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-text-muted text-center">
            {result.side.length === 0
              ? 'Empty bar'
              : `Each side: ${Object.entries(plateCounts).sort(([a],[b]) => Number(b)-Number(a)).map(([w, n]) => `${n} × ${w}`).join(', ')}`
            }
          </p>
          <p className="text-xs text-text-muted text-center font-mono mt-0.5">
            {bar} bar{result.side.length ? ` + 2 × (${result.side.join(' + ')})` : ''} = {formatNumber(result.total, 2)} {unit}
          </p>
        </div>
      </div>

      {/* Controls */}
      {mode === 'calculate' ? (
        <div className="space-y-3">
          {/* Target weight */}
          <div>
            <label className="label">Target Weight ({unit})</label>
            <input
              type="number"
              inputMode="decimal"
              className="input-field font-mono text-lg"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder={unit === 'kg' ? '140' : '315'}
            />
          </div>
          {/* Percentage presets */}
          <div>
            <label className="label">Percentage of Target</label>
            <div className="flex gap-1.5 flex-wrap mt-1">
              {PCT_PRESETS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPct(p)}
                  className={`px-3 py-1.5 rounded text-xs font-mono font-semibold transition-colors ${pct === p ? 'bg-accent text-white' : 'bg-bg-elevated text-text-muted hover:text-text-primary'}`}
                >
                  {p}%
                </button>
              ))}
            </div>
            {pct !== 100 && (
              <p className="text-xs text-text-muted font-mono mt-1">
                {pct}% of {target || 0} {unit} = {formatNumber((parseFloat(target) || 0) * pct / 100, 2)} {unit}
              </p>
            )}
          </div>
          {/* Bar selection */}
          <div>
            <label className="label">Bar</label>
            <select
              className="input-field"
              value={barIdx}
              onChange={(e) => setBarIdx(Number(e.target.value))}
            >
              {bars.map((b, i) => (
                <option key={i} value={i}>{b.label}</option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="label">Click plates to add to each side</label>
          <div className="flex flex-wrap gap-2">
            {plates.map((p) => (
              <button
                key={p.weight}
                onClick={() => addPlate(p.weight)}
                style={{ backgroundColor: p.color, color: p.textColor, border: '2px solid rgba(0,0,0,0.3)' }}
                className="w-14 h-14 rounded font-bold text-sm transition-transform hover:scale-105 active:scale-95"
              >
                {p.weight}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={undoPlate} disabled={manualPlates.length === 0}>
              <RotateCcw size={12} /> Undo
            </Button>
            <Button variant="secondary" size="sm" onClick={clearPlates} disabled={manualPlates.length === 0}>
              <Trash2 size={12} /> Clear
            </Button>
          </div>
          <div>
            <label className="label">Bar</label>
            <select className="input-field" value={barIdx} onChange={(e) => setBarIdx(Number(e.target.value))}>
              {bars.map((b, i) => <option key={i} value={i}>{b.label}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// SVG Barbell Visualization
function BarbellSVG({ side, plates }: { side: number[]; plates: PlateConfig[] }) {
  const totalWidth = 420;
  const barbellH = 160;
  const barY = barbellH / 2;
  const barThick = 10;
  const sleeveStart = 110;

  // Calculate total plate width to scale if needed
  const totalPlateW = side.reduce((a, w) => {
    const p = plates.find((pl) => pl.weight === w);
    return a + (p?.widthPx ?? 8) + 1;
  }, 0);
  const scale = Math.min(1, (totalWidth - sleeveStart - 10) / (totalPlateW || 1));

  let x = sleeveStart;
  const plateRects: React.ReactNode[] = [];

  for (const w of side) {
    const p = plates.find((pl) => pl.weight === w);
    if (!p) continue;
    const pw = (p.widthPx + 1) * scale;
    const ph = barbellH * p.heightRatio * 0.85;
    const py = barY - ph / 2;
    plateRects.push(
      <g key={`${x}-${w}`}>
        <rect x={x} y={py} width={pw - 1} height={ph} rx={2} fill={p.color} stroke="rgba(0,0,0,0.4)" strokeWidth={1} />
        {pw > 10 && ph > 40 && (
          <text
            transform={`translate(${x + (pw-1)/2} ${barY}) rotate(-90)`}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={Math.min(12, pw + 2)}
            fontWeight={700}
            fill={p.textColor}
            fontFamily="IBM Plex Mono, monospace"
          >
            {w}
          </text>
        )}
      </g>
    );
    x += pw;
  }

  return (
    <svg viewBox={`0 0 ${totalWidth} ${barbellH}`} className="w-full h-auto" role="img" aria-label="Barbell visualization">
      {/* Left end cap */}
      <rect x={0} y={barY - barThick * 2} width={16} height={barThick * 4} rx={2} fill="#6B7280" />
      {/* Bar shaft (left of sleeve) */}
      <rect x={16} y={barY - barThick/2} width={sleeveStart - 16} height={barThick} rx={3} fill="#9AA5B1" />
      {/* Sleeve (right, where plates go) */}
      <rect x={sleeveStart} y={barY - barThick/2 + 1} width={totalWidth - sleeveStart - 8} height={barThick - 2} rx={2} fill="#6B7280" opacity={0.7} />
      {/* Plates */}
      {plateRects}
      {/* Right end cap */}
      <rect x={totalWidth - 8} y={barY - barThick * 1.5} width={8} height={barThick * 3} rx={2} fill="#6B7280" />
    </svg>
  );
}
