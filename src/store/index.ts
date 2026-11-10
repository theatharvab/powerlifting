// ── Zustand Store with localStorage Persistence ──────────────────────────────
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type {
  AppState,
  WorkoutSession,
  WorkoutExercise,
  WorkoutSet,
  Exercise,
  PersonalRecord,
  PlannedWorkout,
  Program,
  Meet,
  AthleteProfile,
  AppSettings,
  SetType,
  UnitSystem,
} from '../types';
import { DEFAULT_EXERCISES } from '../data/exercises';
import { estimateOneRM } from '../lib/calculations';

// ── Schema version for migrations ───────────────────────────────────────────
const SCHEMA_VERSION = 1;

// ── Default settings ─────────────────────────────────────────────────────────
const DEFAULT_SETTINGS: AppSettings = {
  unit: 'kg',
  theme: { accentId: 'racing-red', customColor: null },
  showRIR: false,
  defaultSetType: 'working',
  warmupSets: 4,
  roundingIncrement: 2.5,
  plateCalculator: {
    unit: 'kg',
    barWeight: 20,
    collarWeight: 2.5,
    useCollar: false,
  },
};

// ── Backup helpers ───────────────────────────────────────────────────────────
const BACKUP_KEY = 'pl-platform-backups';
const MAX_BACKUPS = 7;

function saveBackup(state: Partial<AppState>) {
  try {
    const backups: Array<{ timestamp: string; data: Partial<AppState> }> =
      JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
    backups.unshift({ timestamp: new Date().toISOString(), data: state });
    if (backups.length > MAX_BACKUPS) backups.splice(MAX_BACKUPS);
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backups));
  } catch (_) {}
}

export function getBackups() {
  try {
    return JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]') as Array<{
      timestamp: string;
      data: Partial<AppState>;
    }>;
  } catch {
    return [];
  }
}

// ── Store interface ──────────────────────────────────────────────────────────
interface StoreActions {
  // Session
  startWorkout: (name?: string) => void;
  updateActiveSession: (patch: Partial<WorkoutSession>) => void;
  addExerciseToActive: (exerciseId: string) => void;
  removeExerciseFromActive: (workoutExerciseId: string) => void;
  reorderExercisesInActive: (orderedIds: string[]) => void;
  addSetToExercise: (workoutExerciseId: string) => void;
  updateSet: (workoutExerciseId: string, setId: string, patch: Partial<WorkoutSet>) => void;
  removeSet: (workoutExerciseId: string, setId: string) => void;
  completeWorkout: () => void;
  discardActiveWorkout: () => void;

  // History
  getSessions: () => WorkoutSession[];
  editSession: (sessionId: string, patch: Partial<WorkoutSession>) => void;
  deleteSession: (sessionId: string) => void;
  restoreSessionOriginal: (sessionId: string) => void;

  // Exercises
  addExercise: (exercise: Omit<Exercise, 'id' | 'createdAt'>) => void;
  updateExercise: (id: string, patch: Partial<Exercise>) => void;
  deleteExercise: (id: string) => void;

  // Personal Records
  checkAndUpdatePRs: (session: WorkoutSession) => void;

  // Planned Workouts
  addPlannedWorkout: (pw: Omit<PlannedWorkout, 'id' | 'createdAt'>) => void;
  updatePlannedWorkout: (id: string, patch: Partial<PlannedWorkout>) => void;
  deletePlannedWorkout: (id: string) => void;
  startFromPlanned: (plannedId: string) => void;

  // Programs
  addProgram: (program: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProgram: (id: string, patch: Partial<Program>) => void;
  deleteProgram: (id: string) => void;

  // Meets
  addMeet: (meet: Omit<Meet, 'id' | 'createdAt'>) => void;
  updateMeet: (id: string, patch: Partial<Meet>) => void;
  deleteMeet: (id: string) => void;

  // Athlete
  setAthlete: (athlete: Omit<AthleteProfile, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAthlete: (patch: Partial<AthleteProfile>) => void;

  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;
  setAccent: (accentId: string, customColor?: string) => void;

  // Data management
  exportData: () => string;
  importData: (json: string) => { success: boolean; error?: string };
  restoreBackup: (index: number) => void;
}

type Store = AppState & StoreActions;

// ── Helper: build an empty set inheriting from previous ──────────────────────
function buildNextSet(prev: WorkoutSet | undefined, exerciseId: string, setNumber: number): WorkoutSet {
  const type: SetType = prev
    ? prev.type === 'warmup'
      ? 'warmup'
      : 'working'
    : 'working';

  return {
    id: uuid(),
    exerciseId,
    setNumber,
    type,
    weight: prev?.weight ?? null,
    reps: prev?.reps ?? null,
    rpe: null,
    rir: null,
    completed: false,
    isPersonalRecord: false,
    estimatedOneRM: null,
    notes: '',
    loggedAt: new Date().toISOString(),
  };
}

// ── Main store ───────────────────────────────────────────────────────────────
export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      // ── Initial state ──────────────────────────────────────────────────
      schemaVersion: SCHEMA_VERSION,
      athlete: null,
      exercises: DEFAULT_EXERCISES,
      sessions: [],
      activeSession: null,
      personalRecords: [],
      plannedWorkouts: [],
      programs: [],
      meets: [],
      settings: DEFAULT_SETTINGS,

      // ── Session actions ────────────────────────────────────────────────
      startWorkout: (name?: string) => {
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);
        const session: WorkoutSession = {
          id: uuid(),
          name: name || `Workout – ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
          date: dateStr,
          startedAt: now.toISOString(),
          completedAt: null,
          duration: null,
          exercises: [],
          notes: '',
          unit: get().settings.unit,
          isComplete: false,
          revisionCount: 0,
          lastEditedAt: null,
        };
        set({ activeSession: session });
      },

      updateActiveSession: (patch) =>
        set((s) => ({
          activeSession: s.activeSession ? { ...s.activeSession, ...patch } : null,
        })),

      addExerciseToActive: (exerciseId) =>
        set((s) => {
          if (!s.activeSession) return {};
          const we: WorkoutExercise = {
            id: uuid(),
            exerciseId,
            order: s.activeSession.exercises.length,
            sets: [],
            notes: '',
          };
          return {
            activeSession: {
              ...s.activeSession,
              exercises: [...s.activeSession.exercises, we],
            },
          };
        }),

      removeExerciseFromActive: (workoutExerciseId) =>
        set((s) => {
          if (!s.activeSession) return {};
          return {
            activeSession: {
              ...s.activeSession,
              exercises: s.activeSession.exercises
                .filter((e) => e.id !== workoutExerciseId)
                .map((e, i) => ({ ...e, order: i })),
            },
          };
        }),

      reorderExercisesInActive: (orderedIds) =>
        set((s) => {
          if (!s.activeSession) return {};
          const map = new Map(s.activeSession.exercises.map((e) => [e.id, e]));
          return {
            activeSession: {
              ...s.activeSession,
              exercises: orderedIds
                .map((id, i) => ({ ...map.get(id)!, order: i }))
                .filter(Boolean),
            },
          };
        }),

      addSetToExercise: (workoutExerciseId) =>
        set((s) => {
          if (!s.activeSession) return {};
          return {
            activeSession: {
              ...s.activeSession,
              exercises: s.activeSession.exercises.map((we) => {
                if (we.id !== workoutExerciseId) return we;
                const prev = we.sets[we.sets.length - 1];
                const newSet = buildNextSet(prev, we.exerciseId, we.sets.length + 1);
                return { ...we, sets: [...we.sets, newSet] };
              }),
            },
          };
        }),

      updateSet: (workoutExerciseId, setId, patch) =>
        set((s) => {
          if (!s.activeSession) return {};
          return {
            activeSession: {
              ...s.activeSession,
              exercises: s.activeSession.exercises.map((we) => {
                if (we.id !== workoutExerciseId) return we;
                return {
                  ...we,
                  sets: we.sets.map((st) => {
                    if (st.id !== setId) return st;
                    const updated = { ...st, ...patch };
                    // Auto-calculate estimated 1RM
                    if (updated.weight != null && updated.reps != null && updated.reps > 0) {
                      updated.estimatedOneRM = estimateOneRM(updated.weight, updated.reps);
                    }
                    return updated;
                  }),
                };
              }),
            },
          };
        }),

      removeSet: (workoutExerciseId, setId) =>
        set((s) => {
          if (!s.activeSession) return {};
          return {
            activeSession: {
              ...s.activeSession,
              exercises: s.activeSession.exercises.map((we) => {
                if (we.id !== workoutExerciseId) return we;
                return {
                  ...we,
                  sets: we.sets
                    .filter((st) => st.id !== setId)
                    .map((st, i) => ({ ...st, setNumber: i + 1 })),
                };
              }),
            },
          };
        }),

      completeWorkout: () => {
        const { activeSession } = get();
        if (!activeSession) return;
        const now = new Date();
        const startedAt = new Date(activeSession.startedAt);
        const duration = Math.round((now.getTime() - startedAt.getTime()) / 1000);
        const completed: WorkoutSession = {
          ...activeSession,
          completedAt: now.toISOString(),
          duration,
          isComplete: true,
        };

        // Save backup before modifying sessions
        saveBackup({ sessions: get().sessions });

        get().checkAndUpdatePRs(completed);

        set((s) => ({
          sessions: [completed, ...s.sessions],
          activeSession: null,
        }));
      },

      discardActiveWorkout: () => set({ activeSession: null }),

      // ── History ────────────────────────────────────────────────────────
      getSessions: () => get().sessions,

      editSession: (sessionId, patch) => {
        saveBackup({ sessions: get().sessions });
        set((s) => ({
          sessions: s.sessions.map((sess) => {
            if (sess.id !== sessionId) return sess;
            // Snapshot original on first edit
            const original = sess.originalData ?? sess;
            return {
              ...sess,
              ...patch,
              originalData: original,
              revisionCount: sess.revisionCount + 1,
              lastEditedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      deleteSession: (sessionId) => {
        saveBackup({ sessions: get().sessions });
        set((s) => ({ sessions: s.sessions.filter((sess) => sess.id !== sessionId) }));
      },

      restoreSessionOriginal: (sessionId) => {
        saveBackup({ sessions: get().sessions });
        set((s) => ({
          sessions: s.sessions.map((sess) => {
            if (sess.id !== sessionId || !sess.originalData) return sess;
            return {
              ...sess.originalData,
              revisionCount: 0,
              lastEditedAt: null,
              originalData: undefined,
            };
          }),
        }));
      },

      // ── Exercises ──────────────────────────────────────────────────────
      addExercise: (exerciseData) => {
        const exercise: Exercise = {
          ...exerciseData,
          id: uuid(),
          isCustom: true,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ exercises: [...s.exercises, exercise] }));
      },

      updateExercise: (id, patch) =>
        set((s) => ({
          exercises: s.exercises.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),

      deleteExercise: (id) =>
        set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id || !e.isCustom) })),

      // ── Personal Records ───────────────────────────────────────────────
      checkAndUpdatePRs: (session) => {
        const { exercises, personalRecords } = get();
        const newPRs: PersonalRecord[] = [];
        const updatedPRs = [...personalRecords];

        for (const we of session.exercises) {
          const exercise = exercises.find((e) => e.id === we.exerciseId);
          if (!exercise) continue;

          // Only working, top, back-off, and AMRAP sets count for PRs (never warmup)
          const eligibleSets = we.sets.filter(
            (st) =>
              st.completed &&
              st.type !== 'warmup' &&
              st.weight != null &&
              st.reps != null &&
              st.reps > 0,
          );

          for (const st of eligibleSets) {
            if (st.weight == null || st.reps == null) continue;

            const e1rm = st.estimatedOneRM ?? estimateOneRM(st.weight, st.reps);

            // Check estimated 1RM PR
            if (e1rm != null) {
              const existing = updatedPRs.find(
                (pr) => pr.exerciseId === we.exerciseId && pr.type === 'estimated1rm',
              );
              if (!existing || e1rm > (existing.estimatedOneRM ?? 0)) {
                const pr: PersonalRecord = {
                  id: uuid(),
                  exerciseId: we.exerciseId,
                  type: 'estimated1rm',
                  weight: st.weight,
                  reps: st.reps,
                  rpe: st.rpe,
                  estimatedOneRM: e1rm,
                  date: session.date,
                  sessionId: session.id,
                  setId: st.id,
                  unit: session.unit,
                  previousRecord: existing
                    ? {
                        weight: existing.weight,
                        reps: existing.reps,
                        estimatedOneRM: existing.estimatedOneRM,
                        date: existing.date,
                      }
                    : null,
                };
                // Remove old, add new
                const idx = updatedPRs.findIndex(
                  (p) => p.exerciseId === we.exerciseId && p.type === 'estimated1rm',
                );
                if (idx >= 0) updatedPRs.splice(idx, 1);
                updatedPRs.push(pr);
                newPRs.push(pr);
              }
            }
          }
        }

        // Mark PR sets in the completed session
        if (newPRs.length > 0) {
          set({ personalRecords: updatedPRs });
        }
      },

      // ── Planned Workouts ───────────────────────────────────────────────
      addPlannedWorkout: (pw) => {
        const planned: PlannedWorkout = {
          ...pw,
          id: uuid(),
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ plannedWorkouts: [...s.plannedWorkouts, planned] }));
      },

      updatePlannedWorkout: (id, patch) =>
        set((s) => ({
          plannedWorkouts: s.plannedWorkouts.map((pw) =>
            pw.id === id ? { ...pw, ...patch } : pw,
          ),
        })),

      deletePlannedWorkout: (id) =>
        set((s) => ({ plannedWorkouts: s.plannedWorkouts.filter((pw) => pw.id !== id) })),

      startFromPlanned: (plannedId) => {
        const { plannedWorkouts, settings } = get();
        const planned = plannedWorkouts.find((pw) => pw.id === plannedId);
        if (!planned) return;

        const now = new Date();
        const session: WorkoutSession = {
          id: uuid(),
          name: planned.name,
          date: now.toISOString().slice(0, 10),
          startedAt: now.toISOString(),
          completedAt: null,
          duration: null,
          exercises: planned.exercises.map((pe) => ({
            id: uuid(),
            exerciseId: pe.exerciseId,
            order: pe.order,
            notes: pe.notes,
            sets: pe.sets.map((ps, i) => ({
              id: uuid(),
              exerciseId: pe.exerciseId,
              setNumber: i + 1,
              type: ps.type,
              weight: ps.targetWeight,
              reps: ps.targetReps,
              rpe: null,
              rir: null,
              completed: false,
              isPersonalRecord: false,
              estimatedOneRM: null,
              notes: '',
              loggedAt: now.toISOString(),
            })),
          })),
          notes: planned.notes,
          unit: settings.unit,
          isComplete: false,
          revisionCount: 0,
          lastEditedAt: null,
        };

        set((s) => ({
          activeSession: session,
          plannedWorkouts: s.plannedWorkouts.map((pw) =>
            pw.id === plannedId
              ? { ...pw, status: 'in_progress', linkedSessionId: session.id }
              : pw,
          ),
        }));
      },

      // ── Programs ───────────────────────────────────────────────────────
      addProgram: (programData) => {
        const now = new Date().toISOString();
        const program: Program = { ...programData, id: uuid(), createdAt: now, updatedAt: now };
        set((s) => ({ programs: [...s.programs, program] }));
      },

      updateProgram: (id, patch) =>
        set((s) => ({
          programs: s.programs.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
          ),
        })),

      deleteProgram: (id) =>
        set((s) => ({ programs: s.programs.filter((p) => p.id !== id) })),

      // ── Meets ──────────────────────────────────────────────────────────
      addMeet: (meetData) => {
        const meet: Meet = { ...meetData, id: uuid(), createdAt: new Date().toISOString() };
        set((s) => ({ meets: [...s.meets, meet] }));
      },

      updateMeet: (id, patch) =>
        set((s) => ({
          meets: s.meets.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      deleteMeet: (id) =>
        set((s) => ({ meets: s.meets.filter((m) => m.id !== id) })),

      // ── Athlete ────────────────────────────────────────────────────────
      setAthlete: (athleteData) => {
        const now = new Date().toISOString();
        const athlete: AthleteProfile = {
          ...athleteData,
          id: uuid(),
          createdAt: now,
          updatedAt: now,
        };
        set({ athlete });
      },

      updateAthlete: (patch) =>
        set((s) => ({
          athlete: s.athlete
            ? { ...s.athlete, ...patch, updatedAt: new Date().toISOString() }
            : null,
        })),

      // ── Settings ───────────────────────────────────────────────────────
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      setAccent: (accentId, customColor) =>
        set((s) => ({
          settings: {
            ...s.settings,
            theme: { accentId, customColor: customColor ?? null },
          },
        })),

      // ── Data management ────────────────────────────────────────────────
      exportData: () => {
        const { athlete, exercises, sessions, personalRecords, plannedWorkouts, programs, meets, settings } = get();
        return JSON.stringify(
          { schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), athlete, exercises, sessions, personalRecords, plannedWorkouts, programs, meets, settings },
          null,
          2,
        );
      },

      importData: (json) => {
        try {
          const data = JSON.parse(json);
          if (!data.schemaVersion) return { success: false, error: 'Invalid format: missing schemaVersion.' };
          saveBackup(get());
          set((s) => ({
            athlete: data.athlete ?? s.athlete,
            exercises: data.exercises?.length ? data.exercises : s.exercises,
            sessions: data.sessions ?? s.sessions,
            personalRecords: data.personalRecords ?? s.personalRecords,
            plannedWorkouts: data.plannedWorkouts ?? s.plannedWorkouts,
            programs: data.programs ?? s.programs,
            meets: data.meets ?? s.meets,
            settings: data.settings ? { ...s.settings, ...data.settings } : s.settings,
          }));
          return { success: true };
        } catch (e) {
          return { success: false, error: String(e) };
        }
      },

      restoreBackup: (index) => {
        const backups = getBackups();
        const backup = backups[index];
        if (!backup) return;
        saveBackup(get());
        set((s) => ({ ...s, ...backup.data }));
      },
    }),
    {
      name: 'pl-platform-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        schemaVersion: s.schemaVersion,
        athlete: s.athlete,
        exercises: s.exercises,
        sessions: s.sessions,
        activeSession: s.activeSession,
        personalRecords: s.personalRecords,
        plannedWorkouts: s.plannedWorkouts,
        programs: s.programs,
        meets: s.meets,
        settings: s.settings,
      }),
    },
  ),
);

// ── Convenience selectors ─────────────────────────────────────────────────────
export const selectExercise = (id: string) =>
  useStore.getState().exercises.find((e) => e.id === id);

export const selectCompetitionLifts = () =>
  useStore.getState().exercises.filter((e) => e.isCompetitionLift);

export const selectPRsForExercise = (exerciseId: string) =>
  useStore.getState().personalRecords.filter((pr) => pr.exerciseId === exerciseId);

export const selectRecentSessions = (limit = 5) =>
  useStore.getState().sessions.slice(0, limit);

export const selectUpcomingPlanned = (limit = 5) => {
  const today = new Date().toISOString().slice(0, 10);
  return useStore
    .getState()
    .plannedWorkouts.filter((pw) => pw.date >= today && pw.status === 'scheduled')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
};
