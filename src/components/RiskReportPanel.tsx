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
  clampGaugeScore,
  computeGaugeBarScale,
  getGaugePulseTone,
  interpolateGaugeScore,
  resolveGaugeAnimationDuration,
} from '../utils/gaugeAnimation';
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
  isAiAuthRequired,
  shouldDeferUnauthAiCall,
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
      textColor: 'text-[#DC2626] dark:text-[#EF4444]',
      bgTint: 'bg-rose-50/85 dark:bg-[#1B1118]',
      borderTint: 'border-rose-200 dark:border-[#EF4444]/35',
      barColor: 'bg-[#DC2626] dark:bg-[#EF4444]',
      badgeBg: 'bg-[#DC2626] text-white dark:bg-[#EF4444] dark:text-[#070B12]',
      pulseRingClass: 'border-[#DC2626]/85 dark:border-[#EF4444]/90',
      pulseWashClass: 'bg-[#DC2626] dark:bg-[#EF4444]',
      Icon: ShieldAlert,
    };
  }
  if (status === 'Suspicious') {
    return {
      textColor: 'text-[#B45309] dark:text-[#F59E0B]',
      bgTint: 'bg-amber-50/85 dark:bg-[#1A1811]',
      borderTint: 'border-amber-200 dark:border-[#F59E0B]/35',
      barColor: 'bg-[#D97706] dark:bg-[#F59E0B]',
      badgeBg: 'bg-[#D97706] text-white dark:bg-[#F59E0B] dark:text-[#070B12]',
      pulseRingClass: 'border-[#D97706]/85 dark:border-[#F59E0B]/90',
      pulseWashClass: 'bg-[#D97706] dark:bg-[#F59E0B]',
      Icon: AlertTriangle,
    };
  }
  return {
    textColor: 'text-[#047857] dark:text-[#10B981]',
    bgTint: 'bg-emerald-50/80 dark:bg-[#0D1E1B]',
    borderTint: 'border-emerald-200 dark:border-[#10B981]/35',
    barColor: 'bg-[#047857] dark:bg-[#10B981]',
    badgeBg: 'bg-[#047857] text-white dark:bg-[#10B981] dark:text-[#070B12]',
    pulseRingClass: 'border-[#047857]/85 dark:border-[#10B981]/90',
    pulseWashClass: 'bg-[#047857] dark:bg-[#10B981]',
    Icon: ShieldCheck,
  };
}

function getSeverityTextClass(severity: string | undefined): string {
  const s = (severity ?? 'medium').toLowerCase();
  if (s === 'critical' || s === 'high') return 'text-[#DC2626] dark:text-[#EF4444] font-semibold';
  if (s === 'medium') return 'text-[#B45309] dark:text-[#F59E0B] font-semibold';
  if (s === 'low') return 'text-slate-700 dark:text-[#CBD5E1] font-medium';
  return 'text-[#047857] dark:text-[#10B981] font-medium';
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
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
  const [displayedScore, setDisplayedScore] = useState<number>(() =>
    prefersReducedMotion() ? clampGaugeScore(report.riskScore) : 0
  );
  const [isCountingUp, setIsCountingUp] = useState(false);
  const [pulseCycle, setPulseCycle] = useState(0);
  const [isPulsing, setIsPulsing] = useState(false);
  const speechSupported = isSpeechSynthesisSupported();
  const authCtx = useOptionalAuth();
  const [aiAuthRequired, setAiAuthRequired] = useState(false);
  const translateReqIdRef = useRef(0);
  const inFlightTranslateKeyRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const displayedScoreRef = useRef<number>(
    prefersReducedMotion() ? clampGaugeScore(report.riskScore) : 0
  );
  const animRafRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const prevAnimMetaRef = useRef<{
    scanKey: string;
    analyzedAt: string;
    riskScore: number;
    enhancing: boolean;
  } | null>(null);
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
      if (animRafRef.current !== null) {
        window.cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = null;
      }
      stopSpeech();
    };
  }, []);

  // Animate the risk score gauge count-up and trigger a color pulse when a new report finishes loading
  useEffect(() => {
    const scanKey = `${report.scanType}:${report.redaction.redactedText}`;
    const targetScore = clampGaugeScore(report.riskScore);
    const prev = prevAnimMetaRef.current;

    const isNewScan = !prev || prev.scanKey !== scanKey;
    const finishedEnhancing = Boolean(
      prev && prev.scanKey === scanKey && prev.enhancing && !isEnhancingWithAi
    );
    const isNewCompletedSnapshot = Boolean(
      prev &&
        prev.scanKey === scanKey &&
        !prev.enhancing &&
        !isEnhancingWithAi &&
        (prev.analyzedAt !== report.analyzedAt || prev.riskScore !== targetScore)
    );

    prevAnimMetaRef.current = {
      scanKey,
      analyzedAt: report.analyzedAt,
      riskScore: targetScore,
      enhancing: isEnhancingWithAi,
    };

    if (!isNewScan && !finishedEnhancing && !isNewCompletedSnapshot) {
      return;
    }

    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }

    if (prefersReducedMotion()) {
      displayedScoreRef.current = targetScore;
      setDisplayedScore(targetScore);
      setIsCountingUp(false);
      setIsPulsing(false);
      return;
    }

    const triggerPulse = () => {
      if (!mountedRef.current) return;
      setPulseCycle((c) => c + 1);
      setIsPulsing(true);
      pulseTimerRef.current = window.setTimeout(() => {
        pulseTimerRef.current = null;
        if (mountedRef.current) {
          setIsPulsing(false);
        }
      }, 920);
    };

    const startScore = isNewScan || isNewCompletedSnapshot ? 0 : displayedScoreRef.current;
    const shouldPulseOnComplete =
      !isEnhancingWithAi && (isNewScan || finishedEnhancing || isNewCompletedSnapshot);
    const duration = resolveGaugeAnimationDuration(startScore, targetScore);

    if (duration === 0) {
      displayedScoreRef.current = targetScore;
      setDisplayedScore(targetScore);
      setIsCountingUp(false);
      if (shouldPulseOnComplete) {
        triggerPulse();
      } else {
        setIsPulsing(false);
      }
      return;
    }

    setIsPulsing(false);
    setIsCountingUp(true);
    displayedScoreRef.current = startScore;
    setDisplayedScore(startScore);

    let startTime: number | null = null;
    const tick = (now: number) => {
      if (!mountedRef.current) return;
      if (startTime === null) {
        startTime = now;
      }
      const progress = Math.min(1, (now - startTime) / duration);
      const nextScore = interpolateGaugeScore(startScore, targetScore, progress);
      if (nextScore !== displayedScoreRef.current) {
        displayedScoreRef.current = nextScore;
        setDisplayedScore(nextScore);
      }
      if (progress < 1) {
        animRafRef.current = window.requestAnimationFrame(tick);
      } else {
        animRafRef.current = null;
        displayedScoreRef.current = targetScore;
        setDisplayedScore(targetScore);
        setIsCountingUp(false);
        if (shouldPulseOnComplete) {
          triggerPulse();
        }
      }
    };

    animRafRef.current = window.requestAnimationFrame(tick);
  }, [report.scanType, report.redaction.redactedText, report.analyzedAt, report.riskScore, isEnhancingWithAi]);

  useEffect(() => {
    const scanKey = `${report.scanType}:${report.redaction.redactedText}`;
    if (prevScanKeyRef.current !== scanKey) {
      prevScanKeyRef.current = scanKey;
      stopSpeech();
      setCopiedSummary(false);
      setTargetLang(
        uiLanguage && uiLanguage !== report.language
          ? uiLanguage
          : report.language === 'en'
            ? 'ta'
            : 'en'
      );
    }
    translateReqIdRef.current += 1;
    setIsTranslating(false);
    setTranslatedReport(null);
    setTranslatedLang(null);
    setTranslatedLabel(null);
    setTranslatedDir('ltr');
    setTranslateError(null);
  }, [report, uiLanguage]);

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
          localOnly: localOnlyMode,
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

  useEffect(() => {
    let active = true;
    void isAiAuthRequired().then((required) => {
      if (active) setAiAuthRequired(required);
    });
    return () => {
      active = false;
    };
  }, []);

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
    if (translatedLang === uiLanguage && translatedReport) return;

    let active = true;
    void shouldDeferUnauthAiCall().then((shouldDefer) => {
      if (!active || shouldDefer) return;
      void performTranslate(uiLanguage);
    });

    return () => {
      active = false;
    };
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
  const displayedGauge = getThreeTierGaugeBand(displayedScore);
  const displayedVisuals = getGaugeVisuals(displayedGauge.status);
  const gaugePulseTone = getGaugePulseTone(gauge.status);
  const gaugeBarScale = computeGaugeBarScale(displayedScore);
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
      className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl animate-fade-in"
    >
      {/* Non-blocking Optimistic AI Refinement Strip */}
      {(isEnhancingWithAi || isTranslating) && (
        <div
          aria-live="polite"
          data-testid={isEnhancingWithAi ? 'ai-enhancing-indicator' : 'report-translating-indicator'}
          className="rounded-t-2xl overflow-hidden bg-slate-100 dark:bg-[#0B111C] border-b border-slate-200 dark:border-[#1E293B]"
        >
          <div className="h-1 w-full bg-slate-200 dark:bg-[#162235] overflow-hidden">
            <div className="h-full w-1/3 bg-[#0F766E] dark:bg-[#2DD4BF] optimistic-bar" />
          </div>
          <div className="px-6 py-2.5 flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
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
              <span className="text-[#0F172A] dark:text-[#F1F5F9] font-semibold">
                {activeReport.scamType}
              </span>
              {activeReport.analysisMode === 'local_only' && (
                <span className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                  · {extras.localOnlyRulesBadge}
                </span>
              )}
            </div>

            <h3
              data-testid="report-verdict-headline"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight text-balance"
            >
              {activeReport.verdictHeadline}
            </h3>
            <p className="text-sm sm:text-[15px] text-slate-700 dark:text-[#CBD5E1] leading-relaxed">
              {activeReport.summary}
            </p>
          </div>

          {/* 3-Tier Risk Gauge Meter (#10B981 · #F59E0B · #EF4444) */}
          <div
            data-testid="risk-score-gauge"
            data-animating={isCountingUp ? 'true' : 'false'}
            data-pulsing={isPulsing ? 'true' : 'false'}
            data-pulse-tone={gaugePulseTone}
            className="relative flex flex-col gap-2.5 lg:w-[376px] shrink-0 bg-white dark:bg-[#0B111C] border border-slate-200 dark:border-[#1E293B] rounded-xl p-4"
          >
            {isPulsing && (
              <>
                <span
                  key={`ring-${pulseCycle}`}
                  aria-hidden="true"
                  className={`no-print print:hidden pointer-events-none absolute -inset-px rounded-xl border-2 animate-gauge-pulse-ring ${visuals.pulseRingClass}`}
                />
                <span
                  key={`wash-${pulseCycle}`}
                  aria-hidden="true"
                  className={`no-print print:hidden pointer-events-none absolute inset-0 rounded-xl animate-gauge-pulse-wash ${visuals.pulseWashClass}`}
                />
              </>
            )}

            <div className="relative flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
                {reportCopy.riskScoreLabel}
              </span>
              <span
                key={isPulsing ? `score-${pulseCycle}` : 'score-idle'}
                data-testid="risk-score-value"
                className={`text-2xl font-bold font-mono tabular-nums transition-colors duration-200 ${displayedVisuals.textColor} ${isPulsing ? 'animate-gauge-score-pop' : ''}`}
              >
                {displayedScore}
                <span className="text-sm font-normal text-slate-500 dark:text-[#94A3B8]">/100</span>
              </span>
            </div>

            {/* 3-Zone Color Gauge Track */}
            <div
              className="relative space-y-1.5"
              role="progressbar"
              aria-valuenow={activeReport.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${reportCopy.riskScoreLabel} ${activeReport.riskScore}/100 (${gaugeStatusLabel})`}
            >
              <div className="relative h-2.5 w-full rounded-md bg-slate-200 dark:bg-[#162235] overflow-hidden">
                <div
                  className={`h-full w-full rounded-md origin-left rtl:origin-right transition-colors duration-200 ${displayedVisuals.barColor}`}
                  style={{ transform: `scaleX(${gaugeBarScale})` }}
                />
                {isPulsing && (
                  <span
                    key={`sheen-${pulseCycle}`}
                    aria-hidden="true"
                    className="no-print print:hidden pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent animate-gauge-bar-sheen"
                  />
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] leading-tight font-medium">
                {(
                  [
                    { text: extras.gaugeBandSafe, cls: 'text-[#047857] dark:text-[#10B981] text-start' },
                    { text: extras.gaugeBandSuspicious, cls: 'text-[#B45309] dark:text-[#F59E0B] text-center' },
                    { text: extras.gaugeBandDangerous, cls: 'text-[#DC2626] dark:text-[#EF4444] text-end' },
                  ] as const
                ).map(({ text, cls }) => {
                  const match = /^(.+?)\s+([0-9][0-9–—\-+]*)$/.exec(text.trim());
                  return (
                    <span key={cls} className={cls}>
                      {match ? (
                        <>
                          <span className="block">{match[1]}</span>
                          <span className="block tabular-nums opacity-85">{match[2]}</span>
                        </>
                      ) : (
                        text
                      )}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1.5 border-t border-slate-100 dark:border-[#1E293B] text-[11px] text-slate-600 dark:text-[#94A3B8] font-mono tabular-nums">
              <span>{extras.rulesLabel}: {activeReport.heuristicScore}</span>
              {typeof activeReport.aiRiskScore === 'number' && (
                <span>{extras.aiLabel}: {activeReport.aiRiskScore}</span>
              )}
              <span>{extras.confidenceLabel}: {localizeConfidence(activeReport.confidence, extras)}</span>
            </div>
          </div>
        </div>

        {/* Share, Listen, Print & Report Translation Bar */}
        <div className="no-print mt-4 pt-3.5 border-t border-slate-200/80 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-[#CBD5E1]">
            <button
              type="button"
              data-testid="copy-risk-summary-btn"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-50 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981] shrink-0" aria-hidden="true" />
                  <span>{extras.copiedSummaryBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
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
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors text-center ${
                  isSpeaking
                    ? 'bg-teal-50 dark:bg-[#2DD4BF]/15 border-teal-400 dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0B111C] border-slate-300 dark:border-[#2D3F59] hover:bg-slate-50 dark:hover:bg-[#162235]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                    <span>{extras.stopAudioBtn}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
                    <span>{extras.listenBtn}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              data-testid="print-risk-report-btn"
              onClick={handlePrintReport}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-50 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-[#94A3B8] shrink-0" aria-hidden="true" />
              <span>{extras.printBtn}</span>
            </button>

            {translatedLabel && (
              <span data-testid="report-translated-status" className="text-xs text-slate-700 dark:text-[#CBD5E1]">
                {extras.translatedToPrefix}{' '}
                <strong className="text-[#0F172A] dark:text-[#F1F5F9]">{translatedLabel}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#94A3B8] me-0.5">
              <Languages className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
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
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] disabled:opacity-55 rounded-lg transition-colors text-center"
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
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 dark:text-[#F1F5F9] bg-white dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-50 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
              >
                <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{extras.originalBtn}</span>
              </button>
            )}
          </div>
        </div>

        {translateError && translateError !== activeReport.aiNotice && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
            {translateError}
          </p>
        )}

        {/* Privacy Redaction Confirmation */}
        {activeReport.redaction.redactionCount > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[#1E293B] flex items-center gap-2 text-xs text-slate-700 dark:text-[#CBD5E1]">
            <Lock className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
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
            className="mt-4 pt-3 border-t border-amber-200 dark:border-[#F59E0B]/35 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-[#FDE68A]"
          >
            <span>{activeReport.aiNotice}</span>
            <div className="flex flex-wrap items-center gap-2">
              {authCtx &&
                !authCtx.user &&
                (report.aiNotice?.toLowerCase().includes('sign-in') || aiAuthRequired) && (
                  <button
                    type="button"
                    onClick={() => authCtx.openSignInModal('signin')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[34px] font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] rounded-lg hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] transition-colors text-center"
                  >
                    <span>{extras.signInBtnShort}</span>
                  </button>
                )}
              {onRetryAi && (
                <button
                  type="button"
                  onClick={onRetryAi}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[34px] font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] rounded-lg hover:bg-slate-50 dark:hover:bg-[#162235] transition-colors text-center"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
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
        className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-slate-200 dark:divide-[#1E293B]"
      >
        {/* Left: Why this is risky */}
        <div className="lg:col-span-7 p-6 space-y-4">
          <h4 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            {extras.whyRiskyHeading}
          </h4>
          {activeReport.redFlags.length === 0 ? (
            <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#CBD5E1]">
              <CheckCircle2 className="w-4 h-4 text-[#047857] dark:text-[#10B981] mt-0.5 shrink-0" aria-hidden="true" />
              <p>{extras.noRedFlagsSafe}</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-[#1E293B]">
              {activeReport.redFlags.map((flag, idx) => (
                <li key={`${flag.title}-${idx}`} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {flag.title}
                    </span>
                    <span className={`text-xs capitalize shrink-0 ${getSeverityTextClass(flag.severity)}`}>
                      {localizeSeverity(flag.severity, extras)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                    {flag.explanation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: What to do next + Instant Report Button */}
        <div className="lg:col-span-5 p-6 space-y-5 bg-[#F8FAFC] dark:bg-[#0B111C]">
          <h4 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            {extras.whatToDoHeading}
          </h4>
          <ol className="space-y-3">
            {activeReport.recommendedActions.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-[#CBD5E1] leading-relaxed">
                <span className="font-mono text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] flex items-start gap-2.5 text-xs text-slate-700 dark:text-[#CBD5E1]">
            <PhoneCall className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 shrink-0" aria-hidden="true" />
            <span>{extras.helplineNote}</span>
          </div>

          {handleReportClick && (
            <div className="no-print pt-3 border-t border-slate-200 dark:border-[#1E293B]">
              <button
                type="button"
                data-testid="report-this-scam-btn"
                disabled={isReported}
                onClick={handleReportClick}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium rounded-xl transition-colors text-center ${
                  isReported
                    ? 'bg-emerald-50 dark:bg-[#10B981]/15 border border-emerald-300 dark:border-[#10B981]/50 text-[#047857] dark:text-[#10B981] cursor-default'
                    : 'bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] text-white dark:text-[#042F2E]'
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
        className="border-t border-slate-200 dark:border-[#1E293B] p-6 rounded-b-2xl bg-[#F8FAFC] dark:bg-[#0B111C] space-y-5"
      >
        <div className="space-y-3" data-testid="rule-checklist-section">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {extras.ruleChecklistHeading}
          </h4>

          {triggeredRules.length === 0 ? (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50/75 dark:bg-[#10B981]/10 border border-emerald-200 dark:border-[#10B981]/35 text-xs sm:text-sm text-[#047857] dark:text-[#10B981]">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{extras.noTriggeredRules}</span>
            </div>
          ) : (
            <ul className="space-y-2" data-testid="triggered-rules-checklist">
              {triggeredRules.map((sig) => (
                <li
                  key={sig.id}
                  className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B]"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        sig.severity === 'critical' || sig.severity === 'high'
                          ? 'text-[#DC2626] dark:text-[#EF4444]'
                          : 'text-[#D97706] dark:text-[#F59E0B]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {sig.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                        {sig.detail}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums shrink-0">
                    +{sig.weight}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {report.urlHeuristic && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-200 dark:border-[#1E293B] text-xs">
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.protocolLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {report.urlHeuristic.protocol.replace(':', '').toUpperCase()}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.domainHostLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] break-all">
                {report.urlHeuristic.hostname || extras.unparsedLabel}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.tldLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {report.urlHeuristic.tld ? `.${report.urlHeuristic.tld}` : extras.noneLabel}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.officialDomainLabel}</div>
              <div className="mt-1 font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {report.urlHeuristic.isTrustedDomain
                  ? extras.verifiedOfficialLabel
                  : extras.notOfficialLabel}
              </div>
            </div>
          </div>
        )}

        {report.qrHeuristic?.upiDetails && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-200 dark:border-[#1E293B] text-xs">
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.payeeNameLabel}</div>
              <div className="mt-1 font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {report.qrHeuristic.upiDetails.payeeName}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.upiAddressLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] break-all">
                {report.qrHeuristic.upiDetails.payeeVpa}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.requestedDebitLabel}</div>
              <div className="mt-1 font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                {report.qrHeuristic.upiDetails.amount
                  ? `${report.qrHeuristic.upiDetails.currency} ${report.qrHeuristic.upiDetails.amount}`
                  : extras.userEnteredAmountLabel}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-[#94A3B8]">{extras.merchantCodeLabel}</div>
              <div className="mt-1 font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {report.qrHeuristic.upiDetails.merchantCode || extras.personalUnregisteredLabel}
              </div>
            </div>
          </div>
        )}

        <p
          data-testid="risk-disclaimer"
          className="pt-3 border-t border-slate-200 dark:border-[#1E293B] text-xs font-medium text-slate-600 dark:text-[#94A3B8] leading-relaxed"
        >
          {extras.disclaimerText}
        </p>
      </div>
    </section>
  );
};
