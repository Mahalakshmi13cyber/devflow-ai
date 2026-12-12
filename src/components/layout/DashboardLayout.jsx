import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getStorageItem, setStorageItem } from '../../utils/storage';
import { Toast } from '../common';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const SIDEBAR_STORAGE_KEY = 'sidebar_collapsed';

/**
 * Persistent application shell wrapping authenticated workspace routes.
 */
export default function DashboardLayout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(() =>
    Boolean(getStorageItem(SIDEBAR_STORAGE_KEY, false))
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeUser = user || { name: 'Developer', email: 'dev@devflow.ai', initials: 'DV' };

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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Toast />
    </div>
  );
}
