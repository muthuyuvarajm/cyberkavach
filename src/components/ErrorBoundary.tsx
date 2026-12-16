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
    console.error('CYBERKAVACH ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f4f5f3] dark:bg-[#0b0f0e] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#24302c] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-700 dark:text-red-300">
              <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-lg font-bold text-[#111815] dark:text-[#eef4f1]">
                Something went wrong
              </h1>
            </div>
            <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
              CYBERKAVACH ran into an unexpected display error. Reloading restores the workspace safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload CYBERKAVACH
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
