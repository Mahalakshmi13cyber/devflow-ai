import { DOCUMENTATION_TYPES, REPOSITORIES } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const SAVED_DOCS_KEY = 'saved_docs';

function buildTemplate(repo, docType) {
  const name = repo?.name || 'devflow-core-api';
  const desc = repo?.description || 'DevFlow AI service repository.';
  const lang = repo?.language || 'JavaScript';
  const branch = repo?.branch || 'main';

  switch (docType) {
    case 'API Documentation':
      return `# ${name} — API Documentation\n\n> Demo documentation generated for \`${name}\` (${lang}).\n\n## Authentication\nPass a bearer token in the \`Authorization\` header.\n\n## Endpoints\n- \`GET /health\` — Returns service readiness and build version.\n- \`POST /v1/analyze\` — Queues an AST analysis job on branch \`${branch}\`.`;
    case 'Project Architecture':
      return `# ${name} — Project Architecture\n\n${desc}\n\n## Modules\n- **Ingestion Layer**: Validates webhook signatures and normalizes payloads.\n- **Worker Queue**: Executes static analysis rules with bounded concurrency.\n- **Storage Adapter**: Persists scan summaries and audit history.`;
    case 'Installation Guide':
      return `# Installing ${name}\n\n1. Clone branch \`${branch}\`\n2. Install ${lang} dependencies\n3. Copy \`.env.example\` to \`.env\` and configure runtime keys (never commit real secrets)\n4. Run tests before opening a pull request`;
    case 'Function Documentation':
      return `# ${name} — Function Reference\n\n## \`runAnalysisPass(repoId, options)\`\nExecutes static AST checks and returns categorized issues (\`Bug\`, \`Code Smell\`, \`Vulnerability\`, \`Performance\`).\n\n### Parameters\n- \`repoId\` *(string)*: Unique repository identifier\n- \`options.branch\` *(string)*: Target git branch (default \`${branch}\`)`;
    case 'Deployment Guide':
      return `# ${name} — Deployment Guide\n\n## Simulated Container Checklist\n- Build multi-stage container image tagged with release SHA\n- Run SAST + dependency audit gate\n- Roll out canary instance and verify \`/health\` returns \`200 OK\``;
    case 'README.md':
    default:
      return `# ${name}\n\n${desc}\n\n## Overview\n- **Language:** ${lang}\n- **Primary Branch:** \`${branch}\`\n- **Quality Score:** ${repo?.qualityScore ?? 87}/100\n\n## Quick Start\n\`\`\`bash\n# Install dependencies and run local checks\nnpm install\nnpm test\n\`\`\``;
  }
}

/**
 * Fetches repository list, available documentation types, and any saved docs.
 */
export async function getDocumentationWorkspace(delayMs) {
  await simulateDelay(delayMs);
  const savedDocs = getStorageItem(SAVED_DOCS_KEY, {});

  return {
    repositories: REPOSITORIES.map((r) => ({ id: r.id, name: r.name, language: r.language })),
    docTypes: [...DOCUMENTATION_TYPES],
    savedDocs: savedDocs && typeof savedDocs === 'object' ? savedDocs : {},
    isDemo: true,
  };
}

/**
 * Generates simulated Markdown documentation for a repository and doc type.
 */
export async function generateDocumentation({ repoId, docType }, delayMs = 200) {
  await simulateDelay(delayMs);
  const repo = REPOSITORIES.find((r) => r.id === repoId) || REPOSITORIES[0];
  return {
    repoId: repo.id,
    docType: docType || 'README.md',
    markdown: buildTemplate(repo, docType),
    generatedAt: 'Just now (Demo)',
    isDemo: true,
  };
}

/**
 * Persists edited Markdown documentation in LocalStorage.
 */
export async function saveDocumentation({ repoId, docType, markdown }, delayMs = 100) {
  await simulateDelay(delayMs);
  const current = getStorageItem(SAVED_DOCS_KEY, {});
  const safeMap = current && typeof current === 'object' ? current : {};
  const key = `${repoId}:${docType}`;
  const updated = { ...safeMap, [key]: markdown };
  setStorageItem(SAVED_DOCS_KEY, updated);
  return updated;
}
