import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

const STATUS_STYLE_MAP = {
  healthy: {
    icon: CheckCircle2,
    classes: 'bg-surface border-text/25 text-text',
  },
  protected: {
    icon: CheckCircle2,
    classes: 'bg-surface border-text/25 text-text',
  },
  resolved: {
    icon: CheckCircle2,
    classes: 'bg-surface border-text/25 text-text',
  },
  passed: {
    icon: CheckCircle2,
    classes: 'bg-surface border-text/25 text-text',
  },
  success: {
    icon: CheckCircle2,
    classes: 'bg-surface border-text/25 text-text',
  },
  connected: {
    icon: CheckCircle2,
    classes: 'bg-surface border-text/25 text-text',
  },
  running: {
    icon: Sparkles,
    classes: 'bg-primary/80 border-accent/45 text-text',
  },
  info: {
    icon: Info,
    classes: 'bg-surface border-text/20 text-text',
  },
  low: {
    icon: Info,
    classes: 'bg-surface border-text/20 text-text',
  },
  'needs review': {
    icon: AlertTriangle,
    classes: 'bg-primary/85 border-accent/55 text-text',
  },
  'in review': {
    icon: Clock,
    classes: 'bg-primary/85 border-accent/55 text-text',
  },
  warning: {
    icon: AlertTriangle,
    classes: 'bg-primary/85 border-accent/55 text-text',
  },
  medium: {
    icon: AlertTriangle,
    classes: 'bg-primary/85 border-accent/55 text-text',
  },
  high: {
    icon: ShieldAlert,
    classes: 'bg-primary border-accent text-text font-semibold',
  },
  critical: {
    icon: AlertCircle,
    classes: 'bg-surface border-2 border-accent text-text font-bold',
  },
  'action needed': {
    icon: AlertCircle,
    classes: 'bg-surface border-2 border-accent text-text font-bold',
  },
  failed: {
    icon: AlertCircle,
    classes: 'bg-surface border-2 border-accent text-text font-bold',
  },
  open: {
    icon: AlertCircle,
    classes: 'bg-surface border-2 border-accent/80 text-text font-semibold',
  },
  disconnected: {
    icon: AlertCircle,
    classes: 'bg-surface border-2 border-accent/80 text-text font-semibold',
  },
  stopped: {
    icon: Clock,
    classes: 'bg-[var(--df-surface-muted)] border-[var(--df-border)] text-[var(--df-text)]',
  },
};

/**
 * Always pairs an icon with a readable text label (never conveys status by colour alone).
 */
export default function StatusBadge({ status, className = '' }) {
  const key = String(status || 'Info').toLowerCase();
  const entry = STATUS_STYLE_MAP[key] || STATUS_STYLE_MAP.info;
  const Icon = entry.icon;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        entry.classes,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Icon className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
