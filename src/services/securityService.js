import { REPOSITORIES, SECURITY_ALERTS, SECURITY_SCAN_HISTORY } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const SECURITY_ALERTS_STORAGE_KEY = 'security_alerts';
const SECURITY_SCANS_STORAGE_KEY = 'security_scans';

export const SEVERITY_RANK = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export const SECURITY_SCAN_STEPS = [
  'Enumerating repository files (demo)...',
  'Scanning for hardcoded secrets & API keys...',
  'Evaluating SQL injection, XSS & input validation patterns...',
  'Compiling demo security report & scan history...',
];

/**
 * Reads security alerts with any persisted status updates merged from LocalStorage.
 */
export function readSecurityAlertsState() {
  const storedStatuses = getStorageItem(SECURITY_ALERTS_STORAGE_KEY, null);
  const statusMap =
    storedStatuses && typeof storedStatuses === 'object' && !Array.isArray(storedStatuses)
      ? storedStatuses
      : {};

  return SECURITY_ALERTS.map((alert) => {
    const override = statusMap[alert.id];
    return typeof override === 'string' && override
      ? { ...alert, status: override }
      : { ...alert };
  });
}

/**
 * Counts unresolved security alerts (`status !== 'Resolved'`) by severity.
 */
export function summarizeOpenSecurityAlerts(alerts = []) {
  const unresolved = alerts.filter((alert) => alert.status !== 'Resolved');
  return {
    total: unresolved.length,
    critical: unresolved.filter((a) => a.severity === 'Critical').length,
    high: unresolved.filter((a) => a.severity === 'High').length,
    medium: unresolved.filter((a) => a.severity === 'Medium').length,
    low: unresolved.filter((a) => a.severity === 'Low').length,
  };
}

function readScanHistoryState() {
  const customScans = getStorageItem(SECURITY_SCANS_STORAGE_KEY, null);
  const savedEntries = Array.isArray(customScans) ? customScans : [];
  const seededEntries = SECURITY_SCAN_HISTORY.map((entry) => ({ ...entry, isDemo: true }));
  return [...savedEntries, ...seededEntries];
}

function buildSecurityPayload() {
  const alerts = readSecurityAlertsState();
  const summary = summarizeOpenSecurityAlerts(alerts);
  const distribution = [
    { name: 'Critical', count: summary.critical },
    { name: 'High', count: summary.high },
    { name: 'Medium', count: summary.medium },
    { name: 'Low', count: summary.low },
  ];

  const repoStatus = REPOSITORIES.slice(0, 6).map((repo) => {
    const repoOpenAlerts = alerts.filter(
      (alert) => alert.repoId === repo.id && alert.status !== 'Resolved'
    );
    const hasCritical = repoOpenAlerts.some((alert) => alert.severity === 'Critical');
    const securityStatus = hasCritical
      ? 'Action Needed'
      : repoOpenAlerts.length > 0
        ? 'Needs Review'
        : 'Protected';

    return {
      id: repo.id,
      name: repo.name,
      status: securityStatus,
      alertsCount: repoOpenAlerts.length,
    };
  });

  return {
    summary,
    distribution,
    alerts,
    scanHistory: readScanHistoryState(),
    repoStatus,
    repositories: REPOSITORIES.map((repo) => ({ id: repo.id, name: repo.name })),
    isDemo: true,
  };
}

/**
 * Fetches security alerts, severity summary counts, scan history, and per-repo security status.
 */
export async function getSecurityOverview(delayMs, signal) {
  await simulateDelay(delayMs, signal);
  return buildSecurityPayload();
}

/**
 * Marks a security alert as Resolved in LocalStorage and returns the updated security overview.
 */
export async function resolveSecurityAlert(alertId, delayMs = 100, signal) {
  await simulateDelay(delayMs, signal);

  const storedStatuses = getStorageItem(SECURITY_ALERTS_STORAGE_KEY, null);
  const nextMap =
    storedStatuses && typeof storedStatuses === 'object' && !Array.isArray(storedStatuses)
      ? { ...storedStatuses }
      : {};

  if (!SECURITY_ALERTS.some((alert) => alert.id === alertId)) {
    throw new Error('Vulnerability record not found.');
  }

  nextMap[alertId] = 'Resolved';
  setStorageItem(SECURITY_ALERTS_STORAGE_KEY, nextMap);

  return {
    ...buildSecurityPayload(),
    resolvedId: alertId,
  };
}

/**
 * Simulates a security scan across repositories or a single target repository with cancellable progress.
 */
export async function runSecurityScan(repoName = 'All repositories', optionsOrDelay = 260) {
  const options =
    typeof optionsOrDelay === 'number' ? { delayMs: optionsOrDelay } : optionsOrDelay || {};
  const { delayMs = 200, signal, onStep } = options;

  const totalSteps = SECURITY_SCAN_STEPS.length;
  const perStepDelay = delayMs <= 0 ? 0 : Math.max(40, Math.round(delayMs / totalSteps));

  for (let index = 0; index < totalSteps; index += 1) {
    onStep?.(index, SECURITY_SCAN_STEPS[index]);
    await simulateDelay(perStepDelay, signal);
  }

  const alerts = readSecurityAlertsState();
  const openAlerts = alerts.filter((alert) => alert.status !== 'Resolved');
  const findings =
    repoName === 'All repositories'
      ? openAlerts.length
      : openAlerts.filter((alert) => alert.repository === repoName).length;

  const entry = {
    id: `scan-${Date.now()}`,
    repository: repoName,
    date: 'Just now · Demo scan',
    findings,
    status: findings > 0 ? 'Needs Review' : 'Passed',
    isDemo: true,
  };

  const existing = getStorageItem(SECURITY_SCANS_STORAGE_KEY, null);
  const nextSaved = [entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 12);
  setStorageItem(SECURITY_SCANS_STORAGE_KEY, nextSaved);

  return {
    ...entry,
    entry,
    scanHistory: readScanHistoryState(),
    isDemo: true,
  };
}
