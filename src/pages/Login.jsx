import { useEffect, useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import AuthSplitLayout from '../components/auth/AuthSplitLayout';
import { Button, GitHubIcon, Modal } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function getRedirectTarget(location) {
  const from = location.state?.from;
  if (!from) return '/';
  if (typeof from === 'string') return from;
  return `${from.pathname || '/'}${from.search || ''}${from.hash || ''}`;
}

/**
 * Simulated login page (outside DashboardLayout).
 */
export default function Login() {
  const { isAuthenticated, loading, login, loginWithGitHub } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');

  const emailId = useId();
  const passwordId = useId();
  const rememberId = useId();
  const resetEmailId = useId();

  useEffect(() => {
    document.title = 'Login — DevFlow AI';
  }, []);

  const targetPath = getRedirectTarget(location);

  if (isAuthenticated) {
    return <Navigate to={targetPath} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const session = await login({ email: trimmedEmail, rememberMe });
    showToast({
      title: `Signed in as ${session.name}`,
      message: 'Demo mode session active.',
      variant: 'success',
    });
    navigate(targetPath, { replace: true });
  }

  async function handleGitHubLogin() {
    const session = await loginWithGitHub({ rememberMe });
    showToast({
      title: `Simulated GitHub demo sign-in`,
      message: `Signed in as ${session.name} (demo mode — no real GitHub OAuth).`,
      variant: 'info',
    });
    navigate(targetPath, { replace: true });
  }

  function handleResetSubmit(event) {
    event.preventDefault();
    const trimmed = resetEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setResetError('Enter a valid email address for the simulated reset.');
      return;
    }
    setResetError('');
    setForgotOpen(false);
    setResetEmail('');
    showToast({
      title: 'Simulated reset link prepared',
      message: `Demo mode: no real email was sent to ${trimmed}.`,
      variant: 'info',
    });
  }

  return (
    <AuthSplitLayout>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">Welcome back</h1>
        <p className="text-sm text-[var(--df-text-muted)]">
          Sign in to inspect your repositories, AI reviews, and security posture.
        </p>
      </div>

      <Button
        variant="secondary"
        className="w-full"
        onClick={handleGitHubLogin}
        loading={loading}
      >
        <GitHubIcon className="h-4 w-4 shrink-0" />
        <span>Continue with GitHub (Demo)</span>
      </Button>
      <p className="-mt-3 text-[11px] text-[var(--df-text-muted)] text-center">
        Simulated demo sign-in only — no real GitHub login occurs.
      </p>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--df-border)]" />
        <span className="text-xs text-[var(--df-text-muted)]">or continue with email</span>
        <div className="h-px flex-1 bg-[var(--df-border)]" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className="text-xs font-semibold text-[var(--df-text)]">
            Email
          </label>
          <div className="relative flex items-center">
            <Mail
              className="h-4 w-4 text-[var(--df-text-muted)] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.dev"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-err` : undefined}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
            />
          </div>
          {errors.email ? (
            <p id={`${emailId}-err`} role="alert" className="text-xs font-medium text-accent">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={passwordId} className="text-xs font-semibold text-[var(--df-text)]">
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setResetEmail(email);
                setResetError('');
                setForgotOpen(true);
              }}
              className="text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative flex items-center">
            <Lock
              className="h-4 w-4 text-[var(--df-text-muted)] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={passwordId}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter any 6+ chars (demo)"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? `${passwordId}-err` : undefined}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
            />
          </div>
          {errors.password ? (
            <p id={`${passwordId}-err`} role="alert" className="text-xs font-medium text-accent">
              {errors.password}
            </p>
          ) : null}
        </div>

        <label htmlFor={rememberId} className="inline-flex items-center gap-2 cursor-pointer">
          <input
            id={rememberId}
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded-sm border-[var(--df-border)] accent-primary"
          />
          <span className="text-xs text-[var(--df-text-muted)]">
            Remember me (saves demo session name &amp; email in LocalStorage)
          </span>
        </label>

        <Button type="submit" variant="primary" className="w-full mt-1" loading={loading}>
          <span>{loading ? 'Signing in...' : 'Log in to DevFlow AI'}</span>
          {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
        </Button>
      </form>

      <p className="text-xs text-[var(--df-text-muted)] text-center">
        New to DevFlow AI?{' '}
        <Link to="/signup" className="font-semibold text-accent hover:underline">
          Create an account
        </Link>
      </p>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password (Demo Mode)"
        description="Simulated password recovery — no real email is sent."
        size="sm"
      >
        <form onSubmit={handleResetSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={resetEmailId} className="text-xs font-semibold text-[var(--df-text)]">
              Account email
            </label>
            <input
              id={resetEmailId}
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@company.dev"
              className="w-full px-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            />
            {resetError ? (
              <p role="alert" className="text-xs font-medium text-accent">
                {resetError}
              </p>
            ) : null}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setForgotOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Simulate Reset Link
            </Button>
          </div>
        </form>
      </Modal>
    </AuthSplitLayout>
  );
}
