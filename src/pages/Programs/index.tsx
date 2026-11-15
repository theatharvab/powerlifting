import React, { useState, useMemo } from 'react';
import {
  Plus, ChevronDown, ChevronUp, Trash2, ChevronRight,
  BarChart2, Calendar, Check, X, Pencil,
} from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { formatDate, formatNumber } from '../../lib/utils';
import type { Program, ProgramWeek, ProgramDay, ProgramExercise, ProgramSet, SetType, UnitSystem } from '../../types';
import { v4 as uuid } from 'uuid';

// ── Helpers ───────────────────────────────────────────────────────────────────
function emptySet(n: number): ProgramSet {
  return { id: uuid(), setNumber: n, type: 'working', reps: null, percentage: null, targetRpe: null, notes: '' };
}
function emptyExercise(): ProgramExercise {
  return { id: uuid(), exerciseId: '', order: 0, sets: [emptySet(1)], notes: '' };
}
function emptyDay(dayNumber: number): ProgramDay {
  return { id: uuid(), name: `Day ${dayNumber}`, dayNumber, exercises: [], notes: '' };
}
function emptyWeek(weekNumber: number): ProgramWeek {
  return { id: uuid(), weekNumber, days: [emptyDay(1)], notes: '' };
}

// ── Program Card ─────────────────────────────────────────────────────────────
function ProgramCard({ program, onEdit, onDelete, onActivate }: {
  program: Program;
  onEdit: () => void;
  onDelete: () => void;
  onActivate: () => void;
}) {
  const totalDays = program.weeks.reduce((a, w) => a + w.days.length, 0);
  return (
    <div className={`card overflow-hidden ${program.isActive ? 'border-accent/60' : ''}`}>
      {program.isActive && (
        <div className="bg-accent/10 border-b border-accent/20 px-4 py-1.5 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-accent" />
          <p className="text-2xs font-semibold uppercase tracking-widest text-accent">Active Program</p>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <p className="font-heading font-bold text-lg text-text-primary leading-tight">{program.name}</p>
            {program.description && (
              <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{program.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2">
              <span className="font-mono text-xs text-text-secondary tabular-nums">
                {program.weeks.length}W · {totalDays}D
              </span>
              {program.startDate && (
                <span className="text-xs text-text-muted">
                  Started {formatDate(program.startDate, 'short')}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={onEdit} className="w-8 h-8 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors">
              <Pencil size={14} />
            </button>
            <button onClick={onDelete} className="w-8 h-8 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-red-400 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        {!program.isActive && (
          <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={onActivate}>
            Set as Active
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Program Editor ────────────────────────────────────────────────────────────
function ProgramEditor({ initial, onSave, onCancel }: {
  initial?: Program;
  onSave: (data: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}) {
  const { exercises, settings } = useStore();
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [unit, setUnit] = useState<UnitSystem>(initial?.unit ?? settings.unit);
  const [weeks, setWeeks] = useState<ProgramWeek[]>(
    initial?.weeks ?? [emptyWeek(1)]
  );
  const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(
    new Set(initial ? [] : [weeks[0]?.id])
  );
  const [expandedDays, setExpandedDays] = useState<Set<string>>(
    new Set(initial ? [] : [weeks[0]?.days[0]?.id])
  );

  const toggleWeek = (id: string) => setExpandedWeeks(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });
  const toggleDay = (id: string) => setExpandedDays(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });

  // ── Week CRUD ──────────────────────────────────────────────────────────────
  function addWeek() {
    const w = emptyWeek(weeks.length + 1);
    setWeeks(prev => [...prev, w]);
    setExpandedWeeks(prev => new Set([...prev, w.id]));
  }
  function removeWeek(wId: string) {
    setWeeks(prev => prev.filter(w => w.id !== wId).map((w, i) => ({ ...w, weekNumber: i + 1 })));
  }

  // ── Day CRUD ───────────────────────────────────────────────────────────────
  function addDay(wId: string) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      const d = emptyDay(w.days.length + 1);
      setExpandedDays(p => new Set([...p, d.id]));
      return { ...w, days: [...w.days, d] };
    }));
  }
  function updateDay(wId: string, dId: string, patch: Partial<ProgramDay>) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => d.id === dId ? { ...d, ...patch } : d) };
    }));
  }
  function removeDay(wId: string, dId: string) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.filter(d => d.id !== dId).map((d, i) => ({ ...d, dayNumber: i + 1 })) };
    }));
  }

  // ── Exercise CRUD ──────────────────────────────────────────────────────────
  function addExercise(wId: string, dId: string) {
    const ex = emptyExercise();
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => {
        if (d.id !== dId) return d;
        return { ...d, exercises: [...d.exercises, { ...ex, order: d.exercises.length }] };
      })};
    }));
  }
  function updateExercise(wId: string, dId: string, exId: string, patch: Partial<ProgramExercise>) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => {
        if (d.id !== dId) return d;
        return { ...d, exercises: d.exercises.map(e => e.id === exId ? { ...e, ...patch } : e) };
      })};
    }));
  }
  function removeExercise(wId: string, dId: string, exId: string) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => {
        if (d.id !== dId) return d;
        return { ...d, exercises: d.exercises.filter(e => e.id !== exId).map((e, i) => ({ ...e, order: i })) };
      })};
    }));
  }

  // ── Set CRUD ───────────────────────────────────────────────────────────────
  function updateSet(wId: string, dId: string, exId: string, setId: string, patch: Partial<ProgramSet>) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => {
        if (d.id !== dId) return d;
        return { ...d, exercises: d.exercises.map(e => {
          if (e.id !== exId) return e;
          return { ...e, sets: e.sets.map(s => s.id === setId ? { ...s, ...patch } : s) };
        })};
      })};
    }));
  }
  function addSet(wId: string, dId: string, exId: string) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => {
        if (d.id !== dId) return d;
        return { ...d, exercises: d.exercises.map(e => {
          if (e.id !== exId) return e;
          const prev2 = e.sets[e.sets.length - 1];
          const ns: ProgramSet = {
            id: uuid(), setNumber: e.sets.length + 1,
            type: prev2?.type ?? 'working',
            reps: prev2?.reps ?? null,
            percentage: prev2?.percentage ?? null,
            targetRpe: prev2?.targetRpe ?? null,
            notes: '',
          };
          return { ...e, sets: [...e.sets, ns] };
        })};
      })};
    }));
  }
  function removeSet(wId: string, dId: string, exId: string, setId: string) {
    setWeeks(prev => prev.map(w => {
      if (w.id !== wId) return w;
      return { ...w, days: w.days.map(d => {
        if (d.id !== dId) return d;
        return { ...d, exercises: d.exercises.map(e => {
          if (e.id !== exId) return e;
          return { ...e, sets: e.sets.filter(s => s.id !== setId).map((s, i) => ({ ...s, setNumber: i + 1 })) };
        })};
      })};
    }));
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      weeks,
      trainingMaxes: initial?.trainingMaxes ?? [],
      unit,
      startDate: initial?.startDate ?? null,
      isActive: initial?.isActive ?? false,
    });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Editor header */}
      <div className="shrink-0 bg-bg-secondary border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onCancel} className="w-8 h-8 flex items-center justify-center rounded-btn hover:bg-bg-elevated text-text-muted hover:text-text-primary">
          <X size={16} />
        </button>
        <h2 className="font-heading font-bold text-lg flex-1">{initial ? 'Edit Program' : 'New Program'}</h2>
        <Button variant="primary" size="sm" onClick={handleSave} disabled={!name.trim()}>
          <Check size={14} /> Save
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Meta */}
        <div className="card p-4 space-y-3">
          <div>
            <label className="label block mb-1">Program Name *</label>
            <input className="input-field" placeholder="e.g. 12-Week Strength Block" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label className="label block mb-1">Description</label>
            <textarea className="input-field resize-none" rows={2} placeholder="Goals, focus, notes…" value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="label block mb-1">Unit</label>
              <select className="input-field" value={unit} onChange={e => setUnit(e.target.value as UnitSystem)}>
                <option value="kg">kg</option>
                <option value="lb">lb</option>
              </select>
            </div>
          </div>
        </div>

        {/* Weeks */}
        {weeks.map((week) => (
          <div key={week.id} className="card overflow-hidden">
            {/* Week header */}
            <div className="flex items-center gap-2 px-4 py-2.5 bg-bg-elevated border-b border-border">
              <button onClick={() => toggleWeek(week.id)} className="flex-1 flex items-center gap-2 text-left">
                {expandedWeeks.has(week.id) ? <ChevronUp size={14} className="text-text-muted shrink-0" /> : <ChevronDown size={14} className="text-text-muted shrink-0" />}
                <span className="font-heading font-bold text-sm">WEEK {week.weekNumber}</span>
                <span className="text-xs text-text-muted">{week.days.length} day{week.days.length !== 1 ? 's' : ''}</span>
              </button>
              <button onClick={() => removeWeek(week.id)} className="text-text-muted hover:text-red-400 p-1 transition-colors">
                <Trash2 size={13} />
              </button>
            </div>

            {expandedWeeks.has(week.id) && (
              <div className="divide-y divide-border">
                {week.days.map((day) => (
                  <div key={day.id} className="bg-bg-primary">
                    {/* Day header */}
                    <div className="flex items-center gap-2 px-4 py-2 bg-bg-secondary/60">
                      <button onClick={() => toggleDay(day.id)} className="flex-1 flex items-center gap-2 text-left">
                        {expandedDays.has(day.id) ? <ChevronUp size={12} className="text-text-muted" /> : <ChevronDown size={12} className="text-text-muted" />}
                        <input
                          className="bg-transparent text-sm font-semibold text-text-primary outline-none flex-1"
                          value={day.name}
                          onChange={e => { e.stopPropagation(); updateDay(week.id, day.id, { name: e.target.value }); }}
                          onClick={e => e.stopPropagation()}
                          placeholder="Day name"
                        />
                      </button>
                      <button onClick={() => removeDay(week.id, day.id)} className="text-text-muted hover:text-red-400 p-1 transition-colors">
                        <Trash2 size={12} />
                      </button>
                    </div>

                    {expandedDays.has(day.id) && (
                      <div className="p-3 space-y-2">
                        {day.exercises.map((pe) => {
                          const ex = exercises.find(e => e.id === pe.exerciseId);
                          return (
                            <div key={pe.id} className="card-elevated rounded overflow-hidden">
                              {/* Exercise picker row */}
                              <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
                                <select
                                  className="input-field text-xs py-1 h-7 flex-1"
                                  value={pe.exerciseId}
                                  onChange={e => updateExercise(week.id, day.id, pe.id, { exerciseId: e.target.value })}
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
                                <button onClick={() => removeExercise(week.id, day.id, pe.id)} className="text-text-muted hover:text-red-400 p-1">
                                  <Trash2 size={12} />
                                </button>
                              </div>

                              {/* Sets */}
                              <div className="px-3 py-2 space-y-1">
                                <div className="grid grid-cols-[1.5rem_2.5rem_2.5rem_3rem_3rem_1.5rem] gap-1 items-center mb-1">
                                  <span className="label text-center text-[9px]">#</span>
                                  <span className="label text-center text-[9px]">TYPE</span>
                                  <span className="label text-center text-[9px]">REPS</span>
                                  <span className="label text-center text-[9px]">%1RM</span>
                                  <span className="label text-center text-[9px]">RPE</span>
                                  <span />
                                </div>
                                {pe.sets.map(s => (
                                  <div key={s.id} className="grid grid-cols-[1.5rem_2.5rem_2.5rem_3rem_3rem_1.5rem] gap-1 items-center">
                                    <span className="font-mono text-xs text-text-muted text-center">{s.setNumber}</span>
                                    <select
                                      className="input-field text-[10px] py-0.5 h-6 px-1"
                                      value={s.type}
                                      onChange={e => updateSet(week.id, day.id, pe.id, s.id, { type: e.target.value as SetType })}
                                    >
                                      <option value="warmup">W</option>
                                      <option value="working">W</option>
                                      <option value="topset">T</option>
                                      <option value="backoff">B</option>
                                      <option value="amrap">A</option>
                                    </select>
                                    <input
                                      type="number"
                                      className="input-field text-xs py-0.5 h-6 px-1 text-center"
                                      placeholder="—"
                                      value={s.reps ?? ''}
                                      onChange={e => updateSet(week.id, day.id, pe.id, s.id, { reps: e.target.value ? parseInt(e.target.value) : null })}
                                    />
                                    <input
                                      type="number"
                                      className="input-field text-xs py-0.5 h-6 px-1 text-center"
                                      placeholder="—"
                                      value={s.percentage ?? ''}
                                      onChange={e => updateSet(week.id, day.id, pe.id, s.id, { percentage: e.target.value ? parseFloat(e.target.value) : null })}
                                    />
                                    <input
                                      type="number"
                                      className="input-field text-xs py-0.5 h-6 px-1 text-center"
                                      placeholder="—"
                                      step="0.5"
                                      value={s.targetRpe ?? ''}
                                      onChange={e => updateSet(week.id, day.id, pe.id, s.id, { targetRpe: e.target.value ? parseFloat(e.target.value) : null })}
                                    />
                                    <button onClick={() => removeSet(week.id, day.id, pe.id, s.id)} className="text-text-muted hover:text-red-400 flex items-center justify-center">
                                      <X size={11} />
                                    </button>
                                  </div>
                                ))}
                                <button
                                  onClick={() => addSet(week.id, day.id, pe.id)}
                                  className="text-xs text-text-muted hover:text-text-primary flex items-center gap-1 mt-1 pl-1"
                                >
                                  <Plus size={11} /> Add set
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        <button
                          onClick={() => addExercise(week.id, day.id)}
                          className="w-full py-2 border border-dashed border-border rounded-btn text-xs text-text-muted hover:text-text-primary hover:border-text-muted flex items-center justify-center gap-1 transition-colors"
                        >
                          <Plus size={12} /> Add Exercise
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <div className="p-3">
                  <button
                    onClick={() => addDay(week.id)}
                    className="w-full py-2 border border-dashed border-border/60 rounded-btn text-xs text-text-muted hover:text-text-primary flex items-center justify-center gap-1"
                  >
                    <Plus size={12} /> Add Day
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        <button
          onClick={addWeek}
          className="w-full py-3 border border-dashed border-border rounded-btn text-sm text-text-muted hover:text-text-primary flex items-center justify-center gap-2 transition-colors"
        >
          <Plus size={14} /> Add Week
        </button>

        <div className="pb-safe h-4" />
      </div>
    </div>
  );
}

// ── Main Programs Page ────────────────────────────────────────────────────────
export default function ProgramsPage() {
  const { programs, addProgram, updateProgram, deleteProgram } = useStore();
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const editingProgram = programs.find(p => p.id === editingId);

  if (view === 'create') {
    return (
      <div className="flex flex-col h-full">
        <ProgramEditor
          onSave={(data) => { addProgram(data); setView('list'); }}
          onCancel={() => setView('list')}
        />
      </div>
    );
  }

  if (view === 'edit' && editingProgram) {
    return (
      <div className="flex flex-col h-full">
        <ProgramEditor
          initial={editingProgram}
          onSave={(data) => { updateProgram(editingId!, data); setView('list'); setEditingId(null); }}
          onCancel={() => { setView('list'); setEditingId(null); }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Header */}
      <div className="shrink-0 bg-bg-secondary border-b border-border px-4 py-4 flex items-center justify-between">
        <div>
          <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted">LOCKOUT</p>
          <h1 className="font-heading font-bold text-2xl">Programs</h1>
        </div>
        <Button variant="primary" size="sm" onClick={() => setView('create')}>
          <Plus size={14} /> New Program
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {programs.length === 0 ? (
          <EmptyState
            icon={<Calendar size={40} />}
            title="No programs yet"
            description="Create a structured training program with percentage-based loading across weeks and days."
            action={
              <Button variant="primary" onClick={() => setView('create')}>
                <Plus size={16} /> Create Program
              </Button>
            }
          />
        ) : (
          <>
            {programs.map((p) => (
              <ProgramCard
                key={p.id}
                program={p}
                onEdit={() => { setEditingId(p.id); setView('edit'); }}
                onDelete={() => setDeleteId(p.id)}
                onActivate={() => {
                  programs.forEach(prog => {
                    if (prog.isActive) updateProgram(prog.id, { isActive: false });
                  });
                  updateProgram(p.id, { isActive: true, startDate: new Date().toISOString().slice(0, 10) });
                }}
              />
            ))}
            <div className="pb-safe h-4" />
          </>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setDeleteId(null)} />
          <div className="relative w-full max-w-sm bg-bg-panel border border-border rounded-card p-5 shadow-2xl">
            <p className="font-heading font-bold text-lg mb-1">Delete Program?</p>
            <p className="text-sm text-text-muted mb-4">This will permanently delete the program and all its data. Logged sessions are not affected.</p>
            <div className="flex gap-2">
              <Button variant="danger" className="flex-1" onClick={() => { deleteProgram(deleteId); setDeleteId(null); }}>Delete</Button>
              <Button variant="secondary" className="flex-1" onClick={() => setDeleteId(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
