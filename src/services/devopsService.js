import {
  DOCKER_IMAGES,
  GITHUB_ACTIONS_RUNS,
  PIPELINE_HISTORY,
  PIPELINE_STAGES,
  REPOSITORIES,
  SIMULATED_BUILD_LOGS,
} from '../data/mockData';
import { simulateDelay } from './delay';

/**
 * Parses a duration string like "1m 42s" or "58s" into seconds. Returns null if unparseable.
 */
export function parseDurationSeconds(durationText) {
  const raw = String(durationText || '').trim();
  if (!raw) return null;

  const minMatch = raw.match(/(\d+)\s*m/);
  const secMatch = raw.match(/(\d+)\s*s/);
  if (!minMatch && !secMatch) return null;

  const mins = minMatch ? Number(minMatch[1]) : 0;
  const secs = secMatch ? Number(secMatch[1]) : 0;
  if (!Number.isFinite(mins) || !Number.isFinite(secs)) return null;
  return mins * 60 + secs;
}

/**
 * Formats integer seconds into "Xm YYs" or "Xs". Never returns NaN.
 */
export function formatDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '0s';
  }
  const rounded = Math.round(totalSeconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

/**
 * Calculates KPI card metrics from the pipeline history list.
 * Safely handles empty arrays without producing NaN.
 */
export function calculateDevopsSummary(history = []) {
  const list = Array.isArray(history) ? history : [];
  const totalRuns = list.length;
  const successfulBuilds = list.filter((run) => run.status === 'Success').length;
  const failedBuilds = list.filter((run) => run.status === 'Failed').length;

  const durations = list
    .map((run) => parseDurationSeconds(run?.duration))
    .filter((sec) => typeof sec === 'number' && Number.isFinite(sec));

  const avgSeconds =
    durations.length > 0
      ? durations.reduce((sum, sec) => sum + sec, 0) / durations.length
      : 0;

  return {
    totalRuns,
    successfulBuilds,
    failedBuilds,
    averageBuildTime: formatDuration(avgSeconds),
  };
}

/**
 * Fetches simulated CI/CD summary cards, pipeline stages, history, Docker images, and GitHub Actions.
 */
export async function getDevopsOverview(statusFilter = 'All', delayMs, signal) {
  await simulateDelay(delayMs, signal);

  const filteredHistory =
    statusFilter === 'All'
      ? PIPELINE_HISTORY
      : PIPELINE_HISTORY.filter((run) => run.status === statusFilter);

  return {
    summary: calculateDevopsSummary(PIPELINE_HISTORY),
    stages: PIPELINE_STAGES.map((s) => ({ ...s })),
    pipelineHistory: filteredHistory.map((item) => ({ ...item })),
    dockerImages: DOCKER_IMAGES.map((img) => ({ ...img })),
    githubActions: GITHUB_ACTIONS_RUNS.map((run) => ({ ...run })),
    repositories: REPOSITORIES.map((repo) => ({
      id: repo.id,
      name: repo.name,
      language: repo.language,
    })),
    isDemo: true,
  };
}

/**
 * Returns simulated build logs for a selected workflow or stage.
 */
export async function getBuildLogs(targetName = 'Build & Deploy Logs', optionsOrDelay = 120) {
  const options =
    typeof optionsOrDelay === 'number' ? { delayMs: optionsOrDelay } : optionsOrDelay || {};
  const { delayMs = 120, signal } = options;

  await simulateDelay(delayMs, signal);

  const isFailedRun = String(targetName).includes('198') || String(targetName).toLowerCase().includes('fail');
  const body = isFailedRun
    ? `[09:18:01] [Demo] Simulated runner initialized (ubuntu-24.04)\n[09:18:04] Auditing billing-service dependencies...\n[09:18:19] Flagged pyyaml==5.4.1 (Medium advisory) & hardcoded DEMO_NOT_A_REAL_KEY\n[09:18:22] Simulated workflow exited with status 1 (no live job ran)`
    : SIMULATED_BUILD_LOGS;

  return {
    title: `${targetName} (Simulated)`,
    logs: `# Demo logs for ${targetName} (simulated — no real runner executed)\n${body}`,
    isDemo: true,
  };
}

/**
 * Returns a sample simulated Dockerfile for quick-action preview.
 */
export async function generateDockerfile(repoName = 'devflow-core-api', optionsOrDelay = 140) {
  const options =
    typeof optionsOrDelay === 'number' ? { delayMs: optionsOrDelay } : optionsOrDelay || {};
  const { delayMs = 140, signal } = options;

  await simulateDelay(delayMs, signal);

  const repo = REPOSITORIES.find((r) => r.name === repoName || r.id === repoName);
  const lang = repo?.language || 'JavaScript';

  let template;
  if (lang === 'Python') {
    template = `# Simulated Dockerfile for ${repoName} (Demo only — no real image built)\nFROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE 8000\nCMD ["python", "-m", "uvicorn", "app:main", "--host", "0.0.0.0", "--port", "8000"]`;
  } else if (lang === 'Go') {
    template = `# Simulated Dockerfile for ${repoName} (Demo only — no real image built)\nFROM golang:1.23-alpine AS builder\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /out/service ./cmd/parser\n\nFROM alpine:3.20\nCOPY --from=builder /out/service /usr/local/bin/service\nENTRYPOINT ["service"]`;
  } else {
    template = `# Simulated Dockerfile for ${repoName} (Demo only — no real image built)\nFROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD ["node", "src/index.js"]`;
  }

  return {
    title: `Generated Dockerfile — ${repoName} (Demo)`,
    filename: `Dockerfile.${repoName}`,
    logs: template,
    isDemo: true,
  };
}
