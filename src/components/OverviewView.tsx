import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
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
} from '../types/cyberkavach';
import type { UiCopy } from '../data/translations';
import {
  buildScanHistoryTextReport,
  downloadTextReport,
  getReportFilename,
} from '../utils/reportExport';
import {
  detectQuickCheckTarget,
  filterScanHistory,
} from '../utils/quickCheckHelpers';
import heroMonolithImg from '../assets/images/cyberkavach_emerald_monolith_1797442314634.jpg';

interface OverviewViewProps {
  copy: UiCopy;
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

const QUICK_SAMPLES: Array<{ label: string; value: string }> = [
  {
    label: 'Phishing bank link',
    value: 'http://sbi-kyc-verify-update.xyz/pan-login',
  },
  {
    label: 'Fake KYC SMS',
    value:
      'URGENT: Your bank account will be blocked tonight. Update PAN KYC immediately at http://bank-kyc-alert.xyz and confirm OTP 482910.',
  },
  {
    label: 'Fake UPI refund QR',
    value: 'upi://pay?pa=cashback.refund@okaxis&pn=Instant%20Refund&am=4999&tn=Receive%20Refund',
  },
];

function riskTextColor(level: string): string {
  if (level === 'Critical' || level === 'High') return 'text-red-700 dark:text-red-300 font-semibold';
  if (level === 'Medium') return 'text-amber-700 dark:text-amber-300 font-semibold';
  if (level === 'Safe') return 'text-emerald-700 dark:text-emerald-400 font-semibold';
  return 'text-stone-700 dark:text-[#c7d6d0] font-medium';
}

function riskBarColor(level: string): string {
  if (level === 'Critical' || level === 'High') return 'bg-red-600 dark:bg-red-400';
  if (level === 'Medium') return 'bg-amber-500 dark:bg-amber-400';
  if (level === 'Safe') return 'bg-emerald-600 dark:bg-emerald-400';
  return 'bg-stone-400 dark:bg-stone-500';
}

function formatScanType(type: string): string {
  if (type === 'message') return 'Message';
  if (type === 'url') return 'URL';
  return 'QR Code';
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  copy,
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

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const detected = detectQuickCheckTarget(quickInput);
    if (!detected.valid) {
      setQuickError(detected.error ?? 'Enter a link, UPI payload, or message to inspect.');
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
  const verifiedAlertsCount = communityReports.filter(
    (r) => r.status === 'verified_threat'
  ).length;

  const moduleCards: Array<{
    id: ActiveModule;
    num: string;
    title: string;
    desc: string;
    cta: string;
    Icon: React.ElementType;
  }> = [
    {
      id: 'message',
      num: '01',
      title: copy.navMessage,
      desc: 'Analyze SMS, WhatsApp, and email texts for fake KYC threats, OTP traps, and social engineering.',
      cta: 'Open analyzer',
      Icon: MessageSquareWarning,
    },
    {
      id: 'url',
      num: '02',
      title: copy.navUrl,
      desc: 'Inspect website addresses for brand lookalikes, punycode tricks, risky domains, and unencrypted logins.',
      cta: 'Scan a link',
      Icon: Globe,
    },
    {
      id: 'qr',
      num: '03',
      title: copy.navQr,
      desc: 'Decode QR images safely without opening them—catch fraudulent UPI collect requests and phishing links.',
      cta: 'Inspect QR code',
      Icon: QrCode,
    },
    {
      id: 'community',
      num: '04',
      title: copy.navCommunity,
      desc: 'Search verified regional scam alerts and report new fraud links or UPI handles to protect others.',
      cta: 'View alerts',
      Icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Editorial 2-Column Hero Split with Instant Smart Check */}
      <section className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl shadow-[0_1px_3px_rgba(17,24,21,0.04)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3.5">
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
              {copy.tagline} · Privacy-First Digital Protection
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.3rem] font-bold text-[#111815] dark:text-[#eef4f1] tracking-[-0.03em] leading-[1.12] text-balance">
              {copy.heroTitle}
            </h1>
            <p className="text-sm sm:text-[15px] text-stone-600 dark:text-[#a6bab2] leading-relaxed max-w-xl">
              {copy.heroSubtitle}
            </p>
          </div>

          {/* Instant Smart Quick-Check Bar */}
          <div className="space-y-3">
            <form
              onSubmit={handleQuickSubmit}
              aria-label="Instant threat inspection"
              className="space-y-2"
            >
              <label
                htmlFor="overview-quick-check"
                className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-stone-700 dark:text-[#c7d6d0]"
              >
                <span>Instant Smart Check — auto-detects links, UPI QRs, or SMS text</span>
                {quickPreview?.valid && (
                  <span
                    data-testid="quick-check-detected"
                    className="font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    Route: {quickPreview.label}
                  </span>
                )}
              </label>

              <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-xl bg-[#f7f8f6] dark:bg-[#0e1412] border border-stone-200 dark:border-[#2a3833] focus-within:border-emerald-700 dark:focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-700/15 dark:focus-within:ring-emerald-400/20 transition-all">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-stone-400 dark:text-[#7f948c] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                    placeholder="Paste a link, UPI ID, or SMS…"
                    className="w-full rounded-lg bg-transparent ps-9 pe-3 py-2 text-sm text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  data-testid="quick-check-submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Inspect Now
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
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

            {/* Sample Quick Triggers + Secondary Utility Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                <span className="text-stone-500 dark:text-[#7f948c]">Try:</span>
                {QUICK_SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setQuickInput(sample.value);
                      setQuickError(null);
                    }}
                    className="text-stone-700 dark:text-[#c7d6d0] hover:text-emerald-700 dark:hover:text-emerald-400 underline decoration-stone-300 dark:decoration-[#2f423b] underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleLocalOnly}
                aria-pressed={localOnlyMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  localOnlyMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1b2421] border-stone-200 dark:border-[#2a3833] text-stone-600 dark:text-[#c7d6d0] hover:bg-stone-50 dark:hover:bg-[#232f2b]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {localOnlyMode ? 'Local-Only Active' : 'Local-Only Mode'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone-500 dark:text-[#96aaa2] pt-3 border-t border-stone-100 dark:border-[#1e2925]">
            <span>Explainable AI &amp; Offline Rules</span>
            <span>57 UI &amp; 115 World Region Languages</span>
            <span>Automatic PII Masking</span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#eceee9] dark:bg-[#0e1412] border-t lg:border-t-0 lg:border-s border-stone-200/80 dark:border-[#24302c] relative min-h-[250px] lg:min-h-full">
          {!heroImgFailed ? (
            <>
              <img
                src={heroMonolithImg}
                alt="Architectural brushed forest-emerald and obsidian CYBERKAVACH shield monolith resting on pale limestone"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 dark:bg-gradient-to-t dark:from-[#0b0f0e]/45 dark:via-transparent dark:to-[#0b0f0e]/10"
              />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#101614] to-[#1a2621] text-emerald-400">
              <CyberkavachLogo size={56} className="mb-3" />
              <span className="font-display text-sm font-semibold">CYBERKAVACH Shield</span>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column Operational Ledger */}
      <section
        aria-label="Protection overview metrics"
        className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl shadow-[0_1px_2px_rgba(17,24,21,0.03)] divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-stone-200 dark:divide-[#24302c] overflow-hidden"
      >
        <a
          href="#recent-scan-history"
          className="p-5 sm:p-6 space-y-1.5 hover:bg-stone-50/80 dark:hover:bg-[#1b2421]/70 transition-colors block"
        >
          <div className="text-xs text-stone-500 dark:text-[#96aaa2] flex items-center justify-between gap-2">
            <span>Checks Run</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 dark:text-[#7f948c]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#111815] dark:text-[#eef4f1]">
            {scanHistory.length}
          </div>
          <div className="text-xs text-stone-500 dark:text-[#7f948c]">
            {scanHistory.length > 0 ? 'Saved in redacted log' : 'Instant 0ms check ready'}
          </div>
        </a>
        <div className="p-5 sm:p-6 space-y-1.5">
          <div className="text-xs text-stone-500 dark:text-[#96aaa2]">High-Risk Threats Blocked</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-red-700 dark:text-red-300">
            {highRiskCount}
          </div>
          <div className="text-xs text-stone-500 dark:text-[#7f948c]">Score 60/100 or above</div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('community')}
          className="p-5 sm:p-6 space-y-1.5 text-start hover:bg-stone-50/80 dark:hover:bg-[#1b2421]/70 transition-colors"
        >
          <div className="text-xs text-stone-500 dark:text-[#96aaa2] flex items-center justify-between gap-2">
            <span>Verified Community Alerts</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 dark:text-[#7f948c]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {verifiedAlertsCount}
          </div>
          <div className="text-xs text-stone-500 dark:text-[#7f948c]">Active scam advisories</div>
        </button>
        <div className="p-5 sm:p-6 space-y-1.5">
          <div className="text-xs text-stone-500 dark:text-[#96aaa2]">Personal Details Masked</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {totalRedactions}
          </div>
          <div className="text-xs text-stone-500 dark:text-[#7f948c]">
            {totalRedactions > 0 ? 'OTPs, phones & cards stripped' : 'Auto-masking active'}
          </div>
        </div>
      </section>

      {/* Protection Workbench Quick Launch */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
              {copy.toolsHeading}
            </h2>
            <span className="text-xs text-stone-500 dark:text-[#96aaa2]">
              {copy.toolsSubheading}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
          >
            How to use this website
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {moduleCards.map(({ id, num, title, desc, cta, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="text-start p-5 bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] hover:border-emerald-600/70 dark:hover:border-emerald-400/80 rounded-2xl shadow-[0_1px_2px_rgba(17,24,21,0.03)] hover:shadow-md transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-700 group-hover:text-white dark:group-hover:bg-emerald-400 dark:group-hover:text-[#061a14] transition-colors">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] text-stone-400 dark:text-[#7f948c] tabular-nums">
                    {num}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1] group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                {cta}
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          ))}
        </div>

        {/* Dedicated Multilingual Scam & Warning Translator Strip */}
        <div className="bg-[#fafaf8] dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Languages className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1]">
                {copy.navTranslate}
              </h3>
              <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                {copy.translateSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('translate')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-100 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {copy.translateBtn}
            <ArrowRight className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Recent Scan History Table with Live Search & Channel Filter */}
      <section
        id="recent-scan-history"
        className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-stone-200 dark:border-[#24302c] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1]">
                {copy.recentHistoryHeading}
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#96aaa2]">
                {copy.recentHistorySubtitle}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={scanHistory.length === 0}
                onClick={handleExportReport}
                aria-label="Export scan history and risk summary as text report"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {exportedRecently ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    Report Downloaded
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    {copy.exportReportBtn}
                  </>
                )}
              </button>
              {scanHistory.some((item) => item.source === 'local') && (
                <button
                  type="button"
                  onClick={onClearLocalHistory}
                  className="text-xs font-medium text-stone-600 dark:text-[#96aaa2] hover:text-red-700 dark:hover:text-red-300 transition-colors whitespace-nowrap shrink-0"
                >
                  Clear local history
                </button>
              )}
            </div>
          </div>

          {scanHistory.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 max-w-xs">
                <Search
                  className="w-3.5 h-3.5 text-stone-400 dark:text-[#7f948c] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  aria-label="Filter recent scan history"
                  placeholder="Filter history by keyword or risk…"
                  className="w-full rounded-lg border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] ps-8 pe-3 py-1.5 text-xs text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div
                role="tablist"
                aria-label="Filter scan history by channel"
                className="inline-flex items-center gap-1 p-1 bg-stone-100 dark:bg-[#0e1412] rounded-lg self-start"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'message', label: 'Message' },
                    { id: 'url', label: 'URL' },
                    { id: 'qr', label: 'QR Code' },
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
                          ? 'bg-white dark:bg-[#1b2421] text-[#111815] dark:text-emerald-300 shadow-xs'
                          : 'text-stone-600 dark:text-[#96aaa2] hover:text-[#111815] dark:hover:text-[#eef4f1]'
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
                <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  01
                </span>
                <p className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                  Paste safely without clicking
                </p>
                <p className="text-xs text-stone-500 dark:text-[#96aaa2] leading-relaxed">
                  Drop in any suspicious link, UPI QR, or SMS—personal OTPs and numbers are masked automatically.
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  02
                </span>
                <p className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                  Instant verdict, AI explanation
                </p>
                <p className="text-xs text-stone-500 dark:text-[#96aaa2] leading-relaxed">
                  Local structural rules score threats immediately while AI enriches plain-language safety guidance.
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  03
                </span>
                <p className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                  Protect family in 115 languages
                </p>
                <p className="text-xs text-stone-500 dark:text-[#96aaa2] leading-relaxed">
                  Translate warnings across world regions and copy a clean summary to warn relatives in one click.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 dark:border-[#1e2925] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-stone-500 dark:text-[#96aaa2]">
                Your workspace is protected and ready. Try a live sample to see instant threat detection in action.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-testid="try-live-demo-scan-btn"
                  onClick={() =>
                    onQuickCheck('url', 'http://sbi-kyc-verify-update.xyz/pan-login')
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  Try Live Demo Scan
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('message')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-lg transition-colors whitespace-nowrap"
                >
                  Open Message Analyzer
                </button>
              </div>
            </div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#111815] dark:text-[#eef4f1]">
              No matching history entries
            </p>
            <button
              type="button"
              onClick={() => {
                setHistoryFilter('all');
                setHistorySearch('');
              }}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-[#24302c] bg-[#fafaf8] dark:bg-[#0e1412] text-xs font-medium text-stone-500 dark:text-[#96aaa2]">
                  <th className="py-2.5 px-6">Channel</th>
                  <th className="py-2.5 px-4">Redacted Content</th>
                  <th className="py-2.5 px-4">Classification</th>
                  <th className="py-2.5 px-4 text-end">Risk Score</th>
                  <th className="py-2.5 px-6 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-[#1e2925] text-sm">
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
                    <tr key={item.id} className="hover:bg-stone-50/80 dark:hover:bg-[#1b2421]/60 transition-colors">
                      <td className="py-3 px-6 whitespace-nowrap text-xs font-medium text-stone-700 dark:text-[#c7d6d0]">
                        {formatScanType(item.scanType)}
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <div className="truncate text-[#111815] dark:text-[#eef4f1] font-mono text-xs">
                          {item.previewSnippet}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-stone-600 dark:text-[#a6bab2]">
                        {item.scamType}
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
                                    : 'bg-stone-200 dark:bg-[#1e2925]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className={riskTextColor(item.riskLevel)}>
                            {item.riskScore}/100 · {item.riskLevel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-6 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteHistoryItem(item)}
                          aria-label={`Delete scan ${item.scamType}`}
                          className="p-1.5 text-stone-400 dark:text-[#7f948c] hover:text-red-700 dark:hover:text-red-300 rounded transition-colors"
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
