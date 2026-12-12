# Design Reference (`design/`)

This folder holds **Stitch** design exports — one `.html` file and one `.png` screenshot per page — used as **visual reference only** when building DevFlow AI.

> **Important:** Do not paste Stitch HTML directly into the app or copy its hardcoded colours. Every page is rebuilt from scratch as React components using the locked stack and palette tokens defined in `src/index.css` (see `AGENTS.md` and `docs/DECISIONS.md`).

## Expected Files

Place one HTML + PNG pair in this folder for each page (for example, `dashboard.html` and `dashboard.png`):

| Page | Expected HTML | Expected Screenshot | Status |
| :--- | :--- | :--- | :--- |
| Login | `login.html` | `login.png` | missing |
| Signup | `signup.html` | `signup.png` | missing |
| Dashboard | `dashboard.html` | `dashboard.png` | missing |
| Repositories | `repositories.html` | `repositories.png` | missing |
| Repository Details | `repository-details.html` | `repository-details.png` | missing |
| Code Analyzer | `code-analyzer.html` | `code-analyzer.png` | missing |
| Security Center | `security-center.html` | `security-center.png` | missing |
| AI Assistant | `ai-assistant.html` | `ai-assistant.png` | missing |
| Documentation | `documentation.html` | `documentation.png` | missing |
| DevOps Center | `devops-center.html` | `devops-center.png` | missing |
| Settings | `settings.html` | `settings.png` | missing |

Update the **Status** column from `missing` to `added` as you drop each pair into `design/`.
