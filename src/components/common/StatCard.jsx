/**
 * Summary metric KPI card using the locked warm palette and tabular numerals.
 */
export default function StatCard({
  label,
  value,
  suffix,
  icon: Icon,
  trendLabel,
  accentNumber = false,
  className = '',
}) {
  return (
    <article
      className={[
        'rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft p-5 flex flex-col justify-between gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <header className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--df-text-muted)]">{label}</span>
        {Icon ? (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-surface/65 border border-[var(--df-border-subtle)] text-accent shrink-0">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </header>

      <div className="flex items-baseline justify-between gap-2">
        <div
          className={[
            'text-3xl font-bold tracking-tight tabular-nums',
            accentNumber ? 'text-accent' : 'text-[var(--df-text)]',
          ].join(' ')}
        >
          {value}
          {suffix ? (
            <span className="text-base font-semibold text-[var(--df-text-muted)] ml-0.5">
              {suffix}
            </span>
          ) : null}
        </div>
        {trendLabel ? (
          <span className="rounded-full bg-surface/70 border border-[var(--df-border-subtle)] px-2 py-0.5 text-[11px] font-semibold text-text whitespace-nowrap">
            {trendLabel}
          </span>
        ) : null}
      </div>
    </article>
  );
}
