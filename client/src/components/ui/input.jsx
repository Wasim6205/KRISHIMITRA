import React from 'react';
import { cn } from '../../lib/utils';

export const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-12 w-full rounded-xl border border-input bg-white px-4 py-2.5 text-base text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 focus-visible:border-krishi-600 focus-visible:ring-2 focus-visible:ring-krishi-600/20 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
});

Input.displayName = 'Input';
