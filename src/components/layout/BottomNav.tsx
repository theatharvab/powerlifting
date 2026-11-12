import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, History, TrendingUp, MoreHorizontal, Wrench, Trophy, Settings, Calendar, X, BookOpen } from 'lucide-react';
import { clsx } from 'clsx';

const PRIMARY_ITEMS = [
  { to: '/',         label: 'Home',     icon: Home },
  { to: '/train',    label: 'Train',    icon: Dumbbell },
  { to: '/history',  label: 'History',  icon: History },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
];

const MORE_ITEMS = [
  { to: '/exercises', label: 'Exercises', icon: BookOpen },
  { to: '/tools',     label: 'Tools',     icon: Wrench },
  { to: '/programs',  label: 'Programs',  icon: Calendar },
  { to: '/meets',     label: 'Meets',     icon: Trophy },
  { to: '/settings',  label: 'Settings',  icon: Settings },
];

export function BottomNav() {
  const [showMore, setShowMore] = useState(false);
  const navigate = useNavigate();

  function handleMoreNav(to: string) {
    setShowMore(false);
    navigate(to);
  }

  return (
    <>
      {/* More drawer */}
      {showMore && (
        <div className="md:hidden fixed inset-0 z-50" onClick={() => setShowMore(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <div
            className="absolute bottom-16 left-0 right-0 bg-bg-secondary border-t border-border p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="label">More</span>
              <button onClick={() => setShowMore(false)} className="text-text-muted hover:text-text-primary p-1">
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {MORE_ITEMS.map(({ to, label, icon: Icon }) => (
                <button
                  key={to}
                  onClick={() => handleMoreNav(to)}
                  className="flex flex-col items-center gap-1.5 py-3 px-2 rounded text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors"
                >
                  <Icon size={20} />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-bg-secondary border-t border-border flex safe-bottom">
        {PRIMARY_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-medium transition-colors min-h-[56px]',
                isActive ? 'text-accent' : 'text-text-muted',
              )
            }
          >
            <Icon size={20} />
            <span className="text-[10px] leading-none">{label}</span>
          </NavLink>
        ))}
        {/* More button */}
        <button
          onClick={() => setShowMore((v) => !v)}
          className={clsx(
            'flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-medium transition-colors min-h-[56px]',
            showMore ? 'text-accent' : 'text-text-muted',
          )}
        >
          <MoreHorizontal size={20} />
          <span className="text-[10px] leading-none">More</span>
        </button>
      </nav>
    </>
  );
}
