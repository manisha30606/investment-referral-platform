import { Button } from './Button';
import { formatDate } from '../lib/format';

export function SessionListItem({
  deviceName,
  browser,
  lastActiveAt,
  isCurrentDevice,
  onRevoke,
  isRevoking = false,
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-control border border-border px-4 py-3">
      <div>
        <div className="flex items-center gap-2">
          <p className="font-sans text-sm font-medium text-parchment">
            {deviceName ?? 'Unknown device'}
          </p>
          {isCurrentDevice && (
            <span className="rounded-control bg-muted/15 px-2 py-0.5 font-sans text-xs font-medium text-muted">
              This device
            </span>
          )}
        </div>
        <p className="mt-1 font-sans text-xs text-muted">
          {browser ?? 'Unknown browser'} · Last active {formatDate(lastActiveAt)}
        </p>
      </div>

      {!isCurrentDevice && (
        <Button variant="secondary" onClick={onRevoke} isLoading={isRevoking}>
          Revoke
        </Button>
      )}
    </div>
  );
}
