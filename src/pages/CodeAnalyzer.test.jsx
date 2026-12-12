import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast } from '../components/common';
import { ToastProvider } from '../context/ToastContext';
import CodeAnalyzer from './CodeAnalyzer';

function renderAnalyzer(initialPath = '/code-analyzer', props = { stepDelayMs: 0 }) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <CodeAnalyzer {...props} />
        <Toast />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Phase 6 CodeAnalyzer page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('loads sample file, runs analysis with all 6 sections, filters issues, highlights clicked line, and copies code', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    renderAnalyzer('/code-analyzer?repo=devflow-core-api', { stepDelayMs: 10 });

    const fileSelect = await screen.findByLabelText(/Sample File/i);
    expect(fileSelect).toHaveValue('controllers/auth.js');

    fireEvent.click(screen.getByRole('button', { name: /Analyze Code/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/Simulated scan running/i);

    await screen.findByText('Overall Code Quality Score');
    expect(screen.getByText('Bugs Detected')).toBeInTheDocument();
    expect(screen.getByText('Code Smells')).toBeInTheDocument();
    expect(screen.getByText('Performance Issues')).toBeInTheDocument();
    expect(screen.getByText('Complexity Analysis')).toBeInTheDocument();
    expect(screen.getByText('Optimization Suggestions')).toBeInTheDocument();

    // Filter by severity
    fireEvent.change(screen.getByLabelText(/Filter issues by severity/i), {
      target: { value: 'High' },
    });
    expect(screen.getByText(/SQL injection via concatenated auth token/i)).toBeInTheDocument();

    // Click issue to highlight line 6 in prism-react-renderer viewer
    fireEvent.click(screen.getByRole('button', { name: /SQL injection via concatenated auth token/i }));
    const highlightedCode = screen.getByLabelText('Highlighted source code');
    const line6 = highlightedCode.querySelector('[data-line="6"]');
    expect(line6).toHaveAttribute('data-highlighted', 'true');

    // Copy improved code and verify toast
    fireEvent.click(screen.getByRole('button', { name: /Copy Improved Code/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Improved code copied')).toBeInTheDocument();
  });

  it('clears old results when file changes and shows honest demo notice for custom code', async () => {
    renderAnalyzer('/code-analyzer', { stepDelayMs: 0 });

    const fileSelect = await screen.findByLabelText(/Sample File/i);
    fireEvent.click(screen.getByRole('button', { name: /Analyze Code/i }));
    await screen.findByText('Overall Code Quality Score');

    // Changing file loads new code and clears previous results
    fireEvent.change(fileSelect, { target: { value: 'config/stripe.py' } });
    expect(screen.queryByText('Overall Code Quality Score')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Edit source code/i).value).toContain(
      'DEMO_NOT_A_REAL_KEY'
    );

    // Editing code and pressing Analyze shows honest demo notice without sample findings
    fireEvent.change(screen.getByLabelText(/Edit source code/i), {
      target: { value: 'const x = 42;\nconsole.log(x);' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Code/i }));

    await screen.findByText('Demo mode cannot analyze custom code');
    expect(screen.queryByText('Overall Code Quality Score')).not.toBeInTheDocument();
    expect(screen.queryByText('Detected Issues')).not.toBeInTheDocument();
    expect(screen.queryByText('AI Code Improvement')).not.toBeInTheDocument();
  });

  it('cancels pending simulated analysis when selection changes mid-run', async () => {
    renderAnalyzer('/code-analyzer', { stepDelayMs: 80 });

    const fileSelect = await screen.findByLabelText(/Sample File/i);
    fireEvent.click(screen.getByRole('button', { name: /Analyze Code/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/Simulated scan running/i);

    fireEvent.change(fileSelect, { target: { value: 'src/Markdown.jsx' } });

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
    expect(screen.queryByText('Overall Code Quality Score')).not.toBeInTheDocument();
  });
});
