import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App, { APP_ROUTES } from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { setStorageItem } from './utils/storage';

function renderApp(initialPath = '/', { authenticated = true } = {}) {
  if (authenticated) {
    setStorageItem('auth_session', {
      name: 'Priya Nair',
      email: 'priya@acme.dev',
      initials: 'PN',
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

describe('App routing, shell isolation, and NotFound', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('uses guide phase numbering from Phase 3 through Phase 11', () => {
    const phasesByPath = Object.fromEntries(APP_ROUTES.map((r) => [r.path, r.phase]));
    expect(phasesByPath['/login']).toBe('Phase 3');
    expect(phasesByPath['/signup']).toBe('Phase 3');
    expect(phasesByPath['/']).toBe('Phase 4');
    expect(phasesByPath['/repositories']).toBe('Phase 5');
    expect(phasesByPath['/repositories/:id']).toBe('Phase 5');
    expect(phasesByPath['/code-analyzer']).toBe('Phase 6');
    expect(phasesByPath['/security-center']).toBe('Phase 7');
    expect(phasesByPath['/ai-assistant']).toBe('Phase 8');
    expect(phasesByPath['/documentation']).toBe('Phase 9');
    expect(phasesByPath['/devops-center']).toBe('Phase 10');
    expect(phasesByPath['/settings']).toBe('Phase 11');
  });

  it('navigates inside DashboardLayout and updates Navbar title, badge, and document.title', async () => {
    renderApp('/');
    await screen.findByRole('button', { name: /Notifications \(/i }, { timeout: 3000 });
    await screen.findByText('Total Repositories', {}, { timeout: 3000 });

    expect(screen.getByRole('complementary', { name: 'Workspace sidebar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
    expect(document.title).toBe('Dashboard — DevFlow AI');

    fireEvent.click(screen.getAllByRole('link', { name: /Code Analyzer/i })[0]);
    await screen.findByLabelText(/Sample File/i);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code Analyzer');
    expect(document.title).toBe('Code Analyzer — DevFlow AI');

    fireEvent.click(screen.getAllByRole('link', { name: /Security Center/i })[0]);
    await screen.findByText('Critical Vulnerabilities');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Security Overview');

    fireEvent.click(screen.getAllByRole('link', { name: /AI Assistant/i })[0]);
    await screen.findByRole('button', { name: /New Chat/i });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Developer Assistant');

    fireEvent.click(screen.getAllByRole('link', { name: /Documentation/i })[0]);
    await screen.findByLabelText(/Documentation Type/i);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Documentation Studio');

    fireEvent.click(screen.getAllByRole('link', { name: /DevOps Center/i })[0]);
    await screen.findByText('Total Pipeline Runs');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('DevOps Automation Center');

    fireEvent.click(screen.getAllByRole('link', { name: /Settings/i })[0]);
    await screen.findByText('Profile Settings');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Settings');
  });

  it('keeps Login and Signup outside DashboardLayout when unauthenticated', async () => {
    renderApp('/login', { authenticated: false });
    expect(screen.queryByRole('complementary', { name: 'Workspace sidebar' })).not.toBeInTheDocument();
    await screen.findByRole('heading', { level: 1, name: /Welcome back/i });
    expect(document.title).toBe('Login — DevFlow AI');
  });

  it('renders NotFound page on unknown routes', async () => {
    renderApp('/does-not-exist');
    await screen.findByRole('heading', { level: 1, name: /Page not found/i });
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});
