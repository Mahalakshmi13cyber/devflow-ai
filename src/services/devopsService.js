import {
  DOCKER_IMAGES,
  GITHUB_ACTIONS_RUNS,
  PIPELINE_HISTORY,
  PIPELINE_STAGES,
  SIMULATED_BUILD_LOGS,
} from '../data/mockData';
import { simulateDelay } from './delay';

/**
 * Fetches simulated CI/CD summary cards, pipeline stages, history, Docker images, and GitHub Actions.
 */
export async function getDevopsOverview(statusFilter = 'All', delayMs) {
  await simulateDelay(delayMs);

  const history =
    statusFilter === 'All'
      ? PIPELINE_HISTORY
      : PIPELINE_HISTORY.filter((run) => run.status === statusFilter);

  return {
    summary: {
      totalRuns: PIPELINE_HISTORY.length,
      successfulBuilds: PIPELINE_HISTORY.filter((r) => r.status === 'Success').length,
      failedBuilds: PIPELINE_HISTORY.filter((r) => r.status === 'Failed').length,
      averageBuildTime: '1m 20s',
    },
    stages: PIPELINE_STAGES.map((s) => ({ ...s })),
    pipelineHistory: history.map((item) => ({ ...item })),
    dockerImages: DOCKER_IMAGES.map((img) => ({ ...img })),
    githubActions: GITHUB_ACTIONS_RUNS.map((run) => ({ ...run })),
    isDemo: true,
  };
}

/**
 * Returns simulated build logs for a selected workflow or stage.
 */
export async function getBuildLogs(targetName = 'Build Logs', delayMs = 120) {
  await simulateDelay(delayMs);
  return {
    title: targetName,
    logs: `[target: ${targetName}]\n${SIMULATED_BUILD_LOGS}`,
    isDemo: true,
  };
}

/**
 * Returns a sample simulated Dockerfile for quick-action preview.
 */
export async function generateDockerfile(repoName = 'devflow-core-api', delayMs = 140) {
  await simulateDelay(delayMs);
  return {
    title: `Generated Dockerfile (${repoName})`,
    logs: `# Simulated Dockerfile for ${repoName}\nFROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD ["node", "src/index.js"]`,
    isDemo: true,
  };
}
