import { cn } from '../lib/cn';

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
      />
    </svg>
  );
}

export function Button({
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className,
  children,
  ...props
}) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      disabled={isDisabled}
      aria-busy={isLoading}
      className={cn(
        'rounded-control px-4 py-2 font-sans text-sm font-medium transition-all duration-150',
        'disabled:pointer-events-none disabled:opacity-40',
        'active:scale-[0.98]',
        !isDisabled && 'hover:-translate-y-px',
        variant === 'primary' && 'bg-gold text-ink hover:bg-goldSoft',
        variant === 'secondary' &&
          'border border-borderStrong bg-surface text-parchment hover:bg-raised',
        variant === 'ghost' && 'text-parchment hover:bg-raised',
        variant === 'danger' && 'border border-rust/40 bg-rust/10 text-rust hover:bg-rust/20',
        className,
      )}
      {...props}
    >
      <span className="relative inline-flex items-center justify-center gap-2">
        <span className={isLoading ? 'invisible' : undefined}>{children}</span>
        {isLoading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </span>
        )}
      </span>
    </button>
  );
}
