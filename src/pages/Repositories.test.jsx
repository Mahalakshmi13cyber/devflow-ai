import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import { STORAGE_PREFIX } from '../utils/storage';
import Repositories from './Repositories';
import RepositoryDetails from './RepositoryDetails';

function renderRepos(initialPath = '/repositories') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <Routes>
          <Route path="/repositories" element={<Repositories />} />
          <Route path="/repositories/:id" element={<RepositoryDetails />} />
          <Route path="/code-analyzer" element={<div>Analyzer Target</div>} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Phase 5 Repositories & RepositoryDetails', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('combines search + language + status filters and restores all 12 when cleared', async () => {
    renderRepos();

    await screen.findByText('Showing 12 repositories');

    fireEvent.change(screen.getByLabelText(/Filter by language/i), {
      target: { value: 'Python' },
    });
    await screen.findByText('Showing 3 repositories');

    fireEvent.change(screen.getByLabelText(/Filter by status/i), {
      target: { value: 'Critical' },
    });
    await screen.findByText('Showing 1 repository');
    expect(screen.getByText('billing-service')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Search repositories/i), {
      target: { value: 'nonexistent-xyz' },
    });
    await screen.findByText('No repositories match your filters');

    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    await screen.findByText('Showing 12 repositories');
  });

  it('persists Grid/List view choice in LocalStorage across refreshes', async () => {
    const firstRender = renderRepos();
    await screen.findByText('Showing 12 repositories');

    fireEvent.click(screen.getByRole('button', { name: /List/i }));
    expect(window.localStorage.getItem(`${STORAGE_PREFIX}repos_view`)).toBe('"list"');
    expect(screen.getByRole('button', { name: /List/i })).toHaveAttribute('aria-pressed', 'true');

    firstRender.unmount();

    renderRepos();
    await screen.findByText('Showing 12 repositories');
    expect(screen.getByRole('button', { name: /List/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens simulated Connect GitHub modal and links Analyze Repository to /code-analyzer', async () => {
    renderRepos();
    await screen.findByText('Showing 12 repositories');

    const analyzeLinks = screen.getAllByRole('link', { name: /Analyze Repository/i });
    expect(analyzeLinks[0]).toHaveAttribute('href', '/code-analyzer?repo=devflow-core-api');

    fireEvent.click(screen.getByRole('button', { name: /Connect GitHub/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/simulated demo connection/i);

    fireEvent.change(screen.getByLabelText(/Repository URL or slug/i), {
      target: { value: 'arjun-dev/analytics-worker' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Connect Demo Repository/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await screen.findByText('analytics-worker');
  });

  it('renders all 6 tabs and expandable file tree on /repositories/:id', async () => {
    renderRepos('/repositories/devflow-core-api');

    await screen.findByRole('heading', { name: 'devflow-core-api' });

    const tabLabels = [
      'Overview',
      'File structure',
      'Recent commits',
      'Branches',
      'Contributors',
      'Analysis history',
    ];
    for (const label of tabLabels) {
      expect(screen.getByRole('tab', { name: label })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('tab', { name: 'File structure' }));
    const folderBtn = screen.getByRole('button', { name: /controllers\//i });
    expect(folderBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('auth.js')).toBeInTheDocument();

    fireEvent.click(folderBtn);
    expect(folderBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('auth.js')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Recent commits' }));
    expect(screen.getByText(/tighten bearer header parsing/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Branches' }));
    expect(screen.getByText('Default')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Contributors' }));
    expect(screen.getByText('@maya-lin')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Analysis history' }));
    expect(screen.getByText(/Score 91\/100/i)).toBeInTheDocument();
  });

  it('shows friendly not-found state for unknown repository id', async () => {
    renderRepos('/repositories/does-not-exist');

    await screen.findByText('Repository not found');
    expect(screen.getByRole('link', { name: /Back to My Repositories/i })).toHaveAttribute(
      'href',
      '/repositories'
    );
  });
});
