import { beforeEach, describe, expect, it } from 'vitest';
import {
  SEVERITY_RANK,
  getDashboardOverview,
  getDevopsOverview,
  getRepositories,
  getSecurityOverview,
  resolveSecurityAlert,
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

  it('combines search, language, and status filters accurately on repositories', async () => {
    const pythonCritical = await getRepositories(
      { search: 'billing', language: 'Python', status: 'Critical' },
      0
    );
    expect(pythonCritical).toHaveLength(1);
    expect(pythonCritical[0].id).toBe('billing-service');

    const emptyMatch = await getRepositories(
      { search: 'billing', language: 'Go', status: 'Healthy' },
      0
    );
    expect(emptyMatch).toHaveLength(0);
  });

  it('returns security summary matching 1 critical, 2 high, 1 medium, 1 low and decrements on resolve', async () => {
    expect(SEVERITY_RANK.Critical).toBeGreaterThan(SEVERITY_RANK.High);
    expect(SEVERITY_RANK.High).toBeGreaterThan(SEVERITY_RANK.Medium);
    expect(SEVERITY_RANK.Medium).toBeGreaterThan(SEVERITY_RANK.Low);

    const security = await getSecurityOverview(0);
    expect(security.summary).toEqual({
      total: 5,
      critical: 1,
      high: 2,
      medium: 1,
      low: 1,
    });

    const updated = await resolveSecurityAlert('sec-01', 0);
    expect(updated.summary).toEqual({
      total: 4,
      critical: 0,
      high: 2,
      medium: 1,
      low: 1,
    });

    const dashboardAfterResolve = await getDashboardOverview(0);
    expect(dashboardAfterResolve.metrics.securityAlertsCount).toBe(4);
    expect(dashboardAfterResolve.metrics.criticalAlertsCount).toBe(0);
  });

  it('filters DevOps pipeline history by status', async () => {
    const all = await getDevopsOverview('All', 0);
    const failed = await getDevopsOverview('Failed', 0);

    expect(all.pipelineHistory.length).toBeGreaterThan(failed.pipelineHistory.length);
    expect(failed.pipelineHistory.every((item) => item.status === 'Failed')).toBe(true);
  });
});
