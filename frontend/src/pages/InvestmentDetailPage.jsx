import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { StatusBadge } from '../components/StatusBadge';
import { MetricCard } from '../components/MetricCard';
import { Button } from '../components/Button';
import { InlineError } from '../components/InlineError';
import { CancelInvestmentModal } from '../components/CancelInvestmentModal';
import { useAsync } from '../hooks/useAsync';
import { api, ApiError } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/format';

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-24 animate-pulse rounded-card border border-border bg-surface" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-card border border-border bg-surface" />
        ))}
      </div>
    </div>
  );
}

export function InvestmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: investment, isLoading, error, refetch } = useAsync(() => api.getInvestmentDetail(id));

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    setCancelError(null);
    try {
      await api.cancelInvestment(id);
      setIsCancelOpen(false);
      refetch();
    } catch (err) {
      setCancelError(err instanceof ApiError ? err.message : "Couldn't cancel — try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      <button
        type="button"
        onClick={() => void navigate('/dashboard')}
        className="flex items-center gap-2 font-sans text-sm font-medium text-muted hover:text-parchment"
      >
        <ArrowLeft size={16} weight="regular" />
        Back to Dashboard
      </button>

      {isLoading && <DetailSkeleton />}
      {error && <InlineError message={error} />}

      {investment && (
        <>
          <div className="flex items-center justify-between rounded-card border border-border bg-surface p-8 shadow-panel">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-parchment">
                  {formatCurrency(investment.amount)}
                </h1>
                <StatusBadge variant={investment.status.toLowerCase()} />
              </div>
              <p className="mt-1 font-mono text-sm text-muted">
                {investment.planSnapshot.dailyROIPercent}%/day · {investment.planSnapshot.durationDays} days
              </p>
            </div>
            {investment.status === 'Active' && (
              <Button variant="secondary" onClick={() => setIsCancelOpen(true)}>
                Cancel Investment
              </Button>
            )}
          </div>

          {cancelError && <InlineError message={cancelError} />}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <MetricCard label="Amount Invested" value={formatCurrency(investment.amount)} />
            <MetricCard label="ROI Accrued to Date" value={formatCurrency(investment.roiAccruedToDate)} />
            <MetricCard label="Days Remaining" value={String(investment.daysRemaining)} />
          </div>

          <div className="rounded-card border border-border bg-surface p-8">
            <h2 className="font-display text-lg font-semibold tracking-tight text-parchment">Details</h2>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="font-sans text-xs text-muted">Start Date</dt>
                <dd className="mt-1 font-sans text-sm text-parchment">{formatDate(investment.startDate)}</dd>
              </div>
              <div>
                <dt className="font-sans text-xs text-muted">End Date</dt>
                <dd className="mt-1 font-sans text-sm text-parchment">{formatDate(investment.endDate)}</dd>
              </div>
              <div>
                <dt className="font-sans text-xs text-muted">Last ROI Processed</dt>
                <dd className="mt-1 font-sans text-sm text-parchment">
                  {investment.lastROIProcessedDate ? formatDate(investment.lastROIProcessedDate) : 'Not yet processed'}
                </dd>
              </div>
              <div>
                <dt className="font-sans text-xs text-muted">Daily ROI Rate</dt>
                <dd className="mt-1 font-mono text-sm text-parchment">
                  {investment.planSnapshot.dailyROIPercent}%
                </dd>
              </div>
            </dl>
          </div>

          <CancelInvestmentModal
            isOpen={isCancelOpen}
            isCancelling={isCancelling}
            onCancel={() => setIsCancelOpen(false)}
            onConfirm={() => void handleConfirmCancel()}
          />
        </>
      )}

      {!isLoading && !error && !investment && <InlineError message="Investment not found." />}
    </div>
  );
}
