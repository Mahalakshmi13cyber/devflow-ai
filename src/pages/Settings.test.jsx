import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { getDashboardOverview } from '../services';
import { setStorageItem } from '../utils/storage';

function renderSettingsApp(initialPath = '/settings') {
  if (!window.localStorage.getItem('devflow:v1:auth_session')) {
    setStorageItem('auth_session', {
      name: 'Arjun Mehta',
      email: 'arjun@devflow.ai',
      initials: 'AM',
      demoSession: true,
      authMethod: 'email',
    });
  }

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

describe('Phase 11 Settings page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.density;
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.density;
  });

  it('updates Sidebar and Navbar immediately when Profile name changes', async () => {
    renderSettingsApp('/settings');
    await screen.findByText('Profile Settings');

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Maya Lin' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Profile/i }));

    await waitFor(() => {
      const sidebar = screen.getByRole('complementary', { name: 'Workspace sidebar' });
      const topbarProfile = screen.getByRole('button', { name: /Open profile menu/i });
      expect(sidebar).toHaveTextContent('Maya Lin');
      expect(topbarProfile).toHaveTextContent('Maya Lin');
    });
  });

  it('switches whole app between Warm Dark and Warm Light themes and persists toggles across refresh', async () => {
    renderSettingsApp('/settings');
    await screen.findByText('Profile Settings');

    fireEvent.click(screen.getByRole('button', { name: /Warm Dark/i }));
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    fireEvent.click(screen.getByLabelText(/Compact mode/i));
    fireEvent.change(screen.getByLabelText(/Sidebar default/i), {
      target: { value: 'collapsed' },
    });
    fireEvent.click(screen.getByLabelText(/Email notifications/i));

    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem('devflow:v1:settings') || '{}');
      expect(document.documentElement.dataset.density).toBe('compact');
      expect(saved.appearance?.theme).toBe('dark');
      expect(saved.appearance?.compactDensity).toBe(true);
      expect(saved.appearance?.sidebarDefault).toBe('collapsed');
      expect(saved.notifications?.emailNotifications).toBe(false);
    });

    // Simulate reload by unmounting and remounting
    cleanup();
    document.documentElement.classList.remove('dark');
    renderSettingsApp('/settings');
    await screen.findByText('Profile Settings');

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.density).toBe('compact');
    expect(screen.getByLabelText(/Compact mode/i)).toBeChecked();
    expect(screen.getByLabelText(/Email notifications/i)).not.toBeChecked();
    expect(screen.getByLabelText(/Sidebar default/i)).toHaveValue('collapsed');

    fireEvent.click(screen.getByRole('button', { name: /Warm Light/i }));
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });

  it('validates Change Password without storing password and confirms GitHub Disconnect/Reconnect', async () => {
    renderSettingsApp('/settings');
    await screen.findByText('Account Security');

    fireEvent.click(screen.getByRole('button', { name: /Change Password/i }));
    fireEvent.change(screen.getByLabelText(/Current password/i), {
      target: { value: 'OldPass123' },
    });
    fireEvent.change(screen.getByLabelText(/^New password$/i), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), {
      target: { value: 'mismatch' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Update Password/i }));
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^New password$/i), {
      target: { value: 'NewSecure#99' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), {
      target: { value: 'NewSecure#99' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Update Password/i }));

    await waitFor(() => {
      expect(screen.queryByLabelText(/^New password$/i)).not.toBeInTheDocument();
    });

    expect(JSON.stringify(window.localStorage)).not.toContain('NewSecure#99');
    expect(JSON.stringify(window.sessionStorage)).not.toContain('NewSecure#99');

    // Disconnect GitHub with confirmation modal, then Reconnect
    fireEvent.click(screen.getByRole('button', { name: /^Disconnect$/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Disconnect GitHub integration?');
    fireEvent.click(within(dialog).getByRole('button', { name: /Disconnect GitHub/i }));

    await screen.findByRole('button', { name: /Reconnect GitHub/i });
    expect(screen.getByText('Disconnected')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reconnect GitHub/i }));
    await screen.findByRole('button', { name: /^Disconnect$/i });
    expect(screen.getByText('Connected')).toBeInTheDocument();
  });

  it('resets demo data back to 12 repos / 38 issues / 5 alerts and signs out to /login', async () => {
    setStorageItem('security_alerts', { 'sec-01': 'Resolved' });
    const modifiedDashboard = await getDashboardOverview(0);
    expect(modifiedDashboard.metrics.securityAlertsCount).toBe(4);

    renderSettingsApp('/settings');
    await screen.findByText('Account Management');

    fireEvent.click(screen.getByRole('button', { name: /Reset demo data/i }));
    const resetDialog = screen.getByRole('dialog');
    expect(resetDialog).toHaveTextContent('Reset all demo data?');
    fireEvent.click(within(resetDialog).getByRole('button', { name: /Confirm Reset/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    const restoredDashboard = await getDashboardOverview(0);
    expect(restoredDashboard.metrics.totalRepositories).toBe(12);
    expect(restoredDashboard.metrics.totalIssues).toBe(38);
    expect(restoredDashboard.metrics.securityAlertsCount).toBe(5);

    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }));
    await screen.findByRole('heading', { level: 1, name: /Welcome back/i });
  });
});
