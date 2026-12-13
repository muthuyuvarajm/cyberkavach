import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred in CYBERKAVACH.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('CYBERKAVACH ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0c192b] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#112238] border border-slate-200 dark:border-[#243b57] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-700 dark:text-red-300">
              <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h1 className="text-lg font-semibold text-slate-900 dark:text-[#e6f0fa]">Something went wrong</h1>
            </div>
            <p className="text-sm text-slate-600 dark:text-[#b6c7d8] leading-relaxed">
              The interface encountered an unexpected error. Your data has not been lost.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white dark:text-[#0c192b] bg-blue-700 dark:bg-[#42dcbe] hover:bg-blue-800 dark:hover:bg-[#36c7ab] rounded-lg transition-colors whitespace-nowrap"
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
