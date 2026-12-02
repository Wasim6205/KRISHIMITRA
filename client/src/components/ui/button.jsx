import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[15px] font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary-container text-on-primary shadow-sm hover:bg-primary',
        secondary: 'bg-secondary-container text-on-secondary-fixed hover:bg-secondary-fixed',
        outline: 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low',
        ghost: 'text-on-surface hover:bg-surface-container',
        destructive: 'bg-error-container text-on-error-container hover:bg-error hover:text-on-error'
      },
      size: {
        default: 'min-h-[48px] px-5 py-2.5',
        sm: 'min-h-[40px] rounded-lg px-3.5 text-[13px]',
        lg: 'min-h-[52px] rounded-xl px-6 text-base',
        icon: 'h-11 w-11'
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
