import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  Info,
  Languages,
  Loader2,
  Lock,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach';
import { UI_TRANSLATIONS, type UiCopy } from '../data/translations';
import type { RiskLevel } from '../utils/threatEngine';
import {
  getTranslationLanguageOption,
  TRANSLATION_REGION_GROUPS,
  type TranslationLanguageCode,
} from '../utils/translationHelpers';
import { formatRiskSummaryForShare } from '../utils/languageSearch';
import {
  buildReadableAlertSpeechText,
  copyTextWithFallback,
  isSpeechSynthesisSupported,
} from '../utils/browserCompat';
import { translateAnalysisReport } from '../services/cyberkavachService';
import { LanguagePicker } from './LanguagePicker';

interface RiskReportPanelProps {
  report: AnalysisReport;
  copy: UiCopy;
  localOnlyMode?: boolean;
  isEnhancingWithAi?: boolean;
  onSummaryCopied?: () => void;
  onReportToCommunity?: () => void;
  onRetryAi?: () => void;
}

function getRiskVisuals(level: RiskLevel) {
  switch (level) {
    case 'Critical':
      return {
        textColor: 'text-red-700 dark:text-red-300',
        bgTint: 'bg-red-50/90 dark:bg-red-950/30',
        borderTint: 'border-red-200 dark:border-red-900/60',
        barColor: 'bg-red-600 dark:bg-red-400',
        label: 'Critical Risk — Do Not Proceed',
        Icon: ShieldAlert,
      };
    case 'High':
      return {
        textColor: 'text-red-700 dark:text-red-300',
        bgTint: 'bg-red-50/90 dark:bg-red-950/30',
        borderTint: 'border-red-200 dark:border-red-900/60',
        barColor: 'bg-red-600 dark:bg-red-400',
        label: 'High Risk — Likely Fraud',
        Icon: ShieldAlert,
      };
    case 'Medium':
      return {
        textColor: 'text-amber-800 dark:text-amber-300',
        bgTint: 'bg-amber-50/90 dark:bg-amber-950/25',
        borderTint: 'border-amber-200 dark:border-amber-900/60',
        barColor: 'bg-amber-500 dark:bg-amber-400',
        label: 'Medium Risk — Verify Carefully',
        Icon: AlertTriangle,
      };
    case 'Low':
      return {
        textColor: 'text-stone-700 dark:text-[#c7d6d0]',
        bgTint: 'bg-[#fafaf8] dark:bg-[#16201d]',
        borderTint: 'border-stone-200 dark:border-[#24302c]',
        barColor: 'bg-emerald-600 dark:bg-emerald-400',
        label: 'Low Risk — Minor Caution',
        Icon: Info,
      };
    default:
      return {
        textColor: 'text-emerald-800 dark:text-emerald-300',
        bgTint: 'bg-emerald-50/80 dark:bg-emerald-950/30',
        borderTint: 'border-emerald-200 dark:border-emerald-900/50',
        barColor: 'bg-emerald-600 dark:bg-emerald-400',
        label: 'Safe — No Threat Detected',
        Icon: ShieldCheck,
      };
  }
}

function getSeverityTextClass(severity: string | undefined): string {
  const s = (severity ?? 'medium').toLowerCase();
  if (s === 'critical' || s === 'high') return 'text-red-700 dark:text-red-300 font-semibold';
  if (s === 'medium') return 'text-amber-700 dark:text-amber-300 font-semibold';
  if (s === 'low') return 'text-stone-700 dark:text-[#c7d6d0] font-medium';
  return 'text-emerald-700 dark:text-emerald-400 font-medium';
}

export const RiskReportPanel: React.FC<RiskReportPanelProps> = ({
  report,
  copy,
  localOnlyMode = false,
  isEnhancingWithAi = false,
  onSummaryCopied,
  onReportToCommunity,
  onRetryAi,
}) => {
  const [targetLang, setTargetLang] = useState<TranslationLanguageCode>(
    report.language === 'en' ? 'hi' : 'en'
  );
  const [translatedReport, setTranslatedReport] = useState<AnalysisReport | null>(null);
  const [translatedLang, setTranslatedLang] = useState<TranslationLanguageCode | null>(null);
  const [translatedLabel, setTranslatedLabel] = useState<string | null>(null);
  const [translatedDir, setTranslatedDir] = useState<'ltr' | 'rtl'>('ltr');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechSupported = isSpeechSynthesisSupported();
  const translateReqIdRef = useRef(0);
  const mountedRef = useRef(true);
  const prevScanKeyRef = useRef<string>(`${report.scanType}:${report.redaction.redactedText}`);

  const stopSpeech = () => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech cleanup issues on older browsers
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      translateReqIdRef.current += 1;
      stopSpeech();
    };
  }, []);

  // Reset inline translation whenever report updates; only stop speech on a genuinely different scan
  useEffect(() => {
    const scanKey = `${report.scanType}:${report.redaction.redactedText}`;
    if (prevScanKeyRef.current !== scanKey) {
      prevScanKeyRef.current = scanKey;
      stopSpeech();
      setCopiedSummary(false);
      setTargetLang(report.language === 'en' ? 'hi' : 'en');
    }
    translateReqIdRef.current += 1;
    setIsTranslating(false);
    setTranslatedReport(null);
    setTranslatedLang(null);
    setTranslatedLabel(null);
    setTranslatedDir('ltr');
    setTranslateError(null);
  }, [report]);

  const activeReport = translatedReport ?? report;
  const activeDir: 'ltr' | 'rtl' = translatedReport
    ? translatedDir
    : getTranslationLanguageOption(report.language).dir;
  const reportCopy: UiCopy =
    translatedLang && translatedLang in UI_TRANSLATIONS
      ? UI_TRANSLATIONS[translatedLang as SupportedLanguage]
      : copy;
  const visuals = getRiskVisuals(activeReport.riskLevel);
  const VerdictIcon = visuals.Icon;

  const handleTranslateReport = async () => {
    if (localOnlyMode) {
      setTranslateError('Turn off Local-Only Mode to translate this report using AI.');
      return;
    }
    const reqId = ++translateReqIdRef.current;
    setTranslateError(null);
    setIsTranslating(true);
    try {
      const res = await translateAnalysisReport({
        report,
        targetLanguage: targetLang,
      });
      if (!mountedRef.current || reqId !== translateReqIdRef.current) return;
      setTranslatedReport(res.report);
      setTranslatedLang(res.targetLanguage);
      setTranslatedLabel(res.targetLanguageLabel);
      setTranslatedDir(getTranslationLanguageOption(res.targetLanguage).dir);
    } catch (err: unknown) {
      if (!mountedRef.current || reqId !== translateReqIdRef.current) return;
      setTranslateError(
        err instanceof Error
          ? err.message
          : 'Unable to translate this report right now.'
      );
    } finally {
      if (mountedRef.current && reqId === translateReqIdRef.current) {
        setIsTranslating(false);
      }
    }
  };

  const handleCopySummary = async () => {
    const copied = await copyTextWithFallback(formatRiskSummaryForShare(activeReport));
    if (copied) {
      setCopiedSummary(true);
      onSummaryCopied?.();
      window.setTimeout(() => setCopiedSummary(false), 2200);
    }
  };

  const handleToggleSpeech = () => {
    if (!speechSupported) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        buildReadableAlertSpeechText(activeReport)
      );
      utterance.lang = translatedLang ?? activeReport.language ?? 'en';
      utterance.rate = 0.96;
      utterance.onend = () => {
        if (mountedRef.current) setIsSpeaking(false);
      };
      utterance.onerror = () => {
        if (mountedRef.current) setIsSpeaking(false);
      };
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const handlePrintReport = () => {
    try {
      window.print();
    } catch {
      // Print unavailable in restricted webview
    }
  };

  const activeSegments =
    activeReport.riskScore >= 80
      ? 5
      : activeReport.riskScore >= 60
        ? 4
        : activeReport.riskScore >= 35
          ? 3
          : activeReport.riskScore >= 15
            ? 2
            : 1;

  return (
    <section
      id="risk-report-printable"
      aria-label="Threat analysis report"
      data-testid="risk-report-panel"
      className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl shadow-[0_1px_3px_rgba(17,24,21,0.04)] animate-fade-in"
    >
      {/* Non-blocking Optimistic AI Refinement Strip */}
      {isEnhancingWithAi && (
        <div
          aria-live="polite"
          data-testid="ai-enhancing-indicator"
          className="rounded-t-2xl overflow-hidden bg-emerald-50/80 dark:bg-emerald-950/35 border-b border-emerald-200/70 dark:border-emerald-800/50"
        >
          <div className="h-0.5 w-full bg-emerald-100 dark:bg-emerald-950 overflow-hidden">
            <div className="h-full w-1/3 bg-emerald-700 dark:bg-emerald-400 optimistic-bar" />
          </div>
          <div className="px-6 py-2 flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
            <span>Instant rule verdict ready — enriching plain-language explanation with AI…</span>
          </div>
        </div>
      )}

      {/* Top Verdict Banner */}
      <div
        className={`p-6 ${isEnhancingWithAi ? '' : 'rounded-t-2xl'} border-b ${visuals.borderTint} ${visuals.bgTint}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl" dir={activeDir}>
            <div className={`flex flex-wrap items-center gap-2 text-sm font-semibold ${visuals.textColor}`}>
              <VerdictIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{reportCopy.riskLabels[activeReport.riskLevel]}</span>
              <span aria-hidden="true" className="text-stone-400 dark:text-stone-500">
                ·
              </span>
              <span className="text-stone-700 dark:text-[#eef4f1] font-medium">{activeReport.scamType}</span>
              {activeReport.analysisMode === 'local_only' && (
                <>
                  <span aria-hidden="true" className="text-stone-400 dark:text-stone-500">
                    ·
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Local-Only (Zero Transmission)
                  </span>
                </>
              )}
            </div>
            <h3
              data-testid="report-verdict-headline"
              className="font-display text-xl font-bold text-[#111815] dark:text-[#eef4f1] tracking-tight text-balance"
            >
              {activeReport.verdictHeadline}
            </h3>
            <p className="text-sm text-stone-700 dark:text-[#c7d6d0] leading-relaxed">
              {activeReport.summary}
            </p>
          </div>

          {/* Cyber Risk Score Meter */}
          <div className="lg:w-64 shrink-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-stone-600 dark:text-[#a6bab2]">
                {copy.riskScoreLabel}
              </span>
              <span
                data-testid="risk-score-value"
                className={`text-2xl font-bold font-mono tabular-nums ${visuals.textColor}`}
              >
                {activeReport.riskScore}
                <span className="text-sm font-normal text-stone-500 dark:text-[#7f948c]">/100</span>
              </span>
            </div>
            {/* 5-Zone Segmented Risk Gauge */}
            <div
              className="grid grid-cols-5 gap-1.5"
              role="progressbar"
              aria-valuenow={activeReport.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Cyber Risk Score ${activeReport.riskScore} out of 100 (${activeReport.riskLevel})`}
            >
              {[1, 2, 3, 4, 5].map((segment) => (
                <div
                  key={segment}
                  className={`h-2 rounded-sm transition-colors duration-200 ${
                    segment <= activeSegments
                      ? visuals.barColor
                      : 'bg-stone-200/80 dark:bg-[#1e2925]'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-stone-600 dark:text-[#a6bab2] font-mono tabular-nums">
              <span>Rules: {activeReport.heuristicScore}</span>
              {typeof activeReport.aiRiskScore === 'number' && <span>AI: {activeReport.aiRiskScore}</span>}
              <span>Confidence: {activeReport.confidence}</span>
            </div>
          </div>
        </div>

        {/* Inline On-Demand Report Translation, Read-Aloud, Print & Share Bar */}
        <div className="no-print mt-4 pt-3 border-t border-stone-200/70 dark:border-[#24302c] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-700 dark:text-[#c7d6d0]">
            <button
              type="button"
              data-testid="copy-risk-summary-btn"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Summary Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  Copy Safe Summary
                </>
              )}
            </button>

            {speechSupported && (
              <button
                type="button"
                data-testid="listen-risk-report-btn"
                aria-pressed={isSpeaking}
                onClick={handleToggleSpeech}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  isSpeaking
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300'
                    : 'text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                    Stop Audio
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    Listen
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              data-testid="print-risk-report-btn"
              onClick={handlePrintReport}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5 text-stone-600 dark:text-[#96aaa2]" aria-hidden="true" />
              Print / PDF
            </button>

            {translatedLabel && (
              <span data-testid="report-translated-status" className="text-xs text-stone-700 dark:text-[#c7d6d0]">
                Translated to <strong className="text-[#111815] dark:text-[#eef4f1]">{translatedLabel}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-stone-600 dark:text-[#a6bab2] me-0.5">
              <Languages className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              Translate:
            </span>
            <label htmlFor="report-translate-lang" className="sr-only">
              Select language to translate report
            </label>
            <LanguagePicker
              id="report-translate-lang"
              ariaLabel="Select language to translate report"
              testId="report-language-picker"
              value={targetLang}
              onChange={(code) => setTargetLang(code as TranslationLanguageCode)}
              groups={TRANSLATION_REGION_GROUPS}
              disabled={isTranslating || isEnhancingWithAi || localOnlyMode}
              size="sm"
              align="right"
              placement="bottom"
              triggerClassName="min-w-[185px] max-w-[230px]"
            />
            <button
              type="button"
              onClick={() => void handleTranslateReport()}
              disabled={isTranslating || isEnhancingWithAi || localOnlyMode}
              title={
                localOnlyMode
                  ? 'Disable Local-Only Mode to translate reports'
                  : isEnhancingWithAi
                    ? 'Waiting for AI explanation before translating'
                    : undefined
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 disabled:opacity-55 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5" aria-hidden="true" />
              {isTranslating ? copy.translatingLabel : copy.translateBtn}
            </button>
            {translatedReport && (
              <button
                type="button"
                onClick={() => {
                  setTranslatedReport(null);
                  setTranslatedLang(null);
                  setTranslatedLabel(null);
                  setTranslatedDir('ltr');
                  setTranslateError(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-stone-700 dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Original
              </button>
            )}
          </div>
        </div>

        {translateError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700 dark:text-red-300">
            {translateError}
          </p>
        )}

        {/* Privacy Redaction Confirmation */}
        {activeReport.redaction.redactionCount > 0 && (
          <div className="mt-4 pt-3 border-t border-stone-200/70 dark:border-[#24302c] flex items-center gap-2 text-xs text-stone-700 dark:text-[#c7d6d0]">
            <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>
              Privacy Protection masked{' '}
              <strong className="font-mono tabular-nums">{activeReport.redaction.redactionCount}</strong>{' '}
              personal detail{activeReport.redaction.redactionCount === 1 ? '' : 's'} before analysis (
              {activeReport.redaction.detectedTypes.join(', ')}).
            </span>
          </div>
        )}

        {/* Honest AI Error Banner if fallback occurred */}
        {activeReport.aiNotice && (
          <div
            role="alert"
            className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200"
          >
            <span>{activeReport.aiNotice}</span>
            {onRetryAi && (
              <button
                type="button"
                onClick={onRetryAi}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-amber-950 dark:text-[#061a14] bg-white dark:bg-emerald-400 border border-amber-300 dark:border-transparent rounded-lg hover:bg-amber-50 dark:hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry AI Analysis
              </button>
            )}
          </div>
        )}
      </div>

      {/* Explainable AI & Recommended Actions Split */}
      <div
        dir={activeDir}
        className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-stone-200 dark:divide-[#24302c]"
      >
        {/* Left: Explainable AI Red Flags */}
        <div className="lg:col-span-7 p-6 space-y-4">
          <h4 className="font-display text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
            {reportCopy.explainableHeading}
          </h4>
          {activeReport.redFlags.length === 0 ? (
            <div className="flex items-start gap-2.5 text-sm text-stone-600 dark:text-[#a6bab2]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" aria-hidden="true" />
              <p>No deceptive language, phishing indicators, or fraudulent payment commands were found.</p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-[#1e2925]">
              {activeReport.redFlags.map((flag, idx) => (
                <li key={`${flag.title}-${idx}`} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                      {flag.title}
                    </span>
                    <span className={`text-xs capitalize shrink-0 ${getSeverityTextClass(flag.severity)}`}>
                      {flag.severity}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                    {flag.explanation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: Recommended Next Actions */}
        <div className="lg:col-span-5 p-6 space-y-5 bg-[#fafaf8] dark:bg-[#0e1412]">
          <h4 className="font-display text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
            {reportCopy.actionsHeading}
          </h4>
          <ol className="space-y-3">
            {activeReport.recommendedActions.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-stone-700 dark:text-[#c7d6d0] leading-relaxed">
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          {activeReport.riskScore >= 35 && onReportToCommunity && (
            <div className="no-print pt-4 border-t border-stone-200 dark:border-[#24302c]">
              <button
                type="button"
                onClick={onReportToCommunity}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap"
              >
                <Flag className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
                {copy.reportScamCta}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Technical Structural Inspection & Epistemic Safety Disclaimer Footer */}
      <div className="border-t border-stone-200 dark:border-[#24302c] p-6 rounded-b-2xl bg-[#fafaf8] dark:bg-[#0e1412] space-y-4">
        {(report.urlHeuristic || report.qrHeuristic?.upiDetails || report.heuristicSignals.length > 0) && (
          <>
            <h4 className="text-xs font-semibold text-stone-700 dark:text-[#c7d6d0]">
              {copy.structuralHeading}
            </h4>

            {report.urlHeuristic && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Protocol</div>
                  <div className="mt-1 font-mono font-medium text-[#111815] dark:text-[#eef4f1]">
                    {report.urlHeuristic.protocol.replace(':', '').toUpperCase()}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Domain Host</div>
                  <div className="mt-1 font-mono font-medium text-[#111815] dark:text-[#eef4f1] break-all">
                    {report.urlHeuristic.hostname || 'Unparsed'}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Extension (TLD)</div>
                  <div className="mt-1 font-mono font-medium text-[#111815] dark:text-[#eef4f1]">
                    {report.urlHeuristic.tld ? `.${report.urlHeuristic.tld}` : 'None'}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Known Official Domain</div>
                  <div className="mt-1 font-medium text-[#111815] dark:text-[#eef4f1]">
                    {report.urlHeuristic.isTrustedDomain ? 'Verified Official' : 'Not in Official Allowlist'}
                  </div>
                </div>
              </div>
            )}

            {report.qrHeuristic?.upiDetails && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Payee Name</div>
                  <div className="mt-1 font-medium text-[#111815] dark:text-[#eef4f1]">
                    {report.qrHeuristic.upiDetails.payeeName}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">UPI Address (VPA)</div>
                  <div className="mt-1 font-mono font-medium text-[#111815] dark:text-[#eef4f1] break-all">
                    {report.qrHeuristic.upiDetails.payeeVpa}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Requested Debit</div>
                  <div className="mt-1 font-mono font-semibold text-[#111815] dark:text-[#eef4f1] tabular-nums">
                    {report.qrHeuristic.upiDetails.amount
                      ? `${report.qrHeuristic.upiDetails.currency} ${report.qrHeuristic.upiDetails.amount}`
                      : 'User-entered amount'}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500 dark:text-[#7f948c]">Merchant Code</div>
                  <div className="mt-1 font-mono font-medium text-[#111815] dark:text-[#eef4f1]">
                    {report.qrHeuristic.upiDetails.merchantCode || 'Unregistered / Personal'}
                  </div>
                </div>
              </div>
            )}

            {report.heuristicSignals.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 dark:text-[#a6bab2]">
                <span className="font-medium text-stone-700 dark:text-[#eef4f1]">Rule triggers:</span>
                {report.heuristicSignals.map((sig, i) => (
                  <React.Fragment key={sig.id}>
                    {i > 0 && <span aria-hidden="true">·</span>}
                    <span>
                      {sig.title} ({sig.weight > 0 ? `+${sig.weight}` : 'Safe'})
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </>
        )}

        <p
          data-testid="risk-disclaimer"
          className="pt-2 border-t border-stone-200/80 dark:border-[#1e2925] text-xs text-stone-500 dark:text-[#96aaa2] leading-relaxed"
        >
          This risk score is an indicator, not a statistical probability. A low score does not establish safety—always verify requests through an independently obtained official contact.
        </p>
      </div>
    </section>
  );
};
