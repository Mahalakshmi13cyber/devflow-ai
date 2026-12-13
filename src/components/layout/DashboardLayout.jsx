import { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { applyAppearancePreferences } from '../../services/settingsService';
import { getStorageItem, setStorageItem } from '../../utils/storage';
import { ErrorBoundary, SkeletonList, Toast } from '../common';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const SIDEBAR_STORAGE_KEY = 'sidebar_collapsed';

/**
 * Persistent application shell wrapping authenticated workspace routes.
 */
export default function DashboardLayout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    const savedCollapse = getStorageItem(SIDEBAR_STORAGE_KEY, null);
    if (typeof savedCollapse === 'boolean') return savedCollapse;
    const savedSettings = getStorageItem('settings', null);
    return savedSettings?.appearance?.sidebarDefault === 'collapsed';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeUser = user || { name: 'Developer', email: 'dev@devflow.ai', initials: 'DV' };

  useEffect(() => {
    const savedSettings = getStorageItem('settings', null);
    if (savedSettings?.appearance) {
      applyAppearancePreferences(savedSettings.appearance);
    }

    function handleAppearanceChange(event) {
      const detail = event?.detail;
      if (detail?.sidebarDefault) {
        setCollapsed(detail.sidebarDefault === 'collapsed');
      }
    }

    window.addEventListener('devflow:appearance-changed', handleAppearanceChange);
    return () => window.removeEventListener('devflow:appearance-changed', handleAppearanceChange);
  }, []);

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      setStorageItem(SIDEBAR_STORAGE_KEY, next);
      return next;
    });
  }

  return (
    <div className="min-h-screen flex bg-[var(--df-bg)] text-[var(--df-text)]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={activeUser}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar onOpenMobileMenu={() => setMobileOpen(true)} user={activeUser} />
        <main className="df-workspace-main flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <ErrorBoundary>
            <Suspense fallback={<SkeletonList rows={5} />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <Toast />
    </div>
  );
}
