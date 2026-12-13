import React from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';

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
        ? 'text-blue-700 dark:text-[#42dcbe]'
        : 'text-emerald-600 dark:text-[#42dcbe]';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="optimistic-toast"
      className="fixed bottom-4 end-4 start-4 sm:start-auto z-50 sm:max-w-md bg-white dark:bg-[#132640] border border-slate-200 dark:border-[#2c4666] ring-1 ring-slate-900/5 dark:ring-white/10 rounded-xl shadow-xl px-4 py-3 flex items-center justify-between gap-3 animate-fade-in"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} aria-hidden="true" />
        <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-[#e6f0fa] leading-snug">
          {toast.message}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            data-testid="optimistic-toast-action"
            onClick={toast.onAction}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-[#42dcbe] bg-blue-50 dark:bg-[#18314f] hover:bg-blue-100 dark:hover:bg-[#1f3d62] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            {toast.actionLabel}
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="p-1 text-slate-400 dark:text-[#8ea5bc] hover:text-slate-700 dark:hover:text-[#e6f0fa] rounded-md transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
