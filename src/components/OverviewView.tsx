import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  Download,
  Globe,
  Languages,
  MessageSquareWarning,
  QrCode,
  Search,
  Trash2,
  Users,
  WifiOff,
} from 'lucide-react';
import { CyberkavachLogo } from './CyberkavachLogo';
import type {
  ActiveModule,
  CommunityScamReport,
  ScanHistoryItem,
  ScanType,
  SupportedLanguage,
} from '../types/cyberkavach';
import type { UiCopy } from '../data/translations';
import {
  getUiText,
  localizeOfflineScamCategory,
  localizeRiskLevel,
  type ExtendedUiBundle,
} from '../data/uiBundle';
import { getTranslationLanguageOption } from '../utils/translationHelpers';
import {
  buildScanHistoryTextReport,
  downloadTextReport,
  getReportFilename,
} from '../utils/reportExport';
import {
  detectQuickCheckTarget,
  filterScanHistory,
} from '../utils/quickCheckHelpers';
import heroShieldImg from '../assets/images/emerald_titanium_shield_1797592069816.webp';

interface OverviewViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  bundle: ExtendedUiBundle;
  scanHistory: ScanHistoryItem[];
  communityReports: CommunityScamReport[];
  totalRedactions: number;
  accountLabel: string;
  localOnlyMode: boolean;
  onToggleLocalOnly: () => void;
  onNavigate: (module: ActiveModule) => void;
  onQuickCheck: (channel: ScanType, input: string) => void;
  onDeleteHistoryItem: (item: ScanHistoryItem) => void;
  onClearLocalHistory: () => void;
}

const QUICK_SAMPLE_VALUES = {
  link: 'http://sbi-kyc-verify-update.xyz/pan-login',
  sms: 'URGENT: Your bank account will be blocked tonight. Update PAN KYC immediately at http://bank-kyc-alert.xyz and confirm OTP 482910.',
  qr: 'upi://pay?pa=cashback.refund@okaxis&pn=Instant%20Refund&am=4999&tn=Receive%20Refund',
} as const;

function riskTextColor(level: string): string {
  if (level === 'Critical' || level === 'High') return 'text-[#DC2626] dark:text-[#EF4444] font-semibold';
  if (level === 'Medium') return 'text-[#B45309] dark:text-[#F59E0B] font-semibold';
  if (level === 'Safe' || level === 'Low') return 'text-[#047857] dark:text-[#10B981] font-semibold';
  return 'text-slate-700 dark:text-[#CBD5E1] font-medium';
}

function riskBarColor(level: string): string {
  if (level === 'Critical' || level === 'High') return 'bg-[#DC2626] dark:bg-[#EF4444]';
  if (level === 'Medium') return 'bg-[#D97706] dark:bg-[#F59E0B]';
  if (level === 'Safe' || level === 'Low') return 'bg-[#047857] dark:bg-[#10B981]';
  return 'bg-slate-400 dark:bg-[#64748B]';
}

function formatScanType(type: string, bundle: ExtendedUiBundle): string {
  if (type === 'message') return bundle.historyTabMessage;
  if (type === 'url') return bundle.historyTabUrl;
  return bundle.historyTabQr;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  language,
  copy,
  bundle,
  scanHistory,
  communityReports,
  totalRedactions,
  accountLabel,
  localOnlyMode,
  onToggleLocalOnly,
  onNavigate,
  onQuickCheck,
  onDeleteHistoryItem,
  onClearLocalHistory,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [exportedRecently, setExportedRecently] = useState(false);
  const exportTimerRef = useRef<number | null>(null);
  const langOption = getTranslationLanguageOption(language);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const [quickInput, setQuickInput] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);

  const [historyFilter, setHistoryFilter] = useState<'all' | ScanType>('all');
  const [historySearch, setHistorySearch] = useState('');

  const quickPreview = useMemo(() => {
    if (!quickInput.trim()) return null;
    return detectQuickCheckTarget(quickInput);
  }, [quickInput]);

  const filteredHistory = useMemo(
    () => filterScanHistory(scanHistory, historyFilter, historySearch),
    [scanHistory, historyFilter, historySearch]
  );

  const quickSamples = useMemo(
    () => [
      { id: 'link', label: bundle.quickSampleLink, value: QUICK_SAMPLE_VALUES.link },
      { id: 'sms', label: bundle.quickSampleSms, value: QUICK_SAMPLE_VALUES.sms },
      { id: 'qr', label: bundle.quickSampleQr, value: QUICK_SAMPLE_VALUES.qr },
    ],
    [bundle.quickSampleLink, bundle.quickSampleSms, bundle.quickSampleQr]
  );

  const quickPreviewLabel = useMemo(() => {
    if (!quickPreview) return '';
    if (quickPreview.channel === 'url') return bundle.historyTabUrl;
    if (quickPreview.channel === 'qr') return bundle.historyTabQr;
    return bundle.historyTabMessage;
  }, [quickPreview, bundle.historyTabUrl, bundle.historyTabQr, bundle.historyTabMessage]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const detected = detectQuickCheckTarget(quickInput);
    if (!detected.valid) {
      setQuickError(bundle.quickCheckEmptyError);
      return;
    }
    setQuickError(null);
    onQuickCheck(detected.channel, detected.normalized);
  };

  const handleExportReport = () => {
    const text = buildScanHistoryTextReport({
      scanHistory,
      totalRedactions,
      accountLabel,
    });
    downloadTextReport(text, getReportFilename());
    setExportedRecently(true);
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
    }
    exportTimerRef.current = window.setTimeout(() => {
      setExportedRecently(false);
      exportTimerRef.current = null;
    }, 2500);
  };

  const highRiskCount = scanHistory.filter(
    (s) => s.riskLevel === 'High' || s.riskLevel === 'Critical'
  ).length;
  const totalReportsCount = communityReports.length;

  const moduleCards: Array<{
    id: ActiveModule;
    num: string;
    title: string;
    desc: string;
    cta: string;
    Icon: React.ElementType;
  }> = [
    {
      id: 'url',
      num: '01',
      title: copy.navUrl,
      desc: bundle.cardUrlDesc,
      cta: bundle.cardUrlCta,
      Icon: Globe,
    },
    {
      id: 'message',
      num: '02',
      title: copy.navMessage,
      desc: bundle.cardMessageDesc,
      cta: bundle.cardMessageCta,
      Icon: MessageSquareWarning,
    },
    {
      id: 'awareness',
      num: '03',
      title: bundle.awarenessNav,
      desc: bundle.cardAwarenessDesc,
      cta: bundle.cardAwarenessCta,
      Icon: BookOpenCheck,
    },
    {
      id: 'community',
      num: '04',
      title: bundle.recentReportsNav,
      desc: bundle.cardReportsDesc,
      cta: bundle.cardReportsCta,
      Icon: Users,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Smart Check Hero & Instant Verification Workbench */}
      <section className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3.5">
            <p className="text-xs font-medium tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
              {copy.tagline} · {langOption.nativeLabel}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-[-0.02em] leading-[1.12] text-balance">
              {copy.heroTitle}
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-[#94A3B8] leading-relaxed max-w-xl">
              {copy.heroSubtitle}
            </p>
          </div>

          {/* Instant Smart Check Command Bar */}
          <div className="space-y-3">
            <form
              onSubmit={handleQuickSubmit}
              aria-label={bundle.quickCheckLabel}
              className="space-y-2"
            >
              <label
                htmlFor="overview-quick-check"
                className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-[#CBD5E1]"
              >
                <span>{bundle.quickCheckLabel}</span>
                {quickPreview?.valid && (
                  <span
                    data-testid="quick-check-detected"
                    className="font-mono text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF]"
                  >
                    {bundle.routeLabel} {quickPreviewLabel}
                  </span>
                )}
              </label>

              <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] focus-within:border-[#0F766E] dark:focus-within:border-[#2DD4BF] focus-within:ring-2 focus-within:ring-[#0F766E]/15 dark:focus-within:ring-[#2DD4BF]/20 transition-all">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-slate-400 dark:text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="overview-quick-check"
                    type="text"
                    value={quickInput}
                    onChange={(e) => {
                      setQuickInput(e.target.value);
                      if (quickError) setQuickError(null);
                    }}
                    placeholder={bundle.quickCheckPlaceholder}
                    className="w-full rounded-lg bg-transparent ps-9 pe-3 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8]/70 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  data-testid="quick-check-submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[40px] text-sm font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors text-center shrink-0"
                >
                  {bundle.checkSafelyBtn}
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>

              {quickError && (
                <p
                  role="alert"
                  data-testid="quick-check-error"
                  className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]"
                >
                  {quickError}
                </p>
              )}
            </form>

            {/* Sample Quick Triggers + Local-Only Mode Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                <span className="text-slate-500 dark:text-[#94A3B8]">{bundle.tryPrefix}</span>
                {quickSamples.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setQuickInput(sample.value);
                      setQuickError(null);
                    }}
                    className="text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] underline decoration-slate-300 dark:decoration-[#2D3F59] underline-offset-4 font-medium transition-colors whitespace-nowrap"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleLocalOnly}
                aria-pressed={localOnlyMode}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors text-center ${
                  localOnlyMode
                    ? 'bg-teal-50 dark:bg-[#2DD4BF]/15 border-teal-400 dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'bg-[#F8FAFC] dark:bg-[#0B111C] border-slate-200 dark:border-[#2D3F59] text-slate-700 dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#162235]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{localOnlyMode ? bundle.localOnlyActiveBtn : bundle.localOnlyModeBtn}</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-[#1E293B] space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-[#94A3B8]">
              <span>{bundle.badgeNoVisit}</span>
              <span aria-hidden="true">·</span>
              <span>{bundle.badgeBilingual}</span>
              <span aria-hidden="true">·</span>
              <span>{bundle.badgeNoPii}</span>
            </div>
            <p className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]" data-testid="hero-disclaimer">
              {bundle.disclaimerText}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#090F14] border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-[#1E293B] relative min-h-[240px] lg:min-h-full">
          {!heroImgFailed ? (
            <>
              <img
                src={heroShieldImg}
                alt={bundle.heroImgAlt}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover object-left"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 dark:bg-gradient-to-t dark:from-[#090F14]/40 dark:via-transparent dark:to-transparent"
              />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#090F14] text-[#F1F5F9]">
              <CyberkavachLogo size={56} className="mb-3" />
              <span className="font-brand text-base font-bold tracking-[0.06em]">CYBERKAVACH</span>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column Telemetry Ledger */}
      <section
        aria-label={getUiText(bundle, 'overviewMetricsAriaLabel')}
        className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200 dark:divide-[#1E293B] overflow-hidden"
      >
        <a
          href="#recent-scan-history"
          className="p-5 sm:p-6 space-y-1.5 hover:bg-slate-50 dark:hover:bg-[#162235] transition-colors block"
        >
          <div className="text-xs text-slate-500 dark:text-[#94A3B8] flex items-center justify-between gap-2">
            <span>{bundle.checksRunLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-[#94A3B8]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            {scanHistory.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
            {scanHistory.length > 0 ? bundle.checksRunSubSaved : bundle.checksRunSubReady}
          </div>
        </a>
        <div className="p-5 sm:p-6 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-[#94A3B8]">{bundle.threatsSpottedLabel}</div>
          <div className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#DC2626] dark:text-[#EF4444]">
            {highRiskCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#94A3B8]">{bundle.threatsSpottedSub}</div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('community')}
          className="p-5 sm:p-6 space-y-1.5 text-start hover:bg-slate-50 dark:hover:bg-[#162235] transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-[#94A3B8] flex items-center justify-between gap-2">
            <span>{bundle.recentReportsNav}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-[#94A3B8]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#0F766E] dark:text-[#2DD4BF]">
            {totalReportsCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#94A3B8]">{bundle.trackedAlertsSub}</div>
        </button>
        <div className="p-5 sm:p-6 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-[#94A3B8]">{bundle.detailsMaskedLabel}</div>
          <div className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#047857] dark:text-[#10B981]">
            {totalRedactions}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
            {totalRedactions > 0 ? bundle.detailsMaskedSubActive : bundle.detailsMaskedSubReady}
          </div>
        </div>
      </section>

      {/* Protection Workbench Quick Launch */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display text-xl font-bold tracking-[-0.015em] text-[#0F172A] dark:text-[#F1F5F9]">
              {copy.toolsHeading}
            </h2>
            <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
              {copy.toolsSubheading}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline text-end"
          >
            {bundle.howToUseWebsiteBtn}
            <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {moduleCards.map(({ id, num, title, desc, cta, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="text-start p-5 bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] rounded-2xl transition-colors flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B111C] border border-slate-200 dark:border-[#2D3F59] flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF] group-hover:bg-[#0F766E] group-hover:text-white dark:group-hover:bg-[#2DD4BF] dark:group-hover:text-[#042F2E] transition-colors">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                    {num}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] inline-flex items-center gap-1">
                {cta}
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 shrink-0"
                  aria-hidden="true"
                />
              </span>
            </button>
          ))}
        </div>

        {/* QR Safety & Multilingual Translator Strips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <QrCode className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  {copy.navQr}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {bundle.cardQrDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('qr')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-xl transition-colors text-center shrink-0"
            >
              {bundle.cardQrCta}
              <ArrowRight className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <Languages className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  {copy.navTranslate}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {bundle.cardTranslateDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('translate')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-xl transition-colors text-center shrink-0"
            >
              {copy.translateBtn}
              <ArrowRight className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent Scan History Ledger */}
      <section
        id="recent-scan-history"
        className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#1E293B] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold tracking-[-0.01em] text-[#0F172A] dark:text-[#F1F5F9]">
                {copy.recentHistoryHeading}
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {copy.recentHistorySubtitle}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={scanHistory.length === 0}
                onClick={handleExportReport}
                aria-label={getUiText(bundle, 'exportReportAriaLabel')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors text-center"
              >
                {exportedRecently ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                    {bundle.reportDownloadedBtn}
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                    {copy.exportReportBtn}
                  </>
                )}
              </button>
              {scanHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearLocalHistory}
                  data-testid="clear-scan-history-btn"
                  className="text-xs font-medium text-slate-600 dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#EF4444] transition-colors whitespace-nowrap shrink-0"
                >
                  {scanHistory.some((item) => item.source === 'cloud')
                    ? bundle.clearAllHistoryBtn
                    : bundle.clearLocalHistoryBtn}
                </button>
              )}
            </div>
          </div>

          {scanHistory.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 max-w-xs">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 dark:text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  aria-label={bundle.historySearchPlaceholder}
                  placeholder={bundle.historySearchPlaceholder}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#2D3F59] bg-white dark:bg-[#0B111C] ps-8 pe-3 py-1.5 text-xs text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8]/70 focus:border-[#0F766E] dark:focus:border-[#2DD4BF] focus:outline-none"
                />
              </div>

              <div
                role="tablist"
                aria-label={getUiText(bundle, 'filterHistoryAriaLabel')}
                className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B111C] border border-slate-200 dark:border-[#1E293B] rounded-lg self-start"
              >
                {(
                  [
                    { id: 'all', label: bundle.historyTabAll },
                    { id: 'message', label: bundle.historyTabMessage },
                    { id: 'url', label: bundle.historyTabUrl },
                    { id: 'qr', label: bundle.historyTabQr },
                  ] as const
                ).map((tab) => {
                  const active = historyFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHistoryFilter(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#0F172A] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] font-semibold'
                          : 'text-slate-600 dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {scanHistory.length === 0 ? (
          <div className="p-7 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-start">
              <div className="space-y-1">
                <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                  01
                </span>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {bundle.onboarding01Title}
                </p>
                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {bundle.onboarding01Desc}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                  02
                </span>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {bundle.onboarding02Title}
                </p>
                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {bundle.onboarding02Desc}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                  03
                </span>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {bundle.onboarding03Title}
                </p>
                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {bundle.onboarding03Desc}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                {bundle.onboardingTryPrompt}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-testid="try-live-demo-scan-btn"
                  onClick={() =>
                    onQuickCheck('url', 'http://sbi-kyc-verify-update.xyz/pan-login')
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[38px] text-xs font-medium text-white dark:text-[#042F2E] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors text-center"
                >
                  {bundle.tryExampleBtn}
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('message')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
                >
                  {bundle.openModulePrefix} {copy.navMessage}
                </button>
              </div>
            </div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              {bundle.noMatchingHistory}
            </p>
            <button
              type="button"
              onClick={() => {
                setHistoryFilter('all');
                setHistorySearch('');
              }}
              className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
            >
              {bundle.resetFiltersBtn}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B111C] text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
                  <th className="py-2.5 px-6">{bundle.historyColChannel}</th>
                  <th className="py-2.5 px-4">{bundle.historyColContent}</th>
                  <th className="py-2.5 px-4">{bundle.historyColClassification}</th>
                  <th className="py-2.5 px-4 text-end">{bundle.historyColScore}</th>
                  <th className="py-2.5 px-6 text-end">{bundle.historyColAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E293B] text-sm">
                {filteredHistory.slice(0, 10).map((item) => {
                  const filledSegs =
                    item.riskScore >= 80
                      ? 5
                      : item.riskScore >= 60
                        ? 4
                        : item.riskScore >= 35
                          ? 3
                          : item.riskScore >= 15
                            ? 2
                            : 1;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-[#162235]/70 transition-colors">
                      <td className="py-3 px-6 whitespace-nowrap text-xs font-medium text-slate-700 dark:text-[#CBD5E1]">
                        {formatScanType(item.scanType, bundle)}
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <div className="truncate text-[#0F172A] dark:text-[#F1F5F9] font-mono text-xs">
                          {item.previewSnippet}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-[#94A3B8]">
                        {localizeOfflineScamCategory(item.scamType, bundle, item.riskScore)}
                      </td>
                      <td className="py-3 px-4 text-end whitespace-nowrap font-mono tabular-nums text-xs">
                        <div className="inline-flex items-center justify-end gap-2.5">
                          <div
                            aria-hidden="true"
                            className="hidden sm:grid grid-cols-5 gap-0.5 w-14"
                          >
                            {[1, 2, 3, 4, 5].map((seg) => (
                              <span
                                key={seg}
                                className={`h-1.5 rounded-[1px] ${
                                  seg <= filledSegs
                                    ? riskBarColor(item.riskLevel)
                                    : 'bg-slate-200 dark:bg-[#0B111C]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className={riskTextColor(item.riskLevel)}>
                            {item.riskScore}/100 · {localizeRiskLevel(item.riskLevel, bundle)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-6 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteHistoryItem(item)}
                          aria-label={getUiText(bundle, 'deleteScanAriaLabel', {
                            scamType: localizeOfflineScamCategory(item.scamType, bundle, item.riskScore),
                          })}
                          className="p-1.5 text-slate-400 dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
