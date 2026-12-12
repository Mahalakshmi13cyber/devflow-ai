import { useEffect, useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import AuthSplitLayout from '../components/auth/AuthSplitLayout';
import { Button, GitHubIcon } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

/**
 * Simulated signup page (outside DashboardLayout).
 */
export default function Signup() {
  const { isAuthenticated, loading, signup, loginWithGitHub } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();

  useEffect(() => {
    document.title = 'Signup — DevFlow AI';
  }, []);

  const fromState = location.state?.from;
  const targetPath =
    typeof fromState === 'string'
      ? fromState
      : fromState
        ? `${fromState.pathname || '/'}${fromState.search || ''}${fromState.hash || ''}`
        : '/';

  if (isAuthenticated) {
    return <Navigate to={targetPath} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.name = 'Full name is required (at least 2 characters).';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid work email.';
    }
    if (!password || password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const session = await signup({ name: trimmedName, email: trimmedEmail, rememberMe: true });
    showToast({
      title: `Welcome, ${session.name}`,
      message: 'Demo account created (simulated mode).',
      variant: 'success',
    });
    navigate(targetPath, { replace: true });
  }

  async function handleGitHubSignup() {
    const session = await loginWithGitHub({ rememberMe: true });
    showToast({
      title: 'Simulated GitHub demo sign-in',
      message: `Signed in as ${session.name} (demo mode — no real GitHub OAuth).`,
      variant: 'info',
    });
    navigate(targetPath, { replace: true });
  }

  return (
    <AuthSplitLayout>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
          Create your workspace
        </h1>
        <p className="text-sm text-[var(--df-text-muted)]">
          Start analyzing repositories and automating DevOps pipelines in demo mode.
        </p>
      </div>

      <Button
        variant="secondary"
        className="w-full"
        onClick={handleGitHubSignup}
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
        <span className="text-xs text-[var(--df-text-muted)]">or sign up with email</span>
        <div className="h-px flex-1 bg-[var(--df-border)]" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="text-xs font-semibold text-[var(--df-text)]">
            Full name
          </label>
          <div className="relative flex items-center">
            <User
              className="h-4 w-4 text-[var(--df-text-muted)] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={nameId}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Nair"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${nameId}-err` : undefined}
              className="w-full pl-9 pr-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
            />
          </div>
          {errors.name ? (
            <p id={`${nameId}-err`} role="alert" className="text-xs font-medium text-accent">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className="text-xs font-semibold text-[var(--df-text)]">
            Work email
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
              placeholder="priya@company.dev"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-err` : undefined}
              className="w-full pl-9 pr-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
            />
          </div>
          {errors.email ? (
            <p id={`${emailId}-err`} role="alert" className="text-xs font-medium text-accent">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={passwordId} className="text-xs font-semibold text-[var(--df-text)]">
              Password
            </label>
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
                placeholder="Min. 8 chars"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? `${passwordId}-err` : undefined}
                className="w-full pl-9 pr-3 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
              />
            </div>
            {errors.password ? (
              <p id={`${passwordId}-err`} role="alert" className="text-xs font-medium text-accent">
                {errors.password}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={confirmId} className="text-xs font-semibold text-[var(--df-text)]">
              Confirm password
            </label>
            <div className="relative flex items-center">
              <Lock
                className="h-4 w-4 text-[var(--df-text-muted)] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id={confirmId}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? `${confirmId}-err` : undefined}
                className="w-full pl-9 pr-3 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
              />
            </div>
            {errors.confirmPassword ? (
              <p id={`${confirmId}-err`} role="alert" className="text-xs font-medium text-accent">
                {errors.confirmPassword}
              </p>
            ) : null}
          </div>
        </div>

        <Button type="submit" variant="primary" className="w-full mt-1" loading={loading}>
          <span>{loading ? 'Creating account...' : 'Create account'}</span>
          {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
        </Button>
      </form>

      <p className="text-xs text-[var(--df-text-muted)] text-center">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-accent hover:underline">
          Log in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
