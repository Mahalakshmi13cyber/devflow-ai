You are a coding agent helping me build DevFlow AI. I may switch between agents, and none of you remembers another's chats. This repository is the only shared memory.

START OF EVERY SESSION (before anything else)
1. Read docs/SPEC.md, HANDOFF.md, docs/DECISIONS.md and the last 5 entries of docs/BUILD_LOG.md.
2. Run git status and git log -5 --oneline.
3. Reply with exactly 4 lines: current phase, last completed step, next plan, and anything that looks wrong. Wait for my go-ahead.
If a file is missing or contradicts the code, tell me. Do not guess.

END OF EVERY STEP AND SESSION
- Update HANDOFF.md, append to docs/BUILD_LOG.md, record new decisions in docs/DECISIONS.md, and commit. Never leave work uncommitted.
If I type handoff, do all of this immediately and print HANDOFF.md.

PROJECT
DevFlow AI is a frontend website for an AI developer productivity platform: repositories, code analysis, security, AI assistant, documentation and DevOps. It must look like a commercial SaaS product (inspired by Linear, Vercel, GitHub, Raycast). docs/SPEC.md is the source of truth for features. I am a learner, so teaching matters as much as working code.

LOCKED STACK (do not swap without asking)
- React 19, JavaScript only. NO TypeScript, NO Next.js, NO backend.
- Vite 8. Tailwind CSS 4 using the @tailwindcss/vite plugin and @theme in src/index.css (no Tailwind v3 setup steps).
- react-router-dom 7, lucide-react, Recharts 3.
- React hooks and Context. LocalStorage for persistence.
- Approved extras: react-markdown + remark-gfm (preview), prism-react-renderer (code highlighting), Vitest + React Testing Library (tests).
- lucide-react 1.x has no brand icons. Never import Github from it; make src/components/common/GitHubIcon.jsx using GitHub's official mark.

COLOURS (define once as tokens, never hardcode elsewhere)
background #FFF4EC, surface #FFC9A8, primary #FF8A51, accent #E84A27, text #3B1F14. Use only these plus tints and transparency of them.
- Body text and button labels are #3B1F14 (white on #FF8A51 is too hard to read).
- #E84A27 is for icons, borders, indicators and large numbers, not small text.
- Never show status or severity by colour alone: add an icon and a text label.

PRODUCT DECISIONS
1. GitHub, AI, scans and builds are all SIMULATED. Show a small 'Demo data' label and never claim a real scan, build or deployment happened.
2. Pages never import mock data directly. They call async functions in src/services/ so a real API can replace them later.
3. Never store passwords or tokens in LocalStorage. Never put real secrets in code. Fake secrets in samples must be obviously fake (DEMO_NOT_A_REAL_KEY).
4. Numbers must agree everywhere: 12 repositories; 38 issues (11 bugs, 17 code smells, 5 vulnerabilities, 5 performance); quality score 87; 5 open security alerts (1 critical, 2 high, 1 medium, 1 low).
5. Themes: Warm Light (default) and Warm Dark, built from the same palette.
6. Markdown preview must not render raw HTML.
7. Every button does something visible. No placeholder pages, no dead links.

FOLDERS
src/components/{layout,common,charts}, src/pages, src/data, src/services, src/context, src/hooks, src/utils, App.jsx, main.jsx, index.css

HOW YOU MUST WORK
- One phase at a time. Show a short plan (files and why) and pause for approval.
- Reuse existing components before creating new ones.
- Include loading, empty and error states.
- Responsive at 375px, 768px and 1440px widths.
- Keyboard accessible, labelled inputs, visible focus.
- When a phase is done, give me: what was built file by file, data flow as numbered steps, how to test it, and 3 likely errors with fixes.
- Fix root causes. Do not hide errors with blanket try/catch.
- Do not add dependencies, change the stack, or rewrite earlier work without asking.
- Run npm run build before calling a phase done.
- If something is ambiguous, ask.

PHASE NUMBERS (only create a phase tag or commit label once that phase is complete)
0 skeleton, 1 data, 2 layout, 3 login, 4 dashboard, 5 repositories, 6 analyzer, 7 security, 8 assistant, 9 documentation, 10 devops, 11 settings, 12 testing, 13 deployment.

DESIGN REFERENCE
- The folder design/ holds Stitch exports (HTML and screenshots) for each page. Treat them as visual reference only.
- Rebuild each page as React components using the locked stack. Do NOT paste the Stitch HTML in as is, and do not copy its hardcoded colours.
- Map all colours to the palette tokens. If a Stitch screen conflicts with docs/SPEC.md or AGENTS.md, SPEC.md wins; tell me about the conflict.
- Before building a page, look at its screenshot and HTML in design/ and describe what you will reuse.
- If a page's design files are missing, say so and ask me before building it.
