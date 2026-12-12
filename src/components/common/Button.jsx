import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-text border border-accent/25 hover:bg-[var(--df-primary-hover)] shadow-soft',
  secondary:
    'bg-[var(--df-card)] text-[var(--df-text)] border border-[var(--df-border)] hover:bg-[var(--df-surface-muted)]',
  ghost:
    'bg-transparent text-[var(--df-text)] border border-transparent hover:bg-[var(--df-surface-muted)]',
  accent:
    'bg-accent/15 text-[var(--df-text)] border border-accent/45 hover:bg-accent/25',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-sm',
  md: 'px-4 py-2 text-sm gap-2 rounded-md',
  lg: 'px-5 py-2.5 text-sm gap-2 rounded-md',
};

/**
 * Accessible button adhering to the DevFlow AI palette (#3B1F14 text on #FF8A51 primary).
 * Supports `as={Link}` so links styled as buttons never nest `<button>` inside `<a>`.
 */
export default function Button({
  as: Component = 'button',
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const isDisabled = disabled || loading;
  const isNativeButton = Component === 'button';

  return (
    <Component
      {...(isNativeButton ? { type, disabled: isDisabled } : {})}
      className={[
        'inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" /> : null}
      {children}
    </Component>
  );
}
