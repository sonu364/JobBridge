import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { authApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { ErrorBanner, LogoMark } from '../../components/ui';

export function ForgotPasswordPage() {
  const toast = useToast();
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [tokenPreview, setTokenPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email);
      toast.success(res.message);
      if (res.tokenPreview) {
        setTokenPreview(res.tokenPreview);
        setToken(res.tokenPreview);
      }
      setStep('reset');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.resetPassword({ token, newPassword });
      toast.success(res.message);
      setStep('done');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-7">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3"><LogoMark /></div>
          <h1 className="text-xl font-bold text-slate-900">Reset your password</h1>
          <p className="mt-1 text-sm text-slate-500">
            {step === 'request' && 'Enter your email address to generate a password reset token.'}
            {step === 'reset' && 'Enter the reset token and choose a new password.'}
            {step === 'done' && 'Your password has been updated.'}
          </p>
        </div>

        {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="fp-email">
                Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              <KeyRound className="h-4 w-4" />
              {loading ? 'Generating...' : 'Send Reset Token'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            {tokenPreview && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs text-blue-800">
                <span className="font-semibold">Local Demo Mode:</span> Since no paid SMTP server is configured, your token is pre-filled below.
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="fp-token">Reset Token</label>
              <input id="fp-token" required value={token} onChange={(e) => setToken(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="fp-newpw">New Password</label>
              <input id="fp-newpw" type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" placeholder="At least 8 characters" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center py-4 space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <p className="text-sm text-slate-600">You can now sign in using your new password.</p>
            <Link to="/login" className="btn-primary w-full">Go to Sign In</Link>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link to="/login" className="font-medium text-blue-600 hover:underline">← Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
