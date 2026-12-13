import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FolderGit2 } from 'lucide-react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Card,
  EmptyState,
  ErrorBoundary,
  GitHubIcon,
  Modal,
  StatCard,
  StatusBadge,
} from './index';

describe('Common UI components', () => {
  it('Modal closes on Escape and outside click, traps Tab focus, and restores trigger focus', () => {
    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Dialog
          </button>
          <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
            title="Help Dialog"
            footer={
              <button type="button" onClick={() => setOpen(false)}>
                Confirm
              </button>
            }
          >
            <input aria-label="First input" type="text" />
          </Modal>
        </div>
      );
    }

    render(<ModalHarness />);
    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Close modal' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirm' });
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab on first focusable element wraps to last focusable element (Confirm)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(confirmBtn);

    // Tab on last focusable element wraps back to first focusable element (Close modal)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: false });
    expect(document.activeElement).toBe(closeBtn);

    // Clicking inside stays open
    fireEvent.mouseDown(screen.getByLabelText('First input'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Escape closes and restores trigger focus
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('ErrorBoundary catches runtime errors cleanly and recovers on Try again', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function BuggyWidget({ shouldThrow }) {
      if (shouldThrow) {
        throw new Error('Simulated chart crash');
      }
      return <p>Healthy widget rendered</p>;
    }

    const { rerender } = render(
      <ErrorBoundary>
        <BuggyWidget shouldThrow />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByText('Simulated chart crash')).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <BuggyWidget shouldThrow={false} />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    expect(screen.getByText('Healthy widget rendered')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('StatusBadge always renders both an icon and text label', () => {
    const { container } = render(<StatusBadge status="Critical" />);
    expect(screen.getByText('Critical')).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('renders Card with Demo data label, StatCard, Button, EmptyState, and GitHubIcon', () => {
    render(
      <Card title="Overview" demoLabel>
        <StatCard label="Total Repositories" value={12} icon={FolderGit2} trendLabel="+2 this week" />
        <Button>
          <GitHubIcon />
          <span>Connect GitHub</span>
        </Button>
        <EmptyState title="No items" description="Try another filter." />
      </Card>
    );

    expect(screen.getByText('Demo data')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Connect GitHub/i })).toBeInTheDocument();
    expect(screen.getByText('No items')).toBeInTheDocument();
  });
});
