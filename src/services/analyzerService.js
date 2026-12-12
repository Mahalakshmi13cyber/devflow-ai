import { ISSUES, PLATFORM_METRICS, REPOSITORIES, SAMPLE_CODE_FILES } from '../data/mockData';
import { simulateDelay } from './delay';

/**
 * Returns repository options and sample files for the Code Analyzer workspace.
 */
export async function getAnalyzerWorkspaceData(delayMs) {
  await simulateDelay(delayMs);

  return {
    repositories: REPOSITORIES.map((repo) => ({ id: repo.id, name: repo.name, language: repo.language })),
    sampleFiles: SAMPLE_CODE_FILES.map((file) => ({ ...file })),
    issues: ISSUES.map((issue) => ({ ...issue })),
    platformScore: PLATFORM_METRICS.qualityScore,
  };
}

/**
 * Simulates analyzing a code snippet and returns score, categorized issues, and suggested refactor.
 */
export async function analyzeCodeSnippet({ repoId, fileName, language, code }, delayMs = 250) {
  await simulateDelay(delayMs);

  const trimmed = (code || '').trim();
  if (!trimmed) {
    throw new Error('Please paste or select code before running analysis.');
  }

  const matchedSample = SAMPLE_CODE_FILES.find(
    (item) => (repoId && item.repoId === repoId && (!fileName || item.fileName === fileName)) || item.fileName === fileName
  );

  const repoIssues = ISSUES.filter((issue) => (!repoId || issue.repoId === repoId));
  const sampleFallback = matchedSample || SAMPLE_CODE_FILES[0];

  const hasConsole = /\bconsole\.log\b/.test(trimmed);
  const hasSqlConcat = /SELECT\s+.*['"]\s*\+/.test(trimmed);
  const hasDemoKey = /DEMO_NOT_A_REAL_KEY|API_KEY\s*=/.test(trimmed);

  const dynamicWarnings = [];
  if (hasSqlConcat) {
    dynamicWarnings.push('Detected raw SQL string concatenation — use parameterized bindings.');
  }
  if (hasDemoKey) {
    dynamicWarnings.push('Detected hardcoded credential placeholder — read secrets from environment variables.');
  }
  if (hasConsole) {
    dynamicWarnings.push('Remove debug console.log calls from production code paths.');
  }

  return {
    repoId: repoId || sampleFallback.repoId,
    fileName: fileName || sampleFallback.fileName,
    language: language || sampleFallback.language,
    qualityScore: matchedSample ? matchedSample.qualityScore : PLATFORM_METRICS.qualityScore,
    complexity: matchedSample ? matchedSample.complexity : 'Cyclomatic: 4 (Low)',
    counts: {
      bugs: repoIssues.filter((i) => i.type === 'Bug').length,
      codeSmells: repoIssues.filter((i) => i.type === 'Code Smell').length,
      vulnerabilities: repoIssues.filter((i) => i.type === 'Vulnerability').length,
      performance: repoIssues.filter((i) => i.type === 'Performance').length,
    },
    issues: repoIssues.slice(0, 8),
    optimizations: dynamicWarnings.length > 0 ? dynamicWarnings : sampleFallback.optimizations,
    originalCode: trimmed,
    improvedCode: matchedSample ? matchedSample.improvedCode : trimmed,
    isDemo: true,
  };
}
