import React, { useState } from 'react';
import { Trophy, Plus } from 'lucide-react';
import { useStore } from '../../store';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { formatDate, formatNumber } from '../../lib/utils';

export default function MeetsPage() {
  const { meets, exercises, settings } = useStore();
  const unit = settings.unit;

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">MEETS</h1>
          <p className="text-sm text-text-muted">Competition history</p>
        </div>
        <Button variant="primary"><Plus size={16} /> Add Meet</Button>
      </div>

      {meets.length === 0 ? (
        <EmptyState
          icon={<Trophy size={48} />}
          title="No meets recorded"
          description="Log your competition results to track your competitive career separately from training."
          action={<Button variant="primary"><Plus size={16} /> Add Meet</Button>}
        />
      ) : (
        <div className="space-y-3">
          {[...meets].sort((a, b) => b.date.localeCompare(a.date)).map((meet) => (
            <div key={meet.id} className="card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-text-primary">{meet.name}</p>
                  <p className="text-xs text-text-muted">{formatDate(meet.date, 'long')} · {meet.federation} · {meet.weightClass}</p>
                </div>
                {meet.total && (
                  <div className="text-right">
                    <p className="font-heading font-bold text-xl text-accent">{formatNumber(meet.total, 1)}</p>
                    <p className="text-xs text-text-muted">{unit} total</p>
                  </div>
                )}
              </div>
              {/* Attempt grid */}
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border">
                {(['squat', 'bench', 'deadlift'] as const).map((lift) => {
                  const liftData = meet[lift];
                  return (
                    <div key={lift} className="text-center">
                      <p className="label capitalize mb-1">{lift}</p>
                      <div className="flex gap-1 justify-center">
                        {liftData.attempts.map((a) => (
                          <span
                            key={a.id}
                            className={`w-8 h-8 rounded flex items-center justify-center text-xs font-mono font-bold ${
                              a.result === 'good' ? 'bg-success/20 text-success' :
                              a.result === 'red' ? 'bg-red-900/40 text-red-400' :
                              'bg-bg-elevated text-text-muted'
                            }`}
                          >
                            {a.weight || '—'}
                          </span>
                        ))}
                      </div>
                      {liftData.bestGoodLift && (
                        <p className="text-xs font-mono text-text-primary mt-1">{liftData.bestGoodLift} {unit}</p>
                      )}
                    </div>
                  );
                })}
              </div>
              {meet.dots && (
                <p className="text-xs text-text-muted mt-2 font-mono">DOTS: {formatNumber(meet.dots, 2)}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
