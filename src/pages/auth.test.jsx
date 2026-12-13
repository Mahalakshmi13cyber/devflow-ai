import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { STORAGE_PREFIX, setStorageItem } from '../utils/storage';

function renderWithAuth(initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider simulatedDelayMs={0}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 3 simulated authentication', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('validates login fields inline, shows Demo mode note, and opens Forgot password modal', async () => {
    renderWithAuth('/login');

    await screen.findByRole('heading', { level: 1, name: /Welcome back/i });
    expect(screen.getByText(/Demo mode/i)).toBeInTheDocument();
    expect(screen.getByText(/no real GitHub login occurs/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Log in to DevFlow AI/i }));
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/Password must be at least 6 characters/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Forgot password\?/i }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Reset Password (Demo Mode)');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('redirects protected route to /login, never stores password, and returns to intended route', async () => {
    renderWithAuth('/code-analyzer');

    await screen.findByRole('heading', { level: 1, name: /Welcome back/i });

    fireEvent.change(screen.getByLabelText(/^Email$/i), {
      target: { value: 'maya.lin@devflow.ai' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'super-secret-pass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Log in to DevFlow AI/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code Analyzer');
    });

    await screen.findByRole('button', { name: /Notifications \(/i });
    await screen.findByLabelText(/Sample File/i);

    // Logged-in user appears in both Sidebar and Navbar
    expect(screen.getAllByText('Maya Lin').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('maya.lin@devflow.ai')).toBeInTheDocument();

    // Password is never stored in LocalStorage or sessionStorage
    const rawLocal = window.localStorage.getItem(`${STORAGE_PREFIX}auth_session`);
    expect(rawLocal).toBeTruthy();
    expect(rawLocal).not.toContain('super-secret-pass');
    expect(JSON.parse(rawLocal)).toMatchObject({
      name: 'Maya Lin',
      email: 'maya.lin@devflow.ai',
      demoSession: true,
    });
    expect(window.sessionStorage.getItem(`${STORAGE_PREFIX}auth_session`)).toBeNull();
  });

  it('uses sessionStorage when Remember me is unchecked and redirects logged-in users from /login to /', async () => {
    renderWithAuth('/login');

    const rememberCheckbox = screen.getByRole('checkbox', { name: /Remember me/i });
    fireEvent.click(rememberCheckbox);

    fireEvent.change(screen.getByLabelText(/^Email$/i), {
      target: { value: 'sam.chen@acme.io' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'another-pass-123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Log in to DevFlow AI/i }));

    await screen.findByRole('heading', { level: 1, name: /Dashboard/i }, { timeout: 3000 });
    await screen.findByRole('button', { name: /Notifications \(/i }, { timeout: 3000 });
    await screen.findByText('Total Repositories', {}, { timeout: 3000 });

    expect(window.localStorage.getItem(`${STORAGE_PREFIX}auth_session`)).toBeNull();
    const rawSession = window.sessionStorage.getItem(`${STORAGE_PREFIX}auth_session`);
    expect(rawSession).toBeTruthy();
    expect(rawSession).not.toContain('another-pass-123');
    expect(JSON.parse(rawSession).email).toBe('sam.chen@acme.io');
  });

  it('validates Signup form, submits, and redirects already-logged-in users opening /login', async () => {
    renderWithAuth('/signup');

    await screen.findByRole('heading', { level: 1, name: /Create your workspace/i });
    fireEvent.click(screen.getByRole('button', { name: /Create account/i }));
    expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid work email/i)).toBeInTheDocument();
    expect(screen.getByText(/Password must be at least 8 characters/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Rohan Das' } });
    fireEvent.change(screen.getByLabelText(/Work email/i), { target: { value: 'rohan@dev.io' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create account/i }));

    await screen.findByRole('heading', { level: 1, name: /Dashboard/i }, { timeout: 3000 });
    await screen.findByRole('button', { name: /Notifications \(/i }, { timeout: 3000 });
    await screen.findByText('Total Repositories', {}, { timeout: 3000 });
    expect(screen.getAllByText('Rohan Das').length).toBeGreaterThanOrEqual(2);
  });

  it('redirects already-authenticated user away from /login to Dashboard', async () => {
    setStorageItem('auth_session', {
      name: 'Existing User',
      email: 'existing@devflow.ai',
      initials: 'EU',
      demoSession: true,
    });

    renderWithAuth('/login');
    await screen.findByRole('button', { name: /Notifications \(/i }, { timeout: 3000 });
    await screen.findByText('Total Repositories', {}, { timeout: 3000 });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
  });
});
