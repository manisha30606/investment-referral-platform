import { useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { CopyButton } from '../components/CopyButton';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { InlineError } from '../components/InlineError';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { SessionListItem } from '../components/SessionListItem';
import { RevokeSessionModal } from '../components/RevokeSessionModal';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../contexts/AuthContext';
import { api, ApiError } from '../lib/api';
import { formatMonthYear } from '../lib/format';

function ProfileHeaderSkeleton() {
  return (
    <div className="animate-pulse rounded-card border border-border bg-surface p-8">
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-border" />
        <div className="flex flex-col gap-2">
          <div className="h-6 w-40 rounded bg-border" />
          <div className="h-4 w-28 rounded bg-border" />
        </div>
      </div>
      <div className="mt-6 h-14 rounded-control bg-border" />
    </div>
  );
}

function sortSessions(sessions) {
  return [...sessions].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent));
}

function SessionsCard() {
  const { data: sessions, isLoading, error, refetch } = useAsync(() => api.listSessions());
  const [pendingRevoke, setPendingRevoke] = useState(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState(null);

  const handleConfirmRevoke = async () => {
    if (!pendingRevoke) return;
    setIsRevoking(true);
    setRevokeError(null);
    try {
      await api.revokeSession(pendingRevoke.id);
      setPendingRevoke(null);
      refetch();
    } catch (err) {
      setRevokeError(
        err instanceof ApiError ? err.message : "Couldn't revoke session — try again.",
      );
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <div className="rounded-card border border-border bg-surface p-8">
      <h2 className="font-display text-lg font-semibold tracking-tight text-parchment">
        Active Sessions
      </h2>
      <div className="mt-4 flex flex-col gap-3">
        {isLoading &&
          [0, 1].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-control bg-border" />
          ))}
        {error && <InlineError message={error} />}
        {revokeError && <InlineError message={revokeError} />}
        {!isLoading && !error && sessions?.length === 0 && (
          <p className="font-sans text-sm text-muted">No active sessions.</p>
        )}
        {!isLoading &&
          !error &&
          sortSessions(sessions ?? []).map((session) => (
            <SessionListItem
              key={session.id}
              deviceName={session.deviceName}
              browser={session.browser}
              lastActiveAt={session.lastUsedAt}
              isCurrentDevice={session.isCurrent}
              onRevoke={() => setPendingRevoke(session)}
            />
          ))}
      </div>
      <RevokeSessionModal
        isOpen={pendingRevoke !== null}
        deviceName={pendingRevoke?.deviceName ?? null}
        isRevoking={isRevoking}
        onCancel={() => setPendingRevoke(null)}
        onConfirm={() => void handleConfirmRevoke()}
      />
    </div>
  );
}

export function ProfilePage() {
  const { updateProfileFields } = useAuth();
  const { data: profile, isLoading, error, refetch } = useAsync(() => api.getProfile());

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitError, setSubmitError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setMobile(profile.mobile);
    }
  }, [profile]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!profile) return;
    setSubmitError(null);
    setSaved(false);

    const updates = {};
    if (name !== profile.name) updates.name = name;
    if (mobile !== profile.mobile) updates.mobile = mobile;
    if (Object.keys(updates).length === 0) return;

    setIsSubmitting(true);
    try {
      await api.updateProfile(updates);

      if (updates.name) updateProfileFields({ name: updates.name });
      refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Couldn't save changes — try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <ProfileHeaderSkeleton />;
  if (error || !profile) return <InlineError message={error ?? "Couldn't load your profile."} />;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="rounded-card border border-border bg-surface p-8 shadow-panel">
        <div className="flex items-center gap-4">
          <Avatar name={profile.name} size="lg" />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-parchment">
                {profile.name}
              </h1>
              <StatusBadge variant={profile.accountStatus.toLowerCase()} />
            </div>
            <p className="mt-1 font-sans text-sm text-muted">
              Member since {formatMonthYear(profile.createdAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-control border border-gold/25 bg-gold/5 px-4 py-3">
          <div>
            <p className="font-sans text-xs text-muted">Referral Code</p>
            <p className="font-mono text-lg text-gold">{profile.referralCode}</p>
          </div>
          <CopyButton value={profile.referralCode} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <div className="rounded-card border border-border bg-surface p-8">
            <h2 className="font-display text-lg font-semibold tracking-tight text-parchment">
              Edit Profile
            </h2>
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 flex flex-col gap-4">
              {submitError && <InlineError message={submitError} />}
              <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input
                label="Mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
              <Input
                label="Email"
                value={profile.email}
                disabled
                helperText="Email can't be changed."
              />
              <div className="flex items-center gap-3">
                <Button type="submit" variant="primary" isLoading={isSubmitting}>
                  Save changes
                </Button>
                {saved && <span className="font-sans text-sm font-medium text-mint">Saved</span>}
              </div>
            </form>
          </div>

          <div className="rounded-card border border-border bg-surface p-8">
            <h2 className="font-display text-lg font-semibold tracking-tight text-parchment">
              Change Password
            </h2>
            <div className="mt-4">
              <ChangePasswordForm />
            </div>
          </div>
        </div>

        <SessionsCard />
      </div>
    </div>
  );
}
