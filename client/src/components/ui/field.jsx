import React from 'react';
import { cn } from '../../lib/utils';

export function Field({ className, children, ...props }) {
  return (
    <div className={cn('space-y-1.5', className)} {...props}>
      {children}
    </div>
  );
}

export const FieldLabel = React.forwardRef(({ className, required, children, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('block text-sm font-semibold text-[#18251E]', className)}
    {...props}
  >
    {children}
    {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
  </label>
));
FieldLabel.displayName = 'FieldLabel';

export function FieldDescription({ className, children, ...props }) {
  if (!children) return null;
  return (
    <p className={cn('text-xs leading-normal text-muted-foreground', className)} {...props}>
      {children}
    </p>
  );
}

export function FieldError({ className, message, id, ...props }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className={cn('text-sm font-medium text-red-700', className)}
      {...props}
    >
      {message}
    </p>
  );
}
