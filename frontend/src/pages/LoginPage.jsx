import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { InlineError } from '../components/InlineError';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../lib/api';

function BrandMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="12" cy="16" r="7" fill="none" stroke="#CB9A44" strokeWidth="2.5" />
      <circle cx="20" cy="16" r="7" fill="none" stroke="#6FCF9E" strokeWidth="2.5" />
    </svg>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      void navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't log in — check your connection and retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-8 shadow-panel">
        <div className="mb-6 flex items-center gap-2">
          <BrandMark />
          <span className="font-display text-lg font-semibold tracking-tight text-parchment">
            Nexachain
          </span>
        </div>
        <h1 className="font-display text-xl font-semibold tracking-tight text-parchment">
          Welcome back
        </h1>
        <p className="mt-1 font-sans text-sm text-muted">Log in to check your investments.</p>

        {location.state?.registered && (
          <div className="mt-4">
            <p className="rounded-control bg-mint/10 px-4 py-3 font-sans text-sm text-mint">
              Account created — log in to continue.
            </p>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 flex flex-col gap-4">
          {error && <InlineError message={error} />}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" variant="primary" isLoading={isSubmitting} className="mt-2">
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center font-sans text-sm text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-gold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
