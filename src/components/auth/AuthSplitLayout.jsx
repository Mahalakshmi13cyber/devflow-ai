import { Link, NavLink } from 'react-router-dom';
import { GitBranch, ShieldCheck, Sparkles, Terminal } from 'lucide-react';

/**
 * Split-screen layout shared by Login and Signup (reusing design/login_signup.html structure).
 */
export default function AuthSplitLayout({ children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--df-bg)] text-[var(--df-text)]">
      {/* Left Form Column */}
      <main className="lg:col-span-6 flex flex-col justify-between px-5 py-6 sm:px-10 lg:px-14">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/login" className="inline-flex items-center gap-2.5 text-[var(--df-text)]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-text border border-accent/25 shadow-soft">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">DevFlow AI</span>
          </Link>

          <nav
            aria-label="Authentication mode"
            className="inline-flex rounded-md bg-surface/45 p-1 border border-[var(--df-border)]"
          >
            <NavLink
              to="/login"
              className={({ isActive }) =>
                [
                  'px-3 py-1 rounded-sm text-xs font-semibold transition-colors',
                  isActive
                    ? 'bg-[var(--df-bg)] text-[var(--df-text)] shadow-soft'
                    : 'text-[var(--df-text-muted)] hover:text-[var(--df-text)]',
                ].join(' ')
              }
            >
              Log in
            </NavLink>
            <NavLink
              to="/signup"
              className={({ isActive }) =>
                [
                  'px-3 py-1 rounded-sm text-xs font-semibold transition-colors',
                  isActive
                    ? 'bg-[var(--df-bg)] text-[var(--df-text)] shadow-soft'
                    : 'text-[var(--df-text-muted)] hover:text-[var(--df-text)]',
                ].join(' ')
              }
            >
              Sign up
            </NavLink>
          </nav>
        </header>

        <section className="w-full max-w-md mx-auto my-8 flex flex-col gap-5">
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-surface/65 border border-accent/30 px-3 py-1 text-xs font-semibold text-text">
            <Sparkles className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>Demo mode · Simulated authentication</span>
          </div>
          {children}
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--df-text-muted)] border-t border-[var(--df-border-subtle)] pt-4">
          <span>DevFlow AI © 2026</span>
          <span>Demo workspace · Passwords are never stored</span>
        </footer>
      </main>

      {/* Right Branded Abstract Developer Visual */}
      <aside
        aria-hidden="true"
        className="hidden lg:flex lg:col-span-6 bg-text text-background p-10 xl:p-14 flex-col justify-between relative overflow-hidden"
      >
        {/* Subtle radial warm glow using palette tokens */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, var(--color-primary) 0%, transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, var(--color-accent) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex items-center gap-2">
          <span className="rounded-full bg-surface/20 border border-surface/35 px-3 py-1 text-xs font-semibold text-surface">
            AI Code Intelligence
          </span>
          <span className="rounded-full bg-primary/20 border border-primary/40 px-3 py-1 text-xs font-semibold text-primary">
            Simulated Preview
          </span>
        </div>

        {/* Abstract CSS/SVG Developer AST & Pipeline Visual */}
        <div className="relative z-10 my-auto flex flex-col gap-6 max-w-lg">
          <div className="rounded-xl border border-surface/25 bg-background/5 p-5 shadow-elevated backdrop-blur-sm">
            <svg
              viewBox="0 0 420 220"
              className="w-full h-auto"
              role="img"
              aria-label="Abstract developer AST and pipeline visualization"
            >
              {/* Connection paths */}
              <path
                d="M64 110 C 120 110, 120 52, 185 52"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              <path
                d="M64 110 L 185 110"
                fill="none"
                stroke="var(--color-surface)"
                strokeWidth="2.5"
              />
              <path
                d="M64 110 C 120 110, 120 168, 185 168"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2.5"
              />
              <path
                d="M275 52 C 315 52, 315 110, 355 110"
                fill="none"
                stroke="var(--color-surface)"
                strokeWidth="2"
              />
              <path
                d="M275 110 L 355 110"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2"
              />
              <path
                d="M275 168 C 315 168, 315 110, 355 110"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2"
              />

              {/* Commit Node */}
              <rect x="18" y="88" width="54" height="44" rx="10" fill="var(--color-primary)" />
              <circle cx="45" cy="110" r="8" fill="var(--color-text)" />

              {/* Stage Nodes */}
              <rect x="185" y="32" width="90" height="40" rx="8" fill="var(--color-background)" fillOpacity="0.12" stroke="var(--color-surface)" strokeOpacity="0.45" />
              <text x="230" y="56" textAnchor="middle" fill="var(--color-background)" fontSize="11" fontFamily="monospace">AST Parse</text>

              <rect x="185" y="90" width="90" height="40" rx="8" fill="var(--color-background)" fillOpacity="0.12" stroke="var(--color-primary)" strokeOpacity="0.65" />
              <text x="230" y="114" textAnchor="middle" fill="var(--color-surface)" fontSize="11" fontFamily="monospace">SAST Scan</text>

              <rect x="185" y="148" width="90" height="40" rx="8" fill="var(--color-accent)" fillOpacity="0.22" stroke="var(--color-accent)" />
              <text x="230" y="172" textAnchor="middle" fill="var(--color-background)" fontSize="11" fontFamily="monospace">AI Fix</text>

              {/* Deploy Target */}
              <rect x="352" y="84" width="52" height="52" rx="12" fill="var(--color-accent)" />
              <circle cx="378" cy="110" r="10" fill="var(--color-background)" />
            </svg>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-surface/20 pt-4 text-xs">
              <div className="flex items-center gap-2 text-surface">
                <GitBranch className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span>12 Demo Repositories</span>
              </div>
              <div className="flex items-center gap-2 text-surface">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span>Quality Score 87/100</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold leading-snug text-background">
              Ship cleaner code with autonomous security &amp; pipeline intelligence.
            </h2>
            <p className="text-sm text-surface/85 leading-relaxed">
              Explore simulated static analysis, vulnerability triage, AI code reviews, and CI/CD
              insights in one unified developer workspace.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-xs text-surface/75 font-mono">
          devflow-ai · simulated auth environment
        </div>
      </aside>
    </div>
  );
}
