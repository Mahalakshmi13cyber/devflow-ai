import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import Dashboard from './Dashboard';
import SecurityCenter from './SecurityCenter';

function renderSecurityCenter() {
  return render(
    <MemoryRouter initialEntries={['/security-center']}>
      <ToastProvider>
        <SecurityCenter />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Phase 7 SecurityCenter page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders 4 severity cards summing to 5 (1, 2, 1, 1), distribution breakdown, and required demo alerts', async () => {
    renderSecurityCenter();

    await screen.findByText('Critical Vulnerabilities');

    const metricsSection = screen.getByRole('region', {
      name: /Open security vulnerability counts/i,
    });
    expect(within(metricsSection).getByText('Critical Vulnerabilities')).toBeInTheDocument();
    expect(within(metricsSection).getByText('High Severity')).toBeInTheDocument();
    expect(within(metricsSection).getByText('Medium Severity')).toBeInTheDocument();
    expect(within(metricsSection).getByText('Low Severity')).toBeInTheDocument();

    const cardValues = within(metricsSection)
      .getAllByRole('article')
      .map((card) => card.textContent);
    expect(cardValues[0]).toContain('1');
    expect(cardValues[1]).toContain('2');
    expect(cardValues[2]).toContain('1');
    expect(cardValues[3]).toContain('1');

    const legend = screen.getByRole('list', { name: 'Vulnerability severity breakdown' });
    expect(legend).toHaveTextContent('Critical1 (20%)');
    expect(legend).toHaveTextContent('High2 (40%)');
    expect(legend).toHaveTextContent('Medium1 (20%)');
    expect(legend).toHaveTextContent('Low1 (20%)');

    const table = screen.getByRole('table');
    expect(table).toHaveTextContent('Hardcoded API keys');
    expect(table).toHaveTextContent('SQL injection risk');
    expect(table).toHaveTextContent('Cross-site scripting');
    expect(table).toHaveTextContent('Insecure dependencies');
    expect(table).toHaveTextContent('Unsafe input validation');

    const detailPanel = screen.getByRole('complementary', { name: 'Vulnerability details' });
    expect(detailPanel).toHaveTextContent('DEMO_NOT_A_REAL_KEY');
    expect(detailPanel).toHaveTextContent('STRIPE_SECRET_KEY');
  });

  it('sorts by numeric severity rank (putting Critical first) and combines severity and status filters', async () => {
    renderSecurityCenter();
    await screen.findByRole('table');

    const sortSelect = screen.getByRole('combobox', { name: /Sort by/i });
    fireEvent.change(sortSelect, { target: { value: 'severity-asc' } });

    let rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Unsafe input validation');
    expect(rows[0]).toHaveTextContent('Low');

    fireEvent.click(screen.getByRole('button', { name: 'Sort by severity' }));
    rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Hardcoded API keys');
    expect(rows[0]).toHaveTextContent('Critical');

    fireEvent.change(screen.getByLabelText(/^Severity$/i), { target: { value: 'Medium' } });
    fireEvent.change(screen.getByLabelText(/^Status$/i), { target: { value: 'In Review' } });

    rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent('Insecure dependencies');

    fireEvent.change(screen.getByLabelText(/^Status$/i), { target: { value: 'Resolved' } });
    expect(screen.getByText('No matching security alerts')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(5);
  });

  it('marks a vulnerability resolved, updates cards, chart, and Dashboard alerts, and persists across reload', async () => {
    renderSecurityCenter();
    await screen.findByRole('table');

    const detailPanel = screen.getByRole('complementary', { name: 'Vulnerability details' });
    fireEvent.click(within(detailPanel).getByRole('button', { name: /Mark as resolved/i }));

    await waitFor(() => {
      expect(within(detailPanel).getByRole('button', { name: /Marked as resolved/i })).toBeDisabled();
    });

    const metricsSection = screen.getByRole('region', {
      name: /Open security vulnerability counts/i,
    });
    const criticalCard = within(metricsSection).getAllByRole('article')[0];
    expect(criticalCard).toHaveTextContent('0');
    expect(screen.getByText(/4 unresolved alerts across monitored repositories/i)).toBeInTheDocument();

    // Simulate reload by unmounting and remounting both SecurityCenter and Dashboard
    cleanup();
    renderSecurityCenter();
    await screen.findByText('Critical Vulnerabilities');
    const reloadedCriticalCard = within(
      screen.getByRole('region', { name: /Open security vulnerability counts/i })
    ).getAllByRole('article')[0];
    expect(reloadedCriticalCard).toHaveTextContent('0');

    cleanup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <ToastProvider>
          <Dashboard />
        </ToastProvider>
      </MemoryRouter>
    );
    await screen.findByText('Security Alerts');
    const dashboardAlertsCard = screen.getByText('Security Alerts').closest('article');
    expect(dashboardAlertsCard).toHaveTextContent('4');
    expect(dashboardAlertsCard).toHaveTextContent('0 critical');
  });

  it('runs a simulated Scan Repository workflow and appends a demo history entry', async () => {
    renderSecurityCenter();
    await screen.findByText('Critical Vulnerabilities');

    fireEvent.click(screen.getByRole('button', { name: /Scan Repository/i }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Demo scan notice');

    fireEvent.change(within(dialog).getByLabelText(/Target repository/i), {
      target: { value: 'devflow-core-api' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /Start Demo Scan/i }));

    await screen.findByRole('status');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    expect(screen.getAllByText(/Just now · Demo scan/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Demo scan').length).toBeGreaterThanOrEqual(1);
  });
});
