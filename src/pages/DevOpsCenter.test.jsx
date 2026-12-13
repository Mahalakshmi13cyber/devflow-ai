import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast } from '../components/common';
import { ToastProvider } from '../context/ToastContext';
import { PIPELINE_HISTORY } from '../data/mockData';
import { calculateDevopsSummary } from '../services';
import DevOpsCenter from './DevOpsCenter';

function renderDevOpsCenter() {
  return render(
    <MemoryRouter initialEntries={['/devops-center']}>
      <ToastProvider>
        <DevOpsCenter />
        <Toast />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Phase 10 DevOpsCenter page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('calculates pipeline summary without NaN on empty history and matches full PIPELINE_HISTORY counts', async () => {
    expect(calculateDevopsSummary([])).toEqual({
      totalRuns: 0,
      successfulBuilds: 0,
      failedBuilds: 0,
      averageBuildTime: '0s',
    });

    renderDevOpsCenter();
    await screen.findByText('Total Pipeline Runs');

    const metricsSection = screen.getByRole('region', { name: /Pipeline summary metrics/i });
    const cards = within(metricsSection).getAllByRole('article');
    expect(cards[0]).toHaveTextContent('6');
    expect(cards[1]).toHaveTextContent('4');
    expect(cards[2]).toHaveTextContent('1');
    expect(cards[3]).toHaveTextContent('1m 20s');

    const stagesList = screen.getByRole('list', { name: 'CI/CD pipeline stages' });
    expect(stagesList).toHaveClass('flex-col');
    expect(stagesList).toHaveClass('md:grid-cols-5');
    expect(stagesList).toHaveTextContent('Code Commit');
    expect(stagesList).toHaveTextContent('Build');
    expect(stagesList).toHaveTextContent('Test');
    expect(stagesList).toHaveTextContent('Security Scan');
    expect(stagesList).toHaveTextContent('Deployment');

    const historyTable = screen.getByRole('table', { name: 'Pipeline history' });
    expect(within(historyTable).getAllByRole('row').slice(1)).toHaveLength(PIPELINE_HISTORY.length);

    const dockerTable = screen.getByRole('table', { name: 'Docker containers' });
    expect(dockerTable).toHaveTextContent('devflow/core-api');
    expect(dockerTable).toHaveTextContent('v2.4.1');
  });

  it('filters Pipeline History table by status while keeping summary KPI cards unchanged', async () => {
    renderDevOpsCenter();
    await screen.findByRole('table', { name: 'Pipeline history' });

    const statusSelect = screen.getByLabelText(/Status filter/i);
    fireEvent.change(statusSelect, { target: { value: 'Failed' } });

    const historyTable = screen.getByRole('table', { name: 'Pipeline history' });
    const filteredRows = within(historyTable).getAllByRole('row').slice(1);
    expect(filteredRows).toHaveLength(1);
    expect(filteredRows[0]).toHaveTextContent('Stripe Webhook CI');

    const metricsSection = screen.getByRole('region', { name: /Pipeline summary metrics/i });
    const cards = within(metricsSection).getAllByRole('article');
    expect(cards[0]).toHaveTextContent('6');
    expect(cards[1]).toHaveTextContent('4');
    expect(cards[2]).toHaveTextContent('1');
  });

  it('opens View Pipeline, View Logs, and Generate Dockerfile modals with working Copy and Download', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderDevOpsCenter();
    await screen.findByText('Total Pipeline Runs');

    // View Pipeline quick action
    fireEvent.click(screen.getByRole('button', { name: /View Pipeline/i }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Pipeline Stages Overview (Simulated)');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // View Logs from GitHub Actions
    const actionsList = screen.getByRole('list', { name: 'GitHub Actions runs' });
    const logButtons = within(actionsList).getAllByRole('button', { name: /View Logs/i });
    fireEvent.click(logButtons[0]);

    const logsDialog = await screen.findByRole('dialog');
    expect(logsDialog).toHaveTextContent('ci-unit-tests.yml (#412)');
    await within(logsDialog).findByText(/Simulated runner initialized/i);

    fireEvent.click(within(logsDialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Generate Dockerfile quick action -> Copy + Download
    fireEvent.click(screen.getByRole('button', { name: /Generate Dockerfile/i }));
    const dockerDialog = await screen.findByRole('dialog');
    await within(dockerDialog).findByText(/FROM node:22-alpine/i);

    fireEvent.click(within(dockerDialog).getByRole('button', { name: /Copy Dockerfile/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('FROM node:22-alpine'));
    });

    fireEvent.click(within(dockerDialog).getByRole('button', { name: /Download Dockerfile/i }));
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Downloaded Dockerfile.devflow-core-api')).toBeInTheDocument();

    anchorClickSpy.mockRestore();
  });
});
