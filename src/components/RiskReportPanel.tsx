import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  Languages,
  Loader2,
  Lock,
  PhoneCall,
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
import {
  getStaticExtendedUiBundle,
  getUiText,
  localizeAnalysisReport,
  localizeConfidence,
  localizeRiskLevel,
  localizeServiceMessage,
  localizeSeverity,
  type ExtendedUiBundle,
} from '../data/uiBundle';
import { getThreeTierGaugeBand, type ThreeTierGaugeStatus } from '../utils/threatEngine';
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
import {
  getCachedTranslatedUiBundle,
  isAiAuthRequiredSync,
  translateAnalysisReport,
} from '../services/cyberkavachService';
import { useOptionalAuth } from '../context/AuthContext';
import { dedupeRecommendedActions, dedupeRedFlags } from '../utils/dedupeHelpers';
import { LanguagePicker } from './LanguagePicker';

interface RiskReportPanelProps {
  report: AnalysisReport;
  copy: UiCopy;
  uiLanguage?: SupportedLanguage;
  bundle?: ExtendedUiBundle;
  localOnlyMode?: boolean;
  isEnhancingWithAi?: boolean;
  onSummaryCopied?: () => void;
  onQuickReport?: () => void;
  onReportToCommunity?: () => void;
  isReported?: boolean;
  onRetryAi?: () => void;
}

function getGaugeVisuals(status: ThreeTierGaugeStatus) {
  if (status === 'Dangerous') {
    return {
      textColor: 'text-red-700 dark:text-red-300',
      bgTint: 'bg-red-50/90 dark:bg-red-950/30',
      borderTint: 'border-red-200 dark:border-red-900/60',
      barColor: 'bg-red-600 dark:bg-red-400',
      badgeBg: 'bg-red-600 text-white dark:bg-red-500',
      Icon: ShieldAlert,
    };
  }
  if (status === 'Suspicious') {
    return {
      textColor: 'text-amber-800 dark:text-amber-300',
      bgTint: 'bg-amber-50/90 dark:bg-amber-950/25',
      borderTint: 'border-amber-200 dark:border-amber-900/60',
      barColor: 'bg-amber-500 dark:bg-amber-400',
      badgeBg: 'bg-amber-500 text-white dark:bg-amber-400 dark:text-slate-950',
      Icon: AlertTriangle,
    };
  }
  return {
    textColor: 'text-emerald-800 dark:text-emerald-300',
    bgTint: 'bg-emerald-50/85 dark:bg-emerald-950/30',
    borderTint: 'border-emerald-200 dark:border-emerald-900/50',
    barColor: 'bg-emerald-600 dark:bg-emerald-400',
    badgeBg: 'bg-emerald-700 text-white dark:bg-emerald-400 dark:text-slate-950',
    Icon: ShieldCheck,
  };
}

function getSeverityTextClass(severity: string | undefined): string {
  const s = (severity ?? 'medium').toLowerCase();
  if (s === 'critical' || s === 'high') return 'text-red-700 dark:text-red-300 font-semibold';
  if (s === 'medium') return 'text-amber-700 dark:text-amber-300 font-semibold';
  if (s === 'low') return 'text-slate-700 dark:text-[#c7d6e8] font-medium';
  return 'text-emerald-700 dark:text-emerald-400 font-medium';
}

export const RiskReportPanel: React.FC<RiskReportPanelProps> = ({
  report,
  copy,
  uiLanguage,
  bundle,
  localOnlyMode = false,
  isEnhancingWithAi = false,
  onSummaryCopied,
  onQuickReport,
  onReportToCommunity,
  isReported = false,
  onRetryAi,
}) => {
  const [targetLang, setTargetLang] = useState<TranslationLanguageCode>(
    uiLanguage && uiLanguage !== report.language
      ? uiLanguage
      : report.language === 'en'
        ? 'ta'
        : 'en'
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
  const authCtx = useOptionalAuth();
  const translateReqIdRef = useRef(0);
  const inFlightTranslateKeyRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const prevScanKeyRef = useRef<string>(`${report.scanType}:${report.redaction.redactedText}`);
  const translationCacheRef = useRef<
    Map<
      string,
      { report: AnalysisReport; targetLanguage: TranslationLanguageCode; targetLanguageLabel: string }
    >
  >(new Map());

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

  useEffect(() => {
    const scanKey = `${report.scanType}:${report.redaction.redactedText}`;
    if (prevScanKeyRef.current !== scanKey) {
      prevScanKeyRef.current = scanKey;
      stopSpeech();
      setCopiedSummary(false);
      setTargetLang(report.language === 'en' ? 'ta' : 'en');
    }
    translateReqIdRef.current += 1;
    setIsTranslating(false);
    setTranslatedReport(null);
    setTranslatedLang(null);
    setTranslatedLabel(null);
    setTranslatedDir('ltr');
    setTranslateError(null);
  }, [report]);

  const performTranslate = React.useCallback(
    async (langCode: TranslationLanguageCode) => {
      if (localOnlyMode) {
        setTranslateError(getUiText(bundle ?? getStaticExtendedUiBundle(uiLanguage ?? 'en'), 'reportLocalOnlyError'));
        return;
      }

      const cacheKey = `${report.scanType}:${report.analysisMode}:${report.redaction.redactedText}:${langCode}`;
      const cached = translationCacheRef.current.get(cacheKey);
      if (cached) {
        translateReqIdRef.current += 1;
        setTranslateError(null);
        setIsTranslating(false);
        setTranslatedReport(cached.report);
        setTranslatedLang(cached.targetLanguage);
        setTranslatedLabel(cached.targetLanguageLabel);
        setTranslatedDir(getTranslationLanguageOption(cached.targetLanguage).dir);
        return;
      }

      if (inFlightTranslateKeyRef.current === cacheKey) {
        return;
      }
      inFlightTranslateKeyRef.current = cacheKey;

      const reqId = ++translateReqIdRef.current;
      setTranslateError(null);
      setIsTranslating(true);
      try {
        const res = await translateAnalysisReport({
          report,
          targetLanguage: langCode,
        });
        if (!mountedRef.current || reqId !== translateReqIdRef.current) return;
        translationCacheRef.current.set(cacheKey, res);
        setTranslatedReport(res.report);
        setTranslatedLang(res.targetLanguage);
        setTranslatedLabel(res.targetLanguageLabel);
        setTranslatedDir(getTranslationLanguageOption(res.targetLanguage).dir);
      } catch (err: unknown) {
        if (!mountedRef.current || reqId !== translateReqIdRef.current) return;
        const activeExtras = bundle ?? getStaticExtendedUiBundle(uiLanguage ?? 'en');
        setTranslateError(
          err instanceof Error
            ? localizeServiceMessage(err.message, activeExtras)
            : getUiText(activeExtras, 'reportTranslateFailedError')
        );
      } finally {
        if (inFlightTranslateKeyRef.current === cacheKey) {
          inFlightTranslateKeyRef.current = null;
        }
        if (mountedRef.current && reqId === translateReqIdRef.current) {
          setIsTranslating(false);
        }
      }
    },
    [report, localOnlyMode, bundle, uiLanguage]
  );

  // Automatically translate active result explanation when user switches global header language
  useEffect(() => {
    if (!uiLanguage || isEnhancingWithAi) return;

    if (uiLanguage === report.language) {
      translateReqIdRef.current += 1;
      setIsTranslating(false);
      setTranslatedReport(null);
      setTranslatedLang(null);
      setTranslatedLabel(null);
      setTranslatedDir('ltr');
      setTranslateError(null);
      setTargetLang(report.language === 'en' ? 'ta' : 'en');
      return;
    }

    setTargetLang(uiLanguage);
    if (localOnlyMode) return;
    // Static EN/TA local reports are localized client-side without requiring /api/translate
    if (report.analysisMode === 'local_only' && (uiLanguage === 'en' || uiLanguage === 'ta')) {
      setTranslateError(null);
      setTranslatedReport(null);
      setTranslatedLang(null);
      setTranslatedLabel(null);
      return;
    }
    if (!authCtx?.user && isAiAuthRequiredSync()) {
      return;
    }
    if (translatedLang === uiLanguage && translatedReport) return;

    void performTranslate(uiLanguage);
  }, [uiLanguage, report.language, report.analysisMode, isEnhancingWithAi, localOnlyMode, performTranslate, translatedLang, translatedReport, authCtx?.user]);

  const effectiveLang: SupportedLanguage =
    translatedLang && translatedLang in UI_TRANSLATIONS
      ? (translatedLang as SupportedLanguage)
      : uiLanguage && uiLanguage in UI_TRANSLATIONS
        ? uiLanguage
        : report.language;

  const activeDir: 'ltr' | 'rtl' = translatedReport
    ? translatedDir
    : getTranslationLanguageOption(effectiveLang).dir;
  const reportCopy: UiCopy = UI_TRANSLATIONS[effectiveLang] ?? copy;
  const extras: ExtendedUiBundle = React.useMemo(
    () =>
      bundle && (!translatedLang || translatedLang === uiLanguage)
        ? bundle
        : getCachedTranslatedUiBundle(effectiveLang) ?? getStaticExtendedUiBundle(effectiveLang),
    [bundle, translatedLang, uiLanguage, effectiveLang]
  );

  const activeReport = React.useMemo(() => {
    const base = translatedReport ?? report;
    const localized = localizeAnalysisReport(base, extras, effectiveLang);
    return {
      ...localized,
      redFlags: dedupeRedFlags(localized.redFlags),
      recommendedActions: dedupeRecommendedActions(localized.recommendedActions),
    };
  }, [translatedReport, report, extras, effectiveLang]);

  const gauge = getThreeTierGaugeBand(activeReport.riskScore);
  const visuals = getGaugeVisuals(gauge.status);
  const VerdictIcon = visuals.Icon;
  const gaugeStatusLabel =
    gauge.status === 'Dangerous'
      ? extras.gaugeDangerous
      : gauge.status === 'Suspicious'
        ? extras.gaugeSuspicious
        : extras.gaugeSafe;

  const triggeredRules = activeReport.heuristicSignals.filter((sig) => sig.weight > 0);
  const handleReportClick = onQuickReport ?? onReportToCommunity;

  const handleTranslateReport = async () => {
    await performTranslate(targetLang);
  };

  const handleCopySummary = async () => {
    const copied = await copyTextWithFallback(
      formatRiskSummaryForShare(activeReport, {
        alertPrefix: getUiText(extras, 'shareAlertPrefix'),
        nextStepsHeading: getUiText(extras, 'shareNextStepsHeading'),
        verifiedFooter: getUiText(extras, 'shareVerifiedFooter'),
        riskLevelLabel: localizeRiskLevel(activeReport.riskLevel, extras),
        riskSuffix: extras.riskSuffix,
      })
    );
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

  return (
    <section
      id="risk-report-printable"
      aria-label={getUiText(extras, 'riskReportAriaLabel')}
      data-testid="risk-report-panel"
      className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl shadow-[0_1px_3px_rgba(15,41,74,0.05)] animate-fade-in"
    >
      {/* Non-blocking Optimistic AI Refinement Strip */}
      {(isEnhancingWithAi || isTranslating) && (
        <div
          aria-live="polite"
          data-testid={isEnhancingWithAi ? 'ai-enhancing-indicator' : 'report-translating-indicator'}
          className="rounded-t-2xl overflow-hidden bg-blue-50/90 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-800/60"
        >
          <div className="h-1 w-full bg-blue-100 dark:bg-blue-950 overflow-hidden">
            <div className="h-full w-1/3 bg-[#0F294A] dark:bg-[#38BDF8] optimistic-bar" />
          </div>
          <div className="px-6 py-2 flex items-center gap-2 text-xs font-medium text-[#0F294A] dark:text-[#93C5FD]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
            <span>
              {isEnhancingWithAi ? extras.aiEnhancingLabel : extras.autoTranslatingReportLabel}
            </span>
          </div>
        </div>
      )}

      {/* Top Verdict Banner & 3-Tier Color Gauge */}
      <div
        className={`p-6 ${isEnhancingWithAi || isTranslating ? '' : 'rounded-t-2xl'} border-b ${visuals.borderTint} ${visuals.bgTint}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl" dir={activeDir}>
            <div className={`flex flex-wrap items-center gap-2.5 text-sm font-semibold ${visuals.textColor}`}>
              <span
                data-testid="risk-gauge-tier"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide ${visuals.badgeBg}`}
              >
                <VerdictIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{gaugeStatusLabel}</span>
              </span>
              <span className="text-[#0F294A] dark:text-[#eef4fb] font-semibold">
                {activeReport.scamType}
              </span>
              {activeReport.analysisMode === 'local_only' && (
                <span className="text-xs font-medium text-[#0F294A] dark:text-[#38BDF8]">
                  · {extras.localOnlyRulesBadge}
                </span>
              )}
            </div>

            <h3
              data-testid="report-verdict-headline"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight text-balance"
            >
              {activeReport.verdictHeadline}
            </h3>
            <p className="text-sm sm:text-[15px] text-slate-700 dark:text-[#c7d6e8] leading-relaxed">
              {activeReport.summary}
            </p>
          </div>

          {/* 3-Tier Risk Gauge Meter (Safe Green · Suspicious Amber · Dangerous Red) */}
          <div className="lg:w-[300px] shrink-0 bg-white/85 dark:bg-[#0b1320]/85 border border-slate-200/90 dark:border-[#24344d] rounded-xl p-4 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-[#b2c4da]">
                {reportCopy.riskScoreLabel}
              </span>
              <span
                data-testid="risk-score-value"
                className={`text-2xl font-bold font-mono tabular-nums ${visuals.textColor}`}
              >
                {activeReport.riskScore}
                <span className="text-sm font-normal text-slate-500 dark:text-[#8fa5c2]">/100</span>
              </span>
            </div>

            {/* 3-Zone Color Gauge Track */}
            <div
              className="space-y-1.5"
              role="progressbar"
              aria-valuenow={activeReport.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${reportCopy.riskScoreLabel} ${activeReport.riskScore}/100 (${gaugeStatusLabel})`}
            >
              <div className="h-2.5 w-full rounded-md bg-slate-200 dark:bg-[#1e2c42] overflow-hidden">
                <div
                  className={`h-full rounded-md transition-all duration-300 ${visuals.barColor}`}
                  style={{ width: `${Math.max(4, activeReport.riskScore)}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] font-medium">
                <span className="text-emerald-700 dark:text-emerald-400">{extras.gaugeBandSafe}</span>
                <span className="text-amber-700 dark:text-amber-300">{extras.gaugeBandSuspicious}</span>
                <span className="text-red-700 dark:text-red-300">{extras.gaugeBandDangerous}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 border-t border-slate-100 dark:border-[#1e2c42] text-[11px] text-slate-600 dark:text-[#96abc6] font-mono tabular-nums">
              <span>{extras.rulesLabel}: {activeReport.heuristicScore}</span>
              {typeof activeReport.aiRiskScore === 'number' && (
                <span>{extras.aiLabel}: {activeReport.aiRiskScore}</span>
              )}
              <span>{extras.confidenceLabel}: {localizeConfidence(activeReport.confidence, extras)}</span>
            </div>
          </div>
        </div>

        {/* Share, Listen, Print & Report Translation Bar */}
        <div className="no-print mt-4 pt-3 border-t border-slate-200/70 dark:border-[#24344d] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-[#c7d6e8]">
            <button
              type="button"
              data-testid="copy-risk-summary-btn"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-lg transition-colors text-center"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>{extras.copiedSummaryBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#0F294A] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                  <span>{extras.copySummaryBtn}</span>
                </>
              )}
            </button>

            {speechSupported && (
              <button
                type="button"
                data-testid="listen-risk-report-btn"
                aria-pressed={isSpeaking}
                onClick={handleToggleSpeech}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors text-center ${
                  isSpeaking
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700/70 text-orange-800 dark:text-orange-300'
                    : 'text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                    <span>{extras.stopAudioBtn}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
                    <span>{extras.listenBtn}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              data-testid="print-risk-report-btn"
              onClick={handlePrintReport}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-lg transition-colors text-center"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-[#96abc6] shrink-0" aria-hidden="true" />
              <span>{extras.printBtn}</span>
            </button>

            {translatedLabel && (
              <span data-testid="report-translated-status" className="text-xs text-slate-700 dark:text-[#c7d6e8]">
                {extras.translatedToPrefix}{' '}
                <strong className="text-[#0F294A] dark:text-[#eef4fb]">{translatedLabel}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#b2c4da] me-0.5">
              <Languages className="w-3.5 h-3.5 text-[#0F294A] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
              {extras.translateInlineLabel}
            </span>
            <label htmlFor="report-translate-lang" className="sr-only">
              {getUiText(extras, 'reportSelectLangAriaLabel')}
            </label>
            <LanguagePicker
              id="report-translate-lang"
              ariaLabel={getUiText(extras, 'reportSelectLangAriaLabel')}
              testId="report-language-picker"
              value={targetLang}
              onChange={(code) => setTargetLang(code as TranslationLanguageCode)}
              groups={TRANSLATION_REGION_GROUPS}
              disabled={isTranslating || isEnhancingWithAi || localOnlyMode}
              size="sm"
              align="right"
              placement="bottom"
              triggerClassName="min-w-[185px] max-w-[230px]"
              labels={{
                searchPlaceholder: extras.pickerSearchPlaceholder,
                allLabel: extras.pickerAllLabel,
                noMatchLabel: extras.pickerNoMatchLabel,
                showAllBtn: extras.pickerShowAllBtn,
                languagesCountLabel: extras.pickerLanguagesCountLabel,
                dialogAriaLabel: getUiText(extras, 'pickerDialogAriaLabel'),
                searchAriaLabel: getUiText(extras, 'pickerSearchAriaLabel'),
                clearSearchAriaLabel: getUiText(extras, 'pickerClearSearchAriaLabel'),
                regionFilterAriaLabel: getUiText(extras, 'pickerRegionFilterAriaLabel'),
                listboxAriaLabel: getUiText(extras, 'pickerListboxAriaLabel'),
              }}
            />
            <button
              type="button"
              data-testid="report-translate-btn"
              onClick={() => void handleTranslateReport()}
              disabled={isTranslating || isEnhancingWithAi || localOnlyMode}
              title={
                localOnlyMode
                  ? getUiText(extras, 'reportTranslateLocalDisabledTitle')
                  : isEnhancingWithAi
                    ? getUiText(extras, 'reportTranslateWaitAiTitle')
                    : undefined
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] disabled:opacity-55 rounded-lg transition-colors text-center"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isTranslating ? reportCopy.translatingLabel : reportCopy.translateBtn}</span>
            </button>
            {translatedReport && (
              <button
                type="button"
                onClick={() => {
                  translateReqIdRef.current += 1;
                  setIsTranslating(false);
                  setTranslatedReport(null);
                  setTranslatedLang(null);
                  setTranslatedLabel(null);
                  setTranslatedDir('ltr');
                  setTranslateError(null);
                }}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-slate-700 dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-lg transition-colors text-center"
              >
                <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{extras.originalBtn}</span>
              </button>
            )}
          </div>
        </div>

        {translateError && translateError !== activeReport.aiNotice && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700 dark:text-red-300">
            {translateError}
          </p>
        )}

        {/* Privacy Redaction Confirmation */}
        {activeReport.redaction.redactionCount > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-[#24344d] flex items-center gap-2 text-xs text-slate-700 dark:text-[#c7d6e8]">
            <Lock className="w-3.5 h-3.5 text-[#0F294A] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-mono tabular-nums">{activeReport.redaction.redactionCount}</strong>{' '}
              — {extras.privacyMaskedSummary} ({activeReport.redaction.detectedTypes.join(', ')}).
            </span>
          </div>
        )}

        {/* Honest AI Error / Sign-In Banner if fallback occurred */}
        {activeReport.aiNotice && (
          <div
            role="alert"
            className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200"
          >
            <span>{activeReport.aiNotice}</span>
            <div className="flex flex-wrap items-center gap-2">
              {authCtx &&
                !authCtx.user &&
                (report.aiNotice?.toLowerCase().includes('sign-in') || isAiAuthRequiredSync()) && (
                  <button
                    type="button"
                    onClick={() => authCtx.openSignInModal('signin')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] rounded-lg hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] transition-colors text-center"
                  >
                    <span>{extras.signInBtnShort}</span>
                  </button>
                )}
              {onRetryAi && (
                <button
                  type="button"
                  onClick={onRetryAi}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-medium text-[#0F294A] dark:text-[#071526] bg-white dark:bg-[#38BDF8] border border-amber-300 dark:border-transparent rounded-lg hover:bg-amber-50 dark:hover:bg-[#7DD3FC] transition-colors text-center"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{extras.retryAiBtn}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Explainable Results: "Why this is risky" + "What to do next" */}
      <div
        dir={activeDir}
        className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-slate-200 dark:divide-[#24344d]"
      >
        {/* Left: Why this is risky */}
        <div className="lg:col-span-7 p-6 space-y-4">
          <h4 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
            {extras.whyRiskyHeading}
          </h4>
          {activeReport.redFlags.length === 0 ? (
            <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#c7d6e8]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" aria-hidden="true" />
              <p>{extras.noRedFlagsSafe}</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-[#1e2c42]">
              {activeReport.redFlags.map((flag, idx) => (
                <li key={`${flag.title}-${idx}`} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                      {flag.title}
                    </span>
                    <span className={`text-xs capitalize shrink-0 ${getSeverityTextClass(flag.severity)}`}>
                      {localizeSeverity(flag.severity, extras)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                    {flag.explanation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: What to do next + Instant Report Button */}
        <div className="lg:col-span-5 p-6 space-y-5 bg-[#f8fafc] dark:bg-[#0b1320]">
          <h4 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
            {extras.whatToDoHeading}
          </h4>
          <ol className="space-y-3">
            {activeReport.recommendedActions.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-[#c7d6e8] leading-relaxed">
                <span className="font-mono text-xs font-bold text-orange-600 dark:text-orange-400 mt-0.5 tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] flex items-start gap-2.5 text-xs text-slate-700 dark:text-[#c7d6e8]">
            <PhoneCall className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{extras.helplineNote}</span>
          </div>

          {handleReportClick && (
            <div className="no-print pt-3 border-t border-slate-200 dark:border-[#24344d]">
              <button
                type="button"
                data-testid="report-this-scam-btn"
                disabled={isReported}
                onClick={handleReportClick}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors text-center ${
                  isReported
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 cursor-default'
                    : 'bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-400 text-white dark:text-slate-950'
                }`}
              >
                {isReported ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{extras.reportedSavedLabel}</span>
                  </>
                ) : (
                  <>
                    <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{extras.reportThisScamBtn}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Rule-Based Check Checklist + Technical Details + Prominent Disclaimer */}
      <div
        dir={activeDir}
        className="border-t border-slate-200 dark:border-[#24344d] p-6 rounded-b-2xl bg-[#f8fafc] dark:bg-[#0b1320] space-y-5"
      >
        <div className="space-y-3" data-testid="rule-checklist-section">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[#0F294A] dark:text-[#38BDF8]">
            {extras.ruleChecklistHeading}
          </h4>

          {triggeredRules.length === 0 ? (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{extras.noTriggeredRules}</span>
            </div>
          ) : (
            <ul className="space-y-2" data-testid="triggered-rules-checklist">
              {triggeredRules.map((sig) => (
                <li
                  key={sig.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d]"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        sig.severity === 'critical' || sig.severity === 'high'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-orange-600 dark:text-orange-400'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                        {sig.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                        {sig.detail}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-orange-600 dark:text-orange-400 tabular-nums shrink-0">
                    +{sig.weight}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {report.urlHeuristic && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200 dark:border-[#24344d] text-xs">
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.protocolLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {report.urlHeuristic.protocol.replace(':', '').toUpperCase()}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.domainHostLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F294A] dark:text-[#eef4fb] break-all">
                {report.urlHeuristic.hostname || extras.unparsedLabel}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.tldLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {report.urlHeuristic.tld ? `.${report.urlHeuristic.tld}` : extras.noneLabel}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.officialDomainLabel}</div>
              <div className="mt-1 font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {report.urlHeuristic.isTrustedDomain
                  ? extras.verifiedOfficialLabel
                  : extras.notOfficialLabel}
              </div>
            </div>
          </div>
        )}

        {report.qrHeuristic?.upiDetails && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200 dark:border-[#24344d] text-xs">
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.payeeNameLabel}</div>
              <div className="mt-1 font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {report.qrHeuristic.upiDetails.payeeName}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.upiAddressLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F294A] dark:text-[#eef4fb] break-all">
                {report.qrHeuristic.upiDetails.payeeVpa}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.requestedDebitLabel}</div>
              <div className="mt-1 font-mono font-bold text-[#0F294A] dark:text-[#eef4fb] tabular-nums">
                {report.qrHeuristic.upiDetails.amount
                  ? `${report.qrHeuristic.upiDetails.currency} ${report.qrHeuristic.upiDetails.amount}`
                  : extras.userEnteredAmountLabel}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#8fa5c2]">{extras.merchantCodeLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {report.qrHeuristic.upiDetails.merchantCode || extras.personalUnregisteredLabel}
              </div>
            </div>
          </div>
        )}

        <p
          data-testid="risk-disclaimer"
          className="pt-3 border-t border-slate-200 dark:border-[#24344d] text-xs font-medium text-slate-600 dark:text-[#b2c4da] leading-relaxed"
        >
          {extras.disclaimerText}
        </p>
      </div>
    </section>
  );
};
