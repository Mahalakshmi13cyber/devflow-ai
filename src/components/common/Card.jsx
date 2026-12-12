import { Sparkles } from 'lucide-react';

/**
 * Reusable surface container with optional header, actions, and Demo data badge.
 */
export default function Card({
  title,
  subtitle,
  actions,
  demoLabel = false,
  className = '',
  children,
}) {
  return (
    <section
      className={[
        'rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-card p-5 flex flex-col gap-4',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {(title || subtitle || actions || demoLabel) && (
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex flex-col gap-0.5">
            {title ? (
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-[var(--df-text)]">
                  {title}
                </h2>
                {demoLabel ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2 py-0.5 text-[11px] font-semibold text-text">
                    <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
                    <span>Demo data</span>
                  </span>
                ) : null}
              </div>
            ) : null}
            {subtitle ? (
              <p className="text-xs sm:text-sm text-[var(--df-text-muted)]">{subtitle}</p>
            ) : null}
          </div>
          {actions ? <div className="flex items-center gap-2 shrink-0">{actions}</div> : null}
        </header>
      )}
      {children}
    </section>
  );
}
