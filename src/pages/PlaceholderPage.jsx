import { Link } from 'react-router-dom';
import { Layers, ArrowRight } from 'lucide-react';

/**
 * Temporary Phase 0 placeholder view for each page route until its build phase.
 */
export default function PlaceholderPage({ title, description, phase, routes }) {
  return (
    <div className="min-h-screen bg-background text-text p-4 sm:p-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-text/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-text shadow-soft">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text/70">
                DevFlow AI
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-text">{title}</h1>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-text">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Phase 0 Placeholder · {phase}</span>
          </span>
        </header>

        <main className="rounded-lg bg-surface/35 border border-text/15 p-6 shadow-card flex flex-col gap-4">
          <p className="text-sm sm:text-base text-text/85">{description}</p>
          <p className="text-xs text-text/70">
            Temporary route scaffold. Replace with the full page implementation in {phase}.
          </p>

          <nav aria-label="Temporary Phase 0 route directory" className="pt-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text/70 mb-3">
              All Registered Routes
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {routes.map((route) => (
                <li key={route.path}>
                  <Link
                    to={route.linkPath || route.path}
                    className="flex items-center justify-between rounded-md bg-background/80 border border-text/15 px-3 py-2 text-sm font-medium text-text hover:bg-primary/25 transition-colors"
                  >
                    <span>{route.title}</span>
                    <ArrowRight className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </main>
      </div>
    </div>
  );
}
