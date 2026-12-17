import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowUpRight,
  CheckCircle2,
  Flag,
  Search,
  ShieldAlert,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import type {
  CommunityScamReport,
  ScamReportCategory,
  SupportedLanguage,
} from '../types/cyberkavach';
import type { RiskLevel } from '../utils/threatEngine';
import {
  getUiText,
  localizeRiskLevel,
  localizeServiceMessage,
  type ExtendedUiBundle,
  type LocalizedAdvisoryText,
} from '../data/uiBundle';
import { interpolateTemplate } from '../data/en';
import {
  confirmCommunityScamSighting,
  fetchTranslatedAdvisories,
  incrementLocalCommunityReportCount,
  isAdminUser,
  moderateCommunityScamReport,
  saveLocalCommunityReport,
  submitCommunityScamReport,
} from '../services/cyberkavachService';
import { normalizeIndicatorKey } from '../utils/dedupeHelpers';

export interface CommunityReportPrefill {
  title: string;
  category: ScamReportCategory;
  indicator: string;
  description: string;
  riskLevel: RiskLevel;
}

interface CommunityWatchViewProps {
  user: User | null;
  language: SupportedLanguage;
  localOnlyMode: boolean;
  bundle: ExtendedUiBundle;
  reports: CommunityScamReport[];
  isLoadingReports: boolean;
  prefill: CommunityReportPrefill | null;
  onClearPrefill: () => void;
  onReportSubmitted: (created: CommunityScamReport, wasIncremented?: boolean) => void;
  onReportUpdated: (reportId: string, patch: Partial<CommunityScamReport>) => void;
  onInspectIndicator?: (indicator: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const CATEGORIES: Array<'All' | ScamReportCategory> = [
  'All',
  'Phishing URL',
  'Scam SMS / Email',
  'QR / UPI Fraud',
  'Impersonation Call',
  'Fake Job / Investment',
];

const RISK_OPTIONS: RiskLevel[] = ['Critical', 'High', 'Medium', 'Low'];

function categoryLabel(cat: 'All' | ScamReportCategory, bundle: ExtendedUiBundle): string {
  switch (cat) {
    case 'All':
      return bundle.catAll;
    case 'Phishing URL':
      return bundle.catPhishing;
    case 'Scam SMS / Email':
      return bundle.catSms;
    case 'QR / UPI Fraud':
      return bundle.catQr;
    case 'Impersonation Call':
      return bundle.catCall;
    case 'Fake Job / Investment':
      return bundle.catJob;
  }
}

function statusLabel(
  status: CommunityScamReport['status'],
  bundle: ExtendedUiBundle
): { text: string; color: string } {
  if (status === 'verified_threat') {
    return { text: bundle.verifiedScamBadge, color: 'text-red-700 dark:text-red-300 font-semibold' };
  }
  if (status === 'dismissed') {
    return { text: bundle.dismissLabel, color: 'text-slate-500 dark:text-[#8fa5c2] font-medium' };
  }
  return { text: bundle.communityReportBadge, color: 'text-orange-600 dark:text-orange-400 font-semibold' };
}

function formatSafeDate(value: string, fallbackLabel: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? fallbackLabel
    : parsed.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
}

export const CommunityWatchView: React.FC<CommunityWatchViewProps> = ({
  user,
  language,
  localOnlyMode,
  bundle,
  reports,
  isLoadingReports,
  prefill,
  onClearPrefill,
  onReportSubmitted,
  onReportUpdated,
  onInspectIndicator,
  onNotify,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ScamReportCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(Boolean(prefill));

  const [title, setTitle] = useState(prefill?.title ?? '');
  const [category, setCategory] = useState<ScamReportCategory>(prefill?.category ?? 'Phishing URL');
  const [indicator, setIndicator] = useState(prefill?.indicator ?? '');
  const [description, setDescription] = useState(prefill?.description ?? '');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>(prefill?.riskLevel ?? 'High');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [confirmedIds, setConfirmedIds] = useState<Set<string>>(new Set());
  const [translatedDynamicById, setTranslatedDynamicById] = useState<
    Record<string, LocalizedAdvisoryText>
  >({});

  const adminMode = isAdminUser(user);

  React.useEffect(() => {
    if (prefill) {
      setTitle(prefill.title);
      setCategory(prefill.category);
      setIndicator(prefill.indicator);
      setDescription(prefill.description);
      setRiskLevel(prefill.riskLevel);
      setShowForm(true);
      onClearPrefill();
    }
  }, [prefill, onClearPrefill]);

  React.useEffect(() => {
    if (language === 'en') {
      setTranslatedDynamicById({});
      return;
    }
    const dynamicItems = reports
      .filter((r) => !r.isSeeded)
      .slice(0, 20)
      .map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        indicator: r.indicator,
      }));
    if (dynamicItems.length === 0) {
      setTranslatedDynamicById({});
      return;
    }

    let active = true;
    void fetchTranslatedAdvisories(language, dynamicItems, { localOnly: localOnlyMode })
      .then((localized) => {
        if (!active) return;
        const map: Record<string, LocalizedAdvisoryText> = {};
        localized.forEach((entry) => {
          map[entry.id] = entry;
        });
        setTranslatedDynamicById(map);
      })
      .catch(() => {
        // Keep original text gracefully
      });

    return () => {
      active = false;
    };
  }, [language, localOnlyMode, reports]);

  const seededAdvisoryMap = useMemo(() => {
    const map = new Map<string, LocalizedAdvisoryText>();
    (bundle.seededAdvisories ?? []).forEach((adv) => {
      map.set(adv.id, adv);
    });
    return map;
  }, [bundle.seededAdvisories]);

  const localizedReports = useMemo(() => {
    return reports.map((r) => {
      if (r.isSeeded) {
        const localized = seededAdvisoryMap.get(r.id);
        if (!localized) return r;
        return {
          ...r,
          title: localized.title,
          description: localized.description,
          indicator: localized.indicator,
        };
      }
      const dynamicLocalized = translatedDynamicById[r.id];
      if (!dynamicLocalized) return r;
      return {
        ...r,
        title: dynamicLocalized.title,
        description: dynamicLocalized.description,
        indicator: dynamicLocalized.indicator,
      };
    });
  }, [reports, seededAdvisoryMap, translatedDynamicById]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localizedReports.filter((r) => {
      if (r.status === 'dismissed' && !adminMode) return false;
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.indicator.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [localizedReports, selectedCategory, searchQuery, adminMode]);

  const notifyOrSet = (
    message: string,
    tone: 'success' | 'info' | 'error',
    inlineSetter: (msg: string | null) => void
  ) => {
    if (onNotify) {
      inlineSetter(null);
      onNotify(message, tone);
    } else {
      inlineSetter(message);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (title.trim().length < 5) {
      setFormError(bundle.reportTitleError);
      return;
    }
    if (indicator.trim().length < 4) {
      setFormError(bundle.reportIndicatorError);
      return;
    }
    if (description.trim().length < 10) {
      setFormError(bundle.reportDescriptionError);
      return;
    }

    setSubmitting(true);
    try {
      // Always save to in-memory state + localStorage immediately (no login wall, zero PII)
      const localSave = saveLocalCommunityReport({
        title,
        category,
        indicator,
        description,
        riskLevel,
        reporterAlias:
          user?.displayName ||
          user?.email?.split('@')[0] ||
          getUiText(bundle, 'communityMemberAlias'),
      });

      // Optionally sync to Firestore when signed in with a verified account
      let finalReport = localSave.report;
      if (user && user.emailVerified && !localSave.wasIncremented) {
        try {
          finalReport = await submitCommunityScamReport(user, {
            title,
            category,
            indicator,
            description,
            riskLevel,
          });
        } catch {
          // Local report already saved cleanly
        }
      }

      onReportSubmitted(finalReport, localSave.wasIncremented);
      setTitle('');
      setIndicator('');
      setDescription('');
      const msg = localSave.wasIncremented
        ? bundle.reportMatchedIncremented
        : bundle.reportSavedMasked;
      notifyOrSet(msg, 'success', setFormSuccess);
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSighting = async (report: CommunityScamReport) => {
    setActionMessage(null);
    const key = normalizeIndicatorKey(report.indicator) || report.id;
    if (confirmedIds.has(report.id) || confirmedIds.has(key)) return;

    const previousCount = report.confirmCount;
    setConfirmedIds((prev) => {
      const next = new Set(prev);
      next.add(report.id);
      next.add(key);
      return next;
    });
    onReportUpdated(report.id, { confirmCount: previousCount + 1 });

    if (report.id.startsWith('local_rpt_')) {
      incrementLocalCommunityReportCount(report.id);
      notifyOrSet(`${bundle.reportedPlusOne} — ${report.title}`, 'success', setActionMessage);
      return;
    }

    if (report.isSeeded || !user || !user.emailVerified) {
      notifyOrSet(`${bundle.reportedPlusOne} — ${report.title}`, 'success', setActionMessage);
      return;
    }

    try {
      await confirmCommunityScamSighting(user, report.id);
      notifyOrSet(`${bundle.reportedPlusOne} — ${report.title}`, 'success', setActionMessage);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error && err.message.includes('already confirmed')
          ? localizeServiceMessage(err.message, bundle)
          : getUiText(bundle, 'countUpdatedLocallyMsg');
      notifyOrSet(errMsg, 'info', setActionMessage);
    }
  };

  const handleModerate = async (
    report: CommunityScamReport,
    nextStatus: CommunityScamReport['status']
  ) => {
    if (!adminMode || report.isSeeded || report.id.startsWith('local_rpt_')) return;
    try {
      await moderateCommunityScamReport(report.id, nextStatus, report.riskLevel);
      onReportUpdated(report.id, { status: nextStatus });
      notifyOrSet(
        getUiText(bundle, 'moderationUpdatedMsg', {
          title: report.title,
          status: statusLabel(nextStatus, bundle).text,
        }),
        'info',
        setActionMessage
      );
    } catch {
      notifyOrSet(getUiText(bundle, 'moderationFailedMsg'), 'error', setActionMessage);
    }
  };

  const totalSightings = reports.reduce((sum, r) => sum + r.confirmCount, 0);

  return (
    <div className="space-y-6" data-testid="recent-reports-view">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight">
            {bundle.recentReportsNav}
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#b2c4da]">
            {bundle.recentReportsSubtitlePrefix} (
            {interpolateTemplate(bundle.recentReportsCountTemplate, { count: totalSightings })}) —{' '}
            {bundle.recentReportsSubtitleSuffix}
          </p>
        </div>
        <button
          type="button"
          data-testid="toggle-report-form-btn"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormError(null);
            setFormSuccess(null);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-950 bg-orange-600 hover:bg-orange-700 dark:bg-orange-400 dark:hover:bg-orange-300 rounded-xl transition-colors text-center shrink-0"
        >
          <Flag className="w-4 h-4" aria-hidden="true" />
          {showForm ? bundle.closeFormBtn : bundle.addManualReportBtn}
        </button>
      </header>

      {formSuccess && (
        <div
          role="status"
          className="p-4 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-center gap-2.5 text-sm text-emerald-900 dark:text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{formSuccess}</span>
        </div>
      )}

      {/* Report Submission Form (Works with Zero Sign-In Required) */}
      {showForm && (
        <section
          aria-label={bundle.formHeading}
          className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(15,41,74,0.04)]"
        >
          <div className="pb-4 border-b border-slate-100 dark:border-[#1e2c42]">
            <h2 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.formHeading}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#96abc6] mt-0.5">
              {bundle.formSubheading}
            </p>
          </div>

          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="report-title" className="text-xs font-semibold text-[#0F294A] dark:text-[#c7d6e8]">
                  {bundle.formTitleLabel}
                </label>
                <input
                  id="report-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={bundle.formTitleLabel}
                  className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3.5 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="report-category" className="text-xs font-semibold text-[#0F294A] dark:text-[#c7d6e8]">
                    {bundle.formCategoryLabel}
                  </label>
                  <select
                    id="report-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ScamReportCategory)}
                    className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {categoryLabel(cat, bundle)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="report-risk" className="text-xs font-semibold text-[#0F294A] dark:text-[#c7d6e8]">
                    {bundle.formRiskLabel}
                  </label>
                  <select
                    id="report-risk"
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                    className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none"
                  >
                    {RISK_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {localizeRiskLevel(lvl, bundle)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-indicator" className="text-xs font-semibold text-[#0F294A] dark:text-[#c7d6e8]">
                {bundle.formIndicatorLabel}
              </label>
              <input
                id="report-indicator"
                type="text"
                maxLength={280}
                value={indicator}
                onChange={(e) => setIndicator(e.target.value)}
                placeholder="http://fake-bank-kyc.xyz or scammer.refund@okaxis"
                className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3.5 py-2 text-sm font-mono text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-description" className="text-xs font-semibold text-[#0F294A] dark:text-[#c7d6e8]">
                {bundle.formDescLabel}
              </label>
              <textarea
                id="report-description"
                rows={3}
                maxLength={600}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={bundle.formDescLabel}
                className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3.5 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/15"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
                {formError}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] disabled:opacity-60 rounded-xl transition-colors text-center"
              >
                {submitting ? bundle.savingLabel : bundle.saveReportBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center"
              >
                {bundle.cancelBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Category Filter Controls */}
      <section className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-4 space-y-4 shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-[#7f94b0] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={bundle.searchReportsPlaceholder}
              placeholder={bundle.searchReportsPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] ps-9 pe-3 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label={bundle.formCategoryLabel}
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0b1320] rounded-xl"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-center ${
                    active
                      ? 'bg-[#0F294A] dark:bg-[#38BDF8] text-white dark:text-[#071526] font-semibold'
                      : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
                  }`}
                >
                  {categoryLabel(cat, bundle)}
                </button>
              );
            })}
          </div>
        </div>

        {actionMessage && (
          <p role="status" className="text-xs font-medium text-[#0F294A] dark:text-[#38BDF8] px-1">
            {actionMessage}
          </p>
        )}
      </section>

      {/* Reported Scams List with Counts */}
      <section className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
        {isLoadingReports ? (
          <div className="p-6 space-y-4 animate-pulse">
            <div className="h-16 bg-slate-100 dark:bg-[#162236] rounded-xl" />
            <div className="h-16 bg-slate-100 dark:bg-[#162236] rounded-xl" />
            <div className="h-16 bg-slate-100 dark:bg-[#162236] rounded-xl" />
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.noMatchingReports}
            </p>
            <p className="text-xs text-slate-500 dark:text-[#96abc6]">
              {bundle.noMatchingReportsHint}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-[#24344d]" data-testid="community-reports-list">
            {filteredReports.map((item) => {
              const st = statusLabel(item.status, bundle);
              const itemKey = normalizeIndicatorKey(item.indicator) || item.id;
              const alreadyConfirmed = confirmedIds.has(item.id) || confirmedIds.has(itemKey);

              return (
                <li key={item.id} className="p-5 sm:p-6 hover:bg-slate-50/60 dark:hover:bg-[#162236]/50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-[#96abc6]">
                        <span className={`inline-flex items-center gap-1 ${st.color}`}>
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {st.text}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{categoryLabel(item.category, bundle)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                          {localizeRiskLevel(item.riskLevel, bundle)} {bundle.riskSuffix}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          data-testid={`report-count-${item.id}`}
                          className="font-mono font-bold text-orange-600 dark:text-orange-400 tabular-nums"
                        >
                          {item.confirmCount}{' '}
                          {item.confirmCount === 1
                            ? bundle.reportUnitSingular
                            : bundle.reportUnitPlural}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
                        {item.title}
                      </h3>

                      <div className="font-mono text-xs text-[#0F294A] dark:text-[#eef4fb] bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-200 dark:border-[#24344d] rounded-lg px-3 py-1.5 break-all">
                        {item.indicator}
                      </div>

                      <p className="text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                        {item.description}
                      </p>

                      <div className="text-xs text-slate-500 dark:text-[#8fa5c2]">
                        {bundle.reportedByLabel} {item.reporterAlias} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatSafeDate(item.createdAt, getUiText(bundle, 'recentDateFallback'))}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap lg:flex-col items-stretch sm:items-end gap-2 shrink-0">
                      {onInspectIndicator && (
                        <button
                          type="button"
                          onClick={() => onInspectIndicator(item.indicator)}
                          aria-label={`${bundle.inspectIndicatorBtn}: ${item.title}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-xl transition-colors text-center"
                        >
                          {bundle.inspectIndicatorBtn}
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={alreadyConfirmed || item.status === 'dismissed'}
                        onClick={() => void handleConfirmSighting(item)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] disabled:opacity-50 rounded-xl transition-colors text-center"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
                        {alreadyConfirmed ? bundle.sightingRecordedBtn : bundle.sawThisTooBtn}
                      </button>

                      {adminMode && !item.isSeeded && !item.id.startsWith('local_rpt_') && (
                        <div className="flex items-center gap-2">
                          {item.status !== 'verified_threat' && (
                            <button
                              type="button"
                              onClick={() => void handleModerate(item, 'verified_threat')}
                              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:text-[#071526] bg-emerald-50 dark:bg-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-300 rounded-lg text-center"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {bundle.verifyModerationBtn}
                            </button>
                          )}
                          {item.status !== 'dismissed' && (
                            <button
                              type="button"
                              onClick={() => void handleModerate(item, 'dismissed')}
                              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-[#c7d6e8] bg-slate-100 dark:bg-[#162236] hover:bg-slate-200 dark:hover:bg-[#1d2d47] rounded-lg text-center"
                            >
                              <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {bundle.dismissLabel}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
