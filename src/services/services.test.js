import { beforeEach, describe, expect, it } from 'vitest';
import {
  getDashboardOverview,
  getDevopsOverview,
  getRepositories,
  getSecurityOverview,
} from './index';

describe('async service layer', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns consistent dashboard metrics and 12 repositories', async () => {
    const dashboard = await getDashboardOverview(0);
    const repos = await getRepositories({}, 0);

    expect(dashboard.metrics.totalRepositories).toBe(12);
    expect(dashboard.metrics.totalIssues).toBe(38);
    expect(dashboard.metrics.qualityScore).toBe(87);
    expect(dashboard.metrics.securityAlertsCount).toBe(5);
    expect(repos).toHaveLength(12);
  });

  it('returns security summary matching 1 critical, 2 high, 1 medium, 1 low', async () => {
    const security = await getSecurityOverview(0);

    expect(security.summary).toEqual({
      total: 5,
      critical: 1,
      high: 2,
      medium: 1,
      low: 1,
    });
  });

  it('filters DevOps pipeline history by status', async () => {
    const all = await getDevopsOverview('All', 0);
    const failed = await getDevopsOverview('Failed', 0);

    expect(all.pipelineHistory.length).toBeGreaterThan(failed.pipelineHistory.length);
    expect(failed.pipelineHistory.every((item) => item.status === 'Failed')).toBe(true);
  });
});
