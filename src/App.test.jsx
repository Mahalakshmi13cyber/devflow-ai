import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App, { APP_ROUTES } from './App';

describe('App route navigation and phase badges', () => {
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

  it('navigates between placeholder routes and updates heading, badge, and document.title', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
    expect(document.title).toBe('Dashboard — DevFlow AI');

    fireEvent.click(screen.getByRole('link', { name: /Code Analyzer/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code Analyzer');
    expect(document.title).toBe('Code Analyzer — DevFlow AI');
    expect(screen.getByText('Placeholder · Phase 6')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Settings/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Settings');
    expect(document.title).toBe('Settings — DevFlow AI');
    expect(screen.getByText('Placeholder · Phase 11')).toBeInTheDocument();
  });
});
