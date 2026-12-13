# DevFlow AI

**DevFlow AI** is a modern, responsive frontend web application for an AI-powered developer productivity platform. It brings repository insights, static code analysis, security monitoring, an AI developer assistant, Markdown documentation generation, and CI/CD telemetry together in a clean SaaS workspace.

> **Important — Simulated Demo Data Notice**
>
> This application is a **frontend-only prototype**. All GitHub connections, user sessions, repository syncs, code quality scans, security scans, AI assistant responses, generated documentation templates, and DevOps pipeline runs/logs/Docker builds are **simulated locally in the browser** using mock data and `LocalStorage`. No real backend calls, scans, builds, or deployments occur.

---

## Features

- **Authentication (`/login`, `/signup`):** Split-screen simulated login & signup with inline validation, Remember me (`LocalStorage` vs `sessionStorage`), Demo GitHub sign-in, and Forgot password modal.
- **Dashboard (`/`):** KPI summary cards (`12` repositories, `38` issues, `87/100` quality score, `5` open security alerts), 7-day Code Quality line chart, Issues Distribution pie chart (Recharts), recent activity/analysis tables with report modal, and Quick Actions.
- **My Repositories (`/repositories`, `/repositories/:id`):** Search, language filter, status filter, persisted Grid/List view toggle, simulated Connect GitHub modal, and repository detail tabs (Overview, expandable File Structure tree, Commits, Branches, Contributors, Analysis History).
- **Code Analyzer (`/code-analyzer`):** Repository, file, and language selectors, syntax-highlighted code viewer (`prism-react-renderer`) with line numbers, animated multi-step analysis progress, 6 result sections, severity filter, click-to-highlight issue lines, diff panel with Copy + toast, and an honest notice when editing custom code.
- **Security Overview (`/security-center`):** Dynamic severity KPI cards (`1` Critical, `2` High, `1` Medium, `1` Low), Vulnerability Distribution bar chart, Scan History, Repository Security Status, severity-ranked & filtered table (`DEMO_NOT_A_REAL_KEY` demo key example), side inspector panel with **Mark as resolved** synced live with the Dashboard, and simulated **Scan Repository** modal.
- **AI Developer Assistant (`/ai-assistant`):** Persisted conversation history sidebar (slide-over drawer on mobile), **New Chat** & **Delete Chat**, typing indicator, word-by-word streaming with **Stop**, `Enter` / `Shift+Enter` composer, **Copy** response toast, 6 suggested prompts with code blocks, honest demo-mode fallback, and per-conversation stream isolation.
- **Documentation Studio (`/documentation`):** Templates across 6 documentation types (`README.md`, `API Documentation`, `Project Architecture`, `Installation Guide`, `Function Documentation`, `Deployment Guide`), unsaved-edit overwrite confirmation modal, split Markdown editor & safe live preview (`react-markdown` + `remark-gfm`, raw HTML disabled), Copy, Download `.md`, and per-repo/type saved persistence.
- **DevOps Automation Center (`/devops-center`):** Pipeline KPI cards (`Total Runs`, `Successful Builds`, `Failed Builds`, `Average Build Time` calculated from history), 5-stage CI/CD pipeline visualization (vertical on mobile), status-filtered Pipeline History, Docker Management table, GitHub Actions runs + View Logs modal, and Generate Dockerfile modal with Copy & Download.
- **Settings (`/settings`):** Profile edits & small avatar upload synced live across Navbar & Sidebar, validated password form (never stored), Demo 2FA toggle, GitHub Disconnect/Reconnect, Notification preferences, zero-flash Warm Light / Warm Dark theme & Compact density toggles, Sign out, and **Reset demo data**.

---

## Tech Stack

- **UI:** React 19 (JavaScript only — no TypeScript)
- **Build Tool:** Vite 8 (outputs production bundle to `dist/`)
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite` + `@theme` tokens in `src/index.css`)
- **Routing:** React Router DOM 7 (`React.lazy` + `Suspense` + `ErrorBoundary`)
- **Icons & Charts:** Lucide React, Recharts 3
- **Docs & Code Highlighting:** `react-markdown`, `remark-gfm`, `prism-react-renderer`
- **Testing:** Vitest + React Testing Library (`jsdom`)

---

## Setup & Run Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run Vitest test suite
npm test

# 4. Build production bundle (outputs to dist/)
npm run build

# 5. Preview the production dist/ build locally
npm run preview
```

---

## Deployment (Vercel)

This project includes [`vercel.json`](vercel.json) configured with a catch-all SPA rewrite so refreshing or visiting any deep route directly (such as `/security-center` or `/repositories/devflow-core-api`) serves `/index.html` cleanly without 404 errors:

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## Screenshots

_Placeholder — capture screenshots of the live deployed app in Warm Light and Warm Dark modes and place them in `docs/screenshots/` before linking below:_

- `docs/screenshots/dashboard-light.png` — Dashboard overview (Warm Light)
- `docs/screenshots/dashboard-dark.png` — Dashboard overview (Warm Dark)
- `docs/screenshots/code-analyzer.png` — Code Analyzer workspace
- `docs/screenshots/security-overview.png` — Security Overview & details panel

---

## Project Structure

- `src/components/{layout,common,charts,auth}` — Application shell, UI primitives, `ErrorBoundary`, charts, and auth split layout
- `src/pages/` — Code-split page routes wired in `src/App.jsx`
- `src/data/` — Simulated mock datasets (`12` repos, `38` issues, score `87`, `5` open security alerts)
- `src/services/` — Async service layer wrapping mock data & versioned `devflow:v1:` `LocalStorage`
- `src/context/`, `src/hooks/`, `src/utils/` — Auth & Toast contexts, reusable hooks (`useAsync`, `useDismissible`), and storage helpers
- `docs/` — Project specification (`SPEC.md`), decision log (`DECISIONS.md`), and build log (`BUILD_LOG.md`)
- `design/` — Visual reference Stitch HTML exports (`README.md`)
