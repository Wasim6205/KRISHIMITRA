import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-base sm:text-sm font-semibold transition-colors duration-150 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        default: 'bg-[#15583F] text-white hover:bg-[#104430]',
        secondary: 'bg-[#E3EEE7] text-[#15583F] hover:bg-[#D5E6DC]',
        outline: 'border border-border bg-white text-[#18251E] hover:bg-[#F3F7F4]',
        ghost: 'text-[#18251E] hover:bg-[#F3F7F4]',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
      },
      size: {
        default: 'min-h-[48px] px-5 py-2.5',
        sm: 'min-h-[40px] rounded-lg px-3.5 text-sm',
        lg: 'min-h-[48px] rounded-xl px-6 text-base',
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
