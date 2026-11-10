import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  onClick?: () => void;
  as?: 'div' | 'section' | 'article' | 'li';
}

export function Card({ children, className, elevated = false, onClick, as: Tag = 'div' }: CardProps) {
  return (
    <Tag
      className={clsx(
        elevated ? 'card-elevated' : 'card',
        onClick && 'cursor-pointer hover:border-text-muted transition-colors',
        className,
      )}
      onClick={onClick}
    >
      {children}
    </Tag>
  );
}
