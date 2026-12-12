import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Code2,
  FileCode2,
  Folder,
  FolderOpen,
  GitBranch,
  GitCommit,
  History,
  ScanSearch,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  SkeletonCard,
  SkeletonList,
  StatCard,
  StatusBadge,
} from '../components/common';
import { useAsync } from '../hooks/useAsync';
import { getRepositoryById } from '../services';

const DETAIL_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'files', label: 'File structure' },
  { id: 'commits', label: 'Recent commits' },
  { id: 'branches', label: 'Branches' },
  { id: 'contributors', label: 'Contributors' },
  { id: 'history', label: 'Analysis history' },
];

/**
 * Converts flat file entries (`controllers/auth.js`) into a nested folder/file tree.
 */
function buildFileTree(files = []) {
  const root = [];

  for (const entry of files) {
    const parts = String(entry.path || '').split('/').filter(Boolean);
    let currentLevel = root;
    let pathAcc = '';

    parts.forEach((segment, index) => {
      pathAcc = pathAcc ? `${pathAcc}/${segment}` : segment;
      const isLeaf = index === parts.length - 1;
      let existing = currentLevel.find((node) => node.name === segment);

      if (!existing) {
        existing = {
          id: pathAcc,
          name: segment,
          type: isLeaf ? 'file' : 'folder',
          size: isLeaf ? entry.size : null,
          children: isLeaf ? [] : [],
        };
        currentLevel.push(existing);
      }

      if (!isLeaf) {
        currentLevel = existing.children;
      }
    });
  }

  return root;
}

function FileTreeNode({ node, depth = 0, expandedFolders, onToggleFolder }) {
  if (node.type === 'file') {
    return (
      <li
        style={{ paddingLeft: `${depth * 18 + 12}px` }}
        className="flex items-center justify-between gap-3 py-2 pr-3 rounded-md hover:bg-surface/25 text-xs sm:text-sm"
      >
        <span className="flex items-center gap-2 min-w-0 font-mono">
          <FileCode2 className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
          <span className="truncate text-[var(--df-text)]">{node.name}</span>
        </span>
        {node.size ? (
          <span className="font-mono text-xs text-[var(--df-text-muted)] shrink-0">
            {node.size}
          </span>
        ) : null}
      </li>
    );
  }

  const isExpanded = expandedFolders.has(node.id);

  return (
    <li>
      <button
        type="button"
        onClick={() => onToggleFolder(node.id)}
        aria-expanded={isExpanded}
        style={{ paddingLeft: `${depth * 18 + 8}px` }}
        className="w-full flex items-center gap-2 py-2 pr-3 rounded-md hover:bg-surface/35 text-left text-xs sm:text-sm font-mono font-semibold text-[var(--df-text)] cursor-pointer"
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 text-[var(--df-text-muted)] shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[var(--df-text-muted)] shrink-0" aria-hidden="true" />
        )}
        {isExpanded ? (
          <FolderOpen className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
        ) : (
          <Folder className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
        )}
        <span>{node.name}/</span>
      </button>

      {isExpanded && node.children.length > 0 ? (
        <ul>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

/**
 * Repository Details page (/repositories/:id) with 6 tabs and expandable file tree.
 */
export default function RepositoryDetails() {
  const { id } = useParams();
  const { data: repo, loading, error } = useAsync(() => getRepositoryById(id), [id]);

  const [activeTab, setActiveTab] = useState('overview');
  const [expandedFolders, setExpandedFolders] = useState(() => new Set());

  const treeNodes = useMemo(() => buildFileTree(repo?.fileTree || []), [repo?.fileTree]);

  useEffect(() => {
    document.title = repo ? `${repo.name} — DevFlow AI` : 'Repository Details — DevFlow AI';
  }, [repo]);

  useEffect(() => {
    const initialFolders = new Set();
    function collectFolders(nodes) {
      for (const node of nodes) {
        if (node.type === 'folder') {
          initialFolders.add(node.id);
          collectFolders(node.children);
        }
      }
    }
    collectFolders(treeNodes);
    setExpandedFolders(initialFolders);
  }, [treeNodes]);

  function handleToggleFolder(folderId) {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <SkeletonCard />
        <SkeletonList rows={5} />
      </div>
    );
  }

  if (error || !repo) {
    return (
      <EmptyState
        title="Repository not found"
        description={`No connected repository matches "${id}". Check the repository slug or pick one from My Repositories.`}
        action={
          <Button as={Link} to="/repositories" variant="primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to My Repositories</span>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <Link
          to="/repositories"
          className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to My Repositories</span>
        </Link>

        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-mono text-2xl font-bold text-[var(--df-text)]">{repo.name}</h2>
              <StatusBadge status={repo.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
                <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
                <span>Demo data</span>
              </span>
            </div>
            <p className="text-sm text-[var(--df-text-muted)]">
              {repo.owner} · {repo.language} · Branch <span className="font-mono">{repo.branch}</span> · Updated {repo.updated}
            </p>
          </div>

          <Button
            as={Link}
            to={`/code-analyzer?repo=${encodeURIComponent(repo.id)}`}
            state={{ repoId: repo.id }}
            variant="primary"
            className="self-start sm:self-auto"
          >
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            <span>Analyze Repository</span>
          </Button>
        </section>
      </div>

      {/* 6 Tabs */}
      <div
        role="tablist"
        aria-label="Repository details sections"
        className="flex flex-wrap gap-1.5 border-b border-[var(--df-border)] pb-2"
      >
        {DETAIL_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                selected
                  ? 'bg-primary text-text border border-accent/30 shadow-soft'
                  : 'bg-transparent text-[var(--df-text-muted)] hover:bg-surface/40 hover:text-[var(--df-text)]',
              ].join(' ')}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div role="tabpanel">
        {activeTab === 'overview' ? (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard label="Quality Score" value={repo.qualityScore} suffix="/100" icon={Code2} />
              <StatCard label="Open Issues" value={repo.issuesCount} icon={ScanSearch} />
              <StatCard label="Stars" value={repo.stars} icon={Star} />
              <StatCard label="Default Branch" value={repo.branch} icon={GitBranch} />
            </div>

            <Card title="Repository Overview" subtitle={repo.description} demoLabel>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[var(--df-text)]">
                  Tracked Issues ({repo.issues?.length || 0})
                </h3>
                {!repo.issues || repo.issues.length === 0 ? (
                  <p className="text-xs text-[var(--df-text-muted)]">
                    No open issues detected in the latest simulated scan.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--df-border-subtle)]">
                    {repo.issues.map((issue) => (
                      <li key={issue.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--df-text)]">{issue.title}</p>
                          <p className="font-mono text-xs text-[var(--df-text-muted)]">
                            {issue.file}:{issue.line} · {issue.type}
                          </p>
                        </div>
                        <StatusBadge status={issue.severity} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          </div>
        ) : null}

        {activeTab === 'files' ? (
          <Card title="File Structure" subtitle="Click folders to expand or collapse files" demoLabel>
            <ul aria-label="Repository file tree" className="flex flex-col gap-0.5">
              {treeNodes.map((node) => (
                <FileTreeNode
                  key={node.id}
                  node={node}
                  expandedFolders={expandedFolders}
                  onToggleFolder={handleToggleFolder}
                />
              ))}
            </ul>
          </Card>
        ) : null}

        {activeTab === 'commits' ? (
          <Card title="Recent Commits" subtitle="Simulated webhook commit feed" demoLabel>
            <ul className="divide-y divide-[var(--df-border-subtle)]">
              {(repo.commits || []).map((commit) => (
                <li key={commit.sha} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GitCommit className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--df-text)]">{commit.message}</p>
                      <p className="font-mono text-xs text-[var(--df-text-muted)]">
                        {commit.sha} · {commit.author}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--df-text-muted)]">{commit.date}</span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {activeTab === 'branches' ? (
          <Card title="Branch Information" subtitle="Tracked branches and simulated health status" demoLabel>
            <ul className="divide-y divide-[var(--df-border-subtle)]">
              {(repo.branches || []).map((branch) => (
                <li key={branch.name} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GitBranch className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-[var(--df-text)]">
                          {branch.name}
                        </span>
                        {branch.isDefault ? (
                          <span className="rounded bg-surface/70 px-1.5 py-0.5 text-[11px] font-semibold text-text">
                            Default
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-[var(--df-text-muted)]">
                        {branch.lastCommit} · {branch.updated}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={branch.status} />
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {activeTab === 'contributors' ? (
          <Card title="Contributors" subtitle="Active maintainers and automated scan bots" demoLabel>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(repo.contributors || []).map((handle) => (
                <li
                  key={handle}
                  className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3 flex items-center gap-3"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-text text-xs font-bold border border-accent/25 shrink-0">
                    {handle.replace('@', '').slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-semibold text-[var(--df-text)] truncate">
                      {handle}
                    </p>
                    <p className="text-xs text-[var(--df-text-muted)] flex items-center gap-1">
                      <Users className="h-3 w-3 text-accent" aria-hidden="true" />
                      <span>{handle.includes('bot') ? 'Automation' : 'Maintainer'}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {activeTab === 'history' ? (
          <Card title="Analysis History" subtitle="Past simulated AI code quality scans" demoLabel>
            <ul className="divide-y divide-[var(--df-border-subtle)]">
              {(repo.analysisHistory || []).map((scan) => (
                <li key={scan.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <History className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--df-text)]">{scan.date}</p>
                      <p className="text-xs text-[var(--df-text-muted)]">
                        Score {scan.score}/100 · {scan.issuesFound} issues found
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={scan.status} />
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
