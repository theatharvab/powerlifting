import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home, Dumbbell, History, TrendingUp, Calendar, Wrench, Trophy, Settings, Zap,
} from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { to: '/',         label: 'Home',     icon: Home },
  { to: '/train',    label: 'Train',    icon: Dumbbell },
  { to: '/history',  label: 'History',  icon: History },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/programs', label: 'Programs', icon: Calendar },
  { to: '/tools',    label: 'Tools',    icon: Wrench },
];

const SECONDARY_ITEMS = [
  { to: '/meets',    label: 'Meets',    icon: Trophy },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 bg-bg-secondary border-r border-border h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-border">
        <div className="w-7 h-7 bg-accent rounded flex items-center justify-center shrink-0">
          <Zap size={14} className="text-white" />
        </div>
        <div>
          <div className="font-heading font-bold text-sm leading-tight text-text-primary">IRON</div>
          <div className="font-heading text-xs leading-tight text-text-muted tracking-widest">LOG</div>
        </div>
      </div>

      {/* Primary nav */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto">
        <div className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'nav-item w-full',
                  isActive && 'active',
                )
              }
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-border space-y-0.5">
          <p className="label px-3 mb-2">Competition</p>
          {SECONDARY_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx('nav-item w-full', isActive && 'active')
              }
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Version */}
      <div className="px-4 py-3 border-t border-border">
        <p className="text-2xs text-text-muted font-mono">IRONLOG v1.0.0</p>
      </div>
    </aside>
  );
}
