import React from 'react';
import { Trophy } from 'lucide-react';
import { useStore } from '../../store';
import { formatDate, formatNumber } from '../../lib/utils';

export function PRTable() {
  const { personalRecords, exercises, settings } = useStore();
  const unit = settings.unit;
  const sorted = [...personalRecords].sort((a, b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) {
    return <p className="text-text-muted text-sm">No personal records yet.</p>;
  }

  return (
    <div className="space-y-2">
      {sorted.map((pr) => {
        const ex = exercises.find((e) => e.id === pr.exerciseId);
        return (
          <div key={pr.id} className="card p-4 flex items-center gap-3">
            <Trophy size={16} className="text-warning shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-text-primary">{ex?.name ?? 'Unknown'}</p>
              <p className="text-xs font-mono text-text-secondary">
                {pr.weight} {unit} × {pr.reps}
                {pr.rpe != null ? ` @ RPE ${pr.rpe}` : ''}
              </p>
              {pr.estimatedOneRM && (
                <p className="text-xs text-text-muted">E1RM: {formatNumber(pr.estimatedOneRM, 1)} {unit}</p>
              )}
              {pr.previousRecord && (
                <p className="text-xs text-success">
                  +{formatNumber((pr.estimatedOneRM ?? 0) - (pr.previousRecord.estimatedOneRM ?? 0), 1)} {unit} vs previous
                </p>
              )}
            </div>
            <span className="text-xs text-text-muted whitespace-nowrap">{formatDate(pr.date, 'short')}</span>
          </div>
        );
      })}
    </div>
  );
}
