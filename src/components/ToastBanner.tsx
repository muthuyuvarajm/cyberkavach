import React from 'react';
import { AlertTriangle, CheckCircle2, Copy, Info, RotateCcw, X } from 'lucide-react';

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastBannerProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const tone = toast.tone ?? 'success';
  const Icon =
    tone === 'error' ? AlertTriangle : tone === 'info' ? Info : CheckCircle2;
  const iconClass =
    tone === 'error'
      ? 'text-red-600 dark:text-red-300'
      : tone === 'info'
        ? 'text-emerald-700 dark:text-emerald-400'
        : 'text-emerald-700 dark:text-emerald-400';

  const isCopyAction = Boolean(
    toast.actionLabel && toast.actionLabel.toLowerCase().includes('copy')
  );

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="optimistic-toast"
      className="fixed bottom-4 end-4 start-4 sm:start-auto z-50 sm:max-w-md bg-white dark:bg-[#151d1a] border border-stone-200 dark:border-[#2a3833] ring-1 ring-black/5 dark:ring-white/10 rounded-xl shadow-xl px-4 py-3 flex items-center justify-between gap-3 animate-fade-in"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} aria-hidden="true" />
        <span className="text-xs sm:text-sm font-medium text-[#111815] dark:text-[#eef4f1] leading-snug">
          {toast.message}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            data-testid="optimistic-toast-action"
            onClick={toast.onAction}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isCopyAction ? (
              <Copy className="w-3 h-3" aria-hidden="true" />
            ) : (
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
            )}
            {toast.actionLabel}
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="p-1 text-stone-400 dark:text-[#8ca39a] hover:text-[#111815] dark:hover:text-[#eef4f1] rounded-md transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
