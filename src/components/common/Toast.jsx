import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const VARIANT_ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
};

/**
 * Global toast notification stack anchored to bottom-right.
 */
export default function Toast() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto"
    >
      {toasts.map((toast) => {
        const Icon = VARIANT_ICONS[toast.variant] || VARIANT_ICONS.info;
        return (
          <div
            key={toast.id}
            role="status"
            className="flex items-start gap-2.5 rounded-lg bg-surface border border-accent/40 text-text shadow-elevated px-4 py-3 text-sm"
          >
            <Icon className="h-4 w-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              {toast.title ? <p className="font-semibold text-text">{toast.title}</p> : null}
              {toast.message ? <p className="text-xs text-text/85">{toast.message}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-6 w-6 items-center justify-center rounded-sm hover:bg-primary/30 text-text cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
