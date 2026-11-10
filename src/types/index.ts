// ── Core Types for Powerlifting Platform ───────────────────────────────────

export type UnitSystem = 'kg' | 'lb';

export type SetType =
  | 'warmup'
  | 'working'
  | 'topset'
  | 'backoff'
  | 'amrap'
  | 'failure';

export type ExerciseCategory =
  | 'competition'
  | 'variation'
  | 'accessory';

export type ParentLift = 'squat' | 'bench' | 'deadlift' | null;

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'other';

// ── Exercise ────────────────────────────────────────────────────────────────

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  parentLift: ParentLift;
  equipment: Equipment;
  isCompetitionLift: boolean;
  isCustom: boolean;
  notes?: string;
  createdAt: string;
}

// ── Set ─────────────────────────────────────────────────────────────────────

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  setNumber: number;
  type: SetType;
  weight: number | null;       // in user's preferred unit
  reps: number | null;
  rpe: number | null;          // 1-10 in 0.5 increments, null = not logged
  rir: number | null;
  completed: boolean;
  isPersonalRecord: boolean;
  estimatedOneRM: number | null;
  notes: string;
  loggedAt: string;            // ISO timestamp
}

// ── Workout Exercise ────────────────────────────────────────────────────────

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  order: number;
  sets: WorkoutSet[];
  notes: string;
}

// ── Workout Session ─────────────────────────────────────────────────────────

export interface WorkoutSession {
  id: string;
  name: string;
  date: string;                // ISO date string YYYY-MM-DD
  startedAt: string;           // ISO timestamp
  completedAt: string | null;
  duration: number | null;     // seconds
  exercises: WorkoutExercise[];
  notes: string;
  unit: UnitSystem;
  isComplete: boolean;
  // Revision tracking
  originalData?: WorkoutSession; // snapshot before any edits
  revisionCount: number;
  lastEditedAt: string | null;
}

// ── Personal Record ─────────────────────────────────────────────────────────

export type PRType =
  | 'estimated1rm'
  | 'weight'
  | 'reps'
  | 'competition';

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  type: PRType;
  weight: number;
  reps: number;
  rpe: number | null;
  estimatedOneRM: number | null;
  date: string;
  sessionId: string;
  setId: string;
  unit: UnitSystem;
  previousRecord: {
    weight: number;
    reps: number;
    estimatedOneRM: number | null;
    date: string;
  } | null;
}

// ── Planned Workout ─────────────────────────────────────────────────────────

export interface PlannedSet {
  id: string;
  setNumber: number;
  type: SetType;
  targetWeight: number | null;
  targetReps: number | null;
  targetRpe: number | null;
  percentage: number | null;   // % of training max
}

export interface PlannedExercise {
  id: string;
  exerciseId: string;
  order: number;
  sets: PlannedSet[];
  notes: string;
}

export interface PlannedWorkout {
  id: string;
  name: string;
  date: string;                // YYYY-MM-DD
  exercises: PlannedExercise[];
  notes: string;
  programId: string | null;
  programWeek: number | null;
  programDay: number | null;
  status: 'scheduled' | 'in_progress' | 'completed' | 'skipped';
  linkedSessionId: string | null;
  createdAt: string;
}

// ── Training Program ────────────────────────────────────────────────────────

export interface ProgramSet {
  id: string;
  setNumber: number;
  type: SetType;
  reps: number | null;
  percentage: number | null;   // % of training max
  targetRpe: number | null;
  notes: string;
}

export interface ProgramExercise {
  id: string;
  exerciseId: string;
  order: number;
  sets: ProgramSet[];
  notes: string;
}

export interface ProgramDay {
  id: string;
  name: string;
  dayNumber: number;           // 1-7 (Mon-Sun) or just ordering
  exercises: ProgramExercise[];
  notes: string;
}

export interface ProgramWeek {
  id: string;
  weekNumber: number;
  days: ProgramDay[];
  notes: string;
}

export interface TrainingMax {
  exerciseId: string;
  weight: number;
  unit: UnitSystem;
  setAt: string;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  weeks: ProgramWeek[];
  trainingMaxes: TrainingMax[];
  unit: UnitSystem;
  startDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Competition / Meet ──────────────────────────────────────────────────────

export type AttemptResult = 'pending' | 'good' | 'red';

export interface CompetitionAttempt {
  id: string;
  attemptNumber: 1 | 2 | 3;
  weight: number;
  result: AttemptResult;
  notes: string;
}

export interface MeetLift {
  attempts: CompetitionAttempt[];
  bestGoodLift: number | null;
}

export type Federation = 'USPA' | 'USAPL' | 'IPF' | 'RPS' | 'SPF' | 'WRPF' | 'Other';
export type EquipmentCategory = 'raw' | 'single_ply' | 'multi_ply' | 'wraps';

export interface Meet {
  id: string;
  name: string;
  date: string;
  location: string;
  federation: Federation | string;
  weightClass: string;
  bodyweight: number | null;
  division: string;
  equipment: EquipmentCategory;
  squat: MeetLift;
  bench: MeetLift;
  deadlift: MeetLift;
  total: number | null;
  dots: number | null;
  wilks: number | null;
  placing: string;
  notes: string;
  unit: UnitSystem;
  createdAt: string;
}

// ── Athlete Profile ─────────────────────────────────────────────────────────

export interface AthleteProfile {
  id: string;
  name: string;
  bodyweight: number | null;
  weightClass: string;
  unit: UnitSystem;
  federation: Federation | string;
  experience: 'beginner' | 'intermediate' | 'advanced' | 'elite';
  trainingMaxes: TrainingMax[];
  createdAt: string;
  updatedAt: string;
}

// ── Theme ───────────────────────────────────────────────────────────────────

export interface ThemeAccent {
  id: string;
  name: string;
  color: string;
  highlight: string;
  muted: string;
}

export interface AppTheme {
  accentId: string;
  customColor: string | null;
}

// ── App Settings ────────────────────────────────────────────────────────────

export interface AppSettings {
  unit: UnitSystem;
  theme: AppTheme;
  showRIR: boolean;
  defaultSetType: SetType;
  warmupSets: number;
  roundingIncrement: number;   // kg or lb
  plateCalculator: {
    unit: UnitSystem;
    barWeight: number;
    collarWeight: number;
    useCollar: boolean;
  };
}

// ── Store root state ────────────────────────────────────────────────────────

export interface AppState {
  schemaVersion: number;
  athlete: AthleteProfile | null;
  exercises: Exercise[];
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  personalRecords: PersonalRecord[];
  plannedWorkouts: PlannedWorkout[];
  programs: Program[];
  meets: Meet[];
  settings: AppSettings;
}
