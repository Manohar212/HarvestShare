import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, LayoutGrid, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

const DEMO_ACCOUNTS = [
  {
    role: 'Donor',
    email: 'donor@demo.com',
    password: 'donor123',
    hint: 'Restaurants, Hotels & Events',
  },
  {
    role: 'Admin',
    email: 'admin@demo.com',
    password: 'admin123',
    hint: 'Approvals & Location Review',
  },
  {
    role: 'Recipient',
    email: 'recipient@demo.com',
    password: 'recipient123',
    hint: 'NGOs, Charities & Individuals',
  },
];

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    try {
      const signedInUser = login(email, password);
      showToast(`Welcome back, ${signedInUser.name}`);
      navigate(`/${signedInUser.role}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    }
  };

  const applyDemoCredentials = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="bg-pastel-aura flex min-h-screen flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric text-white shadow-soft">
            <LayoutGrid strokeWidth={2} className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-ink">
            HarvestShare
          </span>
        </Link>

        <div className="card-surface p-7 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-ink">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Enter your credentials or select a demonstration account below.
          </p>

          {error && (
            <div className="mt-4 rounded-2xl bg-errorBg px-4 py-3 text-sm font-medium text-[#7f211c]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-ink">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  strokeWidth={1.75}
                  className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted"
                />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.org"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  strokeWidth={1.75}
                  className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted"
                />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3">
              Sign In
              <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-border pt-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-electric">
              <KeyRound strokeWidth={1.75} className="h-3.5 w-3.5" />
              Demo Login Credentials
            </div>
            <p className="mt-1 text-[11px] text-muted">
              Frontend demonstration authentication only — not production security.
            </p>
            <div className="mt-3 grid gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => applyDemoCredentials(account)}
                  className="flex items-center justify-between rounded-2xl border border-border bg-ivory/75 px-4 py-2.5 text-left transition-colors hover:border-electric/40 hover:bg-white"
                >
                  <div>
                    <p className="text-xs font-bold text-ink">{account.role}</p>
                    <p className="text-[11px] text-muted">{account.hint}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-electric">{account.email}</p>
                    <p className="text-[11px] text-muted">{account.password}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            New organization or donor?{' '}
            <Link to="/register" className="font-semibold text-electric hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
