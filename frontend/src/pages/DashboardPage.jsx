import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { DataTable } from '../components/DataTable';
import { InvestModal } from '../components/InvestModal';
import { EarningsChart } from '../components/EarningsChart';
import { useAsync } from '../hooks/useAsync';
import { api } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/format';

const TABS = [
  { key: 'investments', label: 'Investment History' },
  { key: 'roi', label: 'ROI History' },
  { key: 'referrals', label: 'Referral Income' },
];

const INVESTMENT_COLUMNS = [
  { key: 'amount', header: 'Amount', numeric: true, render: (r) => formatCurrency(r.amount) },
  {
    key: 'dailyROI',
    header: 'Daily ROI',
    numeric: true,
    render: (r) => `${r.planSnapshot.dailyROIPercent}%`,
  },
  { key: 'startDate', header: 'Started', render: (r) => formatDate(r.startDate) },
  {
    key: 'status',
    header: 'Status',
    render: (r) => <StatusBadge variant={r.status.toLowerCase()} />,
  },
];

const ROI_COLUMNS = [
  { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
  { key: 'amount', header: 'Amount', numeric: true, render: (r) => formatCurrency(r.amount) },
];

const REFERRAL_COLUMNS = [
  { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
  { key: 'level', header: 'Level', render: (r) => `L${r.level}` },
  { key: 'amount', header: 'Amount', numeric: true, render: (r) => formatCurrency(r.amount) },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const [isInvestOpen, setIsInvestOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('investments');

  const summary = useAsync(() => api.getDashboardSummary());
  const investments = useAsync(() => api.listInvestments(1, 10));
  const roiHistory = useAsync(() => api.listROIHistory(1, 30));
  const referralIncome = useAsync(() => api.listReferralIncomeHistory(1, 30));

  const handleInvested = () => {
    summary.refetch();
    investments.refetch();
  };

  const dailyRoiRunRate = useMemo(() => {
    const items = investments.data?.items ?? [];
    return items
      .filter((inv) => inv.status === 'Active')
      .reduce((sum, inv) => sum + (inv.amount * inv.planSnapshot.dailyROIPercent) / 100, 0);
  }, [investments.data]);

  return (
    <div className="flex flex-col gap-8 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-parchment">
            Dashboard
          </h1>
          <p className="mt-1 font-sans text-sm text-muted">
            Your investments, ROI, and referral income at a glance.
          </p>
        </div>
        <Button variant="primary" onClick={() => setIsInvestOpen(true)}>
          New Investment
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        <MetricCard
          label="Wallet Balance"
          size="hero"
          isLoading={summary.isLoading}
          error={summary.error ?? undefined}
          onRetry={summary.refetch}
          value={summary.data ? formatCurrency(summary.data.walletBalance) : undefined}
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <MetricCard
            label="Total Investment"
            isLoading={summary.isLoading}
            error={summary.error ?? undefined}
            onRetry={summary.refetch}
            value={summary.data ? formatCurrency(summary.data.totalInvestment) : undefined}
          />
          <MetricCard
            label="Daily ROI"
            isLoading={investments.isLoading}
            error={investments.error ?? undefined}
            onRetry={investments.refetch}
            value={investments.data ? formatCurrency(dailyRoiRunRate) : undefined}
          />
          <MetricCard
            label="Total Level Income"
            isLoading={summary.isLoading}
            error={summary.error ?? undefined}
            onRetry={summary.refetch}
            value={summary.data ? formatCurrency(summary.data.totalLevelIncomeEarned) : undefined}
          />
        </div>
      </div>

      <EarningsChart
        roiRows={roiHistory.data?.items ?? []}
        referralRows={referralIncome.data?.items ?? []}
      />

      <div className="flex flex-col gap-4">
        <div className="flex gap-1 border-b border-border">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 px-4 py-2 font-sans text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-gold text-parchment'
                  : 'border-transparent text-muted hover:text-parchment'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'investments' && (
          <DataTable
            columns={INVESTMENT_COLUMNS}
            data={investments.data?.items ?? []}
            keyExtractor={(r) => r._id}
            onRowClick={(r) => {
              void navigate(`/investments/${r._id}`);
            }}
            isLoading={investments.isLoading}
            error={investments.error ?? undefined}
            emptyState={{
              title: 'No investments yet',
              description: 'Start your first plan to see ROI accrue here.',
              action: (
                <Button variant="primary" onClick={() => setIsInvestOpen(true)}>
                  New Investment
                </Button>
              ),
            }}
          />
        )}

        {activeTab === 'roi' && (
          <DataTable
            columns={ROI_COLUMNS}
            data={roiHistory.data?.items ?? []}
            keyExtractor={(r) => r._id}
            isLoading={roiHistory.isLoading}
            error={roiHistory.error ?? undefined}
            emptyState={{
              title: 'No ROI credited yet',
              description: 'Once your investment is active, daily ROI shows up here.',
            }}
          />
        )}

        {activeTab === 'referrals' && (
          <DataTable
            columns={REFERRAL_COLUMNS}
            data={referralIncome.data?.items ?? []}
            keyExtractor={(r) => r._id}
            isLoading={referralIncome.isLoading}
            error={referralIncome.error ?? undefined}
            emptyState={{
              title: 'No referral income yet',
              description: "Income from your network's ROI shows up here.",
            }}
          />
        )}
      </div>

      <InvestModal
        isOpen={isInvestOpen}
        onClose={() => setIsInvestOpen(false)}
        onInvested={handleInvested}
      />
    </div>
  );
}
