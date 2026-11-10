import React, { useState, useMemo } from 'react';
import { Search, Edit, Trash2, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { formatDate, formatNumber } from '../../lib/utils';
import { formatDuration } from '../../lib/calculations';
import { History } from 'lucide-react';

export default function HistoryPage() {
  const { sessions, deleteSession, restoreSessionOriginal, exercises } = useStore();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return sessions;
    const q = search.toLowerCase();
    return sessions.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      s.exercises.some((e) => exercises.find((ex) => ex.id === e.exerciseId)?.name.toLowerCase().includes(q))
    );
  }, [sessions, search, exercises]);

  if (sessions.length === 0) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight mb-6">HISTORY</h1>
        <EmptyState
          icon={<History size={48} />}
          title="No sessions recorded"
          description="Complete a workout to see your training history here."
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight mb-4">HISTORY</h1>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          className="input-field pl-9"
          placeholder="Search sessions or exercises..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {filtered.map((session) => {
          const isExpanded = expandedId === session.id;
          const volume = session.exercises.reduce(
            (t, e) => t + e.sets.filter((s) => s.completed).reduce((sv, s) => sv + (s.weight ?? 0) * (s.reps ?? 0), 0),
            0,
          );
          const setCount = session.exercises.reduce((t, e) => t + e.sets.filter((s) => s.completed).length, 0);
          const repCount = session.exercises.reduce(
            (t, e) => t + e.sets.filter((s) => s.completed).reduce((sr, s) => sr + (s.reps ?? 0), 0),
            0,
          );

          return (
            <div key={session.id} className="card overflow-hidden">
              {/* Session header */}
              <div
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-bg-elevated transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : session.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-text-primary truncate">{session.name}</p>
                    {session.revisionCount > 0 && (
                      <span className="text-2xs text-text-muted border border-border rounded px-1">edited</span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">
                    {formatDate(session.date, 'long')}
                    {session.duration ? ` · ${formatDuration(session.duration)}` : ''}
                    {` · ${setCount} sets · ${repCount} reps · ${formatNumber(volume, 0)} ${session.unit}`}
                  </p>
                </div>
                {isExpanded ? <ChevronUp size={14} className="text-text-muted" /> : <ChevronDown size={14} className="text-text-muted" />}
              </div>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="border-t border-border">
                  {session.exercises.map((we) => {
                    const ex = exercises.find((e) => e.id === we.exerciseId);
                    return (
                      <div key={we.id} className="p-4 border-b border-border/40 last:border-0">
                        <p className="font-semibold text-sm text-text-primary mb-2">{ex?.name ?? 'Unknown'}</p>
                        <div className="space-y-1">
                          {we.sets.map((s) => (
                            <div key={s.id} className="flex items-center gap-3 text-xs font-mono text-text-secondary">
                              <span className="text-text-muted capitalize w-16">{s.type}</span>
                              <span>{s.weight ?? '—'} {session.unit}</span>
                              <span>× {s.reps ?? '—'}</span>
                              {s.rpe != null && <span className="text-text-muted">RPE {s.rpe}</span>}
                              {s.completed && <span className="text-success">✓</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {session.notes && (
                    <div className="p-4 border-t border-border">
                      <p className="text-xs text-text-muted">{session.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 p-4 border-t border-border">
                    {session.originalData && (
                      <Button variant="ghost" size="xs" onClick={() => setRestoreTarget(session.id)}>
                        <RotateCcw size={12} /> Restore Original
                      </Button>
                    )}
                    <div className="flex-1" />
                    <Button variant="danger" size="xs" onClick={() => setDeleteTarget(session.id)}>
                      <Trash2 size={12} /> Delete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) { deleteSession(deleteTarget); setDeleteTarget(null); } }}
        title="Delete Session?"
        message="This will permanently delete this session. A backup will be saved automatically."
        confirmLabel="Delete"
        confirmVariant="danger"
      />

      <ConfirmDialog
        open={!!restoreTarget}
        onClose={() => setRestoreTarget(null)}
        onConfirm={() => { if (restoreTarget) { restoreSessionOriginal(restoreTarget); setRestoreTarget(null); } }}
        title="Restore Original?"
        message="This will discard all edits and restore the original logged data."
        confirmLabel="Restore"
      />
    </div>
  );
}
