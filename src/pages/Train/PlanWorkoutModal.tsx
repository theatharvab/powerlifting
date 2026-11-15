import React, { useState } from 'react';
import { X, Plus, Trash2, Calendar, ChevronDown } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import type { PlannedExercise, PlannedSet, SetType } from '../../types';

interface Props {
  onClose: () => void;
  initialDate?: string;
}

function emptyPlannedSet(n: number): PlannedSet {
  return { id: uuid(), setNumber: n, type: 'working', targetWeight: null, targetReps: null, targetRpe: null, percentage: null };
}

function emptyPlannedExercise(): PlannedExercise {
  return { id: uuid(), exerciseId: '', order: 0, sets: [emptyPlannedSet(1)], notes: '' };
}

export default function PlanWorkoutModal({ onClose, initialDate }: Props) {
  const { exercises, settings, addPlannedWorkout } = useStore();
  const [name, setName] = useState('');
  const [date, setDate] = useState(initialDate ?? new Date().toISOString().slice(0, 10));
  const [plannedExercises, setPlannedExercises] = useState<PlannedExercise[]>([emptyPlannedExercise()]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const unit = settings.unit;

  // ── Exercise list helpers ─────────────────────────────────────────────────
  function addExercise() {
    setPlannedExercises(prev => [...prev, { ...emptyPlannedExercise(), order: prev.length }]);
  }
  function removeExercise(id: string) {
    setPlannedExercises(prev => prev.filter(e => e.id !== id).map((e, i) => ({ ...e, order: i })));
  }
  function updateExercise(id: string, exerciseId: string) {
    setPlannedExercises(prev => prev.map(e => e.id === id ? { ...e, exerciseId } : e));
  }

  // ── Set helpers ───────────────────────────────────────────────────────────
  function addSet(exId: string) {
    setPlannedExercises(prev => prev.map(e => {
      if (e.id !== exId) return e;
      const prev2 = e.sets[e.sets.length - 1];
      const ns: PlannedSet = {
        id: uuid(), setNumber: e.sets.length + 1,
        type: prev2?.type ?? 'working',
        targetWeight: prev2?.targetWeight ?? null,
        targetReps: prev2?.targetReps ?? null,
        targetRpe: null, percentage: null,
      };
      return { ...e, sets: [...e.sets, ns] };
    }));
  }
  function removeSet(exId: string, setId: string) {
    setPlannedExercises(prev => prev.map(e => {
      if (e.id !== exId) return e;
      return { ...e, sets: e.sets.filter(s => s.id !== setId).map((s, i) => ({ ...s, setNumber: i + 1 })) };
    }));
  }
  function updateSet(exId: string, setId: string, patch: Partial<PlannedSet>) {
    setPlannedExercises(prev => prev.map(e => {
      if (e.id !== exId) return e;
      return { ...e, sets: e.sets.map(s => s.id === setId ? { ...s, ...patch } : s) };
    }));
  }

  function handleSave() {
    if (!name.trim()) { setError('Workout name is required.'); return; }
    if (!date) { setError('Date is required.'); return; }
    addPlannedWorkout({
      name: name.trim(),
      date,
      exercises: plannedExercises.filter(e => e.exerciseId !== ''),
      notes: notes.trim(),
      programId: null,
      programWeek: null,
      programDay: null,
      status: 'scheduled',
      linkedSessionId: null,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg-primary">
      {/* Header */}
      <div className="shrink-0 bg-bg-secondary border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-text-primary">
          <X size={16} />
        </button>
        <h2 className="font-heading font-bold text-lg flex-1">Plan Workout</h2>
        <Button variant="primary" size="sm" onClick={handleSave}>Save</Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Name + Date */}
        <div className="card p-4 space-y-3">
          <div>
            <label className="label block mb-1">Workout Name *</label>
            <input
              autoFocus
              className="input-field"
              placeholder="e.g. Squat Day – Heavy"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
            />
          </div>
          <div>
            <label className="label block mb-1">Date *</label>
            <input
              type="date"
              className="input-field"
              value={date}
              onChange={e => { setDate(e.target.value); setError(''); }}
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        {/* Exercises */}
        <div>
          <p className="label mb-2">Exercises</p>
          <div className="space-y-2">
            {plannedExercises.map((pe, idx) => {
              return (
                <div key={pe.id} className="card overflow-hidden">
                  {/* Exercise selector */}
                  <div className="flex items-center gap-2 px-3 py-2 bg-bg-elevated border-b border-border">
                    <span className="font-mono text-xs text-text-muted w-5 text-center">{idx + 1}</span>
                    <select
                      className="input-field text-xs py-1.5 h-8 flex-1"
                      value={pe.exerciseId}
                      onChange={e => updateExercise(pe.id, e.target.value)}
                    >
                      <option value="">Select exercise…</option>
                      {['competition', 'variation', 'accessory'].map(cat => (
                        <optgroup key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1)}>
                          {exercises.filter(e => e.category === cat).map(e => (
                            <option key={e.id} value={e.id}>{e.name}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <button onClick={() => removeExercise(pe.id)} className="text-text-muted hover:text-red-400 p-1">
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Sets */}
                  <div className="px-3 py-2 space-y-1">
                    <div className="grid grid-cols-[1.25rem_2.5rem_3.5rem_3.5rem_3rem_1.25rem] gap-1 items-center mb-1">
                      <span className="label text-center text-[9px]">#</span>
                      <span className="label text-center text-[9px]">TYPE</span>
                      <span className="label text-center text-[9px]">WEIGHT</span>
                      <span className="label text-center text-[9px]">REPS</span>
                      <span className="label text-center text-[9px]">RPE</span>
                      <span />
                    </div>
                    {pe.sets.map(s => (
                      <div key={s.id} className="grid grid-cols-[1.25rem_2.5rem_3.5rem_3.5rem_3rem_1.25rem] gap-1 items-center">
                        <span className="font-mono text-xs text-text-muted text-center">{s.setNumber}</span>
                        <select
                          className="input-field text-[10px] py-0.5 h-6 px-1"
                          value={s.type}
                          onChange={e => updateSet(pe.id, s.id, { type: e.target.value as SetType })}
                        >
                          <option value="warmup">W-up</option>
                          <option value="working">Work</option>
                          <option value="topset">Top</option>
                          <option value="backoff">Back</option>
                          <option value="amrap">AMRP</option>
                        </select>
                        <input
                          type="number"
                          className="input-field text-xs py-0.5 h-6 px-1 text-center"
                          placeholder="—"
                          value={s.targetWeight ?? ''}
                          onChange={e => updateSet(pe.id, s.id, { targetWeight: e.target.value ? parseFloat(e.target.value) : null })}
                        />
                        <input
                          type="number"
                          className="input-field text-xs py-0.5 h-6 px-1 text-center"
                          placeholder="—"
                          value={s.targetReps ?? ''}
                          onChange={e => updateSet(pe.id, s.id, { targetReps: e.target.value ? parseInt(e.target.value) : null })}
                        />
                        <input
                          type="number"
                          className="input-field text-xs py-0.5 h-6 px-1 text-center"
                          placeholder="—"
                          step="0.5"
                          value={s.targetRpe ?? ''}
                          onChange={e => updateSet(pe.id, s.id, { targetRpe: e.target.value ? parseFloat(e.target.value) : null })}
                        />
                        <button onClick={() => removeSet(pe.id, s.id)} className="text-text-muted hover:text-red-400 flex items-center justify-center">
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addSet(pe.id)}
                      className="text-xs text-text-muted hover:text-text-primary flex items-center gap-1 mt-1 pl-1"
                    >
                      <Plus size={11} /> Add set
                    </button>
                  </div>
                </div>
              );
            })}

            <button
              onClick={addExercise}
              className="w-full py-2.5 border border-dashed border-border rounded-btn text-sm text-text-muted hover:text-text-primary hover:border-text-muted flex items-center justify-center gap-2 transition-colors"
            >
              <Plus size={14} /> Add Exercise
            </button>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="label block mb-1">Notes (optional)</label>
          <textarea
            className="input-field resize-none"
            rows={2}
            placeholder="Warm-up instructions, focus cues…"
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </div>

        <div className="pb-safe h-4" />
      </div>
    </div>
  );
}
