import React, { useState } from 'react';
import { Wrench } from 'lucide-react';
import { Tabs } from '../../components/ui/Tabs';
import { PlateCalculator } from './PlateCalculator';
import { PercentageCalc } from './PercentageCalc';
import { DOTSCalc } from './DOTSCalc';
import { WarmupCalc } from './WarmupCalc';
import { WeightConverter } from './WeightConverter';
import { AttemptCalc } from './AttemptCalc';

const TABS = [
  { id: 'plates',     label: 'Plates' },
  { id: 'percentage', label: '%' },
  { id: 'warmup',     label: 'Warm-up' },
  { id: 'attempt',    label: 'Attempts' },
  { id: 'dots',       label: 'DOTS' },
  { id: 'convert',    label: 'Convert' },
];

export default function ToolsPage() {
  const [tab, setTab] = useState('plates');

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <Wrench size={18} className="text-accent" />
        <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">TOOLS</h1>
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mb-6" />
      {tab === 'plates'     && <PlateCalculator />}
      {tab === 'percentage' && <PercentageCalc />}
      {tab === 'warmup'     && <WarmupCalc />}
      {tab === 'attempt'    && <AttemptCalc />}
      {tab === 'dots'       && <DOTSCalc />}
      {tab === 'convert'    && <WeightConverter />}
    </div>
  );
}
