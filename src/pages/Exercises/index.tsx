import React, { useState, useMemo, useCallback } from 'react';
import { Search, Plus, ChevronRight, SlidersHorizontal, X, Trophy, Dumbbell } from 'lucide-react';
import { useStore } from '../../store';
import type { ExerciseCategory, Equipment, ParentLift } from '../../types';
import { CATEGORY_LABEL } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import ExerciseDetailPage from './ExerciseDetail';
import AddExerciseModal from './AddExerciseModal';

// ── Filter state ──────────────────────────────────────────────────────────────
interface Filters {
  category: ExerciseCategory | 'all';
  equipment: Equipment | 'all';
  parentLift: ParentLift | 'all';
}

const DEFAULT_FILTERS: Filters = { category: 'all', equipment: 'all', parentLift: 'all' };

const EQUIPMENT_OPTIONS: Array<{ value: Equipment | 'all'; label: string }> = [
  { value: 'all', label: 'All Equipment' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbell' },
  { value: 'machine', label: 'Machine' },
  { value: 'cable', label: 'Cable' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'other', label: 'Other' },
];

const PARENT_LIFT_OPTIONS: Array<{ value: ParentLift | 'all'; label: string }> = [
  { value: 'all', label: 'All Lifts' },
  { value: 'squat', label: 'Squat' },
  { value: 'bench', label: 'Bench' },
  { value: 'deadlift', label: 'Deadlift' },
  { value: null, label: 'Accessory' },
];

function equipmentIcon(eq: Equipment): string {
  const map: Record<Equipment, string> = {
    barbell: 'BB', dumbbell: 'DB', machine: 'MC', cable: 'CA', bodyweight: 'BW', other: 'OT',
  };
  return map[eq] ?? '??';
}

function categoryColor(cat: ExerciseCategory): string {
  if (cat === 'competition') return 'text-accent border-accent/40 bg-accent-muted';
  if (cat === 'variation') return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
  return 'text-text-muted border-border bg-bg-elevated';
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ExercisesPage() {
  const { exercises, personalRecords, sessions } = useStore();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // ── Filter logic ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (filters.category !== 'all' && e.category !== filters.category) return false;
      if (filters.equipment !== 'all' && e.equipment !== filters.equipment) return false;
      if (filters.parentLift !== 'all') {
        if (filters.parentLift === null && e.parentLift !== null) return false;
        if (filters.parentLift !== null && e.parentLift !== filters.parentLift) return false;
      }
      return true;
    });
  }, [exercises, search, filters]);

  // ── Group alphabetically ─────────────────────────────────────────────────
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const ex of filtered) {
      const letter = ex.name[0].toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(ex);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  // ── PR data per exercise ──────────────────────────────────────────────────
  const prMap = useMemo(() => {
    const m = new Map<string, number | null>();
    for (const ex of exercises) {
      const prs = personalRecords.filter((pr) => pr.exerciseId === ex.id && pr.type === 'estimated1rm');
      m.set(ex.id, prs.length > 0 ? Math.max(...prs.map((pr) => pr.estimatedOneRM ?? 0)) : null);
    }
    return m;
  }, [exercises, personalRecords]);

  // ── Sessions count per exercise ───────────────────────────────────────────
  const sessionCountMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of sessions) {
      for (const we of s.exercises) {
        m.set(we.exerciseId, (m.get(we.exerciseId) ?? 0) + 1);
      }
    }
    return m;
  }, [sessions]);

  const activeFilterCount = [
    filters.category !== 'all',
    filters.equipment !== 'all',
    filters.parentLift !== 'all',
  ].filter(Boolean).length;

  const clearFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  // ── Detail view ───────────────────────────────────────────────────────────
  if (selectedId) {
    return (
      <ExerciseDetailPage
        exerciseId={selectedId}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* ── Header ── */}
      <div className="shrink-0 bg-bg-secondary border-b border-border">
        <div className="flex items-center gap-3 px-4 pt-4 pb-3">
          <div className="flex-1">
            <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted">LOCKOUT</p>
            <h1 className="font-heading font-bold text-2xl leading-tight">Exercise Library</h1>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="w-9 h-9 flex items-center justify-center rounded-btn bg-accent hover:bg-[var(--accent-highlight)] transition-colors"
          >
            <Plus size={18} className="text-white" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pb-3 flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              className="input-field pl-9 h-9"
              placeholder={`Search ${exercises.length} exercises…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`w-9 h-9 flex items-center justify-center rounded-btn border transition-colors relative ${
              activeFilterCount > 0
                ? 'border-accent text-accent bg-accent-muted'
                : 'border-border text-text-muted hover:text-text-primary bg-bg-elevated'
            }`}
          >
            <SlidersHorizontal size={16} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-white text-[9px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 px-4 pb-3 overflow-x-auto scrollbar-none">
          {(['all', 'competition', 'variation', 'accessory'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilters((f) => ({ ...f, category: cat }))}
              className={`px-3 py-1 rounded-btn text-xs font-semibold whitespace-nowrap border transition-colors ${
                filters.category === cat
                  ? 'bg-accent text-white border-accent'
                  : 'bg-bg-elevated text-text-muted border-border hover:text-text-primary'
              }`}
            >
              {cat === 'all' ? 'All' : CATEGORY_LABEL(cat)}
            </button>
          ))}
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="px-4 pb-3 border-t border-border pt-3 space-y-2">
            <div className="flex items-center justify-between mb-2">
              <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted">Filters</p>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-xs text-accent hover:text-accent-hl">
                  Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label block mb-1">Equipment</label>
                <select
                  value={filters.equipment}
                  onChange={(e) => setFilters((f) => ({ ...f, equipment: e.target.value as Equipment | 'all' }))}
                  className="input-field text-xs py-1.5 h-8"
                >
                  {EQUIPMENT_OPTIONS.map((o) => (
                    <option key={String(o.value)} value={String(o.value)}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label block mb-1">Parent Lift</label>
                <select
                  value={filters.parentLift === null ? 'null' : String(filters.parentLift)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFilters((f) => ({
                      ...f,
                      parentLift: v === 'null' ? null : v === 'all' ? 'all' : v as ParentLift,
                    }));
                  }}
                  className="input-field text-xs py-1.5 h-8"
                >
                  {PARENT_LIFT_OPTIONS.map((o) => (
                    <option key={String(o.value)} value={o.value === null ? 'null' : String(o.value)}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Results summary ── */}
      <div className="px-4 py-2 shrink-0 flex items-center justify-between">
        <p className="text-xs text-text-muted">
          {filtered.length === exercises.length
            ? `${exercises.length} exercises`
            : `${filtered.length} of ${exercises.length}`}
        </p>
        {(search || activeFilterCount > 0) && (
          <button
            onClick={() => { setSearch(''); clearFilters(); }}
            className="text-xs text-accent hover:text-accent-hl"
          >
            Clear
          </button>
        )}
      </div>

      {/* ── Exercise list ── */}
      <div className="flex-1 overflow-y-auto">
        {grouped.length === 0 ? (
          <div className="flex flex-col items-center py-16 gap-3 px-6 text-center">
            <Dumbbell size={40} className="text-text-muted opacity-30" />
            <p className="text-text-muted text-sm">No exercises match your search</p>
            <button onClick={() => { setSearch(''); clearFilters(); }} className="text-xs text-accent">
              Reset filters
            </button>
          </div>
        ) : (
          grouped.map(([letter, exs]) => (
            <div key={letter}>
              {/* Alpha header */}
              <div className="sticky top-0 z-10 px-4 py-1.5 bg-bg-secondary border-y border-border">
                <span className="text-2xs font-bold uppercase tracking-widest text-text-muted">{letter}</span>
              </div>

              {exs.map((ex) => {
                const pr = prMap.get(ex.id);
                const count = sessionCountMap.get(ex.id) ?? 0;
                return (
                  <button
                    key={ex.id}
                    onClick={() => setSelectedId(ex.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-elevated transition-colors border-b border-border/40 last:border-0 text-left"
                  >
                    {/* Equipment badge */}
                    <div className="w-9 h-9 rounded-btn bg-bg-elevated border border-border flex items-center justify-center shrink-0">
                      <span className="font-mono text-[10px] font-bold text-text-muted">
                        {equipmentIcon(ex.equipment)}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-sm font-medium text-text-primary truncate">{ex.name}</p>
                        {ex.isCustom && (
                          <span className="badge badge-accent text-[9px]">CUSTOM</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-[10px] font-semibold uppercase tracking-wide border rounded px-1.5 py-0.5 ${categoryColor(ex.category)}`}>
                          {CATEGORY_LABEL(ex.category)}
                        </span>
                        <span className="text-[10px] text-text-muted capitalize">{ex.equipment}</span>
                        {count > 0 && (
                          <span className="text-[10px] text-text-muted">{count} session{count !== 1 ? 's' : ''}</span>
                        )}
                      </div>
                    </div>

                    {/* PR + chevron */}
                    <div className="flex items-center gap-2 shrink-0">
                      {pr != null && (
                        <div className="text-right">
                          <p className="font-mono text-xs font-semibold text-text-primary tabular-nums">{pr}</p>
                          <p className="text-[9px] text-text-muted uppercase tracking-wide">e1RM</p>
                        </div>
                      )}
                      <ChevronRight size={14} className="text-text-muted" />
                    </div>
                  </button>
                );
              })}
            </div>
          ))
        )}

        {/* Bottom padding for safe area */}
        <div className="h-4 pb-safe" />
      </div>

      {/* ── Add Exercise Modal ── */}
      {showAdd && <AddExerciseModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
