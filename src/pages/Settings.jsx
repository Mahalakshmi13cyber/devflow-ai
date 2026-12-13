import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  KeyRound,
  LogOut,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  GitHubIcon,
  Modal,
  SkeletonList,
  StatusBadge,
} from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEFAULT_SETTINGS } from '../data/mockData';
import { useAsync } from '../hooks/useAsync';
import {
  applyAppearancePreferences,
  getUserSettings,
  readValidatedAvatarFile,
  resetAllDemoData,
  updateUserSettings,
  validatePasswordChange,
} from '../services';

/**
 * Settings page (Phase 11):
 * - Profile (name, email, small avatar preview) synced live with Sidebar & Navbar
 * - Account Security (validated Change Password without storage + Demo 2FA setup UI)
 * - GitHub Integration (Disconnect confirmation + Reconnect)
 * - Notification Preferences persisted in LocalStorage
 * - Appearance (Warm Light / Warm Dark, Compact mode, Sidebar default) applied immediately
 * - Account Management (Sign out -> /login, Reset demo data confirmation -> 12/38/5 defaults)
 */
export default function Settings() {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, execute } = useAsync(() => getUserSettings(), []);

  const [settings, setSettings] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [profileErrors, setProfileErrors] = useState({});
  const [avatarError, setAvatarError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [disconnectModalOpen, setDisconnectModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const avatarId = useId();
  const currentPwId = useId();
  const newPwId = useId();
  const confirmPwId = useId();
  const themeSelectId = useId();
  const sidebarSelectId = useId();

  useEffect(() => {
    document.title = 'Settings — DevFlow AI';
  }, []);

  useEffect(() => {
    if (data && !settings) {
      setSettings(data);
      setNameInput(user?.name || data.profile.name || '');
      setEmailInput(user?.email || data.profile.email || '');
      setAvatarPreview(user?.avatarUrl || data.profile.avatarUrl || '');
      applyAppearancePreferences(data.appearance);
    }
  }, [data, settings, user]);

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarError('');
    try {
      const dataUrl = await readValidatedAvatarFile(file);
      setAvatarPreview(dataUrl);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Invalid image file.');
    } finally {
      event.target.value = '';
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    const cleanName = nameInput.trim();
    const cleanEmail = emailInput.trim();
    const nextErrors = {};

    if (!cleanName) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    setProfileErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingProfile(true);
    try {
      const updated = await updateUserSettings({
        profile: {
          name: cleanName,
          email: cleanEmail,
          avatarUrl: avatarPreview,
        },
      });
      setSettings(updated);
      updateProfile({
        name: cleanName,
        email: cleanEmail,
        avatarUrl: avatarPreview,
      });
      showToast({
        title: 'Profile updated',
        message: 'Sidebar and top bar profile refreshed immediately.',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Unable to save profile',
        message: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    const errs = validatePasswordChange({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setUpdatingPassword(true);
    try {
      const updated = await updateUserSettings({
        security: { lastPasswordChange: 'Just now (Demo)' },
      });
      setSettings(updated);
      // Never store any password anywhere; clear inputs immediately
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFormOpen(false);
      showToast({
        title: 'Password updated (demo)',
        message: 'Validated locally — no password is stored in browser storage.',
        variant: 'success',
      });
    } finally {
      setUpdatingPassword(false);
    }
  }

  async function handleToggleTwoFactor(enabled) {
    const updated = await updateUserSettings({
      security: { twoFactorEnabled: enabled },
    });
    setSettings(updated);
    showToast({
      title: enabled ? 'Two-factor enabled (demo)' : 'Two-factor disabled (demo)',
      message: 'Simulated 2FA setting saved.',
      variant: 'info',
    });
  }

  async function handleDisconnectGithub() {
    const updated = await updateUserSettings({
      github: { connected: false, lastSynced: 'Disconnected' },
    });
    setSettings(updated);
    setDisconnectModalOpen(false);
    showToast({
      title: 'GitHub disconnected (demo)',
      message: 'Simulated integration disconnected.',
      variant: 'info',
    });
  }

  async function handleReconnectGithub() {
    const updated = await updateUserSettings({
      github: { connected: true, lastSynced: 'Just now (Demo)' },
    });
    setSettings(updated);
    showToast({
      title: 'GitHub reconnected (demo)',
      message: `Connected as ${updated.github.username}.`,
      variant: 'success',
    });
  }

  async function handleToggleNotification(field, checked) {
    const updated = await updateUserSettings({
      notifications: { [field]: checked },
    });
    setSettings(updated);
    showToast({
      title: 'Notification preference saved',
      variant: 'success',
    });
  }

  async function handleAppearanceChange(patch) {
    const updated = await updateUserSettings({
      appearance: patch,
    });
    setSettings(updated);
    showToast({
      title: 'Appearance updated',
      message:
        updated.appearance.theme === 'dark'
          ? 'Warm Dark theme active across workspace.'
          : 'Warm Light theme active across workspace.',
      variant: 'info',
    });
  }

  function handleSignOut() {
    logout();
    navigate('/login', { replace: true });
  }

  async function handleResetDemoData() {
    setResettingDemo(true);
    try {
      const defaults = await resetAllDemoData();
      setSettings(defaults);
      setNameInput(defaults.profile.name);
      setEmailInput(defaults.profile.email);
      setAvatarPreview('');
      setProfileErrors({});
      setAvatarError('');
      updateProfile({
        name: DEFAULT_SETTINGS.profile.name,
        email: DEFAULT_SETTINGS.profile.email,
        avatarUrl: '',
      });
      setResetModalOpen(false);
      showToast({
        title: 'Demo data reset',
        message: 'Restored 12 repositories, 38 issues, 5 open alerts, and Warm Light defaults.',
        variant: 'success',
      });
    } finally {
      setResettingDemo(false);
    }
  }

  if (error && !loading) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load settings"
        description={error}
        action={
          <Button variant="primary" onClick={() => execute()}>
            Retry
          </Button>
        }
      />
    );
  }

  const currentSettings = settings || DEFAULT_SETTINGS;
  const initials = user?.initials || currentSettings.profile.avatarInitials || 'AM';

  return (
    <div className="flex flex-col gap-6 max-w-4xl w-full mx-auto min-w-0">
      {/* Page Header */}
      <section className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">Settings</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-surface border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
            <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
            <span>Demo data</span>
          </span>
        </div>
        <p className="text-sm text-[var(--df-text-muted)]">
          Manage your workspace profile, simulated security controls, GitHub integration,
          notifications, and Warm Light / Warm Dark theme.
        </p>
      </section>

      {!settings ? (
        <SkeletonList rows={6} />
      ) : (
        <>
          {/* 1. Profile Settings */}
          <Card title="Profile Settings" subtitle="Changes update the sidebar and top bar immediately">
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-wrap items-center gap-4">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile avatar preview"
                    className="h-16 w-16 rounded-full object-cover border border-[var(--df-border)] shrink-0"
                  />
                ) : (
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-text text-xl font-bold border border-accent/30 shrink-0">
                    {initials}
                  </span>
                )}

                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={avatarId}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] hover:bg-[var(--df-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--df-text)] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      <span>Upload Photo (max 256 KB)</span>
                    </label>
                    <input
                      id={avatarId}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="sr-only"
                    />
                    {avatarPreview ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setAvatarPreview('');
                          setAvatarError('');
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </Button>
                    ) : null}
                  </div>
                  {avatarError ? (
                    <p role="alert" className="text-xs font-medium text-accent">
                      {avatarError}
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--df-text-muted)]">
                      Small image files only (stored locally as a preview).
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={nameId}
                    className="text-xs font-semibold text-[var(--df-text)]"
                  >
                    Full Name
                  </label>
                  <input
                    id={nameId}
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-2 text-sm text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                  />
                  {profileErrors.name ? (
                    <p className="text-xs font-medium text-accent">{profileErrors.name}</p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={emailId}
                    className="text-xs font-semibold text-[var(--df-text)]"
                  >
                    Email Address
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-2 text-sm text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                  />
                  {profileErrors.email ? (
                    <p className="text-xs font-medium text-accent">{profileErrors.email}</p>
                  ) : null}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </Card>

          {/* 2. Account Security */}
          <Card
            title="Account Security"
            subtitle="Password changes are validated locally and never stored in browser storage"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--df-border-subtle)]">
                <div>
                  <div className="text-sm font-semibold text-[var(--df-text)] flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>Password</span>
                  </div>
                  <p className="text-xs text-[var(--df-text-muted)]">
                    Last updated: {currentSettings.security.lastPasswordChange}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPasswordFormOpen((prev) => !prev)}
                >
                  {passwordFormOpen ? 'Cancel' : 'Change Password'}
                </Button>
              </div>

              {passwordFormOpen ? (
                <form
                  onSubmit={handlePasswordSubmit}
                  className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-4 flex flex-col gap-3"
                  noValidate
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label htmlFor={currentPwId} className="text-xs font-semibold">
                        Current password
                      </label>
                      <input
                        id={currentPwId}
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="rounded-md bg-[var(--df-card)] border border-[var(--df-border)] px-3 py-1.5 text-sm text-[var(--df-text)]"
                      />
                      {passwordErrors.currentPassword ? (
                        <p className="text-xs text-accent">{passwordErrors.currentPassword}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor={newPwId} className="text-xs font-semibold">
                        New password
                      </label>
                      <input
                        id={newPwId}
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="rounded-md bg-[var(--df-card)] border border-[var(--df-border)] px-3 py-1.5 text-sm text-[var(--df-text)]"
                      />
                      {passwordErrors.newPassword ? (
                        <p className="text-xs text-accent">{passwordErrors.newPassword}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor={confirmPwId} className="text-xs font-semibold">
                        Confirm password
                      </label>
                      <input
                        id={confirmPwId}
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="rounded-md bg-[var(--df-card)] border border-[var(--df-border)] px-3 py-1.5 text-sm text-[var(--df-text)]"
                      />
                      {passwordErrors.confirmPassword ? (
                        <p className="text-xs text-accent">{passwordErrors.confirmPassword}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" variant="primary" size="sm" disabled={updatingPassword}>
                      {updatingPassword ? 'Validating...' : 'Update Password'}
                    </Button>
                  </div>
                </form>
              ) : null}

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[var(--df-text)] flex flex-wrap items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                      <span>Two-Factor Authentication (Demo)</span>
                      <StatusBadge
                        status={currentSettings.security.twoFactorEnabled ? 'Protected' : 'Needs Review'}
                      />
                    </div>
                    <p className="text-xs text-[var(--df-text-muted)]">
                      Simulated 2FA enrollment status — no real authenticator verification occurs.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Enable two-factor authentication (demo)"
                    checked={Boolean(currentSettings.security.twoFactorEnabled)}
                    onChange={(e) => handleToggleTwoFactor(e.target.checked)}
                    className="h-5 w-5 accent-[var(--color-accent)] cursor-pointer"
                  />
                </div>

                {currentSettings.security.twoFactorEnabled ? (
                  <div className="rounded-md bg-[var(--df-surface-muted)] border border-[var(--df-border)] px-3 py-2 text-xs text-[var(--df-text)] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Demo 2FA setup key:</strong>{' '}
                      <code className="font-mono font-semibold">DEMO-TOTP-NOT-REAL-4829</code>
                    </span>
                    <span className="text-[11px]">Simulated authenticator enrollment</span>
                  </div>
                ) : null}
              </div>
            </div>
          </Card>

          {/* 3. GitHub Integration */}
          <Card title="GitHub Integration" subtitle="Simulated repository connection">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-surface border border-accent/25 text-text shrink-0">
                  <GitHubIcon className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-[var(--df-text)]">
                      {currentSettings.github.username}
                    </span>
                    <StatusBadge
                      status={currentSettings.github.connected ? 'Connected' : 'Disconnected'}
                    />
                  </div>
                  <p className="text-xs text-[var(--df-text-muted)] mt-0.5">
                    Last sync: {currentSettings.github.lastSynced} (Demo)
                  </p>
                </div>
              </div>

              {currentSettings.github.connected ? (
                <Button
                  variant="secondary"
                  onClick={() => setDisconnectModalOpen(true)}
                  className="self-start sm:self-auto"
                >
                  Disconnect
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={handleReconnectGithub}
                  className="self-start sm:self-auto"
                >
                  Reconnect GitHub
                </Button>
              )}
            </div>
          </Card>

          {/* 4. Notification Preferences */}
          <Card
            title="Notification Preferences"
            subtitle="Simulated alert delivery toggles"
            actions={<Bell className="h-4 w-4 text-accent" aria-hidden="true" />}
          >
            <div className="flex flex-col gap-3">
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-[var(--df-text)] block">
                    Email notifications
                  </span>
                  <span className="text-xs text-[var(--df-text-muted)]">
                    Weekly digest and workspace activity summaries
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(currentSettings.notifications.emailNotifications)}
                  onChange={(e) =>
                    handleToggleNotification('emailNotifications', e.target.checked)
                  }
                  className="h-5 w-5 accent-[var(--color-accent)] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1 border-t border-[var(--df-border-subtle)] pt-3 cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-[var(--df-text)] block">
                    Security alerts
                  </span>
                  <span className="text-xs text-[var(--df-text-muted)]">
                    Critical and high severity vulnerability advisories
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(currentSettings.notifications.securityAlerts)}
                  onChange={(e) => handleToggleNotification('securityAlerts', e.target.checked)}
                  className="h-5 w-5 accent-[var(--color-accent)] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1 border-t border-[var(--df-border-subtle)] pt-3 cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-[var(--df-text)] block">
                    Analysis completion alerts
                  </span>
                  <span className="text-xs text-[var(--df-text-muted)]">
                    Notify when Code Analyzer runs finish
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(currentSettings.notifications.analysisCompletionAlerts)}
                  onChange={(e) =>
                    handleToggleNotification('analysisCompletionAlerts', e.target.checked)
                  }
                  className="h-5 w-5 accent-[var(--color-accent)] cursor-pointer"
                />
              </label>
            </div>
          </Card>

          {/* 5. Appearance */}
          <Card
            title="Appearance"
            subtitle="Warm Light & Warm Dark themes built strictly from the 5 palette colours"
            actions={<Palette className="h-4 w-4 text-accent" aria-hidden="true" />}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor={themeSelectId}
                    className="text-sm font-semibold text-[var(--df-text)] block"
                  >
                    Theme Preference
                  </label>
                  <span className="text-xs text-[var(--df-text-muted)]">
                    Applied globally before first paint on refresh
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={currentSettings.appearance.theme === 'light' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => handleAppearanceChange({ theme: 'light' })}
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Warm Light</span>
                  </Button>
                  <Button
                    type="button"
                    variant={currentSettings.appearance.theme === 'dark' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => handleAppearanceChange({ theme: 'dark' })}
                  >
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Warm Dark</span>
                  </Button>
                  <select
                    id={themeSelectId}
                    aria-label="Theme mode selector"
                    value={currentSettings.appearance.theme}
                    onChange={(e) => handleAppearanceChange({ theme: e.target.value })}
                    className="sr-only"
                  >
                    <option value="light">Warm Light</option>
                    <option value="dark">Warm Dark</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 border-t border-[var(--df-border-subtle)] pt-3 cursor-pointer">
                <div>
                  <span className="text-sm font-semibold text-[var(--df-text)] block">
                    Compact mode
                  </span>
                  <span className="text-xs text-[var(--df-text-muted)]">
                    Tighten workspace padding across pages
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(currentSettings.appearance.compactDensity)}
                  onChange={(e) => handleAppearanceChange({ compactDensity: e.target.checked })}
                  className="h-5 w-5 accent-[var(--color-accent)] cursor-pointer"
                />
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--df-border-subtle)] pt-3">
                <div>
                  <label
                    htmlFor={sidebarSelectId}
                    className="text-sm font-semibold text-[var(--df-text)] block"
                  >
                    Sidebar default
                  </label>
                  <span className="text-xs text-[var(--df-text-muted)]">
                    Default desktop navigation rail state
                  </span>
                </div>
                <select
                  id={sidebarSelectId}
                  value={currentSettings.appearance.sidebarDefault || 'expanded'}
                  onChange={(e) => handleAppearanceChange({ sidebarDefault: e.target.value })}
                  className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-1.5 text-sm text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <option value="expanded">Expanded</option>
                  <option value="collapsed">Collapsed</option>
                </select>
              </div>
            </div>
          </Card>

          {/* 6. Account Management */}
          <Card
            title="Account Management"
            subtitle="End your demo session or restore baseline workspace data"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-[var(--df-text-muted)]">
                Resetting restores 12 repositories, 38 issues, and 5 open security alerts.
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button variant="secondary" onClick={() => setResetModalOpen(true)}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset demo data</span>
                </Button>
                <Button variant="primary" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign out</span>
                </Button>
              </div>
            </div>
          </Card>
        </>
      )}

      {/* Disconnect GitHub Confirmation Modal */}
      <Modal
        isOpen={disconnectModalOpen}
        onClose={() => setDisconnectModalOpen(false)}
        title="Disconnect GitHub integration?"
        description="You can reconnect the simulated GitHub integration at any time."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDisconnectModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleDisconnectGithub}>
              Disconnect GitHub
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--df-text)] leading-relaxed">
          Disconnecting stops simulated sync status updates for{' '}
          <span className="font-mono font-semibold">{currentSettings.github.username}</span> until
          you click Reconnect GitHub.
        </p>
      </Modal>

      {/* Reset Demo Data Confirmation Modal */}
      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset all demo data?"
        description="This clears local changes across Security alerts, AI chats, saved docs, and preferences."
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleResetDemoData} disabled={resettingDemo}>
              {resettingDemo ? 'Resetting...' : 'Confirm Reset'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--df-text)] leading-relaxed">
          Your workspace will return to the baseline demo numbers:{' '}
          <strong>12 repositories</strong>, <strong>38 issues</strong>,{' '}
          <strong>87/100 quality score</strong>, and <strong>5 open security alerts</strong>.
        </p>
      </Modal>
    </div>
  );
}
