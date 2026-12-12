import { AlertCircle, Inbox } from 'lucide-react';

/**
 * Empty or error fallback panel with icon, message, and optional action slot.
 */
export default function EmptyState({
  icon: CustomIcon,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or adding new items.',
  variant = 'empty',
  action,
  className = '',
}) {
  const Icon = CustomIcon || (variant === 'error' ? AlertCircle : Inbox);

  return (
    <div
      role={variant === 'error' ? 'alert' : undefined}
      className={[
        'rounded-lg border border-[var(--df-border)] bg-[var(--df-card)] p-8 text-center flex flex-col items-center justify-center gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface/65 border border-accent/25 text-accent">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="max-w-md flex flex-col gap-1">
        <h3 className="text-base font-semibold text-[var(--df-text)]">{title}</h3>
        <p className="text-sm text-[var(--df-text-muted)]">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
