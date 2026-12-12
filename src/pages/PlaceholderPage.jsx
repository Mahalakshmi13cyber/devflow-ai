import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { Card } from '../components/common';

/**
 * Temporary placeholder view for each route until its dedicated build phase.
 */
export default function PlaceholderPage({
  title,
  description,
  phase,
  routes,
  outsideShell = false,
}) {
  const location = useLocation();

  useEffect(() => {
    document.title = `${title} — DevFlow AI`;
  }, [title]);

  return (
    <div
      className={
        outsideShell
          ? 'min-h-screen bg-[var(--df-bg)] text-[var(--df-text)] p-4 sm:p-8'
          : 'w-full'
      }
    >
      <div className={outsideShell ? 'max-w-4xl mx-auto flex flex-col gap-6' : 'flex flex-col gap-6'}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--df-border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-text shadow-soft">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--df-text-muted)]">
                DevFlow AI · <span className="font-mono">{location.pathname}</span>
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--df-text)]">{title}</h2>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-text">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Placeholder · {phase}</span>
          </span>
        </header>

        <Card
          title={title}
          subtitle={`Temporary route scaffold. Replace with the full page implementation in ${phase}.`}
          demoLabel
        >
          <p className="text-sm sm:text-base text-[var(--df-text-muted)]">{description}</p>

          <nav aria-label="Registered routes" className="pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--df-text-muted)] mb-3">
              All Registered Routes
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {routes.map((route) => {
                const targetPath = route.linkPath || route.path;
                return (
                  <li key={route.path}>
                    <NavLink
                      to={targetPath}
                      end={route.path === '/'}
                      className={({ isActive }) =>
                        [
                          'flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary/30 border-accent text-text font-semibold shadow-soft'
                            : 'bg-[var(--df-bg)] border-[var(--df-border)] text-[var(--df-text)] hover:bg-primary/20',
                        ].join(' ')
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="truncate">{route.title}</span>
                          <span className="inline-flex items-center gap-1 shrink-0 text-xs">
                            <span className="rounded bg-surface/70 px-1.5 py-0.5 font-semibold text-text">
                              {route.phase}
                            </span>
                            {isActive ? (
                              <CheckCircle2 className="h-4 w-4 text-accent" aria-label="Current page" />
                            ) : (
                              <ArrowRight className="h-4 w-4 text-accent" aria-hidden="true" />
                            )}
                          </span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Card>
      </div>
    </div>
  );
}
