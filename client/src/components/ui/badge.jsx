import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-[11px] font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-secondary-container text-on-secondary-fixed',
        harvest: 'bg-tertiary-fixed text-on-tertiary-fixed',
        outline: 'border border-outline-variant bg-surface-container-lowest text-on-surface',
        destructive: 'bg-error-container text-on-error-container',
        muted: 'bg-surface-container-high text-on-surface-variant'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
