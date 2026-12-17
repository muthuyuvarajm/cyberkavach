import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardPaste, Loader2, Lock, RotateCcw, Search, Sparkles, WifiOff } from 'lucide-react';
import type { AnalysisReport, CommunityScamReport, SupportedLanguage } from '../types/cyberkavach';
import { SAMPLE_MESSAGES, type UiCopy } from '../data/translations';
import {
  getUiText,
  localizeMessageSampleLabel,
  localizeServiceMessage,
  type ExtendedUiBundle,
} from '../data/uiBundle';
import { redactSensitiveInfo } from '../utils/privacy';
import { buildInstantOptimisticReport } from '../utils/optimisticHelpers';
import { analyzeDigitalContent } from '../services/cyberkavachService';
import { RiskReportPanel } from './RiskReportPanel';

interface MessageScannerViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  bundle: ExtendedUiBundle;
  localOnlyMode: boolean;
  prefillText?: string | null;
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

export const MessageScannerView: React.FC<MessageScannerViewProps> = ({
  language,
  copy,
  bundle,
  localOnlyMode,
  prefillText,
  onClearPrefill,
  onScanCompleted,
  onSummaryCopied,
  onQuickReportScam,
}) => {
  const [messageText, setMessageText] = useState(prefillText ?? '');
  const [redactPii, setRedactPii] = useState(true);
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
        setValidationError(bundle.clipboardUnsupportedError);
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setMessageText(text.trim());
        setValidationError(null);
      } else {
        setValidationError(bundle.clipboardEmptyError);
      }
    } catch {
      setValidationError(bundle.clipboardBlockedError);
    }
  };

  const liveRedaction = useMemo(
    () => (redactPii ? redactSensitiveInfo(messageText) : { redactedText: messageText, redactionCount: 0, detectedTypes: [] }),
    [messageText, redactPii]
  );

  const runAnalysis = async (textOverride?: string) => {
    const targetText = (textOverride ?? messageText).trim();
    if (targetText.length < 8) {
      setValidationError(bundle.validMessageError);
      return;
    }

    const reqId = ++requestIdRef.current;
    setScanRunId(reqId);
    setValidationError(null);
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
          ? localizeServiceMessage(err.message, bundle)
          : getUiText(bundle, 'messageAnalyzeFailedError')
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleTryExample = () => {
    const sample = SAMPLE_MESSAGES[sampleCursor % SAMPLE_MESSAGES.length];
    setSampleCursor((prev) => (prev + 1) % SAMPLE_MESSAGES.length);
    setMessageText(sample.content);
    setValidationError(null);
    void runAnalysis(sample.content);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  const isCurrentScanReported = Boolean(report && scanRunId > 0 && reportedRunId === scanRunId);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight">
          {copy.navMessage}
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#b2c4da]">
          {bundle.messageSubtitle}
        </p>
      </header>

      <section className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
        {localOnlyMode && (
          <div className="flex items-center gap-2 text-xs font-medium text-[#0F294A] dark:text-[#38BDF8]">
            <WifiOff className="w-3.5 h-3.5 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
            <span>{bundle.messageLocalNotice}</span>
          </div>
        )}

        {/* Instant Try Example + 5 Samples (3 Scam, 2 Safe) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-[#96abc6]">
              {bundle.messageSamplesLabel}
            </span>
            <button
              type="button"
              data-testid="msg-try-example-btn"
              onClick={handleTryExample}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white dark:text-slate-950 bg-orange-600 hover:bg-orange-700 dark:bg-orange-400 dark:hover:bg-orange-300 rounded-lg transition-colors text-center"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {bundle.tryExampleBtn}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setMessageText(sample.content);
                  setValidationError(null);
                  void runAnalysis(sample.content);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors text-start ${
                  sample.kind === 'safe'
                    ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 border-emerald-200 dark:border-emerald-800/60'
                    : 'text-[#0F294A] dark:text-[#c7d6e8] bg-[#f8fafc] dark:bg-[#0b1320] hover:bg-slate-100 dark:hover:bg-[#1a2942] border-slate-200 dark:border-[#24344d]'
                }`}
              >
                {localizeMessageSampleLabel(sample.id, sample.label, bundle)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="scam-message-input"
                className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]"
              >
                {bundle.messageInputLabel}
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handlePasteClipboard()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                  {bundle.pasteBtn}
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#8fa5c2]">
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
              placeholder={bundle.messageInputPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3.5 py-2.5 text-sm sm:text-[15px] text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/15 dark:focus:ring-[#38BDF8]/20"
            />
            {validationError && (
              <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
                {validationError}
              </p>
            )}
          </div>

          {/* Privacy-First PII Redaction Control */}
          <div className="flex flex-col gap-2 py-3 px-4 bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-200 dark:border-[#24344d] rounded-xl">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={redactPii}
                onChange={(e) => setRedactPii(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-[#2d405e] text-[#0F294A] focus:ring-[#0F294A] accent-[#0F294A] dark:accent-[#38BDF8]"
              />
              <span className="text-xs font-medium text-slate-800 dark:text-[#c7d6e8]">
                {copy.privacyToggleLabel}
              </span>
            </label>

            {redactPii && liveRedaction.redactionCount > 0 && (
              <div
                data-testid="pii-redaction-preview"
                className="pt-2 border-t border-slate-200 dark:border-[#24344d] space-y-1 text-xs"
              >
                <div className="flex items-center gap-1.5 text-[#0F294A] dark:text-[#38BDF8] font-medium">
                  <Lock className="w-3.5 h-3.5 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                  <span>
                    {liveRedaction.redactionCount} — {bundle.privacyMaskedSummary} (
                    {liveRedaction.detectedTypes.join(' · ')})
                  </span>
                </div>
                <p className="font-mono text-slate-600 dark:text-[#c7d6e8] bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-lg p-2 break-words">
                  {liveRedaction.redactedText}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] disabled:opacity-60 rounded-xl transition-colors text-center"
            >
              {isAnalyzing ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isAnalyzing ? copy.scanningLabel : copy.analyzeBtn}</span>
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
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{bundle.clearBtn}</span>
              </button>
            )}
            <span className="hidden sm:inline text-[11px] font-mono text-slate-400 dark:text-[#7f94b0] ms-auto">
              {bundle.ctrlEnterAnalyzeHint}
            </span>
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
          onRetryAi={() => void runAnalysis()}
          isReported={isCurrentScanReported}
          onQuickReport={() => {
            setReportedRunId(scanRunId);
            onQuickReportScam({
              title: report.scamType.slice(0, 110),
              category: 'Scam SMS / Email',
              indicator: liveRedaction.redactedText.slice(0, 220),
              description: report.summary.slice(0, 550),
              riskLevel: report.riskLevel,
            });
          }}
        />
      )}
    </div>
  );
};
