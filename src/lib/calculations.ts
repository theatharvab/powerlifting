// ── Calculation Utilities ────────────────────────────────────────────────────

/**
 * Epley formula: 1RM = weight × (1 + reps/30)
 * Only valid for reps >= 1. Returns null for invalid input.
 */
export function estimateOneRM(weight: number, reps: number): number | null {
  if (weight <= 0 || reps <= 0) return null;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

/**
 * Convert weight between kg and lb.
 */
export function convertWeight(value: number, from: 'kg' | 'lb', to: 'kg' | 'lb'): number {
  if (from === to) return value;
  if (from === 'kg' && to === 'lb') return value * 2.20462;
  return value / 2.20462;
}

/**
 * Round to nearest increment (e.g. 2.5 kg, 5 lb).
 */
export function roundToIncrement(value: number, increment: number): number {
  if (increment <= 0) return value;
  return Math.round(value / increment) * increment;
}

/**
 * Calculate DOTS score.
 * Uses the standard DOTS coefficients for male and female athletes.
 */
export function calculateDOTS(total: number, bodyweight: number, sex: 'male' | 'female'): number {
  if (total <= 0 || bodyweight <= 0) return 0;

  let denom: number;
  if (sex === 'male') {
    const bw = bodyweight;
    denom =
      -307.75076 +
      24.0900756 * bw +
      -0.1918759221 * bw ** 2 +
      0.0007391293 * bw ** 3 +
      -0.000001093 * bw ** 4;
  } else {
    const bw = bodyweight;
    denom =
      -57.96288 +
      13.6175032 * bw +
      -0.1126655495 * bw ** 2 +
      0.0005158568 * bw ** 3 +
      -0.0000010706 * bw ** 4;
  }

  if (denom <= 0) return 0;
  return (total * 500) / denom;
}

/**
 * Calculate Wilks score.
 */
export function calculateWilks(total: number, bodyweight: number, sex: 'male' | 'female'): number {
  if (total <= 0 || bodyweight <= 0) return 0;

  const bw = bodyweight;
  let coeff: number;

  if (sex === 'male') {
    const a = -216.0475144;
    const b = 16.2606339;
    const c = -0.002388645;
    const d = -0.00113732;
    const e = 7.01863e-6;
    const f = -1.291e-8;
    coeff = 500 / (a + b * bw + c * bw ** 2 + d * bw ** 3 + e * bw ** 4 + f * bw ** 5);
  } else {
    const a = 594.31747775582;
    const b = -27.23842536447;
    const c = 0.82112226871;
    const d = -0.00930733913;
    const e = 4.731582e-5;
    const f = -9.054e-8;
    coeff = 500 / (a + b * bw + c * bw ** 2 + d * bw ** 3 + e * bw ** 4 + f * bw ** 5);
  }

  return total * coeff;
}

/**
 * Plate calculator: given a target weight, bar weight, and available plates,
 * returns the optimal plate combination per side.
 */
export interface PlateConfig {
  weight: number;
  color: string;
  textColor: string;
  heightRatio: number;
  widthPx: number;
}

export const KG_PLATES: PlateConfig[] = [
  { weight: 25,   color: '#C41E3A', textColor: '#fff', heightRatio: 1,    widthPx: 26 },
  { weight: 20,   color: '#1B4FBF', textColor: '#fff', heightRatio: 1,    widthPx: 22 },
  { weight: 15,   color: '#D4A017', textColor: '#15202b', heightRatio: 1, widthPx: 18 },
  { weight: 10,   color: '#1A7A3E', textColor: '#fff', heightRatio: 1,    widthPx: 14 },
  { weight: 5,    color: '#E8E8E8', textColor: '#15202b', heightRatio: 0.6, widthPx: 11 },
  { weight: 2.5,  color: '#1a1a1a', textColor: '#fff', heightRatio: 0.48, widthPx: 8 },
  { weight: 1.25, color: '#8B9298', textColor: '#15202b', heightRatio: 0.4, widthPx: 6 },
];

export const LB_PLATES: PlateConfig[] = [
  { weight: 45,  color: '#1B4FBF', textColor: '#fff', heightRatio: 1,    widthPx: 26 },
  { weight: 35,  color: '#D4A017', textColor: '#15202b', heightRatio: 0.9, widthPx: 21 },
  { weight: 25,  color: '#1A7A3E', textColor: '#fff', heightRatio: 0.75, widthPx: 17 },
  { weight: 10,  color: '#E8E8E8', textColor: '#15202b', heightRatio: 0.55, widthPx: 12 },
  { weight: 5,   color: '#5BA3D9', textColor: '#15202b', heightRatio: 0.45, widthPx: 9 },
  { weight: 2.5, color: '#1a1a1a', textColor: '#fff', heightRatio: 0.35, widthPx: 7 },
];

export interface PlateResult {
  side: number[];        // plates per side, heaviest first
  total: number;
  bar: number;
  remainder: number;     // how much couldn't be loaded (>0 = inexact)
  belowBar: boolean;
}

export function calculatePlates(
  targetWeight: number,
  barWeight: number,
  plates: PlateConfig[],
  percentage: number = 100,
): PlateResult {
  const goal = targetWeight * (percentage / 100);

  if (goal < barWeight - 0.001) {
    return { side: [], total: barWeight, bar: barWeight, remainder: 0, belowBar: true };
  }

  let rem = (goal - barWeight) / 2;
  const side: number[] = [];

  for (const plate of plates) {
    const count = Math.floor(rem / plate.weight + 1e-9);
    for (let i = 0; i < count; i++) side.push(plate.weight);
    rem -= count * plate.weight;
    if (rem < 1e-9) break;
  }

  const sideTotal = side.reduce((a, b) => a + b, 0);
  const total = barWeight + 2 * sideTotal;

  return {
    side,
    total,
    bar: barWeight,
    remainder: rem,
    belowBar: false,
  };
}

/**
 * Generate warm-up progression sets.
 */
export interface WarmupSet {
  percentage: number;
  weight: number;
  reps: number;
}

export function generateWarmups(
  workingWeight: number,
  barWeight: number,
  numSets: number = 4,
): WarmupSet[] {
  if (workingWeight <= barWeight || numSets <= 0) return [];

  // Standard percentages: 40%, 55%, 70%, 85% (adjustable by numSets)
  const basePercentages = [40, 55, 70, 85];
  const repsMap: Record<number, number> = { 40: 5, 55: 3, 70: 2, 85: 1 };

  const steps = numSets <= 4
    ? basePercentages.slice(-numSets)
    : [...basePercentages, ...Array(numSets - 4).fill(90)];

  return steps.map((pct, i) => ({
    percentage: pct,
    weight: Math.round((workingWeight * pct) / 100 / 2.5) * 2.5,
    reps: repsMap[pct] ?? (i < numSets - 1 ? 2 : 1),
  }));
}

/**
 * Format weight for display, handling decimal precision cleanly.
 */
export function formatWeight(value: number, unit: 'kg' | 'lb'): string {
  const rounded = Math.round(value * 100) / 100;
  const str = rounded % 1 === 0 ? rounded.toString() : rounded.toFixed(2).replace(/\.?0+$/, '');
  return `${str} ${unit}`;
}

/**
 * Format duration in seconds to HH:MM:SS or MM:SS.
 */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Calculate total volume for a set (weight × reps).
 */
export function setVolume(weight: number | null, reps: number | null): number {
  if (weight == null || reps == null) return 0;
  return weight * reps;
}

/**
 * RPE validation: must be 1–10 in 0.5 steps, or null.
 */
export function isValidRPE(value: number | null): boolean {
  if (value === null) return true;
  return value >= 1 && value <= 10 && value % 0.5 === 0;
}

/**
 * RPE options for selectors.
 */
export const RPE_OPTIONS: number[] = Array.from(
  { length: 19 },
  (_, i) => 1 + i * 0.5,
); // 1, 1.5, 2, ... 10
