import { ISSUES, PLATFORM_METRICS, REPOSITORIES, SAMPLE_CODE_FILES } from '../data/mockData';
import { simulateDelay } from './delay';

export const ANALYZER_PROGRESS_STEPS = [
  'Parsing AST...',
  'Checking static & security rules...',
  'Generating AI optimization suggestions...',
];

/**
 * Returns repository options, prepared sample files, and supported languages.
 */
export async function getAnalyzerWorkspaceData(delayMs, signal) {
  await simulateDelay(delayMs, signal);

  return {
    repositories: REPOSITORIES.map((repo) => ({
      id: repo.id,
      name: repo.name,
      language: repo.language,
    })),
    sampleFiles: SAMPLE_CODE_FILES.map((file) => ({ ...file })),
    languages: ['JavaScript', 'Python', 'Go'],
    platformScore: PLATFORM_METRICS.qualityScore,
  };
}

/**
 * Simulates analyzing code.
 * Returns prepared findings ONLY when the code matches a prepared sample file;
 * custom or edited code returns an honest demo-mode notice without fabricating findings.
 */
export async function analyzeCodeSnippet(
  { repoId, fileName, language, code, onStep, stepDelayMs = 140, signal },
) {
  const trimmed = (code || '').trim();
  if (!trimmed) {
    throw new Error('Please paste or select code before running analysis.');
  }

  for (const stepLabel of ANALYZER_PROGRESS_STEPS) {
    if (signal?.aborted) {
      const err = new Error('Analysis cancelled');
      err.name = 'AbortError';
      throw err;
    }
    onStep?.(stepLabel);
    await simulateDelay(stepDelayMs, signal);
  }

  const matchedSample = SAMPLE_CODE_FILES.find(
    (item) => item.originalCode.trim() === trimmed
  );

  if (!matchedSample) {
    return {
      isCustomCode: true,
      isDemo: true,
      repoId: repoId || 'custom',
      fileName: fileName || 'custom-snippet',
      language: language || 'JavaScript',
      message:
        'Demo mode cannot analyze custom or edited code. Reset to a prepared sample file to inspect simulated AST findings and suggested refactorings.',
      qualityScore: null,
      complexity: null,
      counts: null,
      issues: [],
      optimizations: [],
      originalCode: trimmed,
      improvedCode: null,
    };
  }

  const lineCount = Math.max(1, trimmed.split('\n').length);
  const matchingIssues = ISSUES.filter(
    (issue) =>
      issue.repoId === matchedSample.repoId &&
      (issue.file === matchedSample.fileName || issue.repoId === matchedSample.repoId)
  )
    .slice(0, 6)
    .map((issue) => ({
      ...issue,
      line: issue.line > lineCount ? Math.min(lineCount, Math.max(1, issue.line % lineCount || 1)) : issue.line,
    }));

  return {
    isCustomCode: false,
    isDemo: true,
    repoId: matchedSample.repoId,
    fileName: matchedSample.fileName,
    language: language || matchedSample.language,
    qualityScore: matchedSample.qualityScore,
    complexity: matchedSample.complexity,
    counts: {
      bugs: matchingIssues.filter((i) => i.type === 'Bug').length,
      codeSmells: matchingIssues.filter((i) => i.type === 'Code Smell').length,
      vulnerabilities: matchingIssues.filter((i) => i.type === 'Vulnerability').length,
      performance: matchingIssues.filter((i) => i.type === 'Performance').length,
    },
    issues: matchingIssues,
    optimizations: [...matchedSample.optimizations],
    originalCode: trimmed,
    improvedCode: matchedSample.improvedCode,
  };
}
