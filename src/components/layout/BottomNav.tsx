import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, History, TrendingUp, Wrench } from 'lucide-react';
import { clsx } from 'clsx';

const ITEMS = [
  { to: '/',         label: 'Home',    icon: Home },
  { to: '/train',    label: 'Train',   icon: Dumbbell },
  { to: '/history',  label: 'History', icon: History },
  { to: '/progress', label: 'Progress',icon: TrendingUp },
  { to: '/tools',    label: 'Tools',   icon: Wrench },
];

export function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-bg-secondary border-t border-border flex">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            clsx(
              'flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors',
              isActive ? 'text-accent' : 'text-text-muted',
            )
          }
        >
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
