import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, FolderGit2 } from 'lucide-react';
import { Button } from '../components/common';

/**
 * Dedicated 404 Not Found page for unknown routes.
 */
export default function NotFound() {
  useEffect(() => {
    document.title = 'Page Not Found — DevFlow AI';
  }, []);

  return (
    <div className="min-h-screen bg-[var(--df-bg)] text-[var(--df-text)] flex items-center justify-center p-4 sm:p-8">
      <section className="max-w-lg w-full rounded-xl bg-[var(--df-card)] border border-[var(--df-border)] shadow-card p-6 sm:p-8 text-center flex flex-col items-center gap-4">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface/75 border border-accent/35 text-accent">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-1.5">
          <p className="text-4xl font-bold text-accent tabular-nums">404</p>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--df-text)]">Page not found</h1>
          <p className="text-sm text-[var(--df-text-muted)]">
            The route you requested does not exist in DevFlow AI. Choose a valid workspace page below.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button as={Link} to="/" variant="primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Button>
          <Button as={Link} to="/repositories" variant="secondary">
            <FolderGit2 className="h-4 w-4" aria-hidden="true" />
            <span>View Repositories</span>
          </Button>
        </div>
      </section>
    </div>
  );
}
