import React from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('CyberKavach ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#09111e] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-700 dark:text-red-300">
              <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-lg font-bold text-[#0F294A] dark:text-[#eef4fb]">
                Something went wrong
              </h1>
            </div>
            <p className="text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
              CyberKavach ran into an unexpected display error. Reloading restores the workspace safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload CyberKavach
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
