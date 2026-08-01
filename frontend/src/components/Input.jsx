import { useId } from 'react';
import { cn } from '../lib/cn';

export function Input({ label, error, helperText, id, className, ...props }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="font-sans text-sm font-medium text-parchment">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={helperId}
        className={cn(
          'rounded-control border border-border bg-canvas px-3 py-2 font-sans text-sm text-parchment',
          'placeholder:text-muted/70',
          'focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30',
          'disabled:cursor-not-allowed disabled:opacity-40',
          error && 'border-rust focus:border-rust focus:ring-rust/30',
          className,
        )}
        {...props}
      />

      <p id={helperId} className={cn('min-h-[1em] text-xs', error ? 'text-rust' : 'text-muted')}>
        {error ?? helperText ?? ' '}
      </p>
    </div>
  );
}
