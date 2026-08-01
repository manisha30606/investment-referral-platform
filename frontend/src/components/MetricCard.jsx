import { motion } from 'framer-motion';
import { cn } from '../lib/cn';

const CARD_BASE = 'rounded-card border border-border bg-surface p-6 shadow-panel';

const HERO_BASE =
  'relative overflow-hidden rounded-card border border-gold/25 bg-raised p-8 shadow-panel';

export function MetricCard({
  label,
  value,
  delta,
  deltaDirection = 'up',
  size = 'default',
  isLoading = false,
  error,
  onRetry,
}) {
  const base = size === 'hero' ? HERO_BASE : CARD_BASE;

  if (isLoading) {
    return (
      <div className={cn(base, 'animate-pulse')}>
        <div className="mb-4 h-3 w-24 rounded bg-border" />
        <div className={cn('rounded bg-border', size === 'hero' ? 'h-12 w-48' : 'h-7 w-28')} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={base}>
        <p className="font-sans text-sm text-muted">{label}</p>
        <p className="mt-3 text-sm text-rust">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-sm font-medium text-gold underline-offset-2 hover:underline"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <motion.div
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className={base}
    >
      {size === 'hero' && (
        <>
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-4 border-r border-dashed border-border/70"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(241,236,221,0.16) 1.2px, transparent 1.2px)',
              backgroundSize: '10px 10px',
            }}
          />
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gold" />
        </>
      )}
      <p
        className={cn(
          'font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted',
          size === 'hero' && 'pl-3',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'font-mono tabular-nums tracking-tight text-parchment',
          size === 'hero' ? 'mt-3 pl-3 text-5xl' : 'mt-2 text-2xl',
        )}
      >
        {value}
      </p>
      {delta && (
        <p
          className={cn(
            'mt-1 font-mono text-sm',
            size === 'hero' && 'pl-3',
            deltaDirection === 'down' ? 'text-rust' : 'text-mint',
          )}
        >
          {delta}
        </p>
      )}
    </motion.div>
  );
}
