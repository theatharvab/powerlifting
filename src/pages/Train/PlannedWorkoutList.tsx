import React from 'react';
import { Calendar, Play } from 'lucide-react';
import type { PlannedWorkout } from '../../types';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import { formatDate } from '../../lib/utils';

interface PlannedWorkoutListProps {
  workouts: PlannedWorkout[];
}

export function PlannedWorkoutList({ workouts }: PlannedWorkoutListProps) {
  const { startFromPlanned, exercises } = useStore();

  return (
    <div className="space-y-2">
      {workouts.map((pw) => (
        <div key={pw.id} className="card p-4 flex items-start gap-3">
          <div className="shrink-0 w-10 h-10 bg-bg-elevated rounded flex items-center justify-center">
            <Calendar size={16} className="text-text-muted" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-text-primary">{pw.name}</p>
            <p className="text-xs text-text-muted">{formatDate(pw.date, 'long')}</p>
            {pw.exercises.length > 0 && (
              <p className="text-xs text-text-muted mt-1">
                {pw.exercises.map((pe) => exercises.find((e) => e.id === pe.exerciseId)?.name).filter(Boolean).join(', ')}
              </p>
            )}
          </div>
          <Button variant="primary" size="sm" onClick={() => startFromPlanned(pw.id)}>
            <Play size={12} /> Start
          </Button>
        </div>
      ))}
    </div>
  );
}
