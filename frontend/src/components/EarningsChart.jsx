import { useMemo } from 'react';
import { formatShortDate } from '../lib/format';

const CHART_HEIGHT = 160;
const BAR_GAP = 6;

function groupByDay(roiRows, referralRows, days) {
  const buckets = new Map();
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { date: d.toISOString(), roi: 0, referral: 0 });
  }

  for (const row of roiRows) {
    const key = new Date(row.date).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) bucket.roi += row.amount;
  }
  for (const row of referralRows) {
    const key = new Date(row.date).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) bucket.referral += row.amount;
  }

  return Array.from(buckets.values());
}

export function EarningsChart({ roiRows, referralRows, days = 14 }) {
  const data = useMemo(
    () => groupByDay(roiRows, referralRows, days),
    [roiRows, referralRows, days],
  );
  const max = Math.max(1, ...data.map((d) => d.roi + d.referral));
  const barWidth = 100 / data.length;

  const hasAnyEarnings = data.some((d) => d.roi + d.referral > 0);

  return (
    <div className="rounded-card border border-border bg-surface p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-parchment">
            Earnings, last {days} days
          </h2>
          <p className="mt-1 font-sans text-xs text-muted">
            Daily ROI and referral income combined.
          </p>
        </div>
        <div className="flex items-center gap-4 font-sans text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-mint" /> ROI
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-gold" /> Referral
          </span>
        </div>
      </div>

      {!hasAnyEarnings ? (
        <div className="mt-4 flex h-40 items-center justify-center font-sans text-sm text-muted">
          No earnings yet — this fills in once ROI starts accruing.
        </div>
      ) : (
        <svg
          viewBox={`0 0 100 ${CHART_HEIGHT}`}
          preserveAspectRatio="none"
          className="mt-4 h-40 w-full overflow-visible"
          role="img"
          aria-label={`Bar chart of ROI and referral earnings for the last ${days} days`}
        >
          {data.map((d, i) => {
            const roiHeight = (d.roi / max) * (CHART_HEIGHT - 20);
            const referralHeight = (d.referral / max) * (CHART_HEIGHT - 20);
            const x = i * barWidth + BAR_GAP / 2;
            const w = barWidth - BAR_GAP;
            return (
              <g key={d.date}>
                <rect
                  x={x}
                  y={CHART_HEIGHT - 20 - referralHeight - roiHeight}
                  width={w}
                  height={roiHeight}
                  rx="0.6"
                  fill="#6FCF9E"
                />
                <rect
                  x={x}
                  y={CHART_HEIGHT - 20 - referralHeight}
                  width={w}
                  height={referralHeight}
                  rx="0.6"
                  fill="#CB9A44"
                />
              </g>
            );
          })}
        </svg>
      )}

      {hasAnyEarnings && (
        <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
          <span>{formatShortDate(data[0].date)}</span>
          <span>{formatShortDate(data[data.length - 1].date)}</span>
        </div>
      )}
    </div>
  );
}
