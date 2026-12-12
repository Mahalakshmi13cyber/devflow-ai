# DevFlow AI

AI-powered developer productivity, code analysis, security, documentation, and DevOps automation platform (frontend prototype with simulated demo data).

## Tech Stack

- **UI:** React 19 (JavaScript only — no TypeScript)
- **Build tool:** Vite 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite` + `@theme` tokens in `src/index.css`)
- **Routing:** React Router DOM 7
- **Icons & Charts:** Lucide React, Recharts 3
- **Docs & Code Highlighting:** `react-markdown`, `remark-gfm`, `prism-react-renderer`
- **Testing:** Vitest + React Testing Library

## Run Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build production bundle (outputs to dist/)
npm run build

# 4. Preview production build locally
npm run preview

# 5. Run tests once
npm test
```

## Project Structure

- `src/components/{layout,common,charts}` — Reusable shell, UI primitives, and Recharts wrappers
- `src/pages/` — Page-level views mapped to routes in `src/App.jsx`
- `src/data/` — Simulated mock datasets
- `src/services/` — Async service layer wrapping mock data (ready for future API integration)
- `src/context/`, `src/hooks/`, `src/utils/` — State context, custom hooks, and helper functions
- `docs/` — Project specification (`SPEC.md`), decision log (`DECISIONS.md`), and build log (`BUILD_LOG.md`)
- `design/` — Visual reference Stitch exports (`README.md`)
