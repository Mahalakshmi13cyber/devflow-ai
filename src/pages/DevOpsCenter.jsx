import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Container,
  Copy,
  Download,
  FileCode2,
  GitBranch,
  Play,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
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
import { generateDockerfile, getBuildLogs, getDevopsOverview } from '../services';

/**
 * DevOps Automation Center page (Phase 10):
 * - 4 summary KPI cards calculated from full pipeline history (empty-safe, no NaN)
 * - 5-stage CI/CD pipeline visualization (vertical on mobile, 5-col grid on md+)
 * - Filterable Pipeline History table, Docker Management table, and GitHub Actions with logs modal
 * - Quick Actions: View Pipeline, Generate Dockerfile (Copy + Download), and View Build Logs
 * - All telemetry/logs/Dockerfiles are explicitly simulated with AbortController cleanup on leave
 */
export default function DevOpsCenter() {
  const { showToast } = useToast();
  const { data, loading, error, execute } = useAsync(() => getDevopsOverview('All'), []);

  const [statusFilter, setStatusFilter] = useState('All');
  const [pipelineModalOpen, setPipelineModalOpen] = useState(false);

  const [logsModal, setLogsModal] = useState({
    open: false,
    title: '',
    logs: '',
    loading: false,
  });

  const [dockerModal, setDockerModal] = useState({
    open: false,
    repoName: 'devflow-core-api',
    title: '',
    filename: 'Dockerfile.devflow-core-api',
    content: '',
    loading: false,
  });

  const modalAbortRef = useRef(null);
  const pipelineSectionRef = useRef(null);
  const filterSelectId = useId();
  const dockerRepoSelectId = useId();

  useEffect(() => {
    document.title = 'DevOps Automation Center — DevFlow AI';
  }, []);

  useEffect(() => {
    return () => {
      if (modalAbortRef.current) {
        modalAbortRef.current.abort();
      }
    };
  }, []);

  const filteredHistory = useMemo(() => {
    const base = data?.pipelineHistory || [];
    if (statusFilter === 'All') return base;
    return base.filter((run) => run.status === statusFilter);
  }, [data?.pipelineHistory, statusFilter]);

  function abortPendingModalRequest() {
    if (modalAbortRef.current) {
      modalAbortRef.current.abort();
      modalAbortRef.current = null;
    }
  }

  function handleViewPipeline() {
    if (typeof pipelineSectionRef.current?.scrollIntoView === 'function') {
      pipelineSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    setPipelineModalOpen(true);
  }

  async function handleOpenLogsModal(targetName = 'Build & Deploy Logs') {
    abortPendingModalRequest();
    const controller = new AbortController();
    modalAbortRef.current = controller;

    setLogsModal({
      open: true,
      title: `${targetName} (Simulated)`,
      logs: '',
      loading: true,
    });

    try {
      const result = await getBuildLogs(targetName, {
        delayMs: 120,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      setLogsModal({
        open: true,
        title: result.title,
        logs: result.logs,
        loading: false,
      });
    } catch (err) {
      if (err?.name !== 'AbortError' && !controller.signal.aborted) {
        setLogsModal((prev) => ({
          ...prev,
          loading: false,
          logs: 'Unable to load simulated logs.',
        }));
      }
    } finally {
      if (modalAbortRef.current === controller) {
        modalAbortRef.current = null;
      }
    }
  }

  function handleCloseLogsModal() {
    abortPendingModalRequest();
    setLogsModal((prev) => ({ ...prev, open: false, loading: false }));
  }

  async function loadDockerfileTemplate(repoName) {
    abortPendingModalRequest();
    const controller = new AbortController();
    modalAbortRef.current = controller;

    setDockerModal((prev) => ({
      ...prev,
      open: true,
      repoName,
      loading: true,
    }));

    try {
      const result = await generateDockerfile(repoName, {
        delayMs: 120,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      setDockerModal({
        open: true,
        repoName,
        title: result.title,
        filename: result.filename || `Dockerfile.${repoName}`,
        content: result.logs,
        loading: false,
      });
    } catch (err) {
      if (err?.name !== 'AbortError' && !controller.signal.aborted) {
        setDockerModal((prev) => ({
          ...prev,
          loading: false,
          content: '# Unable to generate simulated Dockerfile template.',
        }));
      }
    } finally {
      if (modalAbortRef.current === controller) {
        modalAbortRef.current = null;
      }
    }
  }

  function handleCloseDockerModal() {
    abortPendingModalRequest();
    setDockerModal((prev) => ({ ...prev, open: false, loading: false }));
  }

  async function handleCopyText(text, label) {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      showToast({
        title: `Copied ${label}`,
        message: 'Copied simulated output to clipboard.',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Copy unavailable',
        message: 'Clipboard access was blocked by the browser.',
        variant: 'error',
      });
    }
  }

  function handleDownloadDockerfile() {
    const filename = dockerModal.filename || 'Dockerfile';
    const blob = new Blob([dockerModal.content], { type: 'text/plain;charset=utf-8' });
    const objectUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(blob)
        : `data:text/plain;charset=utf-8,${encodeURIComponent(dockerModal.content)}`;

    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (
      typeof URL !== 'undefined' &&
      typeof URL.revokeObjectURL === 'function' &&
      objectUrl.startsWith('blob:')
    ) {
      URL.revokeObjectURL(objectUrl);
    }

    showToast({
      title: `Downloaded ${filename}`,
      message: 'Simulated Dockerfile template exported.',
      variant: 'success',
    });
  }

  if (error && !loading) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load DevOps Automation Center"
        description={error}
        action={
          <Button variant="primary" onClick={() => execute()}>
            Retry
          </Button>
        }
      />
    );
  }

  const summary = data?.summary;

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Header + Quick Actions */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
              DevOps Automation Center
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data · Simulated</span>
            </span>
          </div>
          <p className="text-sm text-[var(--df-text-muted)]">
            Simulated CI/CD pipeline runs, container telemetry, and workflow logs (no real builds or
            deployments are executed).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" aria-label="Quick actions">
          <Button variant="secondary" size="sm" onClick={handleViewPipeline} disabled={loading}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Pipeline</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleOpenLogsModal('Build & Deploy Logs')}
            disabled={loading}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Build Logs</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => loadDockerfileTemplate(dockerModal.repoName)}
            disabled={loading}
          >
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate Dockerfile</span>
          </Button>
        </div>
      </section>

      {/* 4 Summary Cards */}
      <section
        aria-label="Pipeline summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {loading || !summary ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            <StatCard
              label="Total Pipeline Runs"
              value={summary.totalRuns}
              icon={Activity}
              trendLabel="Simulated runs"
            />
            <StatCard
              label="Successful Builds"
              value={summary.successfulBuilds}
              icon={CheckCircle2}
              trendLabel="Passed"
            />
            <StatCard
              label="Failed Builds"
              value={summary.failedBuilds}
              icon={XCircle}
              accentNumber
              trendLabel="Needs check"
            />
            <StatCard
              label="Average Build Time"
              value={summary.averageBuildTime}
              icon={Clock}
              trendLabel="Calculated"
            />
          </>
        )}
      </section>

      {/* CI/CD Pipeline Visualization */}
      <section ref={pipelineSectionRef} id="pipeline-visualization">
        <Card
          title="CI/CD Pipeline Visualization"
          subtitle="devflow-core-api · main (Simulated run)"
          actions={
            <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--df-text-muted)]">
              <GitBranch className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>main</span>
            </span>
          }
        >
          {loading ? (
            <SkeletonList rows={2} />
          ) : (
            <ul
              aria-label="CI/CD pipeline stages"
              className="flex flex-col md:grid md:grid-cols-5 gap-3"
            >
              {(data?.stages || []).map((stage, idx) => (
                <li
                  key={stage.id}
                  className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--df-text)]">
                      {idx + 1}. {stage.name}
                    </span>
                    <StatusBadge status={stage.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--df-text-muted)] font-mono tabular-nums">
                    <span>{stage.duration}</span>
                    <span>{stage.lastExecuted}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* Pipeline History + Docker Management + GitHub Actions */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* A. Pipeline History */}
        <div className="xl:col-span-7 min-w-0">
          <Card
            title="Pipeline History"
            subtitle={`Showing ${filteredHistory.length} of ${(data?.pipelineHistory || []).length} simulated workflow runs`}
            actions={
              <div className="flex items-center gap-2">
                <label
                  htmlFor={filterSelectId}
                  className="text-xs font-semibold text-[var(--df-text-muted)]"
                >
                  Status filter
                </label>
                <select
                  id={filterSelectId}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <option value="All">All Statuses</option>
                  <option value="Success">Success</option>
                  <option value="Failed">Failed</option>
                  <option value="Running">Running</option>
                </select>
              </div>
            }
          >
            {loading ? (
              <SkeletonList rows={5} />
            ) : filteredHistory.length === 0 ? (
              <EmptyState
                title="No matching pipeline runs"
                description="Reset the status filter to see all simulated CI/CD runs."
                action={
                  <Button variant="secondary" onClick={() => setStatusFilter('All')}>
                    Show all runs
                  </Button>
                }
              />
            ) : (
              <div className="w-full overflow-x-auto">
                <table
                  aria-label="Pipeline history"
                  className="w-full min-w-[620px] text-left border-collapse"
                >
                  <thead>
                    <tr className="border-b border-[var(--df-border)] text-xs text-[var(--df-text-muted)]">
                      <th className="py-2.5 pr-3 font-semibold">Workflow</th>
                      <th className="py-2.5 px-3 font-semibold">Repository</th>
                      <th className="py-2.5 px-3 font-semibold">Branch</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold">Duration</th>
                      <th className="py-2.5 pl-3 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--df-border-subtle)] text-xs sm:text-sm">
                    {filteredHistory.map((run) => (
                      <tr key={run.id} className="hover:bg-surface/25 transition-colors">
                        <td className="py-3 pr-3 font-semibold text-[var(--df-text)]">
                          {run.workflow}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-[var(--df-text)] whitespace-nowrap">
                          {run.repository}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-[var(--df-text-muted)] whitespace-nowrap">
                          {run.branch}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={run.status} />
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-[var(--df-text)] tabular-nums whitespace-nowrap">
                          {run.duration}
                        </td>
                        <td className="py-3 pl-3 text-xs text-[var(--df-text-muted)] tabular-nums whitespace-nowrap">
                          {run.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Docker Management + GitHub Actions */}
        <div className="xl:col-span-5 flex flex-col gap-6 min-w-0">
          {/* B. Docker Management Table */}
          <Card
            title="Docker Management"
            subtitle="Simulated container image registry"
            actions={<Container className="h-4 w-4 text-accent" aria-hidden="true" />}
          >
            {loading ? (
              <SkeletonList rows={3} />
            ) : (
              <div className="w-full overflow-x-auto">
                <table
                  aria-label="Docker containers"
                  className="w-full min-w-[420px] text-left border-collapse"
                >
                  <thead>
                    <tr className="border-b border-[var(--df-border)] text-xs text-[var(--df-text-muted)]">
                      <th className="py-2 pr-2 font-semibold">Image</th>
                      <th className="py-2 px-2 font-semibold">Version</th>
                      <th className="py-2 px-2 font-semibold">Status</th>
                      <th className="py-2 pl-2 font-semibold">Last Build</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--df-border-subtle)] text-xs">
                    {(data?.dockerImages || []).map((img) => (
                      <tr key={img.id} className="hover:bg-surface/20">
                        <td className="py-2.5 pr-2 font-mono font-semibold text-[var(--df-text)]">
                          {img.name}
                        </td>
                        <td className="py-2.5 px-2 font-mono text-[var(--df-text-muted)]">
                          {img.version}
                        </td>
                        <td className="py-2.5 px-2">
                          <StatusBadge status={img.status} />
                        </td>
                        <td className="py-2.5 pl-2 text-[var(--df-text-muted)] tabular-nums whitespace-nowrap">
                          {img.lastBuild}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* C. GitHub Actions */}
          <Card
            title="GitHub Actions"
            subtitle="Simulated workflow run indicators"
          >
            {loading ? (
              <SkeletonList rows={3} />
            ) : (
              <ul aria-label="GitHub Actions runs" className="divide-y divide-[var(--df-border-subtle)]">
                {(data?.githubActions || []).map((run) => (
                  <li
                    key={run.id}
                    className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-[var(--df-text)] truncate">
                        {run.workflowFile}
                      </div>
                      <div className="text-xs text-[var(--df-text-muted)]">
                        {run.repository} · {run.duration}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={run.status} />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleOpenLogsModal(run.workflowFile)}
                      >
                        View Logs
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>

      {/* View Pipeline Modal */}
      <Modal
        isOpen={pipelineModalOpen}
        onClose={() => setPipelineModalOpen(false)}
        title="Pipeline Stages Overview (Simulated)"
        description="End-to-end simulated stage snapshot for devflow-core-api on main."
        footer={
          <Button variant="primary" size="sm" onClick={() => setPipelineModalOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="rounded-md bg-surface/40 border border-[var(--df-border)] px-3 py-2 text-xs text-[var(--df-text)]">
            <strong>Demo telemetry notice:</strong> All stage timings and execution states are
            simulated. No live deployment or CI job ran.
          </div>
          <ul className="divide-y divide-[var(--df-border-subtle)] text-sm">
            {(data?.stages || []).map((stage) => (
              <li key={stage.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[var(--df-text)]">{stage.name}</div>
                  <div className="text-xs text-[var(--df-text-muted)] font-mono">
                    {stage.duration} · {stage.lastExecuted}
                  </div>
                </div>
                <StatusBadge status={stage.status} />
              </li>
            ))}
          </ul>
        </div>
      </Modal>

      {/* View Logs Modal */}
      <Modal
        isOpen={logsModal.open}
        onClose={handleCloseLogsModal}
        title={logsModal.title || 'Build Logs (Simulated)'}
        description="Simulated runner output — no real workflow execution occurred."
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={logsModal.loading || !logsModal.logs}
              onClick={() => handleCopyText(logsModal.logs, 'logs')}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Logs</span>
            </Button>
            <Button variant="primary" size="sm" onClick={handleCloseLogsModal}>
              Close
            </Button>
          </>
        }
      >
        {logsModal.loading ? (
          <SkeletonList rows={4} />
        ) : (
          <pre className="rounded-md bg-[var(--color-text)] text-[var(--color-background)] border border-[var(--df-border)] p-4 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
            {logsModal.logs}
          </pre>
        )}
      </Modal>

      {/* Generate Dockerfile Modal */}
      <Modal
        isOpen={dockerModal.open}
        onClose={handleCloseDockerModal}
        title={dockerModal.title || 'Generate Dockerfile (Demo)'}
        description="Simulated Dockerfile template preview — no container image is built."
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={dockerModal.loading || !dockerModal.content}
              onClick={() => handleCopyText(dockerModal.content, 'Dockerfile')}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Dockerfile</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={dockerModal.loading || !dockerModal.content}
              onClick={handleDownloadDockerfile}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Dockerfile</span>
            </Button>
            <Button variant="primary" size="sm" onClick={handleCloseDockerModal}>
              Close
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={dockerRepoSelectId}
              className="text-xs font-semibold text-[var(--df-text-muted)]"
            >
              Repository template
            </label>
            <select
              id={dockerRepoSelectId}
              value={dockerModal.repoName}
              disabled={dockerModal.loading}
              onChange={(e) => loadDockerfileTemplate(e.target.value)}
              className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-2 text-sm font-mono text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
            >
              {(data?.repositories || []).map((repo) => (
                <option key={repo.id} value={repo.name}>
                  {repo.name} ({repo.language})
                </option>
              ))}
            </select>
          </div>

          {dockerModal.loading ? (
            <SkeletonList rows={4} />
          ) : (
            <pre className="rounded-md bg-[var(--color-text)] text-[var(--color-background)] border border-[var(--df-border)] p-4 font-mono text-xs leading-relaxed overflow-x-auto">
              <code>{dockerModal.content}</code>
            </pre>
          )}
        </div>
      </Modal>
    </div>
  );
}
