import React from 'react';
import { clsx } from 'clsx';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subValue?: string;
  highlight?: boolean;
  icon?: React.ReactNode;
  className?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

export function MetricCard({
  label, value, unit, subValue, highlight = false, icon, className, trend, trendValue,
}: MetricCardProps) {
  return (
    <div className={clsx('card p-4 flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between mb-1">
        <span className="label">{label}</span>
        {icon && <span className="text-text-muted">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={clsx('font-heading font-bold tabular-nums', highlight ? 'text-3xl text-accent' : 'text-2xl text-text-primary')}>
          {value}
        </span>
        {unit && <span className="text-sm text-text-muted font-mono">{unit}</span>}
      </div>
      {subValue && <span className="text-xs text-text-muted">{subValue}</span>}
      {trend && trendValue && (
        <span className={clsx('text-xs font-mono', trend === 'up' ? 'text-success' : trend === 'down' ? 'text-red-400' : 'text-text-muted')}>
          {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
        </span>
      )}
    </div>
  );
}
