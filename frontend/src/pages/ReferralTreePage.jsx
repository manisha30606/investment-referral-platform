import { useMemo, useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { InlineError } from '../components/InlineError';
import { EmptyState } from '../components/EmptyState';
import { ReferralTreeNode } from '../components/ReferralTreeNode';
import { useAsync } from '../hooks/useAsync';
import { api } from '../lib/api';

function filterTree(node, query) {
  const matchesSelf = node.name.toLowerCase().includes(query);
  const children = node.children.map((child) => filterTree(child, query)).filter(Boolean);

  if (matchesSelf || children.length > 0) {
    return { ...node, children };
  }
  return null;
}

function TreeSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-5 animate-pulse rounded bg-border"
          style={{ width: `${70 - i * 15}%` }}
        />
      ))}
    </div>
  );
}

export function ReferralTreePage() {
  const [query, setQuery] = useState('');
  const { data: tree, isLoading, error, refetch } = useAsync(() => api.getReferralTree());

  const filtered = useMemo(() => {
    if (!tree) return null;
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return tree;
    return filterTree(tree, trimmed);
  }, [tree, query]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-parchment">
          Referral Tree
        </h1>
        <p className="mt-1 font-sans text-sm text-muted">
          Your full downline, nested by who referred whom.
        </p>
      </div>

      <div className="relative max-w-sm">
        <MagnifyingGlass
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="text"
          aria-label="Search referrals by name"
          placeholder="Search by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-control border border-border bg-canvas py-2 pl-9 pr-3 font-sans text-sm text-parchment placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
        />
      </div>

      <div className="rounded-card border border-border bg-surface p-6">
        {isLoading ? (
          <TreeSkeleton />
        ) : error ? (
          <InlineError message={error} />
        ) : !filtered ? (
          <EmptyState
            title="No matches"
            description={`Nobody in your network matches "${query}".`}
          />
        ) : tree && tree.children.length === 0 ? (
          <EmptyState
            title="No referrals yet"
            description="Share your referral code to start building your network."
          />
        ) : (
          <ReferralTreeNode
            name={filtered.name}
            level={filtered.level}
            isRoot
            children={filtered.children}
          />
        )}
      </div>
      {!isLoading && error && (
        <button
          type="button"
          onClick={refetch}
          className="self-start font-sans text-sm font-medium text-gold hover:underline"
        >
          Retry
        </button>
      )}
    </div>
  );
}
