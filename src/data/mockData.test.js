import { describe, expect, it } from 'vitest';
import {
  DOCKER_IMAGES,
  ISSUE_DISTRIBUTION,
  ISSUES,
  NOTIFICATIONS,
  PIPELINE_HISTORY,
  PIPELINE_STAGES,
  PLATFORM_METRICS,
  REPOSITORIES,
  SAMPLE_CODE_FILES,
  SECURITY_ALERTS,
} from './mockData';

describe('mockData counts and AGENTS.md invariants', () => {
  it('has exactly 12 repositories with complete detail fields', () => {
    expect(REPOSITORIES).toHaveLength(12);
    expect(PLATFORM_METRICS.totalRepositories).toBe(12);

    for (const repo of REPOSITORIES) {
      expect(repo.name).toBeTruthy();
      expect(repo.owner).toBeTruthy();
      expect(repo.description).toBeTruthy();
      expect(repo.language).toBeTruthy();
      expect(typeof repo.stars).toBe('number');
      expect(repo.branch).toBeTruthy();
      expect(repo.updated).toBeTruthy();
      expect(repo.status).toBeTruthy();
      expect(repo.fileTree.length).toBeGreaterThan(0);
      expect(repo.commits.length).toBeGreaterThan(0);
      expect(repo.contributors.length).toBeGreaterThan(0);
      expect(repo.analysisHistory.length).toBeGreaterThan(0);
    }
  });

  it('has exactly 38 issues matching 11 bugs, 17 code smells, 5 vulnerabilities, 5 performance', () => {
    expect(ISSUES).toHaveLength(38);
    expect(PLATFORM_METRICS.totalIssues).toBe(38);
    expect(PLATFORM_METRICS.qualityScore).toBe(87);

    const bugs = ISSUES.filter((i) => i.type === 'Bug');
    const smells = ISSUES.filter((i) => i.type === 'Code Smell');
    const vulns = ISSUES.filter((i) => i.type === 'Vulnerability');
    const perf = ISSUES.filter((i) => i.type === 'Performance');

    expect(bugs).toHaveLength(11);
    expect(smells).toHaveLength(17);
    expect(vulns).toHaveLength(5);
    expect(perf).toHaveLength(5);

    const distributionSum = ISSUE_DISTRIBUTION.reduce((sum, item) => sum + item.count, 0);
    expect(distributionSum).toBe(38);
  });

  it('has exactly 5 security alerts matching 1 critical, 2 high, 1 medium, 1 low', () => {
    expect(SECURITY_ALERTS).toHaveLength(5);
    expect(PLATFORM_METRICS.securityAlertsCount).toBe(5);

    const bySeverity = {
      Critical: SECURITY_ALERTS.filter((a) => a.severity === 'Critical'),
      High: SECURITY_ALERTS.filter((a) => a.severity === 'High'),
      Medium: SECURITY_ALERTS.filter((a) => a.severity === 'Medium'),
      Low: SECURITY_ALERTS.filter((a) => a.severity === 'Low'),
    };

    expect(bySeverity.Critical).toHaveLength(1);
    expect(bySeverity.High).toHaveLength(2);
    expect(bySeverity.Medium).toHaveLength(1);
    expect(bySeverity.Low).toHaveLength(1);

    // Check required alert categories and obviously fake secret placeholder
    expect(bySeverity.Critical[0].title.toLowerCase()).toContain('api key');
    expect(bySeverity.Critical[0].vulnerableSnippet).toContain('DEMO_NOT_A_REAL_KEY');

    const highTitles = bySeverity.High.map((a) => a.title.toLowerCase()).join(' ');
    expect(highTitles).toContain('sql injection');
    expect(highTitles).toContain('cross-site scripting');

    expect(bySeverity.Medium[0].title.toLowerCase()).toContain('dependencies');
    expect(bySeverity.Low[0].title.toLowerCase()).toContain('input validation');
  });

  it('includes pipelines, Docker images, notifications, and sample code', () => {
    expect(PIPELINE_STAGES).toHaveLength(5);
    expect(PIPELINE_HISTORY.length).toBeGreaterThanOrEqual(4);
    expect(DOCKER_IMAGES.length).toBeGreaterThanOrEqual(2);
    expect(NOTIFICATIONS.length).toBeGreaterThanOrEqual(3);
    expect(SAMPLE_CODE_FILES.length).toBeGreaterThanOrEqual(3);
  });
});
