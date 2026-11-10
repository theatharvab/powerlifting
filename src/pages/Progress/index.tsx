import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { useStore } from '../../store';
import { EmptyState } from '../../components/ui/EmptyState';
import { Tabs } from '../../components/ui/Tabs';
import { StrengthChart } from './StrengthChart';
import { VolumeChart } from './VolumeChart';
import { PRTable } from './PRTable';
import { StatsOverview } from './StatsOverview';

const TABS = [
  { id: 'strength', label: 'Strength' },
  { id: 'volume', label: 'Volume' },
  { id: 'records', label: 'Records' },
  { id: 'stats', label: 'Overview' },
];

export default function ProgressPage() {
  const { sessions, personalRecords } = useStore();
  const [tab, setTab] = useState('strength');

  if (sessions.length === 0) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight mb-6">PROGRESS</h1>
        <EmptyState
          icon={<TrendingUp size={48} />}
          title="No data yet"
          description="Complete some workouts to see your strength progression and analytics."
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight mb-4">PROGRESS</h1>
      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mb-6" />
      {tab === 'strength' && <StrengthChart />}
      {tab === 'volume' && <VolumeChart />}
      {tab === 'records' && <PRTable />}
      {tab === 'stats' && <StatsOverview />}
    </div>
  );
}
