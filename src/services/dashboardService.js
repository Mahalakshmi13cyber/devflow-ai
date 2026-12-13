import {
  CODE_QUALITY_TREND,
  ISSUES,
  NOTIFICATIONS,
  RECENT_ANALYSES,
  REPOSITORIES,
} from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';
import { readSecurityAlertsState, summarizeOpenSecurityAlerts } from './securityService';

const NOTIFICATIONS_STORAGE_KEY = 'notifications';

const ISSUE_CATEGORIES = [
  { key: 'Bug', label: 'Bugs' },
  { key: 'Code Smell', label: 'Code Smells' },
  { key: 'Vulnerability', label: 'Vulnerabilities' },
  { key: 'Performance', label: 'Performance Issues' },
];

export function calculateQualityImprovement(trend) {
  if (!Array.isArray(trend) || trend.length < 2) return 0;
  const first = trend[0]?.score ?? 0;
  const last = trend[trend.length - 1]?.score ?? 0;
  if (first <= 0) return 0;
  return Number((((last - first) / first) * 100).toFixed(1));
}

/**
 * Fetches all Dashboard summary cards, chart datasets, activity rows, and recent analyses.
 * All counts and percentages are derived dynamically from the underlying datasets.
 */
export async function getDashboardOverview(delayMs) {
  await simulateDelay(delayMs);

  const qualityTrend = CODE_QUALITY_TREND.map((point) => ({ ...point }));
  const improvementValue = calculateQualityImprovement(qualityTrend);
  const latestScore = qualityTrend[qualityTrend.length - 1]?.score ?? 0;

  const issueDistribution = ISSUE_CATEGORIES.map(({ key, label }) => ({
    name: label,
    count: ISSUES.filter((issue) => issue.type === key).length,
  }));

  const liveAlerts = readSecurityAlertsState();
  const alertSummary = summarizeOpenSecurityAlerts(liveAlerts);

  const metrics = {
    totalRepositories: REPOSITORIES.length,
    totalIssues: ISSUES.length,
    qualityScore: latestScore,
    qualityImprovement: `${improvementValue >= 0 ? '+' : ''}${improvementValue}%`,
    securityAlertsCount: alertSummary.total,
    criticalAlertsCount: alertSummary.critical,
  };

  return {
    metrics,
    qualityTrend,
    issueDistribution,
    recentActivity: REPOSITORIES.slice(0, 5).map((repo) => ({
      id: repo.id,
      name: repo.name,
      latestCommit: repo.commits[0]?.message || 'Initial commit',
      branch: repo.branch,
      updated: repo.updated,
      status: repo.status,
    })),
    recentAnalyses: RECENT_ANALYSES.map((entry) => ({
      ...entry,
      issues: ISSUES.filter((issue) => issue.repoId === entry.repoId),
    })),
    isDemo: true,
  };
}

/**
 * Fetches notification list, preserving simulated read states in LocalStorage.
 */
export async function getNotifications(delayMs) {
  await simulateDelay(delayMs);
  const stored = getStorageItem(NOTIFICATIONS_STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return NOTIFICATIONS.map((item) => ({ ...item }));
}

/**
 * Marks one or all notifications as read in LocalStorage.
 */
export async function markNotificationRead(notificationId, delayMs = 60) {
  await simulateDelay(delayMs);
  const current = await getNotifications(0);
  const updated = current.map((item) =>
    notificationId === 'all' || item.id === notificationId
      ? { ...item, read: true }
      : item
  );
  setStorageItem(NOTIFICATIONS_STORAGE_KEY, updated);
  return updated;
}
