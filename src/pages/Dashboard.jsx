import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Bug,
  FileText,
  FolderGit2,
  GitBranch,
  PlusCircle,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { IssueChart, QualityChart } from '../components/charts';
import {
  Button,
  Card,
  EmptyState,
  Modal,
  SkeletonCard,
  SkeletonList,
  StatCard,
  StatusBadge,
} from '../components/common';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { connectRepository, getDashboardOverview } from '../services';

/**
 * Main Dashboard overview page (Phase 4).
 * Reads all metrics, charts, activity, and analyses from src/services/.
 */
export default function Dashboard() {
  const { showToast } = useToast();
  const { data, loading, error, execute } = useAsync(() => getDashboardOverview(), []);

  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [connectOpen, setConnectOpen] = useState(false);
  const [repoName, setRepoName] = useState('');
  const [repoLang, setRepoLang] = useState('JavaScript');
  const [connectError, setConnectError] = useState('');
  const [connecting, setConnecting] = useState(false);

  const repoNameId = useId();
  const repoLangId = useId();

  useEffect(() => {
    document.title = 'Dashboard — DevFlow AI';
  }, []);

  async function handleConnectSubmit(event) {
    event.preventDefault();
    const clean = repoName.trim();
    if (!clean) {
      setConnectError('Please enter a repository name.');
      return;
    }

    setConnectError('');
    setConnecting(true);
    try {
      const created = await connectRepository({ name: clean, language: repoLang });
      setConnectOpen(false);
      setRepoName('');
      showToast({
        title: `Connected ${created.name} (demo)`,
        message: 'Simulated GitHub repository added to your workspace.',
        variant: 'success',
      });
    } catch (err) {
      setConnectError(err instanceof Error ? err.message : 'Unable to connect repository.');
    } finally {
      setConnecting(false);
    }
  }

  if (error && !loading) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load dashboard overview"
        description={error}
        action={
          <Button variant="primary" onClick={() => execute()}>
            Retry
          </Button>
        }
      />
    );
  }

  const metrics = data?.metrics;

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Welcome Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
              Good morning, Developer!
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data</span>
            </span>
          </div>
          <p className="text-sm text-[var(--df-text-muted)]">
            Here&apos;s your development overview.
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
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Connect Repository</span>
        </Button>
      </section>

      {/* 4 Summary Cards */}
      <section
        aria-label="Workspace metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {loading || !metrics ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            <StatCard
              label="Total Repositories"
              value={metrics.totalRepositories}
              icon={FolderGit2}
              trendLabel="Synced (demo)"
            />
            <StatCard
              label="Issues Detected"
              value={metrics.totalIssues}
              icon={Bug}
              trendLabel="Across 12 repos"
            />
            <StatCard
              label="Code Quality Score"
              value={metrics.qualityScore}
              suffix="/100"
              icon={ShieldCheck}
              trendLabel={metrics.qualityImprovement}
            />
            <StatCard
              label="Security Alerts"
              value={metrics.securityAlertsCount}
              icon={ShieldAlert}
              accentNumber
              trendLabel={`${metrics.criticalAlertsCount} critical`}
            />
          </>
        )}
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 min-w-0">
          <QualityChart data={data?.qualityTrend || []} loading={loading} />
        </div>
        <div className="lg:col-span-5 min-w-0">
          <IssueChart data={data?.issueDistribution || []} loading={loading} />
        </div>
      </section>

      {/* Activity & Recent Analysis */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 min-w-0">
          <Card
            title="Recent Repository Activity"
            subtitle="Latest simulated commits synced from GitHub"
            actions={
              <Link
                to="/repositories"
                className="text-xs font-semibold text-accent hover:underline"
              >
                View all
              </Link>
            }
          >
            {loading ? (
              <SkeletonList rows={4} />
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[560px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--df-border)] text-xs text-[var(--df-text-muted)]">
                      <th className="py-2.5 pr-3 font-semibold">Repository</th>
                      <th className="py-2.5 px-3 font-semibold">Latest Commit</th>
                      <th className="py-2.5 px-3 font-semibold">Branch</th>
                      <th className="py-2.5 px-3 font-semibold">Updated</th>
                      <th className="py-2.5 pl-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--df-border-subtle)] text-xs sm:text-sm">
                    {(data?.recentActivity || []).map((row) => (
                      <tr key={row.id} className="hover:bg-surface/25 transition-colors">
                        <td className="py-3 pr-3 font-mono text-xs font-semibold">
                          <Link
                            to={`/repositories/${row.id}`}
                            className="text-[var(--df-text)] hover:text-accent hover:underline"
                          >
                            {row.name}
                          </Link>
                        </td>
                        <td className="py-3 px-3 text-[var(--df-text-muted)] max-w-[220px] truncate">
                          {row.latestCommit}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs">
                          <span className="inline-flex items-center gap-1">
                            <GitBranch className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            <span>{row.branch}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[var(--df-text-muted)] whitespace-nowrap tabular-nums">
                          {row.updated}
                        </td>
                        <td className="py-3 pl-3">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="xl:col-span-5 min-w-0">
          <Card
            title="Recent Analysis"
            subtitle="Latest AI static analysis reports"
            actions={
              <Link
                to="/code-analyzer"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Run new
              </Link>
            }
          >
            {loading ? (
              <SkeletonList rows={4} />
            ) : (
              <ul className="divide-y divide-[var(--df-border-subtle)]">
                {(data?.recentAnalyses || []).map((entry) => (
                  <li
                    key={entry.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs sm:text-sm font-semibold text-[var(--df-text)] truncate">
                        {entry.project}
                      </p>
                      <p className="text-xs text-[var(--df-text-muted)]">
                        {entry.date} · {entry.issuesFound} issues found
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="rounded-md bg-surface/65 border border-[var(--df-border-subtle)] px-2 py-0.5 font-mono text-xs font-semibold text-text tabular-nums">
                        {entry.score}/100
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelectedAnalysis(entry)}
                      >
                        View report
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions" className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-[var(--df-text)]">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => {
              setConnectError('');
              setConnectOpen(true);
            }}
            className="text-left rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] p-4 hover:bg-surface/40 transition-colors flex items-center gap-3 cursor-pointer shadow-soft"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary text-text border border-accent/25 shrink-0">
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--df-text)]">Connect Repository</div>
              <div className="text-xs text-[var(--df-text-muted)]">Sync a demo GitHub repo</div>
            </div>
          </button>

          <Link
            to="/code-analyzer"
            className="rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] p-4 hover:bg-surface/40 transition-colors flex items-center gap-3 shadow-soft"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-surface/75 text-accent border border-[var(--df-border-subtle)] shrink-0">
              <ScanSearch className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--df-text)]">Analyze Code</div>
              <div className="text-xs text-[var(--df-text-muted)]">Run AI static audit</div>
            </div>
          </Link>

          <Link
            to="/ai-assistant"
            className="rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] p-4 hover:bg-surface/40 transition-colors flex items-center gap-3 shadow-soft"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-surface/75 text-accent border border-[var(--df-border-subtle)] shrink-0">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--df-text)]">Open AI Assistant</div>
              <div className="text-xs text-[var(--df-text-muted)]">Chat with your codebase</div>
            </div>
          </Link>

          <Link
            to="/documentation"
            className="rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] p-4 hover:bg-surface/40 transition-colors flex items-center gap-3 shadow-soft"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-surface/75 text-accent border border-[var(--df-border-subtle)] shrink-0">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--df-text)]">
                Generate Documentation
              </div>
              <div className="text-xs text-[var(--df-text-muted)]">Create README &amp; API docs</div>
            </div>
          </Link>
        </div>
      </section>

      {/* View Analysis Report Modal */}
      <Modal
        isOpen={Boolean(selectedAnalysis)}
        onClose={() => setSelectedAnalysis(null)}
        title={selectedAnalysis ? `Analysis Report — ${selectedAnalysis.project}` : ''}
        description={
          selectedAnalysis
            ? `Simulated static audit on ${selectedAnalysis.date} · Score ${selectedAnalysis.score}/100`
            : ''
        }
        size="lg"
        footer={
          <>
            <Button
              as={Link}
              to="/code-analyzer"
              variant="secondary"
              size="sm"
              onClick={() => setSelectedAnalysis(null)}
            >
              Open in Code Analyzer
            </Button>
            <Button variant="primary" size="sm" onClick={() => setSelectedAnalysis(null)}>
              Close
            </Button>
          </>
        }
      >
        {selectedAnalysis ? (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-[var(--df-text-muted)]">
              Showing {selectedAnalysis.issues?.length || 0} tracked findings for{' '}
              <span className="font-mono font-semibold text-[var(--df-text)]">
                {selectedAnalysis.project}
              </span>{' '}
              (demo data).
            </p>
            {(selectedAnalysis.issues || []).length === 0 ? (
              <p className="text-sm text-[var(--df-text-muted)]">No open issues recorded.</p>
            ) : (
              <ul className="divide-y divide-[var(--df-border-subtle)] max-h-72 overflow-y-auto">
                {selectedAnalysis.issues.map((issue) => (
                  <li key={issue.id} className="py-2.5 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--df-text)]">
                        {issue.title}
                      </span>
                      <StatusBadge status={issue.severity} />
                    </div>
                    <p className="font-mono text-xs text-[var(--df-text-muted)]">
                      {issue.file}:{issue.line} · {issue.type}
                    </p>
                    <p className="text-xs text-[var(--df-text-muted)]">{issue.suggestedFix}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </Modal>

      {/* Connect Repository Modal */}
      <Modal
        isOpen={connectOpen}
        onClose={() => setConnectOpen(false)}
        title="Connect GitHub Repository (Demo)"
        description="Simulated connection — adds a local demo repository entry."
        size="sm"
      >
        <form onSubmit={handleConnectSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={repoNameId} className="text-xs font-semibold text-[var(--df-text)]">
              Repository name
            </label>
            <input
              id={repoNameId}
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              placeholder="e.g. edge-api-gateway"
              className="w-full px-3.5 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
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

          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setConnectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={connecting}>
              Connect Demo Repo
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
