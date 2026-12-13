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
    classes: 'bg-surface/65 border-text/20 text-text',
  },
  protected: {
    icon: CheckCircle2,
    classes: 'bg-surface/65 border-text/20 text-text',
  },
  resolved: {
    icon: CheckCircle2,
    classes: 'bg-surface/65 border-text/20 text-text',
  },
  passed: {
    icon: CheckCircle2,
    classes: 'bg-surface/65 border-text/20 text-text',
  },
  success: {
    icon: CheckCircle2,
    classes: 'bg-surface/65 border-text/20 text-text',
  },
  connected: {
    icon: CheckCircle2,
    classes: 'bg-surface/65 border-text/20 text-text',
  },
  running: {
    icon: Sparkles,
    classes: 'bg-primary/25 border-primary/50 text-text',
  },
  info: {
    icon: Info,
    classes: 'bg-surface/50 border-text/15 text-text',
  },
  low: {
    icon: Info,
    classes: 'bg-surface/45 border-text/15 text-text',
  },
  'needs review': {
    icon: AlertTriangle,
    classes: 'bg-primary/35 border-accent/35 text-text',
  },
  'in review': {
    icon: Clock,
    classes: 'bg-primary/30 border-accent/30 text-text',
  },
  warning: {
    icon: AlertTriangle,
    classes: 'bg-primary/35 border-accent/35 text-text',
  },
  medium: {
    icon: AlertTriangle,
    classes: 'bg-primary/35 border-accent/35 text-text',
  },
  high: {
    icon: ShieldAlert,
    classes: 'bg-accent/20 border-accent/55 text-text',
  },
  critical: {
    icon: AlertCircle,
    classes: 'bg-accent/25 border-accent text-text font-bold',
  },
  'action needed': {
    icon: AlertCircle,
    classes: 'bg-accent/25 border-accent text-text font-bold',
  },
  failed: {
    icon: AlertCircle,
    classes: 'bg-accent/25 border-accent text-text font-bold',
  },
  open: {
    icon: AlertCircle,
    classes: 'bg-accent/18 border-accent/45 text-text',
  },
  disconnected: {
    icon: AlertCircle,
    classes: 'bg-accent/18 border-accent/45 text-text',
  },
  stopped: {
    icon: Clock,
    classes: 'bg-background border-text/20 text-text/80',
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
