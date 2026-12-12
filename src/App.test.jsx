import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App, { APP_ROUTES } from './App';
import { ToastProvider } from './context/ToastContext';

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('App routing, shell isolation, and NotFound', () => {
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
    await screen.findByRole('button', { name: /Notifications \(/i });

    expect(screen.getByRole('complementary', { name: 'Workspace sidebar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
    expect(document.title).toBe('Dashboard — DevFlow AI');

    fireEvent.click(screen.getAllByRole('link', { name: /Code Analyzer/i })[0]);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code Analyzer');
    expect(document.title).toBe('Code Analyzer — DevFlow AI');
    expect(screen.getByText('Placeholder · Phase 6')).toBeInTheDocument();
  });

  it('keeps Login and Signup outside DashboardLayout', () => {
    renderApp('/login');
    expect(screen.queryByRole('complementary', { name: 'Workspace sidebar' })).not.toBeInTheDocument();
    expect(document.title).toBe('Login — DevFlow AI');
  });

  it('renders NotFound page on unknown routes', () => {
    renderApp('/does-not-exist');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});
