import React, { useEffect, useRef, useState } from 'react';
import { ClipboardPaste, Globe, RotateCcw, Search, WifiOff } from 'lucide-react';
import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach';
import { SAMPLE_URLS, type UiCopy } from '../data/translations';
import { buildInstantOptimisticReport } from '../utils/optimisticHelpers';
import { analyzeDigitalContent } from '../services/cyberkavachService';
import { RiskReportPanel } from './RiskReportPanel';

interface UrlScannerViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  localOnlyMode: boolean;
  prefillUrl?: string | null;
  onClearPrefill?: () => void;
  onScanCompleted: (report: AnalysisReport, rawInput: string) => void;
  onSummaryCopied?: () => void;
  onPrefillCommunityReport: (prefill: {
    title: string;
    category: 'Phishing URL';
    indicator: string;
    description: string;
    riskLevel: AnalysisReport['riskLevel'];
  }) => void;
}

export const UrlScannerView: React.FC<UrlScannerViewProps> = ({
  language,
  copy,
  localOnlyMode,
  prefillUrl,
  onClearPrefill,
  onScanCompleted,
  onSummaryCopied,
  onPrefillCommunityReport,
}) => {
  const [urlInput, setUrlInput] = useState(prefillUrl ?? '');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const handledPrefillRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!prefillUrl) {
      handledPrefillRef.current = null;
      return;
    }
    if (handledPrefillRef.current !== prefillUrl) {
      handledPrefillRef.current = prefillUrl;
      setUrlInput(prefillUrl);
      setValidationError(null);
      setReport(null);
      onClearPrefill?.();
      void runScan(prefillUrl);
    }
  }, [prefillUrl, onClearPrefill]);

  const handlePasteClipboard = async () => {
    try {
      if (!navigator.clipboard?.readText) {
        setValidationError('Clipboard read is not supported here — paste directly with Ctrl+V or Cmd+V.');
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setUrlInput(text.trim());
        setValidationError(null);
      } else {
        setValidationError('Your clipboard is empty. Copy a link first or type it below.');
      }
    } catch {
      setValidationError('Browser blocked clipboard access — click the input box and press Ctrl+V or Cmd+V.');
    }
  };

  const runScan = async (overrideUrl?: string) => {
    const target = (overrideUrl ?? urlInput).trim();
    if (target.length < 4 || !target.includes('.')) {
      setValidationError('Enter a valid website address (for example, https://example.com).');
      return;
    }

    const reqId = ++requestIdRef.current;
    setValidationError(null);
    // Optimistic 0ms structural domain inspection while AI enriches explanation
    const optimisticReport = buildInstantOptimisticReport({
      scanType: 'url',
      content: target,
      language,
      redactPii: false,
    });
    setReport(optimisticReport);
    setIsAnalyzing(true);
    try {
      const result = await analyzeDigitalContent({
        scanType: 'url',
        content: target,
        language,
        redactPii: false,
        localOnly: localOnlyMode,
      });
      if (reqId !== requestIdRef.current) return;
      onScanCompleted(result, target);
      if (mountedRef.current) {
        setReport(result);
      }
    } catch (err: unknown) {
      if (!mountedRef.current || reqId !== requestIdRef.current) return;
      setValidationError(
        err instanceof Error
          ? err.message
          : 'Unable to inspect this URL right now. Please try again.'
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runScan();
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#111815] dark:text-[#eef4f1] tracking-tight">
          {copy.navUrl}
        </h1>
        <p className="text-sm text-stone-600 dark:text-[#a6bab2]">
          Inspect any web link without opening it. CYBERKAVACH checks brand lookalikes, punycode spoofing, direct IP hosts, shorteners, and encryption.
        </p>
      </header>

      <section className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(17,24,21,0.03)]">
        {localOnlyMode && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Local-Only Mode is active — URL rules run strictly on your device with zero network requests.
            </span>
          </div>
        )}

        <div className="space-y-2">
          <span className="text-xs font-medium text-stone-500 dark:text-[#96aaa2] block">
            Test with a sample link:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url);
                  setValidationError(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-stone-700 dark:text-[#c7d6d0] bg-[#f4f5f3] dark:bg-[#1b2421] hover:bg-stone-200/80 dark:hover:bg-[#232f2b] border border-stone-200/80 dark:border-[#2a3833] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="phishing-url-input"
                className="text-sm font-medium text-[#111815] dark:text-[#eef4f1]"
              >
                Website URL to Inspect
              </label>
              <button
                type="button"
                onClick={() => void handlePasteClipboard()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                Paste
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 flex flex-col sm:flex-row gap-2 p-1.5 rounded-xl bg-[#f7f8f6] dark:bg-[#0e1412] border border-stone-200 dark:border-[#2a3833] focus-within:border-emerald-700 dark:focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-700/15 dark:focus-within:ring-emerald-400/20 transition-all">
                <div dir="ltr" className="relative flex-1 min-w-0">
                  <Globe
                    className="w-4 h-4 text-stone-400 dark:text-[#7f948c] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="phishing-url-input"
                    type="text"
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="https://suspicious-link.example/login"
                    className="w-full rounded-lg bg-transparent ps-9 pe-3 py-2 text-sm font-mono text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  {isAnalyzing ? copy.scanningLabel : 'Scan URL'}
                </button>
              </div>
              {urlInput && (
                <button
                  type="button"
                  onClick={() => {
                    requestIdRef.current += 1;
                    setIsAnalyzing(false);
                    setUrlInput('');
                    setReport(null);
                    setValidationError(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-stone-700 dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
            {validationError && (
              <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
                {validationError}
              </p>
            )}
          </div>
        </form>
      </section>

      {report && (
        <RiskReportPanel
          report={report}
          copy={copy}
          localOnlyMode={localOnlyMode}
          isEnhancingWithAi={isAnalyzing && !localOnlyMode}
          onSummaryCopied={onSummaryCopied}
          onRetryAi={() => void runScan()}
          onReportToCommunity={() =>
            onPrefillCommunityReport({
              title: `${report.scamType}: ${report.urlHeuristic?.hostname || 'Suspicious Link'}`.slice(0, 115),
              category: 'Phishing URL',
              indicator: urlInput.trim().slice(0, 260),
              description: report.summary.slice(0, 550),
              riskLevel: report.riskLevel,
            })
          }
        />
      )}
    </div>
  );
};
