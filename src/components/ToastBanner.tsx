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
  closeLabel?: string;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({
  toast,
  closeLabel = 'Dismiss notification',
  onDismiss,
}) => {
  if (!toast) return null;

  const tone = toast.tone ?? 'success';
  const Icon =
    tone === 'error' ? AlertTriangle : tone === 'info' ? Info : CheckCircle2;
  const iconClass =
    tone === 'error'
      ? 'text-[#DC2626] dark:text-[#EF4444]'
      : tone === 'info'
        ? 'text-[#0F766E] dark:text-[#2DD4BF]'
        : 'text-[#047857] dark:text-[#10B981]';

  const isCopyAction = Boolean(
    toast.actionLabel && toast.actionLabel.toLowerCase().includes('copy')
  );

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="optimistic-toast"
      className="fixed bottom-4 end-4 start-4 sm:start-auto z-50 sm:max-w-md bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#2D3F59] rounded-xl shadow-xl px-4 py-3 flex items-center justify-between gap-3 animate-fade-in"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} aria-hidden="true" />
        <span className="text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
          {toast.message}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            data-testid="optimistic-toast-action"
            onClick={toast.onAction}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] bg-teal-50 dark:bg-[#2DD4BF]/15 hover:bg-teal-100 dark:hover:bg-[#2DD4BF]/25 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
          aria-label={closeLabel}
          onClick={onDismiss}
          className="p-1 text-slate-400 dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] rounded-md transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
