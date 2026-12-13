import { DOCUMENTATION_TYPES, REPOSITORIES } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const SAVED_DOCS_KEY = 'saved_docs';

export function getDocumentationKey(repoId, docType) {
  return `${repoId}:${docType}`;
}

export function getDocSlug(docType = 'README.md') {
  return String(docType)
    .toLowerCase()
    .replace(/\.md$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function buildDocFilename(repoId = 'devflow-core-api', docType = 'README.md') {
  return `${repoId}-${getDocSlug(docType)}.md`;
}

export function buildDocumentationTemplate(repo, docType = 'README.md') {
  const name = repo?.name || 'devflow-core-api';
  const owner = repo?.owner || 'arjun-mehta';
  const desc = repo?.description || 'DevFlow AI service repository.';
  const lang = repo?.language || 'JavaScript';
  const branch = repo?.branch || 'main';
  const firstEntry = repo?.fileTree?.[0];
  const entryFile =
    (typeof firstEntry === 'string' ? firstEntry : firstEntry?.path) || 'src/index.js';
  const langTag = lang.toLowerCase() === 'go' ? 'go' : lang.toLowerCase() === 'python' ? 'python' : 'js';

  switch (docType) {
    case 'API Documentation':
      return `# ${name} — API Documentation

> Demo documentation generated for \`${owner}/${name}\` (${lang}).

## Endpoints Summary

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| \`GET\` | \`/health\` | Public | Returns service readiness and build metadata |
| \`POST\` | \`/v1/analyze\` | Bearer Token | Queues static scan on branch \`${branch}\` |
| \`GET\` | \`/v1/reports/:id\` | Bearer Token | Fetches findings, score, and remediation notes |

## Example Request

\`\`\`bash
curl -X POST https://api.devflow.example/v1/analyze \\
  -H "Authorization: Bearer DEMO_NOT_A_REAL_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"repository":"${name}","branch":"${branch}"}'
\`\`\``;

    case 'Project Architecture':
      return `# ${name} — Project Architecture

${desc}

## Core Layers

| Layer | Primary Entry | Responsibility |
| :--- | :--- | :--- |
| Ingestion | \`${entryFile}\` | Validates inbound events and normalizes inputs |
| Analysis | \`workers/pipeline\` | Executes ${lang} rules and collects diagnostics |
| Persistence | \`storage/repository\` | Stores metrics, alerts, and scan snapshots |

## Data Flow

- **Step 1:** Incoming change on branch \`${branch}\` triggers validation.
- **Step 2:** AST worker parses \`${entryFile}\` into structured findings.
- **Step 3:** Summary metrics sync back to DevFlow AI dashboards.

\`\`\`txt
GitHub Webhook (${branch}) -> Validator -> ${lang} Rule Engine -> Report Store
\`\`\``;

    case 'Installation Guide':
      return `# Installing ${name}

> Simulated setup guide for local ${lang} development on \`${branch}\`.

## Prerequisites

| Dependency | Recommended Version | Notes |
| :--- | :--- | :--- |
| Runtime | ${lang} LTS | Matches CI container |
| Git | 2.40+ | Required for branch \`${branch}\` hooks |
| Environment | \`.env\` | Never commit real credentials |

## Setup Steps

1. Clone \`${owner}/${name}\` on branch \`${branch}\`
2. Copy \`.env.example\` to \`.env\` (use \`DEMO_NOT_A_REAL_KEY\` for local mocks)
3. Install dependencies and run the test suite

\`\`\`bash
git clone https://github.com/${owner}/${name}.git
cd ${name}
cp .env.example .env
\`\`\``;

    case 'Function Documentation':
      return `# ${name} — Function Documentation

Documentation for primary symbols inside \`${entryFile}\` (${lang}).

## \`runRepositoryPass(repoId, options)\`

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| \`repoId\` | \`string\` | \`"${name}"\` | Target repository identifier |
| \`branch\` | \`string\` | \`"${branch}"\` | Branch evaluated during scan |
| \`includeFixes\` | \`boolean\` | \`true\` | Attaches remediation diffs |

## Usage Example

\`\`\`${langTag}
// Simulated invocation example for ${name}
const summary = runRepositoryPass("${name}", { branch: "${branch}" });
\`\`\``;

    case 'Deployment Guide':
      return `# ${name} — Deployment Guide

> Simulated container rollout checklist for \`${name}\` (no live deployments executed).

## Release Stages

| Stage | Target | Verification |
| :--- | :--- | :--- |
| Container Build | \`devflow/${name}:latest\` | Multi-stage image check |
| Security Gate | SAST + Dependencies | 0 critical blockers |
| Health Probe | \`GET /health\` | Expects \`200 OK\` |

## Sample Command

\`\`\`bash
docker build -t devflow/${name}:demo .
docker run --rm -p 3000:3000 -e APP_ENV=demo devflow/${name}:demo
\`\`\``;

    case 'README.md':
    default:
      return `# ${name}

${desc}

## Overview

| Property | Value |
| :--- | :--- |
| Owner | \`${owner}\` |
| Language | ${lang} |
| Primary Branch | \`${branch}\` |
| Primary Entry | \`${entryFile}\` |
| Quality Score | ${repo?.qualityScore ?? 87}/100 |

## Key Features

- Automated static analysis & code smell tracking for ${lang}
- Simulated security alerts & dependency monitoring
- CI/CD readiness insights on \`${branch}\`

## Quick Start

\`\`\`bash
# Demo quick-start commands for ${name}
git checkout ${branch}
npm install
npm test
\`\`\``;
  }
}

/**
 * Fetches repository list, available documentation types, and any saved docs.
 */
export async function getDocumentationWorkspace(delayMs, signal) {
  await simulateDelay(delayMs, signal);
  const savedDocs = getStorageItem(SAVED_DOCS_KEY, {});

  return {
    repositories: REPOSITORIES.map((r) => ({
      id: r.id,
      name: r.name,
      owner: r.owner,
      language: r.language,
      branch: r.branch,
      description: r.description,
      fileTree: r.fileTree,
    })),
    docTypes: [...DOCUMENTATION_TYPES],
    savedDocs: savedDocs && typeof savedDocs === 'object' ? savedDocs : {},
    isDemo: true,
  };
}

/**
 * Generates simulated Markdown documentation for a repository and doc type.
 */
export async function generateDocumentation({ repoId, docType }, optionsOrDelay = 200) {
  const options =
    typeof optionsOrDelay === 'number' ? { delayMs: optionsOrDelay } : optionsOrDelay || {};
  const { delayMs = 200, signal } = options;

  await simulateDelay(delayMs, signal);
  const repo = REPOSITORIES.find((r) => r.id === repoId) || REPOSITORIES[0];
  return {
    repoId: repo.id,
    docType: docType || 'README.md',
    markdown: buildDocumentationTemplate(repo, docType),
    generatedAt: 'Just now (Demo)',
    isDemo: true,
  };
}

/**
 * Persists edited Markdown documentation in LocalStorage per repository and doc type.
 */
export async function saveDocumentation({ repoId, docType, markdown }, delayMs = 100, signal) {
  await simulateDelay(delayMs, signal);
  const current = getStorageItem(SAVED_DOCS_KEY, {});
  const safeMap = current && typeof current === 'object' ? current : {};
  const key = getDocumentationKey(repoId, docType);
  const updated = { ...safeMap, [key]: markdown };
  setStorageItem(SAVED_DOCS_KEY, updated);
  return updated;
}
