/**
 * Simulated demo dataset for DevFlow AI.
 * All counts strictly match AGENTS.md:
 * - 12 repositories
 * - 38 issues (11 bugs, 17 code smells, 5 vulnerabilities, 5 performance)
 * - Overall quality score: 87
 * - 5 open security alerts (1 critical, 2 high, 1 medium, 1 low)
 * Fake secrets always use obviously fake placeholders such as DEMO_NOT_A_REAL_KEY.
 */

export const PLATFORM_METRICS = {
  totalRepositories: 12,
  totalIssues: 38,
  qualityScore: 87,
  qualityImprovement: '+4.8%',
  securityAlertsCount: 5,
};

export const DEMO_USER = {
  id: 'usr-arjun',
  name: 'Arjun Mehta',
  email: 'arjun@devflow.ai',
  githubUsername: '@arjun-dev',
  role: 'Staff Platform Engineer',
  githubConnected: true,
};

export const CODE_QUALITY_TREND = [
  { day: 'Mon', score: 81 },
  { day: 'Tue', score: 82 },
  { day: 'Wed', score: 83 },
  { day: 'Thu', score: 84 },
  { day: 'Fri', score: 85 },
  { day: 'Sat', score: 86 },
  { day: 'Sun', score: 87 },
];

function createRepo({
  id,
  name,
  owner,
  description,
  language,
  stars,
  branch,
  updated,
  status,
  qualityScore,
  issuesCount,
  files,
  commits,
  contributors,
  analysisHistory,
}) {
  return {
    id,
    name,
    owner,
    description,
    language,
    stars,
    branch,
    updated,
    status,
    qualityScore,
    issuesCount,
    fileTree: files,
    commits,
    contributors,
    analysisHistory,
  };
}

export const REPOSITORIES = [
  createRepo({
    id: 'devflow-core-api',
    name: 'devflow-core-api',
    owner: '@arjun-dev',
    description: 'Core orchestration engine for AST parsing and AI code review.',
    language: 'JavaScript',
    stars: 148,
    branch: 'main',
    updated: '12m ago',
    status: 'Healthy',
    qualityScore: 91,
    issuesCount: 4,
    files: [
      { path: 'src/index.js', type: 'file', size: '3.4 KB' },
      { path: 'controllers/auth.js', type: 'file', size: '5.1 KB' },
      { path: 'services/astQueue.js', type: 'file', size: '6.8 KB' },
      { path: 'tests/auth.test.js', type: 'file', size: '4.2 KB' },
    ],
    commits: [
      { sha: 'a81f3c2', message: 'chore: tighten bearer header parsing', author: '@arjun-dev', date: '12m ago' },
      { sha: '7c409d1', message: 'feat: batch AST queue telemetry', author: '@maya-lin', date: '3h ago' },
    ],
    contributors: ['@arjun-dev', '@maya-lin', '@dev-bot'],
    analysisHistory: [
      { id: 'an-101', date: 'Dec 12, 2026', score: 91, issuesFound: 4, status: 'Passed' },
      { id: 'an-095', date: 'Dec 10, 2026', score: 88, issuesFound: 6, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'billing-service',
    name: 'billing-service',
    owner: '@arjun-dev',
    description: 'Stripe subscription webhooks, invoice PDF worker, and usage metering.',
    language: 'Python',
    stars: 64,
    branch: 'feat/retries',
    updated: '48m ago',
    status: 'Critical',
    qualityScore: 76,
    issuesCount: 7,
    files: [
      { path: 'config/stripe.py', type: 'file', size: '2.1 KB' },
      { path: 'workers/invoice_pdf.py', type: 'file', size: '7.4 KB' },
      { path: 'webhooks/handler.py', type: 'file', size: '4.9 KB' },
      { path: 'requirements.txt', type: 'file', size: '1.2 KB' },
    ],
    commits: [
      { sha: '9e21b04', message: 'fix: retry idempotency key check', author: '@arjun-dev', date: '48m ago' },
      { sha: '3d98c12', message: 'chore: bump pdfkit helper', author: '@maya-lin', date: '1d ago' },
    ],
    contributors: ['@arjun-dev', '@maya-lin'],
    analysisHistory: [
      { id: 'an-102', date: 'Dec 12, 2026', score: 76, issuesFound: 7, status: 'Critical' },
      { id: 'an-094', date: 'Dec 09, 2026', score: 79, issuesFound: 6, status: 'Needs Review' },
    ],
  }),
  createRepo({
    id: 'react-ui-kit',
    name: 'react-ui-kit',
    owner: '@devflow-org',
    description: 'Shared accessible React primitives and warm terracotta design tokens.',
    language: 'JavaScript',
    stars: 219,
    branch: 'design-v2',
    updated: '2h ago',
    status: 'Healthy',
    qualityScore: 93,
    issuesCount: 3,
    files: [
      { path: 'src/Button.jsx', type: 'file', size: '2.8 KB' },
      { path: 'src/Markdown.jsx', type: 'file', size: '3.6 KB' },
      { path: 'src/Modal.jsx', type: 'file', size: '4.5 KB' },
      { path: 'src/tokens.css', type: 'file', size: '1.9 KB' },
    ],
    commits: [
      { sha: '4b72e11', message: 'feat: keyboard focus ring tokens', author: '@maya-lin', date: '2h ago' },
      { sha: '11a08ff', message: 'test: add aria-expanded assertions', author: '@dev-bot', date: '6h ago' },
    ],
    contributors: ['@maya-lin', '@arjun-dev', '@dev-bot'],
    analysisHistory: [
      { id: 'an-103', date: 'Dec 12, 2026', score: 93, issuesFound: 3, status: 'Passed' },
      { id: 'an-091', date: 'Dec 08, 2026', score: 90, issuesFound: 4, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'ml-ast-parser',
    name: 'ml-ast-parser',
    owner: '@arjun-dev',
    description: 'High-throughput static analysis parser for JS, Python, and Go.',
    language: 'Go',
    stars: 93,
    branch: 'main',
    updated: '5h ago',
    status: 'Needs Review',
    qualityScore: 84,
    issuesCount: 5,
    files: [
      { path: 'cmd/parser/main.go', type: 'file', size: '4.0 KB' },
      { path: 'parser/upload.go', type: 'file', size: '5.6 KB' },
      { path: 'ast/walker.go', type: 'file', size: '8.2 KB' },
      { path: 'go.mod', type: 'file', size: '0.8 KB' },
    ],
    commits: [
      { sha: '6f30a91', message: 'perf: reuse token slice buffer', author: '@arjun-dev', date: '5h ago' },
      { sha: '20c4f88', message: 'fix: handle empty go AST block', author: '@maya-lin', date: '1d ago' },
    ],
    contributors: ['@arjun-dev', '@maya-lin'],
    analysisHistory: [
      { id: 'an-104', date: 'Dec 11, 2026', score: 84, issuesFound: 5, status: 'Needs Review' },
      { id: 'an-088', date: 'Dec 07, 2026', score: 82, issuesFound: 6, status: 'Needs Review' },
    ],
  }),
  createRepo({
    id: 'docs-generator-cli',
    name: 'docs-generator-cli',
    owner: '@devflow-org',
    description: 'CLI tool that turns repository graphs into Markdown architecture guides.',
    language: 'JavaScript',
    stars: 51,
    branch: 'main',
    updated: '1d ago',
    status: 'Healthy',
    qualityScore: 89,
    issuesCount: 2,
    files: [
      { path: 'bin/devflow-docs.js', type: 'file', size: '2.5 KB' },
      { path: 'src/graphBuilder.js', type: 'file', size: '6.1 KB' },
      { path: 'templates/readme.md', type: 'file', size: '1.7 KB' },
    ],
    commits: [
      { sha: 'c512d77', message: 'docs: add deployment guide template', author: '@maya-lin', date: '1d ago' },
    ],
    contributors: ['@maya-lin', '@dev-bot'],
    analysisHistory: [
      { id: 'an-105', date: 'Dec 11, 2026', score: 89, issuesFound: 2, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'devops-runner',
    name: 'devops-runner',
    owner: '@devflow-org',
    description: 'Ephemeral Docker container runner for GitHub Actions security scans.',
    language: 'Go',
    stars: 82,
    branch: 'release/v1.8',
    updated: '2d ago',
    status: 'Needs Review',
    qualityScore: 83,
    issuesCount: 4,
    files: [
      { path: 'runner/sandbox.go', type: 'file', size: '6.4 KB' },
      { path: 'Dockerfile', type: 'file', size: '1.1 KB' },
      { path: '.github/workflows/ci.yml', type: 'file', size: '1.5 KB' },
    ],
    commits: [
      { sha: 'e09a431', message: 'chore: pin alpine base digest', author: '@arjun-dev', date: '2d ago' },
    ],
    contributors: ['@arjun-dev', '@dev-bot'],
    analysisHistory: [
      { id: 'an-106', date: 'Dec 10, 2026', score: 83, issuesFound: 4, status: 'Needs Review' },
    ],
  }),
  createRepo({
    id: 'auth-gateway',
    name: 'auth-gateway',
    owner: '@devflow-org',
    description: 'OIDC session broker and GitHub OAuth callback verifier.',
    language: 'JavaScript',
    stars: 114,
    branch: 'main',
    updated: '3h ago',
    status: 'Healthy',
    qualityScore: 90,
    issuesCount: 2,
    files: [
      { path: 'src/sessionBroker.js', type: 'file', size: '4.8 KB' },
      { path: 'src/pkce.js', type: 'file', size: '2.9 KB' },
      { path: 'tests/pkce.test.js', type: 'file', size: '3.1 KB' },
    ],
    commits: [
      { sha: '88d1a02', message: 'feat: rotate PKCE verifier cache', author: '@arjun-dev', date: '3h ago' },
    ],
    contributors: ['@arjun-dev', '@maya-lin'],
    analysisHistory: [
      { id: 'an-107', date: 'Dec 12, 2026', score: 90, issuesFound: 2, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'telemetry-collector',
    name: 'telemetry-collector',
    owner: '@arjun-dev',
    description: 'Lightweight OpenTelemetry span aggregator for build timing metrics.',
    language: 'Go',
    stars: 47,
    branch: 'perf/batching',
    updated: '6h ago',
    status: 'Healthy',
    qualityScore: 88,
    issuesCount: 3,
    files: [
      { path: 'collector/batcher.go', type: 'file', size: '5.3 KB' },
      { path: 'collector/exporter.go', type: 'file', size: '4.1 KB' },
    ],
    commits: [
      { sha: '19f02ac', message: 'perf: flush spans on 250ms tick', author: '@arjun-dev', date: '6h ago' },
    ],
    contributors: ['@arjun-dev'],
    analysisHistory: [
      { id: 'an-108', date: 'Dec 11, 2026', score: 88, issuesFound: 3, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'ai-prompt-router',
    name: 'ai-prompt-router',
    owner: '@devflow-org',
    description: 'Context window packer and prompt template router for AI code reviews.',
    language: 'Python',
    stars: 135,
    branch: 'main',
    updated: '9h ago',
    status: 'Healthy',
    qualityScore: 92,
    issuesCount: 2,
    files: [
      { path: 'router/packer.py', type: 'file', size: '5.5 KB' },
      { path: 'router/prompts.py', type: 'file', size: '3.9 KB' },
    ],
    commits: [
      { sha: '52be904', message: 'feat: cap diff chunk size to 4k tokens', author: '@maya-lin', date: '9h ago' },
    ],
    contributors: ['@maya-lin', '@arjun-dev'],
    analysisHistory: [
      { id: 'an-109', date: 'Dec 11, 2026', score: 92, issuesFound: 2, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'vuln-scanner-rules',
    name: 'vuln-scanner-rules',
    owner: '@devflow-org',
    description: 'Curated SAST rulepack covering OWASP Top 10 and secret signatures.',
    language: 'Python',
    stars: 76,
    branch: 'rules/owasp-2026',
    updated: '1d ago',
    status: 'Needs Review',
    qualityScore: 85,
    issuesCount: 3,
    files: [
      { path: 'rules/secrets.py', type: 'file', size: '3.2 KB' },
      { path: 'rules/sqli.py', type: 'file', size: '4.4 KB' },
    ],
    commits: [
      { sha: '71ca009', message: 'feat: add parameterized query check', author: '@dev-bot', date: '1d ago' },
    ],
    contributors: ['@dev-bot', '@arjun-dev'],
    analysisHistory: [
      { id: 'an-110', date: 'Dec 10, 2026', score: 85, issuesFound: 3, status: 'Needs Review' },
    ],
  }),
  createRepo({
    id: 'webhook-dispatcher',
    name: 'webhook-dispatcher',
    owner: '@arjun-dev',
    description: 'Signed outbound webhook queue with exponential backoff retries.',
    language: 'JavaScript',
    stars: 39,
    branch: 'main',
    updated: '3d ago',
    status: 'Healthy',
    qualityScore: 86,
    issuesCount: 2,
    files: [
      { path: 'src/dispatcher.js', type: 'file', size: '4.7 KB' },
      { path: 'src/hmac.js', type: 'file', size: '1.8 KB' },
    ],
    commits: [
      { sha: '90da215', message: 'fix: jitter retry delay bounds', author: '@arjun-dev', date: '3d ago' },
    ],
    contributors: ['@arjun-dev'],
    analysisHistory: [
      { id: 'an-111', date: 'Dec 09, 2026', score: 86, issuesFound: 2, status: 'Passed' },
    ],
  }),
  createRepo({
    id: 'edge-cache-proxy',
    name: 'edge-cache-proxy',
    owner: '@devflow-org',
    description: 'Read-through cache proxy for repository tree metadata and badges.',
    language: 'Go',
    stars: 68,
    branch: 'main',
    updated: '4d ago',
    status: 'Healthy',
    qualityScore: 87,
    issuesCount: 1,
    files: [
      { path: 'proxy/cache.go', type: 'file', size: '4.3 KB' },
      { path: 'proxy/headers.go', type: 'file', size: '2.2 KB' },
    ],
    commits: [
      { sha: '34ef771', message: 'chore: set stale-while-revalidate TTL', author: '@maya-lin', date: '4d ago' },
    ],
    contributors: ['@maya-lin', '@dev-bot'],
    analysisHistory: [
      { id: 'an-112', date: 'Dec 08, 2026', score: 87, issuesFound: 1, status: 'Passed' },
    ],
  }),
];

/**
 * 38 detected issues:
 * - 11 Bugs
 * - 17 Code Smells
 * - 5 Vulnerabilities
 * - 5 Performance
 */
export const ISSUES = [
  // 11 Bugs
  { id: 'iss-01', repoId: 'devflow-core-api', repoName: 'devflow-core-api', title: 'Missing null guard on JWT payload', type: 'Bug', severity: 'High', file: 'controllers/auth.js', line: 18, description: 'jwt.decode can return null when token is malformed.', suggestedFix: 'Guard decoded payload before reading userId.' },
  { id: 'iss-02', repoId: 'devflow-core-api', repoName: 'devflow-core-api', title: 'Loose equality check on token array', type: 'Bug', severity: 'Medium', file: 'controllers/auth.js', line: 9, description: 'Using == instead of === risks type coercion.', suggestedFix: 'Use strict equality (===).' },
  { id: 'iss-03', repoId: 'billing-service', repoName: 'billing-service', title: 'Unhandled zero-amount invoice edge case', type: 'Bug', severity: 'High', file: 'workers/invoice_pdf.py', line: 42, description: 'Division by invoice total raises ZeroDivisionError on $0 trials.', suggestedFix: 'Return early when total_cents == 0.' },
  { id: 'iss-04', repoId: 'billing-service', repoName: 'billing-service', title: 'Missing webhook timestamp tolerance check', type: 'Bug', severity: 'Medium', file: 'webhooks/handler.py', line: 27, description: 'Stale replayed webhook payloads are accepted.', suggestedFix: 'Reject events older than 300 seconds.' },
  { id: 'iss-05', repoId: 'ml-ast-parser', repoName: 'ml-ast-parser', title: 'Off-by-one slice bound on empty file', type: 'Bug', severity: 'High', file: 'ast/walker.go', line: 64, description: 'Slicing tokens[:len(tokens)-1] panics on zero-byte input.', suggestedFix: 'Check len(tokens) == 0 before slicing.' },
  { id: 'iss-06', repoId: 'ml-ast-parser', repoName: 'ml-ast-parser', title: 'Unclosed file descriptor on early return', type: 'Bug', severity: 'Medium', file: 'cmd/parser/main.go', line: 39, description: 'File handle leaks when parse error occurs before defer.', suggestedFix: 'Add defer f.Close() immediately after os.Open.' },
  { id: 'iss-07', repoId: 'devops-runner', repoName: 'devops-runner', title: 'Race condition updating container map', type: 'Bug', severity: 'High', file: 'runner/sandbox.go', line: 105, description: 'Concurrent goroutines write to activeMap without mutex lock.', suggestedFix: 'Protect reads/writes with sync.RWMutex.' },
  { id: 'iss-08', repoId: 'auth-gateway', repoName: 'auth-gateway', title: 'Expired PKCE verifier not evicted on error', type: 'Bug', severity: 'Low', file: 'src/pkce.js', line: 53, description: 'Failed OAuth callback leaves entry in memory map.', suggestedFix: 'Delete state entry inside finally block.' },
  { id: 'iss-09', repoId: 'webhook-dispatcher', repoName: 'webhook-dispatcher', title: 'Floating-point jitter rounds to zero', type: 'Bug', severity: 'Low', file: 'src/dispatcher.js', line: 71, description: 'Math.floor(Math.random()) always evaluates to 0.', suggestedFix: 'Multiply Math.random() by jitterWindowMs before Math.floor.' },
  { id: 'iss-10', repoId: 'telemetry-collector', repoName: 'telemetry-collector', title: 'Ticker not stopped on context cancel', type: 'Bug', severity: 'Medium', file: 'collector/batcher.go', line: 48, description: 'time.NewTicker leaks timer goroutine on shutdown.', suggestedFix: 'Call defer ticker.Stop().' },
  { id: 'iss-11', repoId: 'docs-generator-cli', repoName: 'docs-generator-cli', title: 'Windows backslash breaks relative doc links', type: 'Bug', severity: 'Low', file: 'src/graphBuilder.js', line: 89, description: 'path.join emits backslashes in Markdown links on Windows.', suggestedFix: 'Normalize path separators to forward slashes.' },

  // 17 Code Smells
  { id: 'iss-12', repoId: 'devflow-core-api', repoName: 'devflow-core-api', title: 'Oversized SELECT * projection in auth query', type: 'Code Smell', severity: 'Low', file: 'controllers/auth.js', line: 6, description: 'Fetches password hash and unused columns into memory.', suggestedFix: 'Select only id, email, and role columns.' },
  { id: 'iss-13', repoId: 'billing-service', repoName: 'billing-service', title: 'Deeply nested conditionals in retry loop', type: 'Code Smell', severity: 'Medium', file: 'webhooks/handler.py', line: 61, description: 'Four levels of nested if/else hurt readability.', suggestedFix: 'Extract handle_retry_error helper with early returns.' },
  { id: 'iss-14', repoId: 'billing-service', repoName: 'billing-service', title: 'Duplicated currency formatting logic', type: 'Code Smell', severity: 'Low', file: 'workers/invoice_pdf.py', line: 93, description: 'Cents-to-dollars division repeated in 3 functions.', suggestedFix: 'Consolidate into format_usd(cents).' },
  { id: 'iss-15', repoId: 'react-ui-kit', repoName: 'react-ui-kit', title: 'Inline style object recreated each render', type: 'Code Smell', severity: 'Low', file: 'src/Modal.jsx', line: 32, description: 'New object literal causes child prop diffing on every render.', suggestedFix: 'Move static styles to CSS classes.' },
  { id: 'iss-16', repoId: 'react-ui-kit', repoName: 'react-ui-kit', title: 'Missing JSDoc on exported Button variants', type: 'Code Smell', severity: 'Low', file: 'src/Button.jsx', line: 12, description: 'Allowed variant values are undocumented for consumers.', suggestedFix: 'Add concise JSDoc describing primary, secondary, ghost.' },
  { id: 'iss-17', repoId: 'ml-ast-parser', repoName: 'ml-ast-parser', title: 'Magic number 4096 in buffer allocation', type: 'Code Smell', severity: 'Low', file: 'ast/walker.go', line: 19, description: 'Buffer size constant lacks descriptive name.', suggestedFix: 'Define const defaultChunkBytes = 4096.' },
  { id: 'iss-18', repoId: 'docs-generator-cli', repoName: 'docs-generator-cli', title: 'Unused legacy YAML parser import', type: 'Code Smell', severity: 'Low', file: 'bin/devflow-docs.js', line: 4, description: 'Imported module is never referenced.', suggestedFix: 'Remove unused import.' },
  { id: 'iss-19', repoId: 'devops-runner', repoName: 'devops-runner', title: 'Ignored error return from logger.Sync()', type: 'Code Smell', severity: 'Low', file: 'runner/sandbox.go', line: 144, description: 'Silent error drop violates linter rule.', suggestedFix: 'Log or explicitly handle sync error.' },
  { id: 'iss-20', repoId: 'devops-runner', repoName: 'devops-runner', title: 'Long switch statement for image tags', type: 'Code Smell', severity: 'Medium', file: 'runner/sandbox.go', line: 77, description: 'Repeated case branches map language to image.', suggestedFix: 'Replace switch with a map[string]string lookup.' },
  { id: 'iss-21', repoId: 'auth-gateway', repoName: 'auth-gateway', title: 'Mixed promise chains and async/await', type: 'Code Smell', severity: 'Low', file: 'src/sessionBroker.js', line: 41, description: 'Mixing .then() inside async function complicates error flow.', suggestedFix: 'Use consistent async/await.' },
  { id: 'iss-22', repoId: 'telemetry-collector', repoName: 'telemetry-collector', title: 'Exported helper lacks unit test coverage', type: 'Code Smell', severity: 'Low', file: 'collector/exporter.go', line: 28, description: 'Span compression function has no test file.', suggestedFix: 'Add exporter_test.go covering empty and multi-span batches.' },
  { id: 'iss-23', repoId: 'ai-prompt-router', repoName: 'ai-prompt-router', title: 'Hardcoded model temperature constant', type: 'Code Smell', severity: 'Low', file: 'router/prompts.py', line: 15, description: 'Temperature 0.2 embedded inside prompt builder.', suggestedFix: 'Accept temperature as optional parameter with default 0.2.' },
  { id: 'iss-24', repoId: 'ai-prompt-router', repoName: 'ai-prompt-router', title: 'Overly broad exception catch around tokenizer', type: 'Code Smell', severity: 'Medium', file: 'router/packer.py', line: 67, description: 'Bare except Exception hides encoding bugs.', suggestedFix: 'Catch ValueError specifically.' },
  { id: 'iss-25', repoId: 'vuln-scanner-rules', repoName: 'vuln-scanner-rules', title: 'Duplicate regex pattern across two rules', type: 'Code Smell', severity: 'Low', file: 'rules/secrets.py', line: 24, description: 'Key prefix regex defined twice.', suggestedFix: 'Share compiled pattern constant.' },
  { id: 'iss-26', repoId: 'vuln-scanner-rules', repoName: 'vuln-scanner-rules', title: 'Long function build_rule_ast (92 lines)', type: 'Code Smell', severity: 'Medium', file: 'rules/sqli.py', line: 11, description: 'Function handles parsing, filtering, and scoring together.', suggestedFix: 'Split into parse_rule and score_match.' },
  { id: 'iss-27', repoId: 'webhook-dispatcher', repoName: 'webhook-dispatcher', title: 'Console.log left in HMAC verification path', type: 'Code Smell', severity: 'Low', file: 'src/hmac.js', line: 19, description: 'Debug console output runs in production.', suggestedFix: 'Use structured debug logger.' },
  { id: 'iss-28', repoId: 'edge-cache-proxy', repoName: 'edge-cache-proxy', title: 'Redundant string conversion on header key', type: 'Code Smell', severity: 'Low', file: 'proxy/headers.go', line: 34, description: 'http.CanonicalHeaderKey called twice on same key.', suggestedFix: 'Store canonical key in local variable.' },

  // 5 Vulnerabilities (aligned 1-to-1 with the 5 Security Alerts)
  { id: 'iss-29', repoId: 'billing-service', repoName: 'billing-service', title: 'Hardcoded API key in Stripe config', type: 'Vulnerability', severity: 'Critical', file: 'config/stripe.py', line: 14, description: 'Fake demo key literal (DEMO_NOT_A_REAL_KEY) committed directly in config.', suggestedFix: 'Read STRIPE_API_KEY from environment variables.' },
  { id: 'iss-30', repoId: 'devflow-core-api', repoName: 'devflow-core-api', title: 'SQL injection via concatenated auth token', type: 'Vulnerability', severity: 'High', file: 'controllers/auth.js', line: 6, description: 'Authorization header string is concatenated into raw SQL query.', suggestedFix: 'Use parameterized query ($1 placeholder).' },
  { id: 'iss-31', repoId: 'react-ui-kit', repoName: 'react-ui-kit', title: 'Cross-site scripting (XSS) via raw HTML preview', type: 'Vulnerability', severity: 'High', file: 'src/Markdown.jsx', line: 48, description: 'Markdown renderer allows raw HTML injection without sanitization.', suggestedFix: 'Disable raw HTML rendering in react-markdown.' },
  { id: 'iss-32', repoId: 'billing-service', repoName: 'billing-service', title: 'Insecure transitive dependency (pyyaml < 6.0.1)', type: 'Vulnerability', severity: 'Medium', file: 'requirements.txt', line: 22, description: 'Pinned dependency version has known parser CVE.', suggestedFix: 'Upgrade pyyaml to >= 6.0.2.' },
  { id: 'iss-33', repoId: 'ml-ast-parser', repoName: 'ml-ast-parser', title: 'Unsafe input validation on archive upload path', type: 'Vulnerability', severity: 'Low', file: 'parser/upload.go', line: 89, description: 'Archive entry path is joined without checking for .. traversal.', suggestedFix: 'Clean path and verify prefix stays inside target directory.' },

  // 5 Performance
  { id: 'iss-34', repoId: 'billing-service', repoName: 'billing-service', title: 'N+1 database queries during monthly billing run', type: 'Performance', severity: 'High', file: 'workers/invoice_pdf.py', line: 112, description: 'Fetches line items inside a per-customer loop.', suggestedFix: 'Prefetch line items in a single IN query.' },
  { id: 'iss-35', repoId: 'ml-ast-parser', repoName: 'ml-ast-parser', title: 'Repeated regex compilation inside hot parser loop', type: 'Performance', severity: 'Medium', file: 'ast/walker.go', line: 108, description: 'regexp.MustCompile runs on every AST node.', suggestedFix: 'Compile regex once at package init.' },
  { id: 'iss-36', repoId: 'telemetry-collector', repoName: 'telemetry-collector', title: 'Unbounded slice growth before batch flush', type: 'Performance', severity: 'Medium', file: 'collector/batcher.go', line: 74, description: 'Missing initial slice capacity triggers repeated reallocations.', suggestedFix: 'Pre-allocate with make([]Span, 0, maxBatchSize).' },
  { id: 'iss-37', repoId: 'devops-runner', repoName: 'devops-runner', title: 'Full repo clone instead of shallow clone', type: 'Performance', severity: 'Low', file: 'runner/sandbox.go', line: 52, description: 'Cloning full git history slows CI startup by ~18s.', suggestedFix: 'Pass --depth=1 for PR scan runs.' },
  { id: 'iss-38', repoId: 'vuln-scanner-rules', repoName: 'vuln-scanner-rules', title: 'Synchronous file reads blocking rule loader', type: 'Performance', severity: 'Low', file: 'rules/secrets.py', line: 58, description: 'Loads 40 rule YAML files sequentially on cold start.', suggestedFix: 'Bundle compiled JSON rule index at build time.' },
];

export const ISSUE_DISTRIBUTION = [
  { name: 'Bugs', count: 11 },
  { name: 'Code Smells', count: 17 },
  { name: 'Vulnerabilities', count: 5 },
  { name: 'Performance', count: 5 },
];

/**
 * 5 open security alerts:
 * - 1 Critical (Hardcoded API key)
 * - 2 High (SQL injection, XSS)
 * - 1 Medium (Insecure dependency)
 * - 1 Low (Unsafe input validation)
 */
export const SECURITY_ALERTS = [
  {
    id: 'sec-01',
    title: 'Hardcoded API keys',
    category: 'Secret Exposure',
    repoId: 'billing-service',
    repository: 'billing-service',
    location: 'config/stripe.py:14',
    severity: 'Critical',
    detectedAt: 'Dec 12, 2026',
    status: 'Open',
    description:
      'A demo API key literal (STRIPE_KEY = "DEMO_NOT_A_REAL_KEY") was detected in source control. Move secrets to environment variables.',
    vulnerableSnippet: 'STRIPE_KEY = "DEMO_NOT_A_REAL_KEY"',
    recommendedFix: 'STRIPE_KEY = os.environ["STRIPE_SECRET_KEY"]',
  },
  {
    id: 'sec-02',
    title: 'SQL injection risk',
    category: 'Injection',
    repoId: 'devflow-core-api',
    repository: 'devflow-core-api',
    location: 'controllers/auth.js:6',
    severity: 'High',
    detectedAt: 'Dec 12, 2026',
    status: 'Open',
    description:
      'User-controlled Authorization token is concatenated directly into a raw SQL query string without parameterization.',
    vulnerableSnippet: "db.query('SELECT * FROM users WHERE token = \"' + token + '\"')",
    recommendedFix: "db.query('SELECT id, email, role FROM users WHERE token = $1 LIMIT 1', [token])",
  },
  {
    id: 'sec-03',
    title: 'Cross-site scripting',
    category: 'XSS',
    repoId: 'react-ui-kit',
    repository: 'react-ui-kit',
    location: 'src/Markdown.jsx:48',
    severity: 'High',
    detectedAt: 'Dec 11, 2026',
    status: 'Open',
    description:
      'Raw HTML passthrough in Markdown preview allows untrusted script attributes to execute if rendered.',
    vulnerableSnippet: '<div dangerouslySetInnerHTML={{ __html: renderedHtml }} />',
    recommendedFix: '<ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>',
  },
  {
    id: 'sec-04',
    title: 'Insecure dependencies',
    category: 'Supply Chain',
    repoId: 'billing-service',
    repository: 'billing-service',
    location: 'requirements.txt:22',
    severity: 'Medium',
    detectedAt: 'Dec 10, 2026',
    status: 'In Review',
    description:
      'Pinned package version contains a known deserialization vulnerability in older YAML loaders.',
    vulnerableSnippet: 'pyyaml==5.4.1',
    recommendedFix: 'pyyaml>=6.0.2',
  },
  {
    id: 'sec-05',
    title: 'Unsafe input validation',
    category: 'Path Traversal',
    repoId: 'ml-ast-parser',
    repository: 'ml-ast-parser',
    location: 'parser/upload.go:89',
    severity: 'Low',
    detectedAt: 'Dec 09, 2026',
    status: 'Open',
    description:
      'Uploaded archive file path is joined without validating against directory traversal sequences.',
    vulnerableSnippet: 'dest := filepath.Join(workDir, header.Name)',
    recommendedFix: 'dest, err := safeJoin(workDir, header.Name)',
  },
];

export const SECURITY_SCAN_HISTORY = [
  { id: 'scan-501', repository: 'billing-service', date: 'Dec 12, 2026 · 10:15', findings: 2, status: 'Critical' },
  { id: 'scan-500', repository: 'devflow-core-api', date: 'Dec 12, 2026 · 09:42', findings: 1, status: 'Needs Review' },
  { id: 'scan-499', repository: 'react-ui-kit', date: 'Dec 11, 2026 · 18:10', findings: 1, status: 'Needs Review' },
  { id: 'scan-498', repository: 'ml-ast-parser', date: 'Dec 09, 2026 · 14:25', findings: 1, status: 'Passed' },
];

export const RECENT_ANALYSES = [
  { id: 'ra-1', repoId: 'devflow-core-api', project: 'devflow-core-api', date: 'Dec 12, 2026', score: 91, issuesFound: 4 },
  { id: 'ra-2', repoId: 'billing-service', project: 'billing-service', date: 'Dec 12, 2026', score: 76, issuesFound: 7 },
  { id: 'ra-3', repoId: 'react-ui-kit', project: 'react-ui-kit', date: 'Dec 12, 2026', score: 93, issuesFound: 3 },
  { id: 'ra-4', repoId: 'ml-ast-parser', project: 'ml-ast-parser', date: 'Dec 11, 2026', score: 84, issuesFound: 5 },
];

export const PIPELINE_STAGES = [
  { id: 'stage-1', name: 'Code Commit', status: 'Success', duration: '4s', lastExecuted: 'Dec 12, 2026 · 10:18' },
  { id: 'stage-2', name: 'Build', status: 'Success', duration: '38s', lastExecuted: 'Dec 12, 2026 · 10:19' },
  { id: 'stage-3', name: 'Test', status: 'Success', duration: '41s', lastExecuted: 'Dec 12, 2026 · 10:20' },
  { id: 'stage-4', name: 'Security Scan', status: 'Warning', duration: '19s', lastExecuted: 'Dec 12, 2026 · 10:20' },
  { id: 'stage-5', name: 'Deployment', status: 'Success', duration: '14s', lastExecuted: 'Dec 12, 2026 · 10:21' },
];

export const PIPELINE_HISTORY = [
  { id: 'pip-1', workflow: 'Build & Test', repository: 'devflow-core-api', branch: 'main', status: 'Success', duration: '1m 42s', date: 'Dec 12, 2026' },
  { id: 'pip-2', workflow: 'Stripe Webhook CI', repository: 'billing-service', branch: 'feat/retries', status: 'Failed', duration: '58s', date: 'Dec 12, 2026' },
  { id: 'pip-3', workflow: 'Design Token Sync', repository: 'react-ui-kit', branch: 'design-v2', status: 'Success', duration: '1m 15s', date: 'Dec 12, 2026' },
  { id: 'pip-4', workflow: 'Go AST Benchmark', repository: 'ml-ast-parser', branch: 'main', status: 'Success', duration: '2m 04s', date: 'Dec 11, 2026' },
  { id: 'pip-5', workflow: 'Docs CLI Release', repository: 'docs-generator-cli', branch: 'main', status: 'Success', duration: '49s', date: 'Dec 11, 2026' },
  { id: 'pip-6', workflow: 'Security Runner Image', repository: 'devops-runner', branch: 'release/v1.8', status: 'Running', duration: '1m 12s', date: 'Dec 10, 2026' },
];

export const DOCKER_IMAGES = [
  { id: 'img-1', name: 'devflow/core-api', version: 'v2.4.1', status: 'Running', lastBuild: '18m ago', repository: 'devflow-core-api' },
  { id: 'img-2', name: 'devflow/ast-worker', version: 'v1.9.0', status: 'Running', lastBuild: '3h ago', repository: 'ml-ast-parser' },
  { id: 'img-3', name: 'devflow/billing-worker', version: 'v1.4.2', status: 'Stopped', lastBuild: '1d ago', repository: 'billing-service' },
  { id: 'img-4', name: 'devflow/docs-cli', version: 'v1.1.0', status: 'Running', lastBuild: '2d ago', repository: 'docs-generator-cli' },
];

export const GITHUB_ACTIONS_RUNS = [
  { id: 'gha-412', workflowFile: 'ci-unit-tests.yml (#412)', repository: 'devflow-core-api', status: 'Success', duration: '1m 42s' },
  { id: 'gha-198', workflowFile: 'sast-security-audit.yml (#198)', repository: 'billing-service', status: 'Failed', duration: '58s' },
  { id: 'gha-305', workflowFile: 'docker-publish.yml (#305)', repository: 'devops-runner', status: 'Success', duration: '2m 11s' },
];

export const SIMULATED_BUILD_LOGS = `[09:14:02] [Demo] Simulated runner initialized (ubuntu-24.04)
[09:14:05] Installing dependencies via npm ci...
[09:14:21] Running 142 unit tests -> 142 passed
[09:14:38] Static security audit complete -> 0 new blockers`;

export const SAMPLE_CODE_FILES = [
  {
    id: 'sample-auth-js',
    repoId: 'devflow-core-api',
    fileName: 'controllers/auth.js',
    language: 'JavaScript',
    qualityScore: 78,
    complexity: 'Cyclomatic: 6 (Moderate)',
    originalCode: `export async function authenticateRequest(req, res, db) {
  const token = req.headers.authorization || '';
  const users = await db.query(
    'SELECT * FROM users WHERE token = "' + token + '"'
  );
  if (users.length == 0) {
    return res.status(403).json({ error: 'Invalid session' });
  }
  return res.json({ user: users[0] });
}`,
    improvedCode: `export async function authenticateRequest(req, res, db) {
  const rawHeader = req.headers.authorization || '';
  const token = rawHeader.replace(/^Bearer\\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }
  const { rows } = await db.query(
    'SELECT id, email, role FROM users WHERE token = $1 LIMIT 1',
    [token]
  );
  if (rows.length === 0) {
    return res.status(403).json({ error: 'Invalid session' });
  }
  return res.json({ user: rows[0] });
}`,
    optimizations: [
      'Replace string concatenation with parameterized SQL ($1).',
      'Project only id, email, and role instead of SELECT *.',
      'Use strict equality (===) and return 401 when bearer token is absent.',
    ],
  },
  {
    id: 'sample-stripe-py',
    repoId: 'billing-service',
    fileName: 'config/stripe.py',
    language: 'Python',
    qualityScore: 71,
    complexity: 'Cyclomatic: 3 (Low)',
    originalCode: `import stripe

# Simulated demo placeholder key (never use real keys)
STRIPE_KEY = "DEMO_NOT_A_REAL_KEY"

def get_client():
    stripe.api_key = STRIPE_KEY
    return stripe`,
    improvedCode: `import os
import stripe

def get_client():
    api_key = os.environ.get("STRIPE_SECRET_KEY")
    if not api_key:
        raise RuntimeError("Missing STRIPE_SECRET_KEY environment variable")
    stripe.api_key = api_key
    return stripe`,
    optimizations: [
      'Load STRIPE_SECRET_KEY from environment variables instead of source literals.',
      'Fail loudly with a clear RuntimeError if the environment variable is unset.',
    ],
  },
  {
    id: 'sample-markdown-jsx',
    repoId: 'react-ui-kit',
    fileName: 'src/Markdown.jsx',
    language: 'JavaScript',
    qualityScore: 84,
    complexity: 'Cyclomatic: 2 (Low)',
    originalCode: `export function MarkdownPreview({ html }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}`,
    improvedCode: `import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function MarkdownPreview({ markdown }) {
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}`,
    optimizations: [
      'Remove dangerouslySetInnerHTML to prevent XSS.',
      'Use react-markdown + remark-gfm with raw HTML rendering disabled.',
    ],
  },
  {
    id: 'sample-upload-go',
    repoId: 'ml-ast-parser',
    fileName: 'parser/upload.go',
    language: 'Go',
    qualityScore: 82,
    complexity: 'Cyclomatic: 5 (Low)',
    originalCode: `func resolveUploadPath(workDir, entryName string) string {
    return filepath.Join(workDir, entryName)
}`,
    improvedCode: `func resolveUploadPath(workDir, entryName string) (string, error) {
    cleanBase := filepath.Clean(workDir) + string(os.PathSeparator)
    target := filepath.Join(workDir, filepath.Clean(entryName))
    if !strings.HasPrefix(target, cleanBase) {
        return "", fmt.Errorf("invalid archive path: %s", entryName)
    }
    return target, nil
}`,
    optimizations: [
      'Validate cleaned paths stay inside workDir to block directory traversal.',
    ],
  },
];

export const NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Critical security alert in billing-service',
    detail: 'Hardcoded demo key placeholder detected in config/stripe.py:14.',
    time: '12m ago',
    read: false,
    severity: 'Critical',
  },
  {
    id: 'notif-2',
    title: 'Code quality score improved to 87/100',
    detail: 'devflow-core-api reached 91/100 after tightening auth checks.',
    time: '48m ago',
    read: false,
    severity: 'Info',
  },
  {
    id: 'notif-3',
    title: 'Simulated pipeline deploy-prod succeeded',
    detail: 'Build & Test workflow finished in 1m 42s on main.',
    time: '2h ago',
    read: true,
    severity: 'Success',
  },
];

export const AI_SUGGESTED_PROMPTS = [
  'Explain my repository architecture.',
  'Find potential bugs in my code.',
  'Explain the authentication logic.',
  'How can I optimize this function?',
  'Generate unit tests for my code.',
  'Explain my project dependencies.',
];

export const INITIAL_AI_CONVERSATIONS = [
  {
    id: 'conv-1',
    title: 'Auth SQLi & Token Review',
    updatedAt: 'Today, 10:12',
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        text: 'Explain the authentication logic in devflow-core-api.',
        timestamp: '10:12',
      },
      {
        id: 'msg-2',
        role: 'assistant',
        text: 'In `controllers/auth.js`, `authenticateRequest` extracts the `Authorization` header and queries the `users` table. Right now it concatenates the token directly into SQL (flagged as a High alert). Switching to a parameterized query `$1` and stripping the `Bearer ` prefix fixes both the SQL injection risk and unnecessary `SELECT *` columns.',
        timestamp: '10:12',
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Billing Service Performance',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        text: 'How can I optimize invoice_pdf.py?',
        timestamp: '16:40',
      },
      {
        id: 'msg-4',
        role: 'assistant',
        text: '`workers/invoice_pdf.py` currently queries line items inside a per-customer loop (N+1 pattern). Batch-loading line items with a single `WHERE invoice_id IN (...)` query cuts database round-trips from N+1 down to 2.',
        timestamp: '16:40',
      },
    ],
  },
];

export const DOCUMENTATION_TYPES = [
  'README.md',
  'API Documentation',
  'Project Architecture',
  'Installation Guide',
  'Function Documentation',
  'Deployment Guide',
];

export const DEFAULT_SETTINGS = {
  profile: {
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    avatarInitials: 'AM',
    avatarUrl: '',
  },
  security: {
    twoFactorEnabled: true,
    lastPasswordChange: '30 days ago',
  },
  github: {
    username: DEMO_USER.githubUsername,
    connected: true,
    lastSynced: '12m ago',
  },
  notifications: {
    emailNotifications: true,
    securityAlerts: true,
    analysisCompletionAlerts: true,
  },
  appearance: {
    theme: 'light', // 'light' (Warm Light) or 'dark' (Warm Dark)
    compactDensity: false,
    sidebarDefault: 'expanded', // 'expanded' or 'collapsed'
  },
};
