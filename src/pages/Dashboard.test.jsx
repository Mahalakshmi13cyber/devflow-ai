import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import Dashboard from './Dashboard';

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <ToastProvider>
        <Dashboard />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Phase 4 Dashboard page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows loading skeletons first, then renders calculated metrics 12, 38, 87/100, 5 and charts', async () => {
    const { container } = renderDashboard();

    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);

    await screen.findByText('Total Repositories');
    expect(screen.getByText('Good morning, Developer!')).toBeInTheDocument();
    expect(screen.getByText("Here's your development overview.")).toBeInTheDocument();

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('38')).toBeInTheDocument();
    expect(screen.getByText('87')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();

    // Calculated 7-day improvement ((87 - 81) / 81 * 100 = +7.4%)
    expect(screen.getByText('+7.4% improvement')).toBeInTheDocument();

    // Issue distribution legend counts
    const legend = screen.getByRole('list', { name: 'Issues distribution legend' });
    expect(legend).toHaveTextContent('Bugs');
    expect(legend).toHaveTextContent('11 (29%)');
    expect(legend).toHaveTextContent('Code Smells');
    expect(legend).toHaveTextContent('17 (45%)');
    expect(legend).toHaveTextContent('Vulnerabilities');
    expect(legend).toHaveTextContent('5 (13%)');
    expect(legend).toHaveTextContent('Performance Issues');

    // Table wrapper scrolls horizontally inside its own container
    const table = screen.getByRole('table');
    expect(table.parentElement).toHaveClass('overflow-x-auto');
  });

  it('opens View report modal and closes it with Escape', async () => {
    renderDashboard();
    await screen.findByText('Total Repositories');

    const viewButtons = screen.getAllByRole('button', { name: /View report/i });
    fireEvent.click(viewButtons[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Analysis Report — devflow-core-api');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('wires all four Quick Actions cleanly', async () => {
    renderDashboard();
    await screen.findByText('Total Repositories');

    expect(screen.getByRole('link', { name: /Analyze Code/i })).toHaveAttribute(
      'href',
      '/code-analyzer'
    );
    expect(screen.getByRole('link', { name: /Open AI Assistant/i })).toHaveAttribute(
      'href',
      '/ai-assistant'
    );
    expect(screen.getByRole('link', { name: /Generate Documentation/i })).toHaveAttribute(
      'href',
      '/documentation'
    );

    const connectButtons = screen.getAllByRole('button', { name: /Connect Repository/i });
    fireEvent.click(connectButtons[connectButtons.length - 1]);

    expect(screen.getByRole('dialog')).toHaveTextContent('Connect GitHub Repository (Demo)');
    fireEvent.change(screen.getByLabelText(/Repository name/i), {
      target: { value: 'demo-edge-worker' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Connect Demo Repo/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
