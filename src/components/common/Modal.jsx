import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { useDismissible } from '../../hooks/useDismissible';

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('hidden') && el.getAttribute('aria-hidden') !== 'true'
  );
}

/**
 * Accessible modal dialog that closes on Escape/outside click and traps keyboard focus inside.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  children,
}) {
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useDismissible({ isOpen, onClose, ref: panelRef });

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const panel = panelRef.current;
    const focusables = getFocusableElements(panel);
    if (focusables.length > 0) {
      focusables[0].focus();
    } else if (panel) {
      panel.focus();
    }

    function handleTrapKeyDown(event) {
      if (event.key !== 'Tab' || !panelRef.current) return;
      const nodes = getFocusableElements(panelRef.current);
      if (nodes.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;

      if (!panelRef.current.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleTrapKeyDown);
    return () => {
      document.removeEventListener('keydown', handleTrapKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/45 backdrop-blur-[2px] p-4"
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        className={[
          'w-full rounded-xl bg-[var(--df-bg)] text-[var(--df-text)] border border-[var(--df-border)] shadow-elevated p-5 sm:p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto focus:outline-none',
          SIZE_CLASSES[size] || SIZE_CLASSES.md,
        ].join(' ')}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[var(--df-border-subtle)] pb-3">
          <div className="min-w-0">
            {title ? (
              <h2 id={titleId} className="text-lg font-bold text-[var(--df-text)]">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p id={descId} className="text-xs sm:text-sm text-[var(--df-text-muted)] mt-0.5">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--df-border)] bg-[var(--df-card)] text-[var(--df-text)] hover:bg-[var(--df-surface-muted)] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 min-w-0">{children}</div>

        {footer ? (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--df-border-subtle)] pt-3">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
