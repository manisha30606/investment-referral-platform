import { cn } from '../lib/cn';
import { EmptyState } from './EmptyState';

export function DataTable({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  error,
  emptyState,
  skeletonRows = 5,
  onRowClick,
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface">
      {error && (
        <div className="border-b border-border bg-rust/5 px-4 py-3 text-sm text-rust">{error}</div>
      )}
      <table className="w-full min-w-max text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-canvas/60">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 font-sans text-xs font-medium uppercase tracking-wide text-muted',
                  col.numeric && 'text-right',
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {error ? null : isLoading ? (
            Array.from({ length: skeletonRows }).map((_, i) => (
              <tr key={i} className="border-b border-border last:border-0">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <div className="h-4 w-full max-w-32 animate-pulse rounded bg-border" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState {...emptyState} />
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={keyExtractor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'border-b border-border transition-colors last:border-0 hover:bg-raised/60',
                  onRowClick && 'cursor-pointer',
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn('px-4 py-3', col.numeric && 'text-right font-mono tabular-nums')}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
