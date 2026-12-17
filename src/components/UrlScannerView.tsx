import React, { useEffect, useRef, useState } from 'react';
import { ClipboardPaste, Globe, Loader2, RotateCcw, Search, Sparkles, WifiOff } from 'lucide-react';
import type { AnalysisReport, CommunityScamReport, SupportedLanguage } from '../types/cyberkavach';
import { SAMPLE_URLS, type UiCopy } from '../data/translations';
import {
  getUiText,
  localizeServiceMessage,
  localizeUrlSampleLabel,
  type ExtendedUiBundle,
} from '../data/uiBundle';
import { buildInstantOptimisticReport } from '../utils/optimisticHelpers';
import { analyzeDigitalContent } from '../services/cyberkavachService';
import { RiskReportPanel } from './RiskReportPanel';

interface UrlScannerViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  bundle: ExtendedUiBundle;
  localOnlyMode: boolean;
  prefillUrl?: string | null;
  onClearPrefill?: () => void;
  onScanCompleted: (report: AnalysisReport, rawInput: string) => void;
  onSummaryCopied?: () => void;
  onQuickReportScam: (input: {
    title: string;
    category: CommunityScamReport['category'];
    indicator: string;
    description: string;
    riskLevel: AnalysisReport['riskLevel'];
  }) => void;
}

export const UrlScannerView: React.FC<UrlScannerViewProps> = ({
  language,
  copy,
  bundle,
  localOnlyMode,
  prefillUrl,
  onClearPrefill,
  onScanCompleted,
  onSummaryCopied,
  onQuickReportScam,
}) => {
  const [urlInput, setUrlInput] = useState(prefillUrl ?? '');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [sampleCursor, setSampleCursor] = useState(0);
  const [scanRunId, setScanRunId] = useState(0);
  const [reportedRunId, setReportedRunId] = useState<number | null>(null);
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
        setValidationError(bundle.clipboardUnsupportedError);
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setUrlInput(text.trim());
        setValidationError(null);
      } else {
        setValidationError(bundle.clipboardEmptyError);
      }
    } catch {
      setValidationError(bundle.clipboardBlockedError);
    }
  };

  const runScan = async (overrideUrl?: string) => {
    const target = (overrideUrl ?? urlInput).trim();
    if (target.length < 4 || !target.includes('.')) {
      setValidationError(bundle.validUrlError);
      return;
    }

    const reqId = ++requestIdRef.current;
    setScanRunId(reqId);
    setValidationError(null);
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
          ? localizeServiceMessage(err.message, bundle)
          : getUiText(bundle, 'urlInspectFailedError')
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleTryExample = () => {
    const sample = SAMPLE_URLS[sampleCursor % SAMPLE_URLS.length];
    setSampleCursor((prev) => (prev + 1) % SAMPLE_URLS.length);
    setUrlInput(sample.url);
    setValidationError(null);
    void runScan(sample.url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runScan();
  };

  const isCurrentScanReported = Boolean(report && scanRunId > 0 && reportedRunId === scanRunId);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight">
          {copy.navUrl}
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#b2c4da]">
          {bundle.urlSubtitle}
        </p>
      </header>

      <section className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
        {localOnlyMode && (
          <div className="flex items-center gap-2 text-xs font-medium text-[#0F294A] dark:text-[#38BDF8]">
            <WifiOff className="w-3.5 h-3.5 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
            <span>{bundle.urlLocalNotice}</span>
          </div>
        )}

        {/* Instant Demo Button + 5 Samples (3 Scam, 2 Safe) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-[#96abc6]">
              {bundle.urlSamplesLabel}
            </span>
            <button
              type="button"
              data-testid="url-try-example-btn"
              onClick={handleTryExample}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 bg-orange-600 hover:bg-orange-700 dark:bg-orange-400 dark:hover:bg-orange-300 rounded-lg transition-colors text-center"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {bundle.tryExampleBtn}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url);
                  setValidationError(null);
                  void runScan(sample.url);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors text-start ${
                  sample.kind === 'safe'
                    ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 border-emerald-200 dark:border-emerald-800/60'
                    : 'text-[#0F294A] dark:text-[#c7d6e8] bg-[#f8fafc] dark:bg-[#0b1320] hover:bg-slate-100 dark:hover:bg-[#1a2942] border-slate-200 dark:border-[#24344d]'
                }`}
              >
                {localizeUrlSampleLabel(sample.id, sample.label, bundle)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="phishing-url-input"
                className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]"
              >
                {bundle.urlInputLabel}
              </label>
              <button
                type="button"
                onClick={() => void handlePasteClipboard()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap"
              >
                <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                {bundle.pasteBtn}
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 flex flex-col sm:flex-row gap-2 p-1.5 rounded-xl bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-300 dark:border-[#2d405e] focus-within:border-[#0F294A] dark:focus-within:border-[#38BDF8] focus-within:ring-2 focus-within:ring-[#0F294A]/15 dark:focus-within:ring-[#38BDF8]/20 transition-all">
                <div dir="ltr" className="relative flex-1 min-w-0">
                  <Globe
                    className="w-4 h-4 text-slate-400 dark:text-[#7f94b0] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                    placeholder={bundle.urlInputPlaceholder}
                    className="w-full rounded-lg bg-transparent ps-9 pe-3 py-2 text-sm font-mono text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] disabled:opacity-60 rounded-lg transition-colors text-center shrink-0"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isAnalyzing ? copy.scanningLabel : bundle.checkLinkBtn}</span>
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
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center shrink-0"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{bundle.clearBtn}</span>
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
          uiLanguage={language}
          bundle={bundle}
          localOnlyMode={localOnlyMode}
          isEnhancingWithAi={isAnalyzing && !localOnlyMode}
          onSummaryCopied={onSummaryCopied}
          onRetryAi={() => void runScan()}
          isReported={isCurrentScanReported}
          onQuickReport={() => {
            setReportedRunId(scanRunId);
            onQuickReportScam({
              title: `${report.scamType}: ${report.urlHeuristic?.hostname || getUiText(bundle, 'urlDefaultTitle')}`.slice(0, 115),
              category: 'Phishing URL',
              indicator: urlInput.trim().slice(0, 260),
              description: report.summary.slice(0, 550),
              riskLevel: report.riskLevel,
            });
          }}
        />
      )}
    </div>
  );
};
