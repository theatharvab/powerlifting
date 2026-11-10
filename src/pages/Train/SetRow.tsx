import React, { useState } from 'react';
import { Check, X, ChevronDown } from 'lucide-react';
import { useStore } from '../../store';
import type { WorkoutSet, SetType } from '../../types';
import { RPE_OPTIONS } from '../../lib/calculations';
import { SET_TYPE_SHORT } from '../../lib/utils';
import { clsx } from 'clsx';

interface SetRowProps {
  workoutExerciseId: string;
  set: WorkoutSet;
}

const SET_TYPES: SetType[] = ['warmup', 'working', 'topset', 'backoff', 'amrap', 'failure'];
const SET_LABELS: Record<SetType, string> = {
  warmup: 'Warm-up', working: 'Working', topset: 'Top Set',
  backoff: 'Back-off', amrap: 'AMRAP', failure: 'Failure',
};

export function SetRow({ workoutExerciseId, set }: SetRowProps) {
  const { updateSet, removeSet } = useStore();
  const [showTypeMenu, setShowTypeMenu] = useState(false);

  function patch(p: Partial<WorkoutSet>) {
    updateSet(workoutExerciseId, set.id, p);
  }

  const isWarmup = set.type === 'warmup';

  return (
    <div
      className={clsx(
        'grid grid-cols-[2rem_1fr_1fr_1fr_2rem_2rem] gap-1.5 items-center py-1 border-b border-border/40 last:border-0 transition-colors',
        set.completed && 'opacity-60',
        set.isPersonalRecord && 'bg-accent/5',
      )}
    >
      {/* Set number / type toggle */}
      <div className="relative">
        <button
          onClick={() => setShowTypeMenu((v) => !v)}
          className={clsx(
            'w-7 h-7 rounded text-xs font-mono font-bold flex items-center justify-center transition-colors',
            isWarmup
              ? 'bg-bg-elevated text-text-muted'
              : 'text-accent bg-accent-muted',
          )}
        >
          {SET_TYPE_SHORT(set.type)}{set.setNumber}
        </button>
        {showTypeMenu && (
          <div className="absolute left-0 top-8 z-20 bg-bg-elevated border border-border rounded-card shadow-xl min-w-32 py-1">
            {SET_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => { patch({ type: t }); setShowTypeMenu(false); }}
                className={clsx(
                  'w-full text-left px-3 py-1.5 text-xs hover:bg-bg-carbon transition-colors',
                  set.type === t ? 'text-accent' : 'text-text-secondary',
                )}
              >
                {SET_LABELS[t]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Weight */}
      <input
        type="number"
        inputMode="decimal"
        placeholder="—"
        value={set.weight ?? ''}
        onChange={(e) => patch({ weight: e.target.value ? parseFloat(e.target.value) : null })}
        className="input-field text-center py-1 h-8 text-sm"
      />

      {/* Reps */}
      <input
        type="number"
        inputMode="numeric"
        placeholder="—"
        value={set.reps ?? ''}
        onChange={(e) => patch({ reps: e.target.value ? parseInt(e.target.value) : null })}
        className="input-field text-center py-1 h-8 text-sm"
      />

      {/* RPE */}
      <select
        value={set.rpe ?? ''}
        onChange={(e) => patch({ rpe: e.target.value ? parseFloat(e.target.value) : null })}
        className="input-field text-center py-1 h-8 text-sm appearance-none cursor-pointer"
      >
        <option value="">—</option>
        {RPE_OPTIONS.map((r) => (
          <option key={r} value={r}>{r % 1 === 0 ? r : r.toFixed(1)}</option>
        ))}
      </select>

      {/* Complete toggle */}
      <button
        onClick={() => patch({ completed: !set.completed })}
        className={clsx(
          'w-7 h-7 rounded flex items-center justify-center transition-colors',
          set.completed ? 'bg-success text-white' : 'bg-bg-elevated text-text-muted hover:text-success',
        )}
      >
        <Check size={12} />
      </button>

      {/* Remove */}
      <button
        onClick={() => removeSet(workoutExerciseId, set.id)}
        className="w-7 h-7 rounded flex items-center justify-center text-text-muted hover:text-red-400 transition-colors"
      >
        <X size={12} />
      </button>
    </div>
  );
}
