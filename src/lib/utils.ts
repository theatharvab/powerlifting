import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { SetType, ParentLift, ExerciseCategory } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string, format: 'short' | 'long' | 'relative' = 'short'): string {
  const date = new Date(dateStr + 'T00:00:00');
  if (format === 'short') return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (format === 'long') return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  // relative
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today.getTime() - target.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.round(diffDays / 7)}w ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function SET_TYPE_LABEL(type: SetType): string {
  const map: Record<SetType, string> = {
    warmup: 'Warm-up',
    working: 'Working',
    topset: 'Top Set',
    backoff: 'Back-off',
    amrap: 'AMRAP',
    failure: 'Failure',
  };
  return map[type] ?? type;
}

export function SET_TYPE_SHORT(type: SetType): string {
  const map: Record<SetType, string> = {
    warmup: 'W',
    working: 'W',
    topset: 'T',
    backoff: 'B',
    amrap: 'A',
    failure: 'F',
  };
  return map[type] ?? '?';
}

export function PARENT_LIFT_LABEL(lift: ParentLift): string {
  if (!lift) return 'None';
  return lift.charAt(0).toUpperCase() + lift.slice(1);
}

export function CATEGORY_LABEL(cat: ExerciseCategory): string {
  const map: Record<ExerciseCategory, string> = {
    competition: 'Competition',
    variation: 'Variation',
    accessory: 'Accessory',
  };
  return map[cat] ?? cat;
}

export function formatRPE(rpe: number | null): string {
  if (rpe === null) return '—';
  return rpe % 1 === 0 ? rpe.toString() : rpe.toFixed(1);
}

export function formatNumber(n: number, decimals = 1): string {
  return n % 1 === 0 ? n.toString() : n.toFixed(decimals).replace(/\.?0+$/, '');
}
