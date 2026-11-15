import React, { useState } from 'react';
import { Plus, Play, Dumbbell, Calendar } from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ActiveWorkout } from './ActiveWorkout';
import { ExercisePicker } from './ExercisePicker';
import { PlannedWorkoutList } from './PlannedWorkoutList';
import { Tabs } from '../../components/ui/Tabs';
import PlanWorkoutModal from './PlanWorkoutModal';

export default function TrainPage() {
  const { activeSession, startWorkout, plannedWorkouts } = useStore();
  const [tab, setTab] = useState<string>('active');
  const [showNameModal, setShowNameModal] = useState(false);
  const [workoutName, setWorkoutName] = useState('');
  const [showPlanModal, setShowPlanModal] = useState(false);

  const upcomingPlanned = plannedWorkouts
    .filter((pw) => pw.status === 'scheduled')
    .sort((a, b) => a.date.localeCompare(b.date));

  function handleStart() {
    startWorkout(workoutName || undefined);
    setWorkoutName('');
    setShowNameModal(false);
    setTab('active');
  }

  if (activeSession) {
    return <ActiveWorkout />;
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">TRAIN</h1>
          <p className="text-sm text-text-muted mt-0.5">Start a new session or pick up a planned workout</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowPlanModal(true)}>
            <Calendar size={14} /> Plan
          </Button>
          <Button variant="primary" size="sm" onClick={() => setShowNameModal(true)}>
            <Plus size={14} /> Start
          </Button>
        </div>
      </div>

      {showNameModal && (
        <div className="card p-4 mb-6 border-accent">
          <p className="label mb-2">Workout name (optional)</p>
          <div className="flex gap-2">
            <input
              autoFocus
              className="input-field flex-1"
              placeholder="e.g. Upper A – Heavy"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleStart(); if (e.key === 'Escape') setShowNameModal(false); }}
            />
            <Button variant="primary" onClick={handleStart}><Play size={14} /> Start</Button>
            <Button variant="ghost" onClick={() => setShowNameModal(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <Tabs
        tabs={[
          { id: 'planned', label: `Planned (${upcomingPlanned.length})` },
        ]}
        active={tab}
        onChange={setTab}
        className="mb-4"
      />

      {upcomingPlanned.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={48} />}
          title="No workouts planned"
          description="Start a new workout or plan one for later."
          action={
            <div className="flex gap-2">
              <Button variant="primary" onClick={() => setShowNameModal(true)}>
                <Plus size={16} /> Start Now
              </Button>
              <Button variant="secondary" onClick={() => setShowPlanModal(true)}>
                <Calendar size={16} /> Plan Workout
              </Button>
            </div>
          }
        />
      ) : (
        <PlannedWorkoutList workouts={upcomingPlanned} />
      )}

      {showPlanModal && <PlanWorkoutModal onClose={() => setShowPlanModal(false)} />}
    </div>
  );
}
