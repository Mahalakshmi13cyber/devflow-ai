import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ToastProvider } from '../../context/ToastContext';
import { STORAGE_PREFIX } from '../../utils/storage';
import DashboardLayout from './DashboardLayout';

async function renderShell(initialPath = '/') {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<div>Dashboard Body</div>} />
            <Route path="/repositories/:id" element={<div>Repo Detail Body</div>} />
            <Route path="/code-analyzer" element={<div>Code Analyzer Body</div>} />
            <Route path="/settings" element={<div>Settings Body</div>} />
          </Route>
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>
  );

  // Wait for Navbar's initial async services (repositories + notifications) to settle
  await screen.findByRole('button', { name: /Notifications \(2 unread\)/i });
}

describe('Application shell (DashboardLayout, Sidebar, Navbar)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists desktop sidebar collapse state in LocalStorage', async () => {
    await renderShell('/');

    const collapseBtn = screen.getByRole('button', { name: /Collapse sidebar/i });
    fireEvent.click(collapseBtn);

    expect(window.localStorage.getItem(`${STORAGE_PREFIX}sidebar_collapsed`)).toBe('true');
    expect(screen.getByRole('button', { name: /Expand sidebar/i })).toBeInTheDocument();
  });

  it('opens mobile drawer and closes it on Escape', async () => {
    await renderShell('/');

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(screen.getByLabelText('Mobile navigation drawer')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByLabelText('Mobile navigation drawer')).not.toBeInTheDocument();
  });

  it('searches across both pages and repositories and closes on Escape', async () => {
    await renderShell('/');

    const searchInput = screen.getByLabelText(/Global search across pages and repositories/i);
    fireEvent.focus(searchInput);
    fireEvent.change(searchInput, { target: { value: 'billing' } });

    await waitFor(() => {
      expect(screen.getByText('billing-service')).toBeInTheDocument();
    });

    fireEvent.change(searchInput, { target: { value: 'Analyzer' } });
    expect(screen.getByRole('button', { name: /Code Analyzer/i })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Search results' })).not.toBeInTheDocument();
  });

  it('marks notifications as read and closes dropdown on outside click', async () => {
    await renderShell('/');

    const notifBtn = screen.getByRole('button', { name: /Notifications \(2 unread\)/i });
    fireEvent.click(notifBtn);

    const markAllBtn = await screen.findByRole('button', { name: /Mark all read/i });
    fireEvent.click(markAllBtn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Notifications \(0 unread\)/i })).toBeInTheDocument();
    });

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('region', { name: 'Notifications panel' })).not.toBeInTheDocument();
  });

  it('opens Help modal and closes Profile dropdown on Escape', async () => {
    await renderShell('/');

    fireEvent.click(screen.getByRole('button', { name: /Help and documentation/i }));
    expect(screen.getByRole('dialog')).toHaveTextContent('DevFlow AI — Workspace Help');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open profile menu/i }));
    expect(screen.getByRole('menu', { name: 'Profile menu' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: 'Profile menu' })).not.toBeInTheDocument();
  });
});
