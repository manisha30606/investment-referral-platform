import { useState } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { InlineError } from './InlineError';
import { api, ApiError } from '../lib/api';

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitError, setSubmitError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError(null);
    setSaved(false);
    setIsSubmitting(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Couldn't change password — try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
      {submitError && <InlineError message={submitError} />}
      <Input
        label="Current password"
        type="password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        required
      />
      <Input
        label="New password"
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        minLength={8}
        required
        helperText="At least 8 characters. This signs out every other device."
      />
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          Change password
        </Button>
        {saved && <span className="font-sans text-sm font-medium text-mint">Password changed</span>}
      </div>
    </form>
  );
}
