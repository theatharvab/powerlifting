import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { useStore } from '../../store';
import { ACCENT_PRESETS } from '../../lib/theme';

export function AppShell() {
  const { settings } = useStore();

  // Apply accent CSS variables whenever theme changes
  useEffect(() => {
    const preset = ACCENT_PRESETS.find((p) => p.id === settings.theme.accentId);
    const color = settings.theme.customColor || preset?.color || '#D62832';
    const highlight = preset?.highlight || color;
    const muted = preset?.muted || '#572126';

    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-highlight', highlight);
    document.documentElement.style.setProperty('--accent-muted', muted);
  }, [settings.theme]);

  return (
    <div className="flex h-full bg-bg-primary">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  );
}
