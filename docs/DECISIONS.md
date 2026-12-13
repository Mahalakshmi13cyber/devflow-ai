# DevFlow AI — Architectural & Product Decisions

This file records key product and technical decisions made across sessions so every agent and contributor stays aligned.

## 1. All GitHub, AI, scans, and builds are simulated
- **Date:** 2026-12-12
- **Decision:** GitHub connections, AI responses, code scans, security scans, and DevOps pipeline builds are all simulated on the frontend. Display a small `Demo data` label and never claim that a real scan, build, or deployment happened.
- **Reason:** DevFlow AI has no backend or live integrations in this phase (`AGENTS.md`, `docs/SPEC.md`). Being explicit with a `Demo data` label keeps the UI honest while still delivering a realistic SaaS experience.

## 2. Service layer abstraction (`src/services/`)
- **Date:** 2026-12-12
- **Decision:** Pages never import mock data directly. All data access goes through async functions in `src/services/`.
- **Reason:** Decoupling pages from `src/data/` lets a real REST/GraphQL/AI backend replace mock responses later without rewriting UI components.

## 3. No secrets in LocalStorage or source code
- **Date:** 2026-12-12
- **Decision:** Never store passwords or auth tokens in `LocalStorage`, and never commit real secrets in code. Any fake secret used in security samples must be obviously fake (e.g., `DEMO_NOT_A_REAL_KEY`).
- **Reason:** Prevents accidental credential exposure in browser storage or git history, and avoids false positives from secret-scanning tools on sample vulnerabilities.

## 4. Consistent metrics across the entire application
- **Date:** 2026-12-12
- **Decision:** All summary figures must agree across every page and chart:
  - 12 repositories
  - 38 total issues (11 bugs, 17 code smells, 5 vulnerabilities, 5 performance)
  - Code quality score: 87/100
  - 5 open security alerts (1 critical, 2 high, 1 medium, 1 low)
- **Reason:** Keeping numbers consistent across Dashboard, Repositories, Code Analyzer, and Security Center makes the app behave like a cohesive, trustworthy product.

## 5. Dual themes built from the locked palette
- **Date:** 2026-12-12
- **Decision:** Support Warm Light (default) and Warm Dark themes built strictly from the locked brand palette (`#FFF4EC`, `#FFC9A8`, `#FF8A51`, `#E84A27`, `#3B1F14` plus tints and transparency), defined once as CSS tokens in `src/index.css`.
- **Reason:** Fulfills the Appearance theme toggle in Settings while preserving brand identity, contrast rules (`#3B1F14` for body text/button labels), and accessibility.

## 6. Safe Markdown preview without raw HTML
- **Date:** 2026-12-12
- **Decision:** Documentation Studio's Markdown preview (`react-markdown` + `remark-gfm`) must not render raw HTML.
- **Reason:** Prevents XSS risks and broken layouts from raw HTML tags in generated or user-edited Markdown.

## 7. Every button performs a visible action
- **Date:** 2026-12-12
- **Decision:** Every button and navigation link must produce visible feedback or navigate to a working view. No placeholder pages or dead links.
- **Reason:** Ensures commercial SaaS polish and fulfills the quality requirement that all 9 pages and interactive controls work end to end.

## 8. Stitch designs are reference only
- **Date:** 2026-12-12
- **Decision:** Stitch exports placed in `design/` (`.html` and `.png` pairs) are treated strictly as visual reference. Pages must be rebuilt as React components using the locked stack and mapped to our CSS palette tokens, with `docs/SPEC.md` winning on any conflict.
- **Reason:** The exports are HTML/Tailwind scaffolds, not our React stack or palette tokens.

## 9. Phase 0 route map and Tailwind 4 token structure
- **Date:** 2026-12-12
- **Decision:** Defined the canonical routes in `src/App.jsx` (`/login`, `/signup`, `/`, `/repositories`, `/repositories/:id`, `/code-analyzer`, `/security-center`, `/ai-assistant`, `/documentation`, `/devops-center`, `/settings`, plus `*` fallback) and configured Tailwind CSS 4 `@theme` tokens (`#FFF4EC`, `#FFC9A8`, `#FF8A51`, `#E84A27`, `#3B1F14`) alongside Warm Light (`:root`) and Warm Dark (`.dark`) CSS variables derived strictly from those 5 tokens in `src/index.css`.
- **Reason:** Keeps every colour, radius, soft shadow, and font fallback centralized in one place and establishes consistent navigation paths before building Phase 1 layout and pages.

## 10. Phase 1 data layer, versioned storage prefix, and service boundaries
- **Date:** 2026-12-12
- **Decision:** Consolidated all simulated datasets in `src/data/mockData.js` (reusing Stitch repository/user names while enforcing exact `AGENTS.md` counts: 12 repos, 38 issues, score 87, 5 security alerts), wrapped access behind async modules in `src/services/` with simulated delay, used `devflow:v1:` as the versioned LocalStorage prefix in `src/utils/storage.js`, and added `useAsync` in `src/hooks/useAsync.js`.
- **Reason:** Keeps UI components decoupled from mock data, prevents schema drift in LocalStorage, and enforces `AGENTS.md` numerical and security-placeholder invariants via Vitest tests.

## 11. Phase 2 application shell, dismissal hook, and polymorphic Button
- **Date:** 2026-12-12
- **Decision:** Built `DashboardLayout` (`Sidebar` + `Navbar` + `<Outlet />` + `<Toast />`), shared `useDismissible` hook for `Escape`/outside-click dismissal across all dropdowns, drawers, and modals, `StatusBadge` enforcing icon + text label on every status/severity, and `Button` supporting `as={Link}` so links never nest interactive `<button>` inside `<a>`. Kept `/login`, `/signup`, and `*` (`NotFound`) outside `DashboardLayout`.
- **Reason:** Prevents duplicated Escape/click-outside listeners, avoids invalid nested interactive HTML elements, and ensures Login/Signup/404 render cleanly without workspace navigation chrome.

## 12. Canonical phase numbering and commit-label rule
- **Date:** 2026-12-12
- **Decision:** Use only the guide's phase numbers across docs, badges, and commits: `0 skeleton`, `1 data`, `2 layout`, `3 login`, `4 dashboard`, `5 repositories`, `6 analyzer`, `7 security`, `8 assistant`, `9 documentation`, `10 devops`, `11 settings`, `12 testing`, `13 deployment`. Never create a phase tag or commit label until that phase's work is complete.
- **Reason:** Keeps `APP_ROUTES`, `HANDOFF.md`, `BUILD_LOG.md`, and git history consistent across sessions.

## 13. Phase 3 simulated authentication and session persistence
- **Date:** 2026-12-12
- **Decision:** Implemented `AuthContext` storing only `{ name, email, initials, demoSession: true, authMethod }` under `devflow:v1:auth_session` (in `localStorage` when Remember me is checked, otherwise `sessionStorage`), never persisting passwords or tokens. `ProtectedRoute` preserves `location` in `state.from` and `Login`/`Signup` redirect authenticated users to `targetPath` (`location.state?.from || '/'`).
- **Reason:** Prevents credential storage in browser storage, supports both persistent and tab-only demo sessions, and ensures authenticated redirects return users to their intended page without racing with `<Navigate to="/" />`.

## 14. Phase 4 Dashboard computed metrics and Recharts 3 sizing
- **Date:** 2026-12-12
- **Decision:** Updated `dashboardService.js` to calculate `totalRepositories` (`12`), `totalIssues` (`38`), `qualityScore` (`87`), `securityAlertsCount` (`5`), `issueDistribution` (`11/17/5/5`), and 7-day `qualityImprovement` (`+7.4%`) directly from the underlying arrays in `mockData.js`. Wrapped Recharts 3 `ResponsiveContainer` in `h-64 w-full min-w-0` containers in `QualityChart` and `IssueChart` with `initialDimension` and palette-token slice borders (`stroke="var(--df-bg)"`).
- **Reason:** Guarantees counts never drift from the source data, prevents collapsed `0px` Recharts containers, and keeps pie slices clearly distinguishable across Warm Light and Warm Dark themes.

## 15. Phase 5 Repositories layout persistence, file tree, and analyzer handoff
- **Date:** 2026-12-12
- **Decision:** Persisted the Repositories Grid/List preference in `storage.js` under `devflow:v1:repos_view`, passed selected repository IDs to Code Analyzer via `/code-analyzer?repo=<id>` (plus router state), converted flat `fileTree` entries into an interactive expandable folder tree in `RepositoryDetails.jsx`, and rendered a friendly `EmptyState` for unknown repository IDs.
- **Reason:** Keeps view preferences across page reloads, enables direct deep-linking from any repository to Code Analyzer, and turns flat mock paths into a realistic browsable file tree without changing `mockData.js` schema.

## 16. Phase 6 Code Analyzer custom-code honesty and cancellation
- **Date:** 2026-12-12
- **Decision:** Built `CodeHighlight.jsx` (`prism-react-renderer`) using a custom `DEVFLOW_PRISM_THEME` mapped strictly to CSS `@theme` tokens (`--color-text`, `--color-background`, `--color-surface`, `--color-primary`, `--color-accent`), added `AbortSignal` support to `simulateDelay()` and `analyzeCodeSnippet()` so changing selection or unmounting aborts pending analysis, and returned `isCustomCode: true` whenever the editor content differs from prepared sample files.
- **Reason:** Prevents presenting prepared sample findings as real static analysis of user-written code, cancels stale async runs cleanly, and avoids hardcoded hex colours inside Prism themes.

## 17. Phase 7 shared security alert resolution and scan history persistence
- **Date:** 2026-12-13
- **Decision:** Persisted security alert status overrides (`devflow:v1:security_alerts`) and simulated scan history entries (`devflow:v1:security_scans`) in `src/utils/storage.js`, and shared `readSecurityAlertsState()` and `summarizeOpenSecurityAlerts()` between `securityService.js` and `dashboardService.js`. Derived open severity counts (`1` Critical, `2` High, `1` Medium, `1` Low initially) and repository security status from unresolved (`status !== 'Resolved'`) alerts.
- **Reason:** Resolving a vulnerability in Security Overview updates the four summary cards, Vulnerability Distribution chart, repository security posture, and Dashboard Security Alerts card in lockstep and persists cleanly across page refreshes.

## 18. Phase 8 AI Assistant stream isolation and safe Markdown rendering
- **Date:** 2026-12-13
- **Decision:** Created `MarkdownMessage.jsx` (`react-markdown` + `remark-gfm`, with raw HTML disabled) for AI responses, kept all simulated prompt matching and word-by-word streaming in `src/services/assistantService.js`, persisted conversation history under `devflow:v1:ai_conversations` (preserving explicit empty deletes), and keyed per-conversation `AbortController`s by the `conversationId` captured on send.
- **Reason:** Prevents mid-reply chat switching from writing streamed text into another thread, avoids XSS/HTML injection from Markdown replies, and cleans up all pending timers immediately on Stop or route unmount.

## 19. Phase 9 Documentation Studio templates, overwrite guard, and GFM preview
- **Date:** 2026-12-13
- **Decision:** Enriched `documentationService.js` so all 6 documentation types (`README.md`, `API Documentation`, `Project Architecture`, `Installation Guide`, `Function Documentation`, `Deployment Guide`) generate Markdown with GFM tables and code blocks tailored to each repository (`repo.fileTree[0]?.path`), gated both **Generate Documentation** and repo/type switches behind an unsaved-edit confirmation modal (`isDirty`), named downloaded files `${repoId}-${docSlug}.md`, persisted saves per `${repoId}:${docType}` under `devflow:v1:saved_docs`, and reused `MarkdownMessage.jsx` (raw HTML disabled).
- **Reason:** Prevents accidental loss of unsaved editor changes, keeps `<script>` and raw HTML tags inert, and avoids `[object Object]` output when formatting file-tree metadata.

## 20. Phase 10 DevOps Center calculated build durations and modal request cancellation
- **Date:** 2026-12-13
- **Decision:** Calculated `totalRuns`, `successfulBuilds`, `failedBuilds`, and `averageBuildTime` dynamically via `calculateDevopsSummary(PIPELINE_HISTORY)` in `devopsService.js` (returning `'0s'` with zero `NaN` on empty arrays), filtered Pipeline History client-side in `DevOpsCenter.jsx` so card totals remain anchored to full history, rendered CI/CD stages with `flex flex-col md:grid md:grid-cols-5` (vertical on mobile), and cancelled simulated log/Dockerfile modal fetches via `AbortController` on close or unmount.
- **Reason:** Guarantees KPI cards always match total pipeline history even when filtering the table, prevents `NaN` when duration strings or lists are empty, and cleans up async timers when leaving the page.

## 21. Phase 11 Settings pre-paint theme bootstrap, serialized writes, and demo reset
- **Date:** 2026-12-13
- **Decision:** Added an inline pre-paint script in `index.html` reading `devflow:v1:settings` to apply `.dark` and `data-density="compact"` before React mounts, serialized `updateUserSettings()` writes in `settingsService.js` via `settingsWriteChain`, added `updateProfile()` to `AuthContext` (with small `<= 256 KB` validated avatar previews and zero password persistence), and added `resetAllDemoData()` clearing all 9 demo workspace storage keys while keeping the active demo session intact.
- **Reason:** Prevents any Warm Light-to-Dark flash on page reload, stops concurrent settings toggles from overwriting each other in `LocalStorage`, syncs Sidebar/Navbar immediately on profile saves, and cleanly restores the `12 / 38 / 5` baseline counts on reset.

## 22. Phase 12 route code-splitting, ErrorBoundary, modal focus trap, and Warm Dark contrast hardening
- **Date:** 2026-12-13
- **Decision:** Code-split all 12 pages using `React.lazy` and `Suspense` inside `ErrorBoundary` (plus nested `DashboardLayout` `Suspense` so navigation preserves the persistent chrome), configured `vite.config.js` `manualChunks` (`react-vendor`, `charts-vendor`, `markdown-vendor`, `code-vendor`, `icons-vendor`) with `maxWorkers: 2` for deterministic `npm test`, added a `Tab`/`Shift+Tab` focus trap and trigger focus restoration to `Modal.jsx`, removed unused `PlaceholderPage.jsx`, and replaced translucent `bg-surface/*` / dark-on-dark `text-text` rules with solid palette pills or theme-aware `var(--df-text)` / `var(--df-surface-muted)` tokens.
- **Reason:** Eliminates >500 kB JS bundle warnings, guarantees keyboard focus remains trapped inside modals, isolates runtime render failures gracefully, and maintains accessible contrast across both Warm Light and Warm Dark themes.

## 23. Phase 13 Vercel SPA rewrite, route alias, case-sensitivity check, and README
- **Date:** 2026-12-13
- **Decision:** Added root `vercel.json` rewriting `/(.*)` to `/index.html`, added `/security` -> `/security-center` convenience redirect in `src/App.jsx`, verified exact case-sensitivity of all 165 real relative imports across 71 files in `src/` against on-disk filenames, verified `dist/` build output, and completed `README.md` with features, commands, simulated-data disclosure, and screenshot placeholders.
- **Reason:** Prevents 404 errors when refreshing or deep-linking any route on Vercel and ensures Linux CI/Vercel builds match Windows case-insensitive paths cleanly.
