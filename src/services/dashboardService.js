import {
  CODE_QUALITY_TREND,
  ISSUE_DISTRIBUTION,
  NOTIFICATIONS,
  PLATFORM_METRICS,
  RECENT_ANALYSES,
  REPOSITORIES,
} from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const NOTIFICATIONS_STORAGE_KEY = 'notifications';

/**
 * Fetches all Dashboard summary cards, chart datasets, activity rows, and recent analyses.
 */
export async function getDashboardOverview(delayMs) {
  await simulateDelay(delayMs);

  return {
    metrics: { ...PLATFORM_METRICS },
    qualityTrend: CODE_QUALITY_TREND.map((point) => ({ ...point })),
    issueDistribution: ISSUE_DISTRIBUTION.map((item) => ({ ...item })),
    recentActivity: REPOSITORIES.slice(0, 5).map((repo) => ({
      id: repo.id,
      name: repo.name,
      latestCommit: repo.commits[0]?.message || 'Initial commit',
      branch: repo.branch,
      updated: repo.updated,
      status: repo.status,
    })),
    recentAnalyses: RECENT_ANALYSES.map((entry) => ({ ...entry })),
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
