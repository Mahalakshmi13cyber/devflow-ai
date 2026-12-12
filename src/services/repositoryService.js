import { ISSUES, REPOSITORIES } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const EXTRA_REPOS_KEY = 'connected_repos';

function loadAllRepositories() {
  const extra = getStorageItem(EXTRA_REPOS_KEY, []);
  const validExtra = Array.isArray(extra) ? extra : [];
  return [...validExtra, ...REPOSITORIES];
}

/**
 * Returns repositories filtered optionally by search query, language, or status.
 */
export async function getRepositories({ search = '', language = 'All', status = 'All' } = {}, delayMs) {
  await simulateDelay(delayMs);
  const q = search.trim().toLowerCase();

  return loadAllRepositories().filter((repo) => {
    const matchesSearch =
      !q ||
      repo.name.toLowerCase().includes(q) ||
      repo.owner.toLowerCase().includes(q) ||
      repo.description.toLowerCase().includes(q);
    const matchesLang = language === 'All' || repo.language === language;
    const matchesStatus = status === 'All' || repo.status === status;
    return matchesSearch && matchesLang && matchesStatus;
  });
}

function buildRepoBranches(repo) {
  const branches = [
    {
      name: repo.branch,
      isDefault: repo.branch === 'main',
      status: repo.status,
      lastCommit: repo.commits[0]?.message || 'Latest commit',
      updated: repo.updated,
    },
  ];
  if (repo.branch !== 'main') {
    branches.push({
      name: 'main',
      isDefault: true,
      status: 'Healthy',
      lastCommit: 'chore: sync release baseline',
      updated: '2d ago',
    });
  }
  branches.push({
    name: 'develop',
    isDefault: false,
    status: 'Healthy',
    lastCommit: 'ci: verify automated test matrix',
    updated: '3d ago',
  });
  return branches;
}

/**
 * Fetches full repository details and matching detected issues by repo id.
 */
export async function getRepositoryById(repoId, delayMs) {
  await simulateDelay(delayMs);
  const repo = loadAllRepositories().find((item) => item.id === repoId);
  if (!repo) {
    throw new Error(`Repository "${repoId}" was not found.`);
  }
  const issues = ISSUES.filter((issue) => issue.repoId === repo.id);
  const branches = Array.isArray(repo.branches) ? repo.branches : buildRepoBranches(repo);
  return { ...repo, branches, issues };
}

/**
 * Simulates connecting a new GitHub repository and persisting it in LocalStorage.
 */
export async function connectRepository({ name, owner = '@arjun-dev', language = 'JavaScript', description }, delayMs = 200) {
  await simulateDelay(delayMs);
  const rawInput = (name || '').trim();
  if (!rawInput) {
    throw new Error('Repository name is required.');
  }

  let resolvedOwner = owner;
  let cleanName = rawInput;
  if (rawInput.includes('/')) {
    const parts = rawInput.split('/').filter(Boolean);
    if (parts.length >= 2) {
      resolvedOwner = parts[0].startsWith('@') ? parts[0] : `@${parts[0]}`;
      cleanName = parts[parts.length - 1];
    }
  }

  const id = cleanName.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  const existing = loadAllRepositories();
  if (existing.some((r) => r.id === id)) {
    throw new Error(`Repository "${cleanName}" is already connected.`);
  }

  const newRepo = {
    id,
    name: cleanName,
    owner: resolvedOwner,
    description: description?.trim() || 'Newly connected GitHub repository ready for simulated AI scan.',
    language,
    stars: 1,
    branch: 'main',
    updated: 'Just now',
    status: 'Healthy',
    qualityScore: 88,
    issuesCount: 0,
    fileTree: [
      { path: 'README.md', type: 'file', size: '1.2 KB' },
      { path: 'src/index.js', type: 'file', size: '2.4 KB' },
    ],
    commits: [
      { sha: 'd3m01a1', message: 'chore: connect DevFlow AI simulated hook', author: resolvedOwner, date: 'Just now' },
    ],
    contributors: [resolvedOwner],
    analysisHistory: [
      { id: `an-${Date.now()}`, date: 'Just now', score: 88, issuesFound: 0, status: 'Passed' },
    ],
  };

  const extra = getStorageItem(EXTRA_REPOS_KEY, []);
  const nextExtra = [newRepo, ...(Array.isArray(extra) ? extra : [])];
  setStorageItem(EXTRA_REPOS_KEY, nextExtra);
  return newRepo;
}

/**
 * Simulates running an AI analysis pass on a repository.
 */
export async function analyzeRepository(repoId, delayMs = 260) {
  await simulateDelay(delayMs);
  const repo = loadAllRepositories().find((item) => item.id === repoId);
  if (!repo) {
    throw new Error(`Repository "${repoId}" was not found.`);
  }

  return {
    repoId: repo.id,
    repoName: repo.name,
    scannedAt: 'Just now (Demo)',
    qualityScore: repo.qualityScore,
    issuesFound: repo.issuesCount,
    status: repo.status,
    isDemo: true,
  };
}
