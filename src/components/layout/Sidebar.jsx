import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bot,
  FileText,
  FolderGit2,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  ScanSearch,
  Settings,
  ShieldAlert,
  Terminal,
  Workflow,
  X,
} from 'lucide-react';
import { useDismissible } from '../../hooks/useDismissible';

export const SIDEBAR_NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/repositories', label: 'Repositories', icon: FolderGit2 },
  { to: '/code-analyzer', label: 'Code Analyzer', icon: ScanSearch },
  { to: '/security-center', label: 'Security Center', icon: ShieldAlert },
  { to: '/ai-assistant', label: 'AI Assistant', icon: Bot },
  { to: '/documentation', label: 'Documentation', icon: FileText },
  { to: '/devops-center', label: 'DevOps Center', icon: Workflow },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  isMobile = false,
  onCloseMobile,
  user,
}) {
  const showLabels = isMobile || !collapsed;

  return (
    <div className="flex h-full flex-col justify-between bg-[var(--df-surface-muted)] text-[var(--df-text)] border-r border-[var(--df-border)]">
      <div className="flex flex-col gap-5 p-3 sm:p-4">
        {/* Logo & Collapse / Close */}
        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            to="/"
            onClick={onNavigate}
            className="flex items-center gap-2.5 min-w-0 rounded-md focus-visible:outline-none"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-text border border-accent/25 shadow-soft shrink-0">
              <Terminal className="h-4 w-4" aria-hidden="true" />
            </span>
            {showLabels ? (
              <span className="font-bold text-base tracking-tight text-[var(--df-text)] truncate">
                DevFlow AI
              </span>
            ) : null}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-surface/65 text-[var(--df-text)] cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-surface/65 text-[var(--df-text-muted)] hover:text-[var(--df-text)] cursor-pointer shrink-0 transition-colors"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="flex flex-col gap-1">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                title={!showLabels ? item.label : undefined}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    !showLabels ? 'justify-center px-2' : '',
                    isActive
                      ? 'bg-surface text-text font-semibold shadow-soft border border-accent/25'
                      : 'text-[var(--df-text-muted)] hover:bg-surface/45 hover:text-[var(--df-text)] border border-transparent',
                  ]
                    .filter(Boolean)
                    .join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={[
                        'h-[18px] w-[18px] shrink-0',
                        isActive ? 'text-accent' : '',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                    {showLabels ? <span className="truncate">{item.label}</span> : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Profile */}
      <div className="p-3 sm:p-4 border-t border-[var(--df-border-subtle)]">
        <Link
          to="/settings"
          onClick={onNavigate}
          title={!showLabels ? `${user.name} (${user.email})` : undefined}
          className={[
            'flex items-center gap-3 rounded-md p-2 hover:bg-surface/45 transition-colors',
            !showLabels ? 'justify-center' : '',
          ].join(' ')}
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-8 w-8 rounded-full object-cover border border-accent/25 shrink-0"
            />
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-text text-xs font-bold border border-accent/25 shrink-0">
              {user.initials}
            </span>
          )}
          {showLabels ? (
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--df-text)] truncate">
                {user.name}
              </div>
              <div className="text-xs text-[var(--df-text-muted)] truncate">{user.email}</div>
            </div>
          ) : null}
        </Link>
      </div>
    </div>
  );
}

/**
 * Persistent collapsible desktop sidebar + responsive mobile drawer.
 */
export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  user = { name: 'Arjun Mehta', email: 'arjun@devflow.ai', initials: 'AM' },
}) {
  const drawerRef = useRef(null);

  useDismissible({
    isOpen: mobileOpen,
    onClose: onCloseMobile,
    ref: drawerRef,
  });

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={[
          'hidden lg:block shrink-0 transition-all duration-150',
          collapsed ? 'w-[72px]' : 'w-60',
        ].join(' ')}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
            user={user}
          />
        </div>
      </aside>

      {/* Mobile & tablet slide-over drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-text/45 backdrop-blur-[2px] flex"
          role="presentation"
        >
          <aside
            ref={drawerRef}
            aria-label="Mobile navigation drawer"
            className="w-64 max-w-[85vw] h-full shadow-elevated"
          >
            <SidebarContent
              collapsed={false}
              isMobile
              onCloseMobile={onCloseMobile}
              onNavigate={onCloseMobile}
              user={user}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
