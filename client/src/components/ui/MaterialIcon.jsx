import React from 'react';
import { cn } from '../../lib/utils';

export function MaterialIcon({ name, filled = false, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={cn('material-symbols-outlined select-none leading-none', className)}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
    >
      {name}
    </span>
  );
}
