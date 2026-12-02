import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        default:
          'bg-krishi-700 text-white shadow-sm hover:bg-krishi-800 hover:shadow-md',
        secondary:
          'bg-krishi-100 text-krishi-800 hover:bg-krishi-200/80',
        outline:
          'border border-border bg-white text-foreground hover:bg-krishi-50 hover:border-krishi-500/40',
        ghost:
          'text-foreground hover:bg-krishi-100/70',
        harvest:
          'bg-harvest-500 text-white shadow-sm hover:bg-harvest-600',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90'
      },
      size: {
        default: 'h-11 px-5 py-2.5',
        sm: 'h-9 rounded-lg px-3.5 text-xs',
        lg: 'h-12 rounded-xl px-6 text-base',
        icon: 'h-10 w-10'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

export const Button = React.forwardRef(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
