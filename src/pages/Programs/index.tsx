import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { useStore } from '../../store';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';

export default function ProgramsPage() {
  const { programs } = useStore();

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">PROGRAMS</h1>
        <Button variant="primary">New Program</Button>
      </div>

      {programs.length === 0 ? (
        <EmptyState
          icon={<Calendar size={48} />}
          title="No programs yet"
          description="Create a training program to structure your blocks, weeks, and sessions with percentage-based loading."
          action={<Button variant="primary">Create Program</Button>}
        />
      ) : (
        <div className="space-y-3">
          {programs.map((p) => (
            <div key={p.id} className="card p-4">
              <p className="font-semibold text-text-primary">{p.name}</p>
              <p className="text-xs text-text-muted">{p.weeks.length} weeks</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
