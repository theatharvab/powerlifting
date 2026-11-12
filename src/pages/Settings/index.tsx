import React, { useState } from 'react';
import { Settings, User, Palette, Database, Download, Upload } from 'lucide-react';
import { useStore, getBackups } from '../../store';
import { ACCENT_PRESETS } from '../../lib/theme';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';

const TABS = [
  { id: 'profile',    label: 'Profile',    icon: <User size={14} /> },
  { id: 'appearance', label: 'Appearance', icon: <Palette size={14} /> },
  { id: 'data',       label: 'Data',       icon: <Database size={14} /> },
];

export default function SettingsPage() {
  const { athlete, setAthlete, updateAthlete, settings, updateSettings, setAccent, exportData, importData, restoreBackup } = useStore();
  const [tab, setTab] = useState('profile');
  const [name, setName] = useState(athlete?.name ?? '');
  const [bw, setBw] = useState(String(athlete?.bodyweight ?? ''));
  const [customColor, setCustomColor] = useState(settings.theme.customColor ?? '');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  function saveProfile() {
    const data = { name, bodyweight: parseFloat(bw) || null, unit: settings.unit, weightClass: '', federation: '', experience: 'intermediate' as const, trainingMaxes: [] };
    if (athlete) updateAthlete(data);
    else setAthlete(data);
  }

  function handleExport() {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lockout-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = importData(ev.target?.result as string);
      if (result.success) { setImportSuccess(true); setImportError(''); }
      else { setImportError(result.error ?? 'Import failed'); setImportSuccess(false); }
    };
    reader.readAsText(file);
  }

  const backups = getBackups();

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <Settings size={18} className="text-accent" />
        <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">SETTINGS</h1>
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mb-6" />

      {/* Profile */}
      {tab === 'profile' && (
        <div className="space-y-4">
          <div className="card p-4 space-y-4">
            <p className="section-header">Athlete Profile</p>
            <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            <div className="grid grid-cols-2 gap-3">
              <Input label={`Bodyweight (${settings.unit})`} type="number" value={bw} onChange={(e) => setBw(e.target.value)} mono />
              <Select
                label="Unit System"
                value={settings.unit}
                onChange={(e) => updateSettings({ unit: e.target.value as 'kg'|'lb' })}
                options={[{ value: 'kg', label: 'Kilograms (kg)' }, { value: 'lb', label: 'Pounds (lb)' }]}
              />
            </div>
            <Button variant="primary" onClick={saveProfile}>Save Profile</Button>
          </div>

          <div className="card p-4 space-y-3">
            <p className="section-header">Training Defaults</p>
            <Select
              label="Default Set Type"
              value={settings.defaultSetType}
              onChange={(e) => updateSettings({ defaultSetType: e.target.value as any })}
              options={[
                { value: 'working', label: 'Working Set' },
                { value: 'warmup', label: 'Warm-up' },
                { value: 'topset', label: 'Top Set' },
              ]}
            />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-text-primary">Show RIR</p>
                <p className="text-xs text-text-muted">Display Reps in Reserve field on set rows</p>
              </div>
              <button
                onClick={() => updateSettings({ showRIR: !settings.showRIR })}
                className={`w-10 h-5 rounded-full transition-colors relative ${settings.showRIR ? 'bg-accent' : 'bg-bg-carbon'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${settings.showRIR ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appearance */}
      {tab === 'appearance' && (
        <div className="space-y-4">
          <div className="card p-4">
            <p className="section-header">Accent Color</p>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setAccent(preset.id)}
                  className={`flex items-center gap-2 p-3 rounded-btn border transition-all ${
                    settings.theme.accentId === preset.id && !settings.theme.customColor
                      ? 'border-white/50 bg-bg-elevated'
                      : 'border-border hover:border-text-muted'
                  }`}
                >
                  <span className="w-5 h-5 rounded shrink-0" style={{ backgroundColor: preset.color }} />
                  <span className="text-xs text-text-secondary truncate">{preset.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="label mb-2">Custom HEX Color</p>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={customColor || '#D62832'}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer bg-transparent border-none"
                />
                <input
                  className="input-field font-mono flex-1"
                  placeholder="#D62832"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                />
                <Button variant="primary" size="sm" onClick={() => setAccent('custom', customColor)}>Apply</Button>
              </div>
            </div>
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={() => setAccent('racing-red', undefined)}>
                Reset to Racing Red
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Data */}
      {tab === 'data' && (
        <div className="space-y-4">
          <div className="card p-4">
            <p className="section-header">Export & Import</p>
            <div className="flex gap-3 flex-wrap">
              <Button variant="secondary" onClick={handleExport}>
                <Download size={14} /> Export JSON
              </Button>
              <label className="btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-btn text-sm font-semibold transition-all duration-150 bg-bg-elevated border border-border text-text-primary hover:border-text-secondary">
                <Upload size={14} /> Import JSON
                <input type="file" accept=".json" className="hidden" onChange={handleImport} />
              </label>
            </div>
            {importError && <p className="text-xs text-red-400 mt-2">{importError}</p>}
            {importSuccess && <p className="text-xs text-success mt-2">Import successful!</p>}
          </div>

          <div className="card p-4">
            <p className="section-header">Automatic Backups</p>
            <p className="text-xs text-text-muted mb-3">The last {7} snapshots are saved automatically before destructive operations.</p>
            {backups.length === 0 ? (
              <p className="text-xs text-text-muted">No backups yet.</p>
            ) : (
              <div className="space-y-2">
                {backups.map((backup, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-bg-elevated rounded-btn">
                    <div>
                      <p className="text-xs font-mono text-text-primary">{new Date(backup.timestamp).toLocaleString()}</p>
                      <p className="text-2xs text-text-muted">{(backup.data as any).sessions?.length ?? 0} sessions</p>
                    </div>
                    <Button variant="ghost" size="xs" onClick={() => restoreBackup(i)}>Restore</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
