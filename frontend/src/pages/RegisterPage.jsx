import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { InlineError } from '../components/InlineError';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../lib/api';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') ?? '');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register({
        name,
        email,
        mobile,
        password,
        ...(referralCode.trim() ? { referralCode: referralCode.trim() } : {}),
      });
      void navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't register — check your connection and retry.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-8 shadow-panel">
        <h1 className="font-display text-xl font-semibold tracking-tight text-parchment">
          Create your account
        </h1>
        <p className="mt-1 font-sans text-sm text-muted">
          Start investing and building your referral network.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 flex flex-col gap-4">
          {error && <InlineError message={error} />}
          <Input label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Mobile"
            type="tel"
            required
            placeholder="9876543210"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            helperText="At least 8 characters."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Referral code"
            helperText="Optional — if someone referred you."
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
          />
          <Button type="submit" variant="primary" isLoading={isSubmitting} className="mt-2">
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center font-sans text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-gold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
