import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  FolderGit2,
  HelpCircle,
  LogOut,
  Menu,
  Navigation,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { useDismissible } from '../../hooks/useDismissible';
import { getNotifications, getRepositories, markNotificationRead } from '../../services';
import { Button, Modal, SearchBar, SkeletonList, StatusBadge } from '../common';
import { SIDEBAR_NAV_ITEMS } from './Sidebar';

const ROUTE_TITLES = [
  { path: '/', title: 'Dashboard' },
  { path: '/repositories', title: 'My Repositories' },
  { path: '/code-analyzer', title: 'Code Analyzer' },
  { path: '/security-center', title: 'Security Overview' },
  { path: '/ai-assistant', title: 'AI Developer Assistant' },
  { path: '/documentation', title: 'Documentation Studio' },
  { path: '/devops-center', title: 'DevOps Automation Center' },
  { path: '/settings', title: 'Settings' },
];

function resolvePageTitle(pathname) {
  if (pathname.startsWith('/repositories/')) {
    return 'Repository Details';
  }
  const match = ROUTE_TITLES.find((item) => item.path === pathname);
  return match ? match.title : 'DevFlow AI';
}

/**
 * Top workspace bar with mobile drawer trigger, breadcrumb, global search,
 * notifications dropdown, help modal, and profile dropdown.
 */
export default function Navbar({
  onOpenMobileMenu,
  user = { name: 'Arjun Mehta', email: 'arjun@devflow.ai', initials: 'AM' },
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { showToast } = useToast();

  const pageTitle = resolvePageTitle(location.pathname);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  useDismissible({
    isOpen: searchOpen,
    onClose: () => setSearchOpen(false),
    ref: searchRef,
  });

  const { data: repositories } = useAsync(() => getRepositories({}, 0), []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], repos: [] };

    const pages = SIDEBAR_NAV_ITEMS.filter((item) =>
      item.label.toLowerCase().includes(q)
    );
    const repos = (repositories || [])
      .filter(
        (repo) =>
          repo.name.toLowerCase().includes(q) ||
          repo.owner.toLowerCase().includes(q) ||
          repo.language.toLowerCase().includes(q)
      )
      .slice(0, 5);

    return { pages, repos };
  }, [searchQuery, repositories]);

  // Notifications state
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  useDismissible({
    isOpen: notifOpen,
    onClose: () => setNotifOpen(false),
    ref: notifRef,
  });

  const {
    data: notifications,
    loading: notifLoading,
    error: notifError,
    setData: setNotifications,
    execute: reloadNotifications,
  } = useAsync(() => getNotifications(0), []);

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  async function handleMarkRead(id) {
    const updated = await markNotificationRead(id, 0);
    setNotifications(updated);
    showToast({
      title: id === 'all' ? 'All notifications marked as read' : 'Notification marked as read',
      variant: 'success',
    });
  }

  // Help modal state
  const [helpOpen, setHelpOpen] = useState(false);

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  useDismissible({
    isOpen: profileOpen,
    onClose: () => setProfileOpen(false),
    ref: profileRef,
  });

  function handleSelectSearchTarget(path) {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(path);
  }

  function handleSignOut() {
    setProfileOpen(false);
    logout();
    showToast({ title: 'Signed out (demo session)', variant: 'info' });
    navigate('/login');
  }

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-[var(--df-bg)]/95 backdrop-blur-sm border-b border-[var(--df-border)] px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile Drawer Button + Breadcrumb & Page Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-[var(--df-text)] hover:bg-[var(--df-surface-muted)] cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden sm:inline text-xs font-medium text-[var(--df-text-muted)]">
              DevFlow AI
            </span>
            <span className="hidden sm:inline text-[var(--df-text-muted)]">/</span>
            <h1 className="text-sm sm:text-base font-bold text-[var(--df-text)] truncate">
              {pageTitle}
            </h1>
            <span className="hidden xl:inline-flex items-center gap-1 rounded-full bg-surface border border-accent/25 px-2 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data</span>
            </span>
          </div>
        </div>

        {/* Right: Global Search, Notifications, Help, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={searchRef} className="hidden md:block w-60 lg:w-72">
            <SearchBar
              label="Global search across pages and repositories"
              placeholder="Search pages or repositories..."
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onClear={() => setSearchQuery('')}
            >
              {searchOpen && searchQuery.trim() ? (
                <div
                  role="region"
                  aria-label="Search results"
                  className="absolute left-0 right-0 mt-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] shadow-elevated p-2 z-40 max-h-80 overflow-y-auto"
                >
                  {searchResults.pages.length === 0 && searchResults.repos.length === 0 ? (
                    <p className="px-3 py-4 text-xs text-[var(--df-text-muted)] text-center">
                      No matching pages or repositories found.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {searchResults.pages.length > 0 ? (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--df-text-muted)]">
                            Pages
                          </div>
                          {searchResults.pages.map((page) => (
                            <button
                              key={page.to}
                              type="button"
                              onClick={() => handleSelectSearchTarget(page.to)}
                              className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-[var(--df-text)] hover:bg-surface/45 cursor-pointer"
                            >
                              <Navigation className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                              <span className="truncate">{page.label}</span>
                            </button>
                          ))}
                        </div>
                      ) : null}

                      {searchResults.repos.length > 0 ? (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--df-text-muted)]">
                            Repositories
                          </div>
                          {searchResults.repos.map((repo) => (
                            <button
                              key={repo.id}
                              type="button"
                              onClick={() => handleSelectSearchTarget(`/repositories/${repo.id}`)}
                              className="w-full flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-[var(--df-text)] hover:bg-surface/45 cursor-pointer"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <FolderGit2 className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
                                <span className="font-mono text-xs truncate">{repo.name}</span>
                              </span>
                              <span className="text-[11px] text-[var(--df-text-muted)] shrink-0">
                                {repo.language}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              ) : null}
            </SearchBar>
          </div>

          {/* Notifications Dropdown */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
              aria-haspopup="true"
              className="relative inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] px-2.5 text-[var(--df-text)] hover:bg-[var(--df-surface-muted)] cursor-pointer"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary border border-accent/45 px-1 text-[10px] font-bold text-text tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div
                role="region"
                aria-label="Notifications panel"
                className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] shadow-elevated p-3 z-40"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--df-border-subtle)] pb-2 mb-2">
                  <span className="text-sm font-bold text-[var(--df-text)]">Notifications</span>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => handleMarkRead('all')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--df-text)] hover:text-accent hover:underline cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      <span>Mark all read</span>
                    </button>
                  ) : null}
                </div>

                {notifLoading ? (
                  <SkeletonList rows={3} />
                ) : notifError ? (
                  <div className="py-3 text-center flex flex-col items-center gap-2">
                    <p className="text-xs text-[var(--df-text-muted)]">{notifError}</p>
                    <Button size="sm" variant="secondary" onClick={reloadNotifications}>
                      Retry
                    </Button>
                  </div>
                ) : !notifications || notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[var(--df-text-muted)]">
                    All caught up — no notifications.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--df-border-subtle)] max-h-72 overflow-y-auto">
                    {notifications.map((item) => (
                      <li key={item.id} className="py-2.5 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={item.severity} />
                          <span className="text-[11px] text-[var(--df-text-muted)]">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[var(--df-text)]">{item.title}</p>
                        <p className="text-xs text-[var(--df-text-muted)]">{item.detail}</p>
                        {!item.read ? (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(item.id)}
                            className="self-start text-[11px] font-semibold text-accent hover:underline cursor-pointer"
                          >
                            Mark as read
                          </button>
                        ) : (
                          <span className="text-[11px] text-[var(--df-text-muted)]">Read</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>

          {/* Help Button -> opens Modal */}
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Help and documentation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-[var(--df-text)] hover:bg-[var(--df-surface-muted)] cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              aria-haspopup="true"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] pl-1.5 pr-2.5 hover:bg-[var(--df-surface-muted)] cursor-pointer"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-6 w-6 rounded-full object-cover border border-accent/25 shrink-0"
                />
              ) : (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-text text-[11px] font-bold border border-accent/25">
                  {user.initials}
                </span>
              )}
              <span className="hidden sm:inline text-xs font-semibold text-[var(--df-text)] max-w-[110px] truncate">
                {user.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--df-text-muted)]" aria-hidden="true" />
            </button>

            {profileOpen ? (
              <div
                role="menu"
                aria-label="Profile menu"
                className="absolute right-0 mt-2 w-52 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] shadow-elevated py-1.5 z-40"
              >
                <div className="px-3 py-2 border-b border-[var(--df-border-subtle)]">
                  <p className="text-xs font-bold text-[var(--df-text)] truncate">{user.name}</p>
                  <p className="text-[11px] text-[var(--df-text-muted)] truncate">{user.email}</p>
                </div>
                <Link
                  to="/settings"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--df-text)] hover:bg-surface/45"
                >
                  <Settings className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Profile &amp; Settings</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-[var(--df-text)] hover:bg-surface/45 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Help Modal */}
      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="DevFlow AI — Workspace Help"
        description="Quick guide to navigating the simulated DevFlow AI platform."
        footer={
          <Button variant="primary" size="sm" onClick={() => setHelpOpen(false)}>
            Got it
          </Button>
        }
      >
        <div className="flex flex-col gap-3 text-sm text-[var(--df-text)]">
          <div className="rounded-md bg-[var(--df-surface-muted)] border border-[var(--df-border)] p-3 flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
            <p className="text-xs leading-relaxed">
              <strong>Demo data mode:</strong> All repositories, code scans, security alerts, AI
              replies, and DevOps pipeline runs are simulated locally in your browser.
            </p>
          </div>
          <ul className="list-disc pl-5 text-xs space-y-1.5 text-[var(--df-text-muted)]">
            <li>
              Use the top search bar to jump straight to any page or connected repository.
            </li>
            <li>
              Press <kbd className="rounded bg-surface px-1.5 py-0.5 font-mono text-text">Esc</kbd> or
              click outside any dropdown or dialog to close it.
            </li>
            <li>
              Collapse the sidebar on desktop for extra workspace width—your preference is saved automatically.
            </li>
          </ul>
        </div>
      </Modal>
    </>
  );
}
