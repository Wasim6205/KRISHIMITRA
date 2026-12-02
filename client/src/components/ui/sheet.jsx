import React, { useEffect } from 'react';
import { cn } from '../../lib/utils';
import { MaterialIcon } from './MaterialIcon';

export function Sheet({ open, onClose, title, side = 'bottom', children, className }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const positionClasses =
    side === 'right'
      ? 'inset-y-0 right-0 w-full max-w-sm rounded-l-2xl'
      : 'inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl';

  return (
    <div
      className="fixed inset-0 z-50 flex bg-inverse-surface/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'fixed flex flex-col bg-surface-container-lowest shadow-xl border border-outline-variant/40 overflow-hidden',
          positionClasses,
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-surface-container px-4 py-3.5 bg-surface-container-low">
          <h2 className="text-[17px] font-bold text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high"
          >
            <MaterialIcon name="close" className="text-[20px]" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}
