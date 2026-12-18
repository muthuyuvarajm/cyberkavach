import React from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { EN_CATALOG_HASH, EN_UI_CATALOG, getUiText } from '../data/en';
import { getStaticExtendedUiBundle, mergeExtendedUiBundle } from '../data/uiBundle';
import { getDocumentDirection, safeStorageGet } from '../utils/browserCompat';
import { detectBrowserUiLanguage, isSupportedUiLanguage } from '../utils/translationHelpers';

interface ErrorBoundaryState {
  hasError: boolean;
}

function getFallbackErrorBundle() {
  let lang = detectBrowserUiLanguage();
  try {
    const rawPrefs = safeStorageGet('cyberkavach_preferences_v1');
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs) as { preferredLanguage?: unknown };
      if (typeof parsed.preferredLanguage === 'string' && isSupportedUiLanguage(parsed.preferredLanguage)) {
        lang = parsed.preferredLanguage;
      }
    }
    if (lang !== 'en' && lang !== 'ta') {
      const cached = safeStorageGet(`cyberkavach_ui_catalog_${EN_CATALOG_HASH}_${lang}`);
      if (cached) {
        return {
          dir: getDocumentDirection(lang),
          bundle: mergeExtendedUiBundle(EN_UI_CATALOG, JSON.parse(cached)),
        };
      }
    }
  } catch {
    // Fall back safely to static bundle
  }
  return {
    dir: getDocumentDirection(lang),
    bundle: getStaticExtendedUiBundle(lang),
  };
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
      const { dir, bundle } = getFallbackErrorBundle();
      return (
        <div
          dir={dir}
          className="min-h-screen bg-[#F4F7FA] dark:bg-[#070B12] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#2D3F59] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-[#DC2626] dark:text-[#EF4444]">
              <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {getUiText(bundle, 'errorBoundaryTitle')}
              </h1>
            </div>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {getUiText(bundle, 'errorBoundaryMessage')}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-[#042F2E] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] rounded-xl transition-colors text-center"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{getUiText(bundle, 'errorBoundaryReloadBtn')}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
