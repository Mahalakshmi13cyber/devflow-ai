# Project: DevFlow AI
## AI-Powered Developer Productivity, Code Analysis & Automation Platform

Build a complete, modern, professional, responsive frontend website for **DevFlow AI**, an AI-powered developer productivity platform.

The platform helps software developers connect GitHub repositories, analyze source code, detect bugs, identify security vulnerabilities, interact with an AI coding assistant, generate documentation, and monitor DevOps pipelines.

The website must look like a real commercial SaaS product, not a basic college project or a generic admin dashboard.

## 1. Technology Stack

Use the following technologies:

- React.js (JavaScript only – NO TypeScript)
- Vite
- Tailwind CSS
- React Router DOM
- Lucide React for icons
- Recharts for charts
- React Hooks (useState, useEffect, useContext)
- LocalStorage for temporary frontend data persistence

Do not use TypeScript, Next.js, or a backend.

For now, build the entire frontend with realistic mock data. Structure the application so that a real backend and AI APIs can be integrated later.

## 2. Brand Identity and Colour Palette

Follow this exact colour palette throughout the website.

- Background: #FFF4EC
- Surface: #FFC9A8
- Primary: #FF8A51
- Accent: #E84A27
- Text: #3B1F14

Design guidelines:

- Use #FFF4EC as the main page background.
- Use #FFC9A8 for cards, selected surfaces and secondary panels.
- Use #FF8A51 for primary buttons and important interactive elements.
- Use #E84A27 for highlights, alerts and important indicators.
- Use #3B1F14 for headings, body text and navigation labels.
- Use subtle borders, rounded corners and soft shadows.
- Maintain sufficient text contrast.
- Avoid introducing unrelated colours.
- Use lighter tints and transparency of the specified colours when needed.

## 3. Overall Design Style

Create a premium, modern developer SaaS dashboard.

Design inspiration:
- Linear
- Vercel
- GitHub
- Raycast
- Modern AI productivity platforms

The visual style should be:
- Minimal and clean
- Premium and professional
- Modern and elegant
- Easy to navigate
- Responsive on desktop, tablet and mobile

Use a persistent left sidebar, top navigation bar, clean dashboard cards, attractive charts and well-organized content.

## 4. Main Layout

Create a common application layout.

### Left Sidebar

Display the DevFlow AI logo with a distinctive developer-inspired icon.

Navigation menu:

1. Dashboard
2. Repositories
3. Code Analyzer
4. Security Center
5. AI Assistant
6. Documentation
7. DevOps Center
8. Settings

Sidebar requirements:
- Highlight the currently selected page.
- Use Lucide icons.
- Include smooth hover effects.
- Allow the sidebar to collapse.
- Show user profile at the bottom.
- Use the specified brand colours.

### Top Navigation Bar

Include:
- Current page title and breadcrumb.
- Search bar.
- Notification icon.
- Help icon.
- User profile avatar and dropdown.
- Responsive navigation behaviour.

## 5. Pages to Develop

### PAGE 1: Login and Signup

Create a premium authentication experience.

Login page:
- DevFlow AI logo.
- Welcome back heading.
- Email input.
- Password input.
- Remember me checkbox.
- Forgot password link.
- Login button.
- Continue with GitHub button.
- Link to signup.

Signup page:
- Full name.
- Email.
- Password.
- Confirm password.
- Create account button.
- Continue with GitHub button.
- Link to login.

Use a clean split-screen layout with a branded illustration or abstract developer-themed visual.

Implement frontend form validation and simulated authentication.

### PAGE 2: Main Dashboard

This is the main landing page after login.

Welcome section:
"Good morning, Developer!"
"Here's your development overview."

Display four summary cards:

1. Total Repositories – 12
2. Issues Detected – 38
3. Code Quality Score – 87/100
4. Security Alerts – 5

Add the following dashboard sections:

A. Code Quality Overview
- Line chart showing code quality over the last 7 days.
- Display improvement percentage.

B. Issues Distribution
- Pie chart displaying:
  - Bugs
  - Code Smells
  - Vulnerabilities
  - Performance Issues

C. Recent Repository Activity
- Repository name.
- Latest commit.
- Branch.
- Last updated.
- Status.

D. Recent Analysis
- Project name.
- Analysis date.
- Quality score.
- Issues found.
- View report action.

E. Quick Actions
- Connect Repository.
- Analyze Code.
- Open AI Assistant.
- Generate Documentation.

All dashboard cards must use realistic mock data.

### PAGE 3: Repository Management

Page title: My Repositories

Create a repository management interface.

Include:
- Connect GitHub button.
- Search repositories.
- Filter by language.
- Filter by status.
- Grid and list view toggle.

Each repository card should display:
- Repository name.
- GitHub username.
- Description.
- Programming language.
- Stars.
- Last updated.
- Branch name.
- Latest analysis status.
- View Details button.
- Analyze Repository button.

Add a repository details view containing:
- Repository overview.
- File structure.
- Recent commits.
- Branch information.
- Contributors.
- Analysis history.

For now, use mock GitHub repositories.

### PAGE 4: AI Code Analyzer

Page title: Code Analyzer

Design a professional code analysis workspace.

Include:
- Repository selection dropdown.
- File selection dropdown.
- Code input/editor area with syntax-like highlighting.
- Programming language selector.
- Analyze Code button.

Display analysis results in separate sections:

1. Overall Code Quality Score.
2. Bugs Detected.
3. Code Smells.
4. Performance Issues.
5. Complexity Analysis.
6. Optimization Suggestions.

Create an issue list with:
- Issue title.
- File name.
- Line number.
- Severity.
- Description.
- Suggested fix.

Add a code improvement panel with:
- Original code.
- Suggested improved code.
- Copy code button.

Include realistic sample code and mock analysis results. Make the interface interactive.

### PAGE 5: Security Center

Page title: Security Overview

Create a security monitoring dashboard.

Display summary cards:
- Critical vulnerabilities.
- High severity.
- Medium severity.
- Low severity.

Create:
- Vulnerability distribution chart.
- Security scan history.
- Repository security status.

Create a vulnerability table with:
- Vulnerability name.
- Repository.
- File location.
- Severity.
- Detection date.
- Status.
- View details action.

Include example security issues:
- Hardcoded API keys.
- SQL injection risk.
- Insecure dependencies.
- Cross-site scripting.
- Unsafe input validation.

Add a Scan Repository button and detailed vulnerability information panel.

### PAGE 6: AI Developer Assistant

Page title: AI Developer Assistant

Create a premium AI chatbot interface.

The chatbot should have:

- Modern chat layout.
- Conversation history sidebar.
- New Chat button.
- Message input area.
- Send button.
- AI assistant avatar.
- User message bubbles.
- AI response bubbles.
- Copy response button.

Display suggested questions:

- Explain my repository architecture.
- Find potential bugs in my code.
- Explain the authentication logic.
- How can I optimize this function?
- Generate unit tests for my code.
- Explain my project dependencies.

Include mock AI responses for demonstration.

Use a typing indicator and simulated response generation.

### PAGE 7: Documentation Generator

Page title: Documentation Studio

Build an AI documentation workspace.

Include:
- Repository selection.
- Documentation type selection.
- Generate Documentation button.

Documentation types:
- README.md
- API Documentation
- Project Architecture
- Installation Guide
- Function Documentation
- Deployment Guide

Create a Markdown editor and preview panel.

Add:
- Generate button.
- Edit documentation.
- Copy content.
- Download as Markdown.
- Save documentation.

Use realistic sample documentation.

### PAGE 8: DevOps Center

Page title: DevOps Automation Center

Create a DevOps monitoring dashboard.

Include summary cards:
- Total Pipeline Runs.
- Successful Builds.
- Failed Builds.
- Average Build Time.

Create a CI/CD pipeline visualisation:

Code Commit → Build → Test → Security Scan → Deployment

Display each stage with:
- Status.
- Execution time.
- Last executed date.

Add sections:

A. Pipeline History
- Workflow name.
- Repository.
- Branch.
- Status.
- Duration.
- Date.

B. Docker Management
- Docker image name.
- Image version.
- Container status.
- Last build.

C. GitHub Actions
- Workflow runs.
- Success and failure indicators.
- View Logs button.

D. Quick Actions
- View Pipeline.
- Generate Dockerfile.
- View Build Logs.

Use simulated data. Do not claim that actual deployments or builds have been executed.

### PAGE 9: Settings

Page title: Settings

Create a settings page with the following sections:

1. Profile Settings
   - Name.
   - Email.
   - Profile picture.

2. Account Security
   - Change password.
   - Two-factor authentication UI.

3. GitHub Integration
   - Connected account.
   - Connection status.
   - Disconnect button.

4. Notification Preferences
   - Email notifications.
   - Security alerts.
   - Analysis completion alerts.

5. Appearance
   - Theme preference.
   - Interface settings.

6. Account Management
   - Sign out.

Implement working frontend interactions wherever appropriate.

## 6. Functional Requirements

The frontend must not be a static collection of screens.

Implement the following interactions:

- Navigation between all pages using React Router.
- Login and signup form validation.
- Sidebar active state.
- Collapsible sidebar.
- Search and filter repositories.
- Grid/list toggle.
- Repository selection.
- Simulated code analysis.
- Display analysis results.
- Interactive charts.
- AI chat interface with mock responses.
- Documentation generation with predefined mock templates.
- Copy code and documentation.
- Download Markdown files.
- Pipeline status filtering.
- Notification dropdown.
- Profile dropdown.
- Settings interactions.
- Logout functionality.

Use LocalStorage to persist suitable frontend state and demo data.

## 7. Component Architecture

Keep the project modular and reusable.

Suggested structure:

src/
  components/
    layout/
      Sidebar.jsx
      Navbar.jsx
      DashboardLayout.jsx
    common/
      Button.jsx
      Card.jsx
      Modal.jsx
      SearchBar.jsx
      StatusBadge.jsx
      StatCard.jsx
    charts/
      QualityChart.jsx
      IssueChart.jsx

  pages/
    Login.jsx
    Signup.jsx
    Dashboard.jsx
    Repositories.jsx
    CodeAnalyzer.jsx
    SecurityCenter.jsx
    AIAssistant.jsx
    Documentation.jsx
    DevOpsCenter.jsx
    Settings.jsx

  data/
    mockData.js

  context/
    AuthContext.jsx

  hooks/

  utils/

  App.jsx
  main.jsx
  index.css

## 8. Quality Requirements

- Every page must be fully designed.
- All navigation links must work.
- Buttons must have meaningful interactions.
- No empty placeholder pages.
- No broken links.
- No TypeScript.
- No backend integration at this stage.
- Use reusable components.
- Use consistent spacing and typography.
- Ensure responsive design.
- Maintain the exact specified colour palette.
- Use clean, readable React JavaScript code.
- Include loading states and empty states where appropriate.
- Use realistic mock data instead of lorem ipsum.
- Keep the frontend ready for future API integration.

## 9. Final Expected Result

Deliver a complete, polished, responsive DevFlow AI frontend application.

The finished website should feel like a real AI-powered developer SaaS product.

All nine pages should be connected through working navigation and should contain meaningful sample data and interactive frontend functionality.

Prioritise design consistency, user experience, maintainable React architecture and professional presentation.

Build the entire frontend, not just a landing page or dashboard screenshot.
