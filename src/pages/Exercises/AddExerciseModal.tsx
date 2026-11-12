import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import type { ExerciseCategory, Equipment, ParentLift } from '../../types';

interface Props {
  onClose: () => void;
}

export default function AddExerciseModal({ onClose }: Props) {
  const { addExercise } = useStore();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExerciseCategory>('accessory');
  const [equipment, setEquipment] = useState<Equipment>('barbell');
  const [parentLift, setParentLift] = useState<ParentLift>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setError('Exercise name is required.'); return; }
    addExercise({
      name: trimmed,
      category,
      equipment,
      parentLift: category === 'accessory' ? null : parentLift,
      isCompetitionLift: false,
      isCustom: true,
      notes: notes.trim() || undefined,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full md:max-w-sm bg-bg-secondary border border-border rounded-t-xl md:rounded-card shadow-xl">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <h2 className="font-heading font-bold text-lg flex-1">Add Custom Exercise</h2>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-text-primary">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          {/* Name */}
          <div>
            <label className="label block mb-1">Exercise Name *</label>
            <input
              autoFocus
              className="input-field"
              placeholder="e.g. Romanian Deadlift"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
            />
            {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="label block mb-1">Category</label>
            <div className="flex gap-1.5">
              {(['competition', 'variation', 'accessory'] as ExerciseCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex-1 py-1.5 rounded-btn text-xs font-semibold border capitalize transition-colors ${
                    category === cat
                      ? 'bg-accent border-accent text-white'
                      : 'border-border text-text-muted hover:text-text-primary bg-bg-elevated'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Parent Lift (only for non-accessory) */}
          {category !== 'accessory' && (
            <div>
              <label className="label block mb-1">Parent Lift</label>
              <div className="flex gap-1.5">
                {(['squat', 'bench', 'deadlift'] as ParentLift[]).map((lift) => (
                  <button
                    key={String(lift)}
                    type="button"
                    onClick={() => setParentLift(lift)}
                    className={`flex-1 py-1.5 rounded-btn text-xs font-semibold border capitalize transition-colors ${
                      parentLift === lift
                        ? 'bg-accent border-accent text-white'
                        : 'border-border text-text-muted hover:text-text-primary bg-bg-elevated'
                    }`}
                  >
                    {lift}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Equipment */}
          <div>
            <label className="label block mb-1">Equipment</label>
            <select
              value={equipment}
              onChange={(e) => setEquipment(e.target.value as Equipment)}
              className="input-field"
            >
              <option value="barbell">Barbell</option>
              <option value="dumbbell">Dumbbell</option>
              <option value="machine">Machine</option>
              <option value="cable">Cable</option>
              <option value="bodyweight">Bodyweight</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="label block mb-1">Notes (optional)</label>
            <textarea
              className="input-field resize-none"
              rows={2}
              placeholder="Cues, instructions, links…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="flex-1">
              Add Exercise
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
