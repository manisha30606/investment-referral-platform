import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';
import { InlineError } from './InlineError';
import { useAsync } from '../hooks/useAsync';
import { api, ApiError } from '../lib/api';
import { cn } from '../lib/cn';

function formatInr(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function InvestModal({ isOpen, onClose, onInvested }) {
  const { data: plans, isLoading, error } = useAsync(() => api.listPlans());
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [amount, setAmount] = useState('');
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedPlan = plans?.find((p) => p._id === selectedPlanId) ?? null;

  const handleClose = () => {
    setSelectedPlanId(null);
    setAmount('');
    setSubmitError(null);
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedPlanId) return;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await api.createInvestment({ planId: selectedPlanId, amount: Number(amount) });
      onInvested();
      handleClose();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Couldn't create investment — try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Investment">
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-control bg-border" />
          ))}
        </div>
      ) : error ? (
        <InlineError message={error} />
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          {submitError && <InlineError message={submitError} />}
          <div className="flex flex-col gap-2">
            <span className="font-sans text-sm font-medium text-parchment">Choose a plan</span>
            <div className="flex flex-col gap-2">
              {plans?.map((plan) => (
                <button
                  key={plan._id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan._id)}
                  className={cn(
                    'rounded-control border px-4 py-3 text-left transition-colors',
                    selectedPlanId === plan._id
                      ? 'border-gold bg-gold/5'
                      : 'border-border hover:bg-raised/60',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-sm font-medium text-parchment">{plan.name}</span>
                    <span className="font-mono text-sm text-mint">{plan.dailyROIPercent}%/day</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {formatInr(plan.minAmount)}–{formatInr(plan.maxAmount)} · {plan.durationDays} days
                  </p>
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Amount (₹)"
            type="number"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            helperText={
              selectedPlan
                ? `Between ${formatInr(selectedPlan.minAmount)} and ${formatInr(selectedPlan.maxAmount)}`
                : 'Pick a plan first'
            }
          />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={handleClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              disabled={!selectedPlanId}
              className="flex-1"
            >
              Invest
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
