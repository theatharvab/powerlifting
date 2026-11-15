import React, { useState, useEffect } from 'react';
import { Plus, Check, X, ChevronDown, ChevronUp, GripVertical, Trash2 } from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import { ExercisePicker } from './ExercisePicker';
import { SetRow } from './SetRow';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { WorkoutSummaryModal } from './WorkoutSummaryModal';
import { formatDuration } from '../../lib/calculations';
import type { WorkoutSession } from '../../types';

export function ActiveWorkout() {
  const {
    activeSession, updateActiveSession, addExerciseToActive,
    removeExerciseFromActive, addSetToExercise, completeWorkout, discardActiveWorkout,
    exercises,
  } = useStore();

  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [completedSession, setCompletedSession] = useState<WorkoutSession | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [collapsedExercises, setCollapsedExercises] = useState<Set<string>>(new Set());

  // Elapsed timer
  useEffect(() => {
    if (!activeSession) return;
    const start = new Date(activeSession.startedAt).getTime();
    const tick = () => setElapsed(Math.round((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeSession?.startedAt]);

  if (!activeSession) return null;

  const totalSets = activeSession.exercises.reduce((a, e) => a + e.sets.length, 0);
  const completedSets = activeSession.exercises.reduce(
    (a, e) => a + e.sets.filter((s) => s.completed).length,
    0,
  );

  function toggleCollapse(id: string) {
    setCollapsedExercises((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="bg-bg-secondary border-b border-border px-4 py-3 flex items-center gap-3 shrink-0">
        <div className="flex-1 min-w-0">
          <input
            className="font-heading font-bold text-xl bg-transparent border-none outline-none text-text-primary w-full truncate"
            value={activeSession.name}
            onChange={(e) => updateActiveSession({ name: e.target.value })}
            placeholder="Workout name"
          />
          <div className="flex items-center gap-3 text-xs text-text-muted font-mono mt-0.5">
            <span>{formatDuration(elapsed)}</span>
            <span>·</span>
            <span>{completedSets}/{totalSets} sets</span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={() => setShowDiscardConfirm(true)}>
            <X size={14} />
          </Button>
          <Button variant="primary" size="sm" onClick={() => setShowFinishConfirm(true)}>
            <Check size={14} /> Finish
          </Button>
        </div>
      </div>

      {/* Exercise list */}
      <div className="flex-1 overflow-y-auto">
        {activeSession.exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <p className="text-text-muted text-sm">No exercises added yet.</p>
            <Button variant="primary" onClick={() => setShowExercisePicker(true)}>
              <Plus size={16} /> Add Exercise
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {activeSession.exercises
              .sort((a, b) => a.order - b.order)
              .map((we) => {
                const ex = exercises.find((e) => e.id === we.exerciseId);
                const collapsed = collapsedExercises.has(we.id);
                return (
                  <div key={we.id} className="bg-bg-primary">
                    {/* Exercise header */}
                    <div className="flex items-center gap-2 px-4 py-3 bg-bg-secondary">
                      <GripVertical size={14} className="text-text-muted cursor-grab" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-text-primary truncate">
                          {ex?.name ?? 'Unknown Exercise'}
                        </p>
                        {ex && (
                          <p className="text-2xs text-text-muted capitalize">
                            {ex.category}{ex.parentLift ? ` · ${ex.parentLift}` : ''}
                          </p>
                        )}
                      </div>
                      <button onClick={() => toggleCollapse(we.id)} className="text-text-muted hover:text-text-primary p-1">
                        {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                      </button>
                      <button
                        onClick={() => removeExerciseFromActive(we.id)}
                        className="text-text-muted hover:text-red-400 p-1 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {!collapsed && (
                      <div className="px-4 py-2">
                        {/* Set column headers */}
                        <div className="grid grid-cols-[2rem_1fr_1fr_1fr_2rem_2rem] gap-1.5 items-center py-1 mb-1">
                          <span className="label text-center">SET</span>
                          <span className="label text-center">WEIGHT</span>
                          <span className="label text-center">REPS</span>
                          <span className="label text-center">RPE</span>
                          <span className="label text-center">TYPE</span>
                          <span />
                        </div>

                        {/* Sets */}
                        {we.sets.map((st) => (
                          <SetRow key={st.id} workoutExerciseId={we.id} set={st} />
                        ))}

                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 w-full border border-dashed border-border hover:border-text-muted"
                          onClick={() => addSetToExercise(we.id)}
                        >
                          <Plus size={12} /> Add Set
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Add exercise button */}
      <div className="shrink-0 p-4 border-t border-border bg-bg-secondary">
        <Button variant="secondary" fullWidth onClick={() => setShowExercisePicker(true)}>
          <Plus size={16} /> Add Exercise
        </Button>
      </div>

      {/* Exercise Picker modal */}
      {showExercisePicker && (
        <ExercisePicker
          onSelect={(id) => { addExerciseToActive(id); setShowExercisePicker(false); }}
          onClose={() => setShowExercisePicker(false)}
        />
      )}

      {/* Finish confirm */}
      <ConfirmDialog
        open={showFinishConfirm}
        onClose={() => setShowFinishConfirm(false)}
        onConfirm={() => {
          completeWorkout();
          setShowFinishConfirm(false);
          setTimeout(() => {
            const { sessions } = useStore.getState();
            const done = sessions[0];
            if (done) setCompletedSession(done);
          }, 50);
        }}
        title="Finish Workout?"
        message={`Save this session with ${activeSession.exercises.length} exercise(s) and ${totalSets} set(s)?`}
        confirmLabel="Finish & Save"
      />

      {/* Discard confirm */}
      <ConfirmDialog
        open={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        onConfirm={() => { discardActiveWorkout(); setShowDiscardConfirm(false); }}
        title="Discard Workout?"
        message="All progress in this session will be lost. This cannot be undone."
        confirmLabel="Discard"
        confirmVariant="danger"
      />

      {/* Completion summary */}
      {completedSession && (
        <WorkoutSummaryModal
          session={completedSession}
          onClose={() => setCompletedSession(null)}
        />
      )}
    </div>
  );
}
