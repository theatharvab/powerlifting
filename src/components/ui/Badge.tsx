import React from 'react';
import { clsx } from 'clsx';

type BadgeVariant = 'accent' | 'success' | 'warning' | 'muted' | 'neutral';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  const variants = {
    accent: 'bg-accent-muted text-accent-hl',
    success: 'bg-success/20 text-success',
    warning: 'bg-warning/20 text-warning',
    muted: 'bg-bg-elevated text-text-muted',
    neutral: 'bg-bg-carbon text-text-secondary',
  };
  return (
    <span className={clsx('badge', variants[variant], className)}>{children}</span>
  );
}
