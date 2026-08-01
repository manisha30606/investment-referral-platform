import { cn } from '../lib/cn';

const VARIANT_STYLES = {
  active: 'bg-mint/10 text-mint',
  completed: 'bg-muted/15 text-muted',
  cancelled: 'bg-rust/10 text-rust',
  pending: 'bg-dusk/15 text-dusk',

  suspended: 'bg-rust/10 text-rust',
};

const VARIANT_LABELS = {
  active: 'Active',
  completed: 'Completed',
  cancelled: 'Cancelled',
  pending: 'Pending',
  suspended: 'Suspended',
};

export function StatusBadge({ variant }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-control px-2.5 py-1 font-sans text-xs font-medium',
        VARIANT_STYLES[variant],
      )}
    >
      {variant === 'completed' && (
        <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M13.5 4.5 6.5 11.5 3 8"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {variant === 'pending' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-dusk" />}
      {VARIANT_LABELS[variant]}
    </span>
  );
}
