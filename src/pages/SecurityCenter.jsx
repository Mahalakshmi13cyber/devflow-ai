import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SecurityChart } from '../components/charts';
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
import {
  getSecurityOverview,
  resolveSecurityAlert,
  runSecurityScan,
  SECURITY_SCAN_STEPS,
  SEVERITY_RANK,
} from '../services';

/**
 * Security Overview page (Phase 7): vulnerability summary cards, distribution chart,
 * scan history, repository security status, filterable/sortable vulnerability table,
 * detail inspector side panel, and simulated Scan Repository modal.
 */
export default function SecurityCenter() {
  const { showToast } = useToast();
  const { data, loading, error, execute, setData } = useAsync(() => getSecurityOverview(), []);

  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('severity-desc');
  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [resolvingId, setResolvingId] = useState(null);

  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanTargetRepo, setScanTargetRepo] = useState('All repositories');
  const [scanning, setScanning] = useState(false);
  const [scanStepIndex, setScanStepIndex] = useState(-1);
  const [scanStepText, setScanStepText] = useState('');

  const scanAbortRef = useRef(null);
  const severitySelectId = useId();
  const statusSelectId = useId();
  const sortSelectId = useId();
  const scanRepoSelectId = useId();

  useEffect(() => {
    document.title = 'Security Overview — DevFlow AI';
  }, []);

  useEffect(() => {
    return () => {
      if (scanAbortRef.current) {
        scanAbortRef.current.abort();
      }
    };
  }, []);

  const filteredAndSortedAlerts = useMemo(() => {
    const base = data?.alerts || [];
    const filtered = base.filter((alert) => {
      const matchesSeverity = severityFilter === 'All' || alert.severity === severityFilter;
      const matchesStatus = statusFilter === 'All' || alert.status === statusFilter;
      return matchesSeverity && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'severity-desc') {
        const diff = (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      }
      if (sortBy === 'severity-asc') {
        const diff = (SEVERITY_RANK[a.severity] || 0) - (SEVERITY_RANK[b.severity] || 0);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      }
      return Date.parse(b.detectedAt || '') - Date.parse(a.detectedAt || '');
    });
  }, [data?.alerts, severityFilter, statusFilter, sortBy]);

  const activeAlert = useMemo(() => {
    const allAlerts = data?.alerts || [];
    if (selectedAlertId) {
      const exact = allAlerts.find((a) => a.id === selectedAlertId);
      if (exact) return exact;
    }
    return filteredAndSortedAlerts[0] || allAlerts[0] || null;
  }, [data?.alerts, filteredAndSortedAlerts, selectedAlertId]);

  function handleResetFilters() {
    setSeverityFilter('All');
    setStatusFilter('All');
    setSortBy('severity-desc');
  }

  function handleToggleSeveritySort() {
    setSortBy((prev) => (prev === 'severity-desc' ? 'severity-asc' : 'severity-desc'));
  }

  async function handleResolveAlert(alertId) {
    if (!alertId || resolvingId) return;
    setResolvingId(alertId);
    try {
      const updated = await resolveSecurityAlert(alertId);
      setData(updated);
      const resolvedItem = updated.alerts.find((a) => a.id === alertId);
      showToast({
        title: `${resolvedItem?.title || 'Vulnerability'} marked as resolved (demo)`,
        message: 'Security summary cards, distribution chart, and Dashboard alerts updated.',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Unable to update vulnerability status',
        message: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setResolvingId(null);
    }
  }

  function handleOpenScanModal() {
    setScanStepIndex(-1);
    setScanStepText('');
    setScanModalOpen(true);
  }

  function handleCloseScanModal() {
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }
    setScanning(false);
    setScanStepIndex(-1);
    setScanStepText('');
    setScanModalOpen(false);
  }

  async function handleStartScan(event) {
    event.preventDefault();
    if (scanning) return;

    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
    }
    const controller = new AbortController();
    scanAbortRef.current = controller;

    setScanning(true);
    setScanStepIndex(0);
    setScanStepText(SECURITY_SCAN_STEPS[0]);

    try {
      const result = await runSecurityScan(scanTargetRepo, {
        delayMs: 260,
        signal: controller.signal,
        onStep: (stepIdx, text) => {
          setScanStepIndex(stepIdx);
          setScanStepText(text);
        },
      });

      if (controller.signal.aborted) return;

      setData((prev) =>
        prev
          ? {
              ...prev,
              scanHistory: result.scanHistory,
            }
          : prev
      );

      setScanModalOpen(false);
      setScanning(false);
      setScanStepIndex(-1);
      setScanStepText('');
      scanAbortRef.current = null;

      showToast({
        title: `Demo scan completed for ${scanTargetRepo}`,
        message: `Found ${result.findings} open ${result.findings === 1 ? 'alert' : 'alerts'} (simulated — no real scan ran).`,
        variant: 'info',
      });
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) return;
      setScanning(false);
      showToast({
        title: 'Demo scan interrupted',
        message: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  }

  if (error && !loading) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load security overview"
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
  const latestScanLabel = data?.scanHistory?.[0]?.date || 'Simulated data';
  const scanProgressPct =
    scanning && scanStepIndex >= 0
      ? Math.round(((scanStepIndex + 1) / SECURITY_SCAN_STEPS.length) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
              Security Overview
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data</span>
            </span>
          </div>
          <p className="text-sm text-[var(--df-text-muted)]">
            Simulated SAST, secret exposure, and dependency monitoring across your connected
            repositories.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handleOpenScanModal}
          className="self-start sm:self-auto shrink-0"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Scan Repository</span>
        </Button>
      </section>

      {/* 4 Severity Summary Cards */}
      <section
        aria-label="Open security vulnerability counts"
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
              label="Critical Vulnerabilities"
              value={summary.critical}
              icon={AlertCircle}
              accentNumber
              trendLabel={summary.critical > 0 ? 'Immediate fix' : '0 open'}
            />
            <StatCard
              label="High Severity"
              value={summary.high}
              icon={ShieldAlert}
              trendLabel="Review priority"
            />
            <StatCard
              label="Medium Severity"
              value={summary.medium}
              icon={AlertTriangle}
              trendLabel="Dependencies"
            />
            <StatCard
              label="Low Severity"
              value={summary.low}
              icon={Info}
              trendLabel="Hardening"
            />
          </>
        )}
      </section>

      {/* Distribution Chart + Scan History / Repository Security Status */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 min-w-0">
          <SecurityChart data={data?.distribution || []} loading={loading} />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6 min-w-0">
          <Card
            title="Security Scan History"
            subtitle="Simulated scan runs (labelled as demo)"
            actions={
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--df-text-muted)]">
                <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{latestScanLabel}</span>
              </span>
            }
          >
            {loading ? (
              <SkeletonList rows={3} />
            ) : (
              <ul className="divide-y divide-[var(--df-border-subtle)] text-xs sm:text-sm">
                {(data?.scanHistory || []).slice(0, 5).map((entry) => (
                  <li
                    key={entry.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-[var(--df-text)]">
                          {entry.repository}
                        </span>
                        <span className="rounded-full bg-surface/50 border border-[var(--df-border-subtle)] px-2 py-0.5 text-[10px] font-semibold text-text">
                          Demo scan
                        </span>
                      </div>
                      <p className="text-xs text-[var(--df-text-muted)]">
                        {entry.date} · {entry.findings}{' '}
                        {entry.findings === 1 ? 'finding' : 'findings'}
                      </p>
                    </div>
                    <StatusBadge status={entry.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card
            title="Repository Security Status"
            subtitle="Posture derived from unresolved alerts"
          >
            {loading ? (
              <SkeletonList rows={3} />
            ) : (
              <ul className="divide-y divide-[var(--df-border-subtle)] text-xs sm:text-sm">
                {(data?.repoStatus || []).map((repo) => (
                  <li
                    key={repo.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/repositories/${repo.id}`}
                        className="font-mono font-semibold text-[var(--df-text)] hover:text-accent hover:underline truncate block"
                      >
                        {repo.name}
                      </Link>
                      <p className="text-xs text-[var(--df-text-muted)] tabular-nums">
                        {repo.alertsCount} unresolved{' '}
                        {repo.alertsCount === 1 ? 'alert' : 'alerts'}
                      </p>
                    </div>
                    <StatusBadge status={repo.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>

      {/* Vulnerability Table + Detailed Inspector Side Panel */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 min-w-0">
          <Card
            title="Active Vulnerabilities"
            subtitle={`Showing ${filteredAndSortedAlerts.length} of ${(data?.alerts || []).length} tracked security alerts`}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor={severitySelectId}
                    className="text-xs font-semibold text-[var(--df-text-muted)]"
                  >
                    Severity
                  </label>
                  <select
                    id={severitySelectId}
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <option value="All">All severities</option>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor={statusSelectId}
                    className="text-xs font-semibold text-[var(--df-text-muted)]"
                  >
                    Status
                  </label>
                  <select
                    id={statusSelectId}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <option value="All">All statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor={sortSelectId}
                    className="text-xs font-semibold text-[var(--df-text-muted)]"
                  >
                    Sort by
                  </label>
                  <select
                    id={sortSelectId}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <option value="severity-desc">Severity (Critical first)</option>
                    <option value="severity-asc">Severity (Low first)</option>
                    <option value="date-desc">Detected date</option>
                  </select>
                </div>
              </div>
            }
          >
            {loading ? (
              <SkeletonList rows={5} />
            ) : filteredAndSortedAlerts.length === 0 ? (
              <EmptyState
                title="No matching security alerts"
                description="Try clearing the severity or status filters to inspect all tracked alerts."
                action={
                  <Button variant="secondary" onClick={handleResetFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--df-border)] text-xs text-[var(--df-text-muted)]">
                      <th className="py-2.5 pr-3 font-semibold">Vulnerability</th>
                      <th className="py-2.5 px-3 font-semibold">Repository</th>
                      <th className="py-2.5 px-3 font-semibold">File</th>
                      <th className="py-2.5 px-3 font-semibold">
                        <button
                          type="button"
                          onClick={handleToggleSeveritySort}
                          aria-label="Sort by severity"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--df-text-muted)] hover:text-[var(--df-text)] cursor-pointer focus-visible:outline-2 focus-visible:outline-accent rounded"
                        >
                          <span>Severity</span>
                          <ArrowUpDown className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3 font-semibold">Detected Date</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--df-border-subtle)] text-xs sm:text-sm">
                    {filteredAndSortedAlerts.map((alert) => {
                      const isSelected = activeAlert?.id === alert.id;
                      return (
                        <tr
                          key={alert.id}
                          className={[
                            'transition-colors',
                            isSelected ? 'bg-surface/35' : 'hover:bg-surface/20',
                          ].join(' ')}
                        >
                          <td className="py-3 pr-3 font-semibold text-[var(--df-text)]">
                            <div>{alert.title}</div>
                            <div className="text-[11px] font-normal text-[var(--df-text-muted)]">
                              {alert.category}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-mono text-xs whitespace-nowrap">
                            <Link
                              to={`/repositories/${alert.repoId}`}
                              className="text-[var(--df-text)] hover:text-accent hover:underline"
                            >
                              {alert.repository}
                            </Link>
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-[var(--df-text-muted)] whitespace-nowrap">
                            {alert.location}
                          </td>
                          <td className="py-3 px-3">
                            <StatusBadge status={alert.severity} />
                          </td>
                          <td className="py-3 px-3 text-xs text-[var(--df-text-muted)] whitespace-nowrap tabular-nums">
                            {alert.detectedAt}
                          </td>
                          <td className="py-3 px-3">
                            <StatusBadge status={alert.status} />
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <Button
                              variant={isSelected ? 'secondary' : 'ghost'}
                              size="sm"
                              onClick={() => setSelectedAlertId(alert.id)}
                            >
                              View details
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Vulnerability Detail Side Panel */}
        <aside aria-label="Vulnerability details" className="xl:col-span-4 min-w-0">
          <Card title="Vulnerability Details" subtitle="Inspect code context & apply demo resolution">
            {loading ? (
              <SkeletonList rows={4} />
            ) : !activeAlert ? (
              <EmptyState
                title="Select a vulnerability"
                description="Choose View details on any alert in the table to inspect its risky code and recommended fix."
              />
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={activeAlert.severity} />
                    <StatusBadge status={activeAlert.status} />
                  </div>
                  <span className="text-xs text-[var(--df-text-muted)] tabular-nums">
                    Detected {activeAlert.detectedAt}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-[var(--df-text)]">{activeAlert.title}</h3>
                  <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border-subtle)] px-3 py-2 font-mono text-xs text-[var(--df-text-muted)] break-all">
                    {activeAlert.repository} → {activeAlert.location}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--df-text-muted)]">
                    Description
                  </h4>
                  <p className="text-sm text-[var(--df-text)] leading-relaxed">
                    {activeAlert.description}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-accent">
                    Risky Code
                  </h4>
                  <pre className="rounded-md bg-[var(--df-bg)] border border-accent/40 p-3 font-mono text-xs text-[var(--df-text)] overflow-x-auto">
                    <code>{activeAlert.vulnerableSnippet}</code>
                  </pre>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--df-text-muted)]">
                    Recommended Fix
                  </h4>
                  <pre className="rounded-md bg-surface/35 border border-[var(--df-border)] p-3 font-mono text-xs text-[var(--df-text)] overflow-x-auto">
                    <code>{activeAlert.recommendedFix}</code>
                  </pre>
                </div>

                <div className="pt-1 flex flex-col gap-2">
                  <Button
                    variant={activeAlert.status === 'Resolved' ? 'secondary' : 'primary'}
                    disabled={
                      activeAlert.status === 'Resolved' || resolvingId === activeAlert.id
                    }
                    onClick={() => handleResolveAlert(activeAlert.id)}
                    className="w-full"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {activeAlert.status === 'Resolved'
                        ? 'Marked as resolved'
                        : resolvingId === activeAlert.id
                          ? 'Resolving...'
                          : 'Mark as resolved'}
                    </span>
                  </Button>
                  <p className="text-[11px] text-[var(--df-text-muted)]">
                    Demo resolution updates open severity counts, charts, and Dashboard Security
                    Alerts in LocalStorage.
                  </p>
                </div>
              </div>
            )}
          </Card>
        </aside>
      </section>

      {/* Simulated Scan Repository Modal */}
      <Modal
        isOpen={scanModalOpen}
        onClose={handleCloseScanModal}
        title="Scan Repository (Demo)"
        footer={
          <>
            <Button variant="ghost" onClick={handleCloseScanModal}>
              {scanning ? 'Cancel scan' : 'Close'}
            </Button>
            <Button
              type="submit"
              form="security-scan-form"
              variant="primary"
              disabled={scanning}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{scanning ? 'Scanning (Demo)...' : 'Start Demo Scan'}</span>
            </Button>
          </>
        }
      >
        <form id="security-scan-form" onSubmit={handleStartScan} className="flex flex-col gap-4">
          <div className="rounded-md bg-surface/40 border border-[var(--df-border)] px-3 py-2 text-xs text-[var(--df-text)]">
            <strong>Demo scan notice:</strong> This runs a simulated local scan against demo
            metadata. No real static analysis or remote repository scan takes place.
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={scanRepoSelectId}
              className="text-xs font-semibold text-[var(--df-text)]"
            >
              Target repository
            </label>
            <select
              id={scanRepoSelectId}
              value={scanTargetRepo}
              disabled={scanning}
              onChange={(e) => setScanTargetRepo(e.target.value)}
              className="w-full rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-2 text-sm text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
            >
              <option value="All repositories">All repositories (12)</option>
              {(data?.repositories || []).map((repo) => (
                <option key={repo.id} value={repo.name}>
                  {repo.name}
                </option>
              ))}
            </select>
          </div>

          {scanning ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--df-text)]">
                <span>{scanStepText || 'Starting demo scan...'}</span>
                <span className="font-mono tabular-nums">{scanProgressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface/50 overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-150"
                  style={{ width: `${scanProgressPct}%` }}
                />
              </div>
            </div>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}
