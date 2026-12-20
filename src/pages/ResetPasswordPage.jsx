import { useState } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { updateUserPassword } from '../services/supabaseService';

export function ResetPasswordPage({
  recoveryError = '',
  hasRecoverySession = false,
  onSuccess,
  onRequestNewReset,
  onNavigate,
}) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isInvalidOrExpired = Boolean(recoveryError) || !hasRecoverySession;

  const validateForm = () => {
    if (!newPassword) {
      return 'Please enter a new password.';
    }
    if (newPassword.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (!confirmPassword) {
      return 'Please confirm your new password.';
    }
    if (newPassword !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || success || isInvalidOrExpired) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setLoading(true);

    try {
      await updateUserPassword(newPassword);
      setSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
      // Brief pause so the user clearly sees the success confirmation before redirecting to login
      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to update your password. Please try again.';
      const lower = message.toLowerCase();
      if (lower.includes('expired') || lower.includes('invalid') || lower.includes('session')) {
        setError(
          'This password reset link is invalid, expired, or has already been used. Please request a new reset email.'
        );
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-between mb-6">
          <BrandLogo onClick={() => onNavigate('landing')} />
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </button>
        </div>

        <Card padding="p-6 sm:p-8">
          <div className="mb-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Set a new password
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {isInvalidOrExpired
                ? 'Your recovery link could not be verified.'
                : 'Choose a strong password for your ResumeIQ account.'}
            </p>
          </div>

          {success ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-800 flex items-start gap-2.5"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Your password has been updated successfully! Redirecting you to the sign-in
                  page...
                </span>
              </div>
              <Button size="lg" className="w-full" onClick={() => onSuccess?.()}>
                Go to Sign In
              </Button>
            </div>
          ) : isInvalidOrExpired ? (
            <div className="space-y-5">
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700 flex items-start gap-2.5"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {recoveryError ||
                    'This password reset link is invalid, expired, or has already been used. Please request a new reset email to continue.'}
                </span>
              </div>

              <div className="space-y-2.5">
                <Button size="lg" className="w-full" onClick={onRequestNewReset}>
                  Request Another Reset Email
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  onClick={() => onNavigate('login')}
                >
                  Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-start gap-2.5"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    New Password
                  </label>
                  <div className="mt-1.5 relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      disabled={loading}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-10 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-new-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Confirm New Password
                  </label>
                  <div className="mt-1.5 relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="confirm-new-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      disabled={loading}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your new password"
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-10 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  Use at least 6 characters. Both passwords must match.
                </p>

                <Button type="submit" size="lg" className="w-full mt-2" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
                Link not working?{' '}
                <button
                  type="button"
                  onClick={onRequestNewReset}
                  className="font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  Request a new reset email
                </button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
