import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Code2,
  Eye,
  GitBranch,
  LayoutGrid,
  List,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  Button,
  EmptyState,
  GitHubIcon,
  Modal,
  SearchBar,
  SkeletonCard,
  StatusBadge,
} from '../components/common';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { connectRepository, getRepositories } from '../services';
import { getStorageItem, setStorageItem } from '../utils/storage';

const REPOS_VIEW_KEY = 'repos_view';

/**
 * Repository Management page (/repositories).
 */
export default function Repositories() {
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('All');
  const [status, setStatus] = useState('All');
  const [viewMode, setViewMode] = useState(() => {
    const saved = getStorageItem(REPOS_VIEW_KEY, 'grid');
    return saved === 'list' ? 'list' : 'grid';
  });

  const [connectOpen, setConnectOpen] = useState(false);
  const [repoInput, setRepoInput] = useState('');
  const [repoLang, setRepoLang] = useState('JavaScript');
  const [repoDesc, setRepoDesc] = useState('');
  const [connectError, setConnectError] = useState('');
  const [connecting, setConnecting] = useState(false);

  const langId = useId();
  const statusId = useId();
  const repoInputId = useId();
  const repoLangId = useId();
  const repoDescId = useId();

  useEffect(() => {
    document.title = 'My Repositories — DevFlow AI';
  }, []);

  const { data: repos, loading, error, execute } = useAsync(
    () => getRepositories({ search, language, status }),
    [search, language, status]
  );

  function handleChangeView(nextView) {
    setViewMode(nextView);
    setStorageItem(REPOS_VIEW_KEY, nextView);
  }

  function handleClearFilters() {
    setSearch('');
    setLanguage('All');
    setStatus('All');
  }

  const hasActiveFilters = search.trim() !== '' || language !== 'All' || status !== 'All';

  async function handleConnectSubmit(event) {
    event.preventDefault();
    const clean = repoInput.trim();
    if (!clean) {
      setConnectError('Please enter a repository name or owner/repo slug.');
      return;
    }

    setConnectError('');
    setConnecting(true);
    try {
      const created = await connectRepository({
        name: clean,
        language: repoLang,
        description: repoDesc,
      });
      setConnectOpen(false);
      setRepoInput('');
      setRepoDesc('');
      await execute();
      showToast({
        title: `Connected ${created.name} (demo)`,
        message: 'Simulated GitHub connection saved locally.',
        variant: 'success',
      });
    } catch (err) {
      setConnectError(err instanceof Error ? err.message : 'Unable to connect repository.');
    } finally {
      setConnecting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
              My Repositories
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data</span>
            </span>
          </div>
          <p className="text-sm text-[var(--df-text-muted)]">
            Manage connected GitHub repositories, inspect branch health, and launch AI scans.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setConnectError('');
            setConnectOpen(true);
          }}
          className="self-start sm:self-auto"
        >
          <GitHubIcon className="h-4 w-4 shrink-0" />
          <span>Connect GitHub</span>
        </Button>
      </section>

      {/* Search, Filter & Grid/List Toolbar */}
      <section
        aria-label="Repository filters"
        className="rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <SearchBar
            label="Search repositories"
            placeholder="Search repositories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            className="flex-1 min-w-[200px] sm:max-w-xs"
          />

          <div className="flex items-center gap-2">
            <label htmlFor={langId} className="sr-only">
              Filter by language
            </label>
            <select
              id={langId}
              aria-label="Filter by language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            >
              <option value="All">All Languages</option>
              <option value="JavaScript">JavaScript</option>
              <option value="Python">Python</option>
              <option value="Go">Go</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor={statusId} className="sr-only">
              Filter by status
            </label>
            <select
              id={statusId}
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Healthy">Healthy</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          {hasActiveFilters && repos && repos.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={handleClearFilters}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </Button>
          ) : null}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          {!loading && repos ? (
            <span className="text-xs font-medium text-[var(--df-text-muted)] tabular-nums">
              Showing {repos.length} {repos.length === 1 ? 'repository' : 'repositories'}
            </span>
          ) : null}

          <div
            role="group"
            aria-label="Repository layout view"
            className="inline-flex rounded-md bg-[var(--df-surface-muted)] p-1 border border-[var(--df-border)]"
          >
            <button
              type="button"
              onClick={() => handleChangeView('grid')}
              aria-pressed={viewMode === 'grid'}
              className={[
                'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                viewMode === 'grid'
                  ? 'bg-[var(--df-bg)] text-[var(--df-text)] shadow-soft'
                  : 'text-[var(--df-text-muted)] hover:text-[var(--df-text)]',
              ].join(' ')}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => handleChangeView('list')}
              aria-pressed={viewMode === 'list'}
              className={[
                'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                viewMode === 'list'
                  ? 'bg-[var(--df-bg)] text-[var(--df-text)] shadow-soft'
                  : 'text-[var(--df-text-muted)] hover:text-[var(--df-text)]',
              ].join(' ')}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>
      </section>

      {/* Repositories Grid / List / Loading / Error / Empty */}
      {loading ? (
        <section
          aria-label="Loading repositories"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </section>
      ) : error ? (
        <EmptyState
          variant="error"
          title="Unable to load repositories"
          description={error}
          action={
            <Button variant="primary" onClick={() => execute()}>
              Retry
            </Button>
          }
        />
      ) : !repos || repos.length === 0 ? (
        <EmptyState
          title="No repositories match your filters"
          description="Try clearing your search query or switching language and status filters."
          action={
            hasActiveFilters ? (
              <Button variant="primary" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : null
          }
        />
      ) : (
        <section
          aria-label="Repository results"
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
              : 'flex flex-col gap-3'
          }
        >
          {repos.map((repo) => (
            <article
              key={repo.id}
              className={[
                'rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft p-5 flex gap-4',
                viewMode === 'list'
                  ? 'flex-col lg:flex-row lg:items-center justify-between'
                  : 'flex-col justify-between',
              ].join(' ')}
            >
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-sm sm:text-base font-bold text-[var(--df-text)] truncate">
                    {repo.name}
                  </h3>
                  <StatusBadge status={repo.status} />
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--df-text-muted)]">
                  <span>{repo.owner}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <GitBranch className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>{repo.branch}</span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[var(--df-text-muted)] leading-relaxed">
                  {repo.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--df-text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Code2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>{repo.language}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>{repo.stars}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Updated {repo.updated}</span>
                  </span>
                </div>
              </div>

              <footer
                className={[
                  'flex flex-wrap items-center gap-2 shrink-0',
                  viewMode === 'grid'
                    ? 'pt-3 border-t border-[var(--df-border-subtle)]'
                    : '',
                ].join(' ')}
              >
                <Button as={Link} to={`/repositories/${repo.id}`} variant="secondary" size="sm">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Details</span>
                </Button>
                <Button
                  as={Link}
                  to={`/code-analyzer?repo=${encodeURIComponent(repo.id)}`}
                  state={{ repoId: repo.id }}
                  variant="primary"
                  size="sm"
                >
                  <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Analyze Repository</span>
                </Button>
              </footer>
            </article>
          ))}
        </section>
      )}

      {/* Simulated Connect GitHub Modal */}
      <Modal
        isOpen={connectOpen}
        onClose={() => setConnectOpen(false)}
        title="Connect GitHub Repository (Demo Mode)"
        description="This is a simulated demo connection — no real GitHub OAuth or repository clone happens."
        size="sm"
      >
        <form onSubmit={handleConnectSubmit} noValidate className="flex flex-col gap-4">
          <div className="rounded-md bg-[var(--df-surface-muted)] border border-[var(--df-border)] px-3 py-2 text-xs text-[var(--df-text)] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
            <span>Demo mode: new entries are stored locally in your browser.</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={repoInputId} className="text-xs font-semibold text-[var(--df-text)]">
              Repository URL or slug
            </label>
            <input
              id={repoInputId}
              type="text"
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="arjun-dev/analytics-worker"
              className="w-full px-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] font-mono text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            />
            {connectError ? (
              <p role="alert" className="text-xs font-medium text-accent">
                {connectError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={repoLangId} className="text-xs font-semibold text-[var(--df-text)]">
              Primary language
            </label>
            <select
              id={repoLangId}
              value={repoLang}
              onChange={(e) => setRepoLang(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            >
              <option value="JavaScript">JavaScript</option>
              <option value="Python">Python</option>
              <option value="Go">Go</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={repoDescId} className="text-xs font-semibold text-[var(--df-text)]">
              Description (optional)
            </label>
            <input
              id={repoDescId}
              type="text"
              value={repoDesc}
              onChange={(e) => setRepoDesc(e.target.value)}
              placeholder="Worker service for simulated AST metrics"
              className="w-full px-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setConnectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={connecting}>
              Connect Demo Repository
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
