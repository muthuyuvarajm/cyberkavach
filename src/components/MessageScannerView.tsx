import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardPaste, Lock, RotateCcw, Search, WifiOff } from 'lucide-react';
import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach';
import { SAMPLE_MESSAGES, type UiCopy } from '../data/translations';
import { redactSensitiveInfo } from '../utils/privacy';
import { buildInstantOptimisticReport } from '../utils/optimisticHelpers';
import { analyzeDigitalContent } from '../services/cyberkavachService';
import { RiskReportPanel } from './RiskReportPanel';

interface MessageScannerViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  localOnlyMode: boolean;
  prefillText?: string | null;
  onClearPrefill?: () => void;
  onScanCompleted: (report: AnalysisReport, rawInput: string) => void;
  onSummaryCopied?: () => void;
  onPrefillCommunityReport: (prefill: {
    title: string;
    category: 'Scam SMS / Email';
    indicator: string;
    description: string;
    riskLevel: AnalysisReport['riskLevel'];
  }) => void;
}

export const MessageScannerView: React.FC<MessageScannerViewProps> = ({
  language,
  copy,
  localOnlyMode,
  prefillText,
  onClearPrefill,
  onScanCompleted,
  onSummaryCopied,
  onPrefillCommunityReport,
}) => {
  const [messageText, setMessageText] = useState(prefillText ?? '');
  const [redactPii, setRedactPii] = useState(true);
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
    if (!prefillText) {
      handledPrefillRef.current = null;
      return;
    }
    if (handledPrefillRef.current !== prefillText) {
      handledPrefillRef.current = prefillText;
      setMessageText(prefillText);
      setValidationError(null);
      setReport(null);
      onClearPrefill?.();
      void runAnalysis(prefillText);
    }
  }, [prefillText, onClearPrefill]);

  const handlePasteClipboard = async () => {
    try {
      if (!navigator.clipboard?.readText) {
        setValidationError('Clipboard read is not supported here — paste directly with Ctrl+V or Cmd+V.');
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setMessageText(text.trim());
        setValidationError(null);
      } else {
        setValidationError('Your clipboard is empty. Copy a suspicious message first or type it below.');
      }
    } catch {
      setValidationError('Browser blocked clipboard access — click the text box and press Ctrl+V or Cmd+V.');
    }
  };

  const liveRedaction = useMemo(
    () => (redactPii ? redactSensitiveInfo(messageText) : { redactedText: messageText, redactionCount: 0, detectedTypes: [] }),
    [messageText, redactPii]
  );

  const runAnalysis = async (textOverride?: string) => {
    const targetText = (textOverride ?? messageText).trim();
    if (targetText.length < 8) {
      setValidationError('Please paste a message of at least 8 characters to analyze.');
      return;
    }

    const reqId = ++requestIdRef.current;
    setValidationError(null);
    // Optimistic 0ms instant heuristic verdict while AI explanation enriches in background
    const optimisticReport = buildInstantOptimisticReport({
      scanType: 'message',
      content: targetText,
      language,
      redactPii,
    });
    setReport(optimisticReport);
    setIsAnalyzing(true);
    try {
      const result = await analyzeDigitalContent({
        scanType: 'message',
        content: targetText,
        language,
        redactPii,
        localOnly: localOnlyMode,
      });
      if (reqId !== requestIdRef.current) return;
      onScanCompleted(result, targetText);
      if (mountedRef.current) {
        setReport(result);
      }
    } catch (err: unknown) {
      if (!mountedRef.current || reqId !== requestIdRef.current) return;
      setValidationError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze this message right now. Please try again.'
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#111815] dark:text-[#eef4f1] tracking-tight">
          {copy.navMessage}
        </h1>
        <p className="text-sm text-stone-600 dark:text-[#a6bab2]">
          Paste any suspicious SMS, WhatsApp forward, or email to detect phishing, fake KYC threats, and social engineering before replying.
        </p>
      </header>

      <section className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(17,24,21,0.03)]">
        {localOnlyMode && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Local-Only Mode is active — analysis runs strictly in your browser with zero data transmission.
            </span>
          </div>
        )}

        {/* Sample Preset Selector */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-stone-500 dark:text-[#96aaa2] block">
            Try a realistic example:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setMessageText(sample.content);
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
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="scam-message-input"
                className="text-sm font-medium text-[#111815] dark:text-[#eef4f1]"
              >
                Suspicious SMS, Email, or Chat Message
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handlePasteClipboard()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                  Paste
                </button>
                <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-[#7f948c]">
                  {messageText.length}/4000
                </span>
              </div>
            </div>
            <textarea
              id="scam-message-input"
              rows={5}
              maxLength={4000}
              value={messageText}
              onChange={(e) => {
                setMessageText(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isAnalyzing) {
                  e.preventDefault();
                  void runAnalysis();
                }
              }}
              placeholder="Paste the exact text of the SMS, email, or WhatsApp message here…"
              className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] px-3.5 py-2.5 text-sm text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 dark:focus:ring-emerald-400/20"
            />
            {validationError && (
              <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
                {validationError}
              </p>
            )}
          </div>

          {/* Privacy-First PII Redaction Control */}
          <div className="flex flex-col gap-2 py-3 px-4 bg-[#fafaf8] dark:bg-[#0e1412] border border-stone-200 dark:border-[#24302c] rounded-xl">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={redactPii}
                onChange={(e) => setRedactPii(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 dark:border-[#2a3833] text-emerald-700 focus:ring-emerald-700 accent-emerald-700 dark:accent-emerald-400"
              />
              <span className="text-xs font-medium text-stone-800 dark:text-[#c7d6d0]">
                {copy.privacyToggleLabel}
              </span>
            </label>

            {redactPii && liveRedaction.redactionCount > 0 && (
              <div
                data-testid="pii-redaction-preview"
                className="pt-2 border-t border-stone-200 dark:border-[#24302c] space-y-1 text-xs"
              >
                <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-medium">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {liveRedaction.redactionCount} sensitive item
                    {liveRedaction.redactionCount === 1 ? '' : 's'} will be masked before scanning (
                    {liveRedaction.detectedTypes.join(' · ')})
                  </span>
                </div>
                <p className="font-mono text-stone-600 dark:text-[#c7d6d0] bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#24302c] rounded-lg p-2 break-words">
                  {liveRedaction.redactedText}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              {isAnalyzing ? copy.scanningLabel : copy.analyzeBtn}
            </button>
            {messageText.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  requestIdRef.current += 1;
                  setIsAnalyzing(false);
                  setMessageText('');
                  setReport(null);
                  setValidationError(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-stone-700 dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Clear
              </button>
            )}
            <span className="hidden sm:inline text-[11px] font-mono text-stone-400 dark:text-[#7f948c] ms-auto">
              Ctrl+Enter to analyze
            </span>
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
          onRetryAi={() => void runAnalysis()}
          onReportToCommunity={() =>
            onPrefillCommunityReport({
              title: report.scamType.slice(0, 110),
              category: 'Scam SMS / Email',
              indicator: liveRedaction.redactedText.slice(0, 220),
              description: report.summary.slice(0, 550),
              riskLevel: report.riskLevel,
            })
          }
        />
      )}
    </div>
  );
};
