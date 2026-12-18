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
import heroSaffronShieldImg from '../assets/images/cyberkavach_hero_shield_1797447611283.jpg';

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
  if (level === 'Critical' || level === 'High') return 'text-red-700 dark:text-red-300 font-semibold';
  if (level === 'Medium') return 'text-amber-700 dark:text-amber-300 font-semibold';
  if (level === 'Safe') return 'text-emerald-700 dark:text-emerald-400 font-semibold';
  return 'text-slate-700 dark:text-[#c7d6e8] font-medium';
}

function riskBarColor(level: string): string {
  if (level === 'Critical' || level === 'High') return 'bg-red-600 dark:bg-red-400';
  if (level === 'Medium') return 'bg-amber-500 dark:bg-amber-400';
  if (level === 'Safe') return 'bg-emerald-600 dark:bg-emerald-400';
  return 'bg-slate-400 dark:bg-slate-500';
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
    <div className="space-y-8">
      {/* Editorial 2-Column Hero Split with Instant Smart Check */}
      <section className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl shadow-[0_1px_3px_rgba(15,41,74,0.05)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3.5">
            <p className="text-xs font-bold tracking-wide text-orange-600 dark:text-orange-400">
              {copy.tagline} · {langOption.nativeLabel}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.3rem] font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-[-0.03em] leading-[1.14] text-balance">
              {copy.heroTitle}
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#b2c4da] leading-relaxed max-w-xl">
              {copy.heroSubtitle}
            </p>
          </div>

          {/* Instant Smart Quick-Check Bar */}
          <div className="space-y-3">
            <form
              onSubmit={handleQuickSubmit}
              aria-label={bundle.quickCheckLabel}
              className="space-y-2"
            >
              <label
                htmlFor="overview-quick-check"
                className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-[#c7d6e8]"
              >
                <span>{bundle.quickCheckLabel}</span>
                {quickPreview?.valid && (
                  <span
                    data-testid="quick-check-detected"
                    className="font-mono text-[11px] font-semibold text-orange-600 dark:text-orange-400"
                  >
                    {bundle.routeLabel} {quickPreviewLabel}
                  </span>
                )}
              </label>

              <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-xl bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-300 dark:border-[#2d405e] focus-within:border-[#0F294A] dark:focus-within:border-[#38BDF8] focus-within:ring-2 focus-within:ring-[#0F294A]/15 dark:focus-within:ring-[#38BDF8]/20 transition-all">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-slate-400 dark:text-[#7f94b0] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                    className="w-full rounded-lg bg-transparent ps-9 pe-3 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  data-testid="quick-check-submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-lg transition-colors text-center shrink-0"
                >
                  {bundle.checkSafelyBtn}
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>

              {quickError && (
                <p
                  role="alert"
                  data-testid="quick-check-error"
                  className="text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {quickError}
                </p>
              )}
            </form>

            {/* Sample Quick Triggers + Offline Mode Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                <span className="text-slate-500 dark:text-[#8fa5c2]">{bundle.tryPrefix}</span>
                {quickSamples.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setQuickInput(sample.value);
                      setQuickError(null);
                    }}
                    className="text-[#0F294A] dark:text-[#c7d6e8] hover:text-orange-600 dark:hover:text-orange-400 underline decoration-slate-300 dark:decoration-[#334866] underline-offset-4 font-medium transition-colors whitespace-nowrap"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleLocalOnly}
                aria-pressed={localOnlyMode}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors text-center ${
                  localOnlyMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700/70 text-orange-800 dark:text-orange-300'
                    : 'bg-white dark:bg-[#162236] border-slate-200 dark:border-[#2d405e] text-slate-600 dark:text-[#c7d6e8] hover:bg-slate-50 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{localOnlyMode ? bundle.localOnlyActiveBtn : bundle.localOnlyModeBtn}</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-[#1e2c42] space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-[#96abc6]">
              <span>{bundle.badgeNoVisit}</span>
              <span>{bundle.badgeBilingual}</span>
              <span>{bundle.badgeNoPii}</span>
            </div>
            <p className="text-xs font-semibold text-[#0F294A] dark:text-[#eef4fb]" data-testid="hero-disclaimer">
              {bundle.disclaimerText}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#071324] border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-[#24344d] relative min-h-[240px] lg:min-h-full">
          {!heroImgFailed ? (
            <>
              <img
                src={heroSaffronShieldImg}
                alt={bundle.heroImgAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover object-left"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 dark:bg-gradient-to-t dark:from-[#09111e]/55 dark:via-transparent dark:to-[#09111e]/15"
              />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0F294A] to-[#1a3b68] text-white">
              <CyberkavachLogo size={56} className="mb-3" />
              <span className="font-display text-sm font-semibold">CyberKavach</span>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column Operational Ledger */}
      <section
        aria-label={getUiText(bundle, 'overviewMetricsAriaLabel')}
        className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl shadow-[0_1px_2px_rgba(15,41,74,0.04)] divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200 dark:divide-[#24344d] overflow-hidden"
      >
        <a
          href="#recent-scan-history"
          className="p-5 sm:p-6 space-y-1.5 hover:bg-slate-50/80 dark:hover:bg-[#162236]/70 transition-colors block"
        >
          <div className="text-xs text-slate-500 dark:text-[#96abc6] flex items-center justify-between gap-2">
            <span>{bundle.checksRunLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-[#7f94b0]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F294A] dark:text-[#eef4fb]">
            {scanHistory.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#8fa5c2]">
            {scanHistory.length > 0 ? bundle.checksRunSubSaved : bundle.checksRunSubReady}
          </div>
        </a>
        <div className="p-5 sm:p-6 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-[#96abc6]">{bundle.threatsSpottedLabel}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-red-700 dark:text-red-300">
            {highRiskCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#8fa5c2]">{bundle.threatsSpottedSub}</div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('community')}
          className="p-5 sm:p-6 space-y-1.5 text-start hover:bg-slate-50/80 dark:hover:bg-[#162236]/70 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-[#96abc6] flex items-center justify-between gap-2">
            <span>{bundle.recentReportsNav}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-[#7f94b0]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-orange-600 dark:text-orange-400">
            {totalReportsCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#8fa5c2]">{bundle.trackedAlertsSub}</div>
        </button>
        <div className="p-5 sm:p-6 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-[#96abc6]">{bundle.detailsMaskedLabel}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F294A] dark:text-[#38BDF8]">
            {totalRedactions}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#8fa5c2]">
            {totalRedactions > 0 ? bundle.detailsMaskedSubActive : bundle.detailsMaskedSubReady}
          </div>
        </div>
      </section>

      {/* Protection Workbench Quick Launch */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-[#eef4fb]">
              {copy.toolsHeading}
            </h2>
            <span className="text-xs text-slate-500 dark:text-[#96abc6]">
              {copy.toolsSubheading}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline text-end"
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
              className="text-start p-5 bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] hover:border-[#0F294A] dark:hover:border-[#38BDF8] rounded-2xl shadow-[0_1px_2px_rgba(15,41,74,0.04)] hover:shadow-md transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-[#162236] border border-blue-200/80 dark:border-[#2d405e] flex items-center justify-center text-[#0F294A] dark:text-[#38BDF8] group-hover:bg-[#0F294A] group-hover:text-white dark:group-hover:bg-[#38BDF8] dark:group-hover:text-[#071526] transition-colors">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-orange-600 dark:text-orange-400 tabular-nums">
                    {num}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb] group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0F294A] dark:text-[#38BDF8] inline-flex items-center gap-1">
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
          <div className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <QrCode className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
                  {copy.navQr}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                  {bundle.cardQrDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('qr')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb] bg-[#f8fafc] dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-100 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center shrink-0"
            >
              {bundle.cardQrCta}
              <ArrowRight className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <Languages className="w-5 h-5 text-[#0F294A] dark:text-[#38BDF8] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
                  {copy.navTranslate}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                  {bundle.cardTranslateDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('translate')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb] bg-[#f8fafc] dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-100 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center shrink-0"
            >
              {copy.translateBtn}
              <ArrowRight className="w-4 h-4 text-[#0F294A] dark:text-[#38BDF8] shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent Scan History Table */}
      <section
        id="recent-scan-history"
        className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#24344d] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
                {copy.recentHistoryHeading}
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#96abc6]">
                {copy.recentHistorySubtitle}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={scanHistory.length === 0}
                onClick={handleExportReport}
                aria-label={getUiText(bundle, 'exportReportAriaLabel')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors text-center"
              >
                {exportedRecently ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    {bundle.reportDownloadedBtn}
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                    {copy.exportReportBtn}
                  </>
                )}
              </button>
              {scanHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearLocalHistory}
                  data-testid="clear-scan-history-btn"
                  className="text-xs font-medium text-slate-600 dark:text-[#96abc6] hover:text-red-700 dark:hover:text-red-300 transition-colors whitespace-nowrap shrink-0"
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
                  className="w-3.5 h-3.5 text-slate-400 dark:text-[#7f94b0] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  aria-label={bundle.historySearchPlaceholder}
                  placeholder={bundle.historySearchPlaceholder}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] ps-8 pe-3 py-1.5 text-xs text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div
                role="tablist"
                aria-label={getUiText(bundle, 'filterHistoryAriaLabel')}
                className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0b1320] rounded-lg self-start"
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
                          ? 'bg-[#0F294A] dark:bg-[#38BDF8] text-white dark:text-[#071526]'
                          : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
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
                <span className="font-mono text-[11px] font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                  01
                </span>
                <p className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                  {bundle.onboarding01Title}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#96abc6] leading-relaxed">
                  {bundle.onboarding01Desc}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[11px] font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                  02
                </span>
                <p className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                  {bundle.onboarding02Title}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#96abc6] leading-relaxed">
                  {bundle.onboarding02Desc}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[11px] font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                  03
                </span>
                <p className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                  {bundle.onboarding03Title}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#96abc6] leading-relaxed">
                  {bundle.onboarding03Desc}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-[#1e2c42] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-[#96abc6]">
                {bundle.onboardingTryPrompt}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-testid="try-live-demo-scan-btn"
                  onClick={() =>
                    onQuickCheck('url', 'http://sbi-kyc-verify-update.xyz/pan-login')
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-orange-600 hover:bg-orange-700 dark:bg-orange-400 dark:hover:bg-orange-300 rounded-lg transition-colors text-center"
                >
                  {bundle.tryExampleBtn}
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('message')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-lg transition-colors text-center"
                >
                  {bundle.openModulePrefix} {copy.navMessage}
                </button>
              </div>
            </div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.noMatchingHistory}
            </p>
            <button
              type="button"
              onClick={() => {
                setHistoryFilter('all');
                setHistorySearch('');
              }}
              className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline"
            >
              {bundle.resetFiltersBtn}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#24344d] bg-[#f8fafc] dark:bg-[#0b1320] text-xs font-semibold text-slate-500 dark:text-[#96abc6]">
                  <th className="py-2.5 px-6">{bundle.historyColChannel}</th>
                  <th className="py-2.5 px-4">{bundle.historyColContent}</th>
                  <th className="py-2.5 px-4">{bundle.historyColClassification}</th>
                  <th className="py-2.5 px-4 text-end">{bundle.historyColScore}</th>
                  <th className="py-2.5 px-6 text-end">{bundle.historyColAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c42] text-sm">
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
                    <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-[#162236]/60 transition-colors">
                      <td className="py-3 px-6 whitespace-nowrap text-xs font-medium text-slate-700 dark:text-[#c7d6e8]">
                        {formatScanType(item.scanType, bundle)}
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <div className="truncate text-[#0F294A] dark:text-[#eef4fb] font-mono text-xs">
                          {item.previewSnippet}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-[#b2c4da]">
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
                                    : 'bg-slate-200 dark:bg-[#1e2c42]'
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
                          className="p-1.5 text-slate-400 dark:text-[#7f94b0] hover:text-red-700 dark:hover:text-red-300 rounded transition-colors"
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
