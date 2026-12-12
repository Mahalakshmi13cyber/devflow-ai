import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FolderGit2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Card,
  EmptyState,
  GitHubIcon,
  Modal,
  StatCard,
  StatusBadge,
} from './index';

describe('Common UI components', () => {
  it('Modal closes on Escape and outside click, but stays open on inside click', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Help Dialog">
        <p>Inside modal content</p>
      </Modal>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByText('Inside modal content'));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.mouseDown(screen.getByRole('presentation'));
    expect(onClose).toHaveBeenCalledTimes(2);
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
