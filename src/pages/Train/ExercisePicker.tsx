import React, { useState, useMemo } from 'react';
import { Search, X, Plus, ChevronRight } from 'lucide-react';
import { useStore } from '../../store';
import type { ExerciseCategory, ParentLift } from '../../types';
import { CATEGORY_LABEL } from '../../lib/utils';
import { Button } from '../../components/ui/Button';

interface ExercisePickerProps {
  onSelect: (exerciseId: string) => void;
  onClose: () => void;
}

const CATEGORY_ORDER: ExerciseCategory[] = ['competition', 'variation', 'accessory'];
const PARENT_LIFT_ORDER: ParentLift[] = ['squat', 'bench', 'deadlift', null];

export function ExercisePicker({ onSelect, onClose }: ExercisePickerProps) {
  const { exercises } = useStore();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<ExerciseCategory | 'all'>('all');

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCategory === 'all' || e.category === filterCategory;
      return matchSearch && matchCat;
    });
  }, [exercises, search, filterCategory]);

  // Group by category then parent lift
  const grouped = useMemo(() => {
    const result: Array<{ category: ExerciseCategory; parentLift: ParentLift; exercises: typeof filtered }> = [];
    for (const cat of CATEGORY_ORDER) {
      for (const parent of PARENT_LIFT_ORDER) {
        const exs = filtered.filter((e) => e.category === cat && e.parentLift === parent);
        if (exs.length > 0) result.push({ category: cat, parentLift: parent, exercises: exs });
      }
    }
    return result;
  }, [filtered]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg-primary md:static md:bg-transparent md:z-auto">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b border-border bg-bg-secondary shrink-0">
        <h2 className="font-heading font-bold text-lg flex-1">Select Exercise</h2>
        <Button variant="ghost" size="xs" onClick={onClose}><X size={16} /></Button>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-border shrink-0 bg-bg-secondary">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            autoFocus
            className="input-field pl-9"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1">
          {(['all', 'competition', 'variation', 'accessory'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-btn text-xs font-semibold whitespace-nowrap transition-colors ${
                filterCategory === cat
                  ? 'bg-accent text-white'
                  : 'bg-bg-elevated text-text-muted hover:text-text-primary'
              }`}
            >
              {cat === 'all' ? 'All' : CATEGORY_LABEL(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise list */}
      <div className="flex-1 overflow-y-auto">
        {grouped.length === 0 ? (
          <div className="flex flex-col items-center py-12 gap-3">
            <p className="text-text-muted text-sm">No exercises found</p>
          </div>
        ) : (
          grouped.map(({ category, parentLift, exercises: exs }) => (
            <div key={`${category}-${parentLift}`}>
              <div className="px-4 py-2 bg-bg-secondary border-y border-border">
                <p className="text-2xs font-semibold uppercase tracking-widest text-text-muted">
                  {CATEGORY_LABEL(category)}{parentLift ? ` – ${parentLift.charAt(0).toUpperCase() + parentLift.slice(1)}` : ''}
                </p>
              </div>
              {exs.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => onSelect(ex.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-elevated transition-colors border-b border-border/40 last:border-0"
                >
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-text-primary">{ex.name}</p>
                    <p className="text-xs text-text-muted capitalize">{ex.equipment}</p>
                  </div>
                  <ChevronRight size={14} className="text-text-muted" />
                </button>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
