import { Route, Routes } from 'react-router-dom';
import { DashboardLayout, ProtectedRoute } from './components/layout';
import AIAssistant from './pages/AIAssistant';
import CodeAnalyzer from './pages/CodeAnalyzer';
import Dashboard from './pages/Dashboard';
import DevOpsCenter from './pages/DevOpsCenter';
import DocumentationStudio from './pages/DocumentationStudio';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import PlaceholderPage from './pages/PlaceholderPage';
import Repositories from './pages/Repositories';
import RepositoryDetails from './pages/RepositoryDetails';
import SecurityCenter from './pages/SecurityCenter';
import Settings from './pages/Settings';
import Signup from './pages/Signup';

export const AUTH_ROUTES = [
  {
    path: '/login',
    title: 'Login',
    phase: 'Phase 3',
    description: 'Authentication entry screen (email/password + simulated GitHub login).',
  },
  {
    path: '/signup',
    title: 'Signup',
    phase: 'Phase 3',
    description: 'Account creation screen with client-side validation.',
  },
];

export const PLACEHOLDER_SHELL_ROUTES = [];

export const APP_ROUTES = [
  ...AUTH_ROUTES,
  {
    path: '/',
    title: 'Dashboard',
    phase: 'Phase 4',
    description: 'Main workspace overview with 4 summary cards, charts, and quick actions.',
  },
  {
    path: '/repositories',
    title: 'My Repositories',
    phase: 'Phase 5',
    description: 'Connected repositories list with search, filters, and grid/list views.',
  },
  {
    path: '/repositories/:id',
    linkPath: '/repositories/devflow-core-api',
    title: 'Repository Details',
    phase: 'Phase 5',
    description: 'Repository overview, file tree, commits, branches, contributors, and scan history.',
  },
  {
    path: '/code-analyzer',
    title: 'Code Analyzer',
    phase: 'Phase 6',
    description: 'Interactive code analysis workspace with issue list and suggested improvements.',
  },
  {
    path: '/security-center',
    title: 'Security Overview',
    phase: 'Phase 7',
    description: 'Vulnerability summary, severity breakdown, scan history, and alert inspector.',
  },
  {
    path: '/ai-assistant',
    title: 'AI Developer Assistant',
    phase: 'Phase 8',
    description: 'Conversational AI assistant with chat history and suggested prompts.',
  },
  {
    path: '/documentation',
    title: 'Documentation Studio',
    phase: 'Phase 9',
    description: 'AI documentation generator with safe Markdown editor and live preview.',
  },
  {
    path: '/devops-center',
    title: 'DevOps Automation Center',
    phase: 'Phase 10',
    description: 'Simulated CI/CD pipeline stages, workflow history, Docker containers, and logs.',
  },
  {
    path: '/settings',
    title: 'Settings',
    phase: 'Phase 11',
    description: 'Profile, account security, GitHub integration, notifications, and Warm Light/Dark theme.',
  },
  ...PLACEHOLDER_SHELL_ROUTES,
];

/**
 * Root router: auth routes stay outside DashboardLayout; workspace routes require demo auth.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/repositories" element={<Repositories />} />
          <Route path="/repositories/:id" element={<RepositoryDetails />} />
          <Route path="/code-analyzer" element={<CodeAnalyzer />} />
          <Route path="/security-center" element={<SecurityCenter />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/documentation" element={<DocumentationStudio />} />
          <Route path="/devops-center" element={<DevOpsCenter />} />
          <Route path="/settings" element={<Settings />} />
          {PLACEHOLDER_SHELL_ROUTES.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={
                <PlaceholderPage
                  key={route.path}
                  title={route.title}
                  description={route.description}
                  phase={route.phase}
                  routes={APP_ROUTES}
                />
              }
            />
          ))}
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
