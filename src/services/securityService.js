import { REPOSITORIES, SECURITY_ALERTS, SECURITY_SCAN_HISTORY } from '../data/mockData';
import { simulateDelay } from './delay';

/**
 * Fetches security alerts, severity summary counts, scan history, and per-repo security status.
 */
export async function getSecurityOverview(delayMs) {
  await simulateDelay(delayMs);

  const alerts = SECURITY_ALERTS.map((alert) => ({ ...alert }));
  const summary = {
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === 'Critical').length,
    high: alerts.filter((a) => a.severity === 'High').length,
    medium: alerts.filter((a) => a.severity === 'Medium').length,
    low: alerts.filter((a) => a.severity === 'Low').length,
  };

  return {
    summary,
    alerts,
    scanHistory: SECURITY_SCAN_HISTORY.map((entry) => ({ ...entry })),
    repoStatus: REPOSITORIES.slice(0, 6).map((repo) => ({
      id: repo.id,
      name: repo.name,
      status: repo.status,
      alertsCount: alerts.filter((a) => a.repoId === repo.id).length,
    })),
    isDemo: true,
  };
}

/**
 * Simulates a security scan across repositories or a single target repository.
 */
export async function runSecurityScan(repoName = 'All repositories', delayMs = 260) {
  await simulateDelay(delayMs);

  return {
    id: `scan-${Date.now()}`,
    repository: repoName,
    date: 'Just now (Demo)',
    findings: repoName === 'All repositories' ? SECURITY_ALERTS.length : SECURITY_ALERTS.filter((a) => a.repository === repoName).length,
    status: 'Completed (Demo)',
    isDemo: true,
  };
}
