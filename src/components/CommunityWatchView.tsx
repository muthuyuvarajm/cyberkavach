import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowUpRight,
  CheckCircle2,
  Flag,
  LogIn,
  Search,
  ShieldAlert,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import type {
  CommunityScamReport,
  ScamReportCategory,
} from '../types/cyberkavach';
import type { RiskLevel } from '../utils/threatEngine';
import type { UiCopy } from '../data/translations';
import {
  confirmCommunityScamSighting,
  isAdminUser,
  moderateCommunityScamReport,
  submitCommunityScamReport,
} from '../services/cyberkavachService';

export interface CommunityReportPrefill {
  title: string;
  category: ScamReportCategory;
  indicator: string;
  description: string;
  riskLevel: RiskLevel;
}

interface CommunityWatchViewProps {
  user: User | null;
  copy: UiCopy;
  reports: CommunityScamReport[];
  isLoadingReports: boolean;
  prefill: CommunityReportPrefill | null;
  onClearPrefill: () => void;
  onReportSubmitted: (created: CommunityScamReport) => void;
  onReportUpdated: (reportId: string, patch: Partial<CommunityScamReport>) => void;
  onInspectIndicator?: (indicator: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
  onSignIn: () => void;
  isAuthenticating?: boolean;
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

function statusLabel(status: CommunityScamReport['status']): { text: string; color: string } {
  if (status === 'verified_threat') {
    return { text: 'Verified Threat', color: 'text-red-700 dark:text-red-300 font-semibold' };
  }
  if (status === 'dismissed') {
    return { text: 'Dismissed', color: 'text-stone-500 dark:text-[#7f948c] font-medium' };
  }
  return { text: 'Pending Verification', color: 'text-amber-700 dark:text-amber-300 font-semibold' };
}

function formatSafeDate(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Recent' : parsed.toLocaleDateString();
}

export const CommunityWatchView: React.FC<CommunityWatchViewProps> = ({
  user,
  copy,
  reports,
  isLoadingReports,
  prefill,
  onClearPrefill,
  onReportSubmitted,
  onReportUpdated,
  onInspectIndicator,
  onNotify,
  onSignIn,
  isAuthenticating = false,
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

  const adminMode = isAdminUser(user);

  // Sync prefill if passed from a scanner report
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

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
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
  }, [reports, selectedCategory, searchQuery, adminMode]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (title.trim().length < 5) {
      setFormError('Title must be at least 5 characters.');
      return;
    }
    if (indicator.trim().length < 4) {
      setFormError('Enter the suspicious link, UPI handle, or message snippet (at least 4 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Describe what happened in at least 10 characters so others recognize the scam.');
      return;
    }

    if (!user || !user.emailVerified) {
      setFormError('Please sign in with a verified Google or Email account to submit a community scam report.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitCommunityScamReport(user, {
        title,
        category,
        indicator,
        description,
        riskLevel,
      });
      onReportSubmitted(created);
      setTitle('');
      setIndicator('');
      setDescription('');
      setFormSuccess('Thank you — your report has been submitted for community protection and verification.');
      onNotify?.('Community scam alert submitted for verification.', 'success');
      setShowForm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('offline') || msg.includes('network') || msg.includes('unavailable')) {
        setFormError('Unable to reach Community Watch right now. Check your internet connection and try again.');
      } else {
        setFormError(
          'Could not save report. Please ensure you are signed in with a verified Google or Email account and that all fields meet the length requirements.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSighting = async (report: CommunityScamReport) => {
    setActionMessage(null);
    if (confirmedIds.has(report.id)) return;

    if (report.isSeeded) {
      setConfirmedIds((prev) => new Set(prev).add(report.id));
      onReportUpdated(report.id, { confirmCount: report.confirmCount + 1 });
      setActionMessage(`Sighting recorded for "${report.title}".`);
      onNotify?.(`Sighting recorded for "${report.title}".`, 'success');
      return;
    }

    if (!user || !user.emailVerified) {
      setActionMessage('Sign in with a verified Google or Email account to confirm community scam sightings.');
      return;
    }

    // Optimistic UI update: reflect confirmation immediately at 0ms
    const previousCount = report.confirmCount;
    setConfirmedIds((prev) => new Set(prev).add(report.id));
    onReportUpdated(report.id, { confirmCount: previousCount + 1 });
    onNotify?.(`Sighting confirmed for "${report.title}".`, 'success');

    try {
      await confirmCommunityScamSighting(user, report.id);
      setActionMessage(`Sighting confirmed for "${report.title}".`);
    } catch (err: unknown) {
      // Roll back optimistic state cleanly on network/rule error
      setConfirmedIds((prev) => {
        const next = new Set(prev);
        next.delete(report.id);
        return next;
      });
      onReportUpdated(report.id, { confirmCount: previousCount });
      const errMsg =
        err instanceof Error && err.message.includes('already confirmed')
          ? err.message
          : 'Unable to confirm sighting right now. Your count was restored.';
      setActionMessage(errMsg);
      onNotify?.(errMsg, 'error');
    }
  };

  const handleModerate = async (
    report: CommunityScamReport,
    nextStatus: CommunityScamReport['status']
  ) => {
    if (!adminMode || report.isSeeded) return;
    try {
      await moderateCommunityScamReport(report.id, nextStatus, report.riskLevel);
      onReportUpdated(report.id, { status: nextStatus });
      setActionMessage(`Updated status for "${report.title}" to ${statusLabel(nextStatus).text}.`);
    } catch {
      setActionMessage('Moderation update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#111815] dark:text-[#eef4f1] tracking-tight">
            {copy.navCommunity}
          </h1>
          <p className="text-sm text-stone-600 dark:text-[#a6bab2]">
            Browse verified scam campaigns reported by the public and submit suspected fraud indicators for verification.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormError(null);
            setFormSuccess(null);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Flag className="w-4 h-4" aria-hidden="true" />
          {showForm ? 'Close Report Form' : copy.reportScamCta}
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

      {/* Report Submission Form */}
      {showForm && (
        <section
          aria-label="Submit a suspected scam report"
          className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(17,24,21,0.03)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100 dark:border-[#1e2925]">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1]">
                Report a Suspected Scam
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#96aaa2]">
                Personal numbers, OTPs, and email addresses are automatically redacted before saving.
              </p>
            </div>
            {(!user || !user.emailVerified) && (
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 disabled:opacity-55 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                {isAuthenticating ? 'Signing in…' : 'Sign in to publish'}
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="report-title" className="text-xs font-medium text-stone-800 dark:text-[#c7d6d0]">
                  Short Alert Title
                </label>
                <input
                  id="report-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fake courier customs fee SMS link"
                  className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] px-3.5 py-2 text-sm text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 dark:focus:ring-emerald-400/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="report-category" className="text-xs font-medium text-stone-800 dark:text-[#c7d6d0]">
                    Scam Category
                  </label>
                  <select
                    id="report-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ScamReportCategory)}
                    className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] px-3 py-2 text-sm text-[#111815] dark:text-[#eef4f1] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="report-risk" className="text-xs font-medium text-stone-800 dark:text-[#c7d6d0]">
                    Estimated Risk
                  </label>
                  <select
                    id="report-risk"
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                    className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] px-3 py-2 text-sm text-[#111815] dark:text-[#eef4f1] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none"
                  >
                    {RISK_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-indicator" className="text-xs font-medium text-stone-800 dark:text-[#c7d6d0]">
                Suspicious URL, UPI ID, or Message Snippet
              </label>
              <input
                id="report-indicator"
                type="text"
                maxLength={280}
                value={indicator}
                onChange={(e) => setIndicator(e.target.value)}
                placeholder="http://fake-bank-kyc.xyz or scammer.refund@okaxis"
                className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] px-3.5 py-2 text-sm font-mono text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 dark:focus:ring-emerald-400/20"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-description" className="text-xs font-medium text-stone-800 dark:text-[#c7d6d0]">
                How the Scam Operates
              </label>
              <textarea
                id="report-description"
                rows={3}
                maxLength={600}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what the sender asked you to do so others can avoid it."
                className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] px-3.5 py-2 text-sm text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 dark:focus:ring-emerald-400/20"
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
                className="px-5 py-2 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap"
              >
                {submitting ? 'Submitting…' : 'Submit Report'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium text-stone-700 dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Category Filter Controls */}
      <section className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-4 space-y-4 shadow-[0_1px_2px_rgba(17,24,21,0.03)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-stone-400 dark:text-[#7f948c] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search community scam alerts"
              placeholder="Search domains, UPI handles, or keywords…"
              className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] ps-9 pe-3 py-2 text-sm text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter reports by category"
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-[#0e1412] rounded-xl"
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#1b2421] text-[#111815] dark:text-emerald-300 shadow-xs'
                      : 'text-stone-600 dark:text-[#96aaa2] hover:text-[#111815] dark:hover:text-[#eef4f1]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {actionMessage && (
          <p role="status" className="text-xs font-medium text-emerald-800 dark:text-emerald-300 px-1">
            {actionMessage}
          </p>
        )}
      </section>

      {/* Community Feed List */}
      <section className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(17,24,21,0.03)]">
        {isLoadingReports ? (
          <div className="p-6 space-y-4 animate-pulse">
            <div className="h-16 bg-stone-100 dark:bg-[#1b2421] rounded-xl" />
            <div className="h-16 bg-stone-100 dark:bg-[#1b2421] rounded-xl" />
            <div className="h-16 bg-stone-100 dark:bg-[#1b2421] rounded-xl" />
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
              No matching community alerts
            </p>
            <p className="text-xs text-stone-500 dark:text-[#96aaa2]">
              Try a different keyword or category, or submit a new suspected scam above.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-200 dark:divide-[#24302c]" data-testid="community-reports-list">
            {filteredReports.map((item) => {
              const st = statusLabel(item.status);
              const alreadyConfirmed = confirmedIds.has(item.id);

              return (
                <li key={item.id} className="p-5 sm:p-6 hover:bg-stone-50/50 dark:hover:bg-[#1b2421]/50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 dark:text-[#96aaa2]">
                        <span className={`inline-flex items-center gap-1 ${st.color}`}>
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {st.text}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-stone-700 dark:text-[#eef4f1]">{item.riskLevel} Risk</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {item.confirmCount} sighting{item.confirmCount === 1 ? '' : 's'}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1]">
                        {item.title}
                      </h3>

                      <div className="font-mono text-xs text-[#111815] dark:text-[#eef4f1] bg-[#fafaf8] dark:bg-[#0e1412] border border-stone-200 dark:border-[#24302c] rounded-lg px-3 py-1.5 break-all">
                        {item.indicator}
                      </div>

                      <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                        {item.description}
                      </p>

                      <div className="text-xs text-stone-500 dark:text-[#7f948c]">
                        Reported by {item.reporterAlias} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatSafeDate(item.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap lg:flex-col items-stretch sm:items-end gap-2 shrink-0">
                      {onInspectIndicator && (
                        <button
                          type="button"
                          onClick={() => onInspectIndicator(item.indicator)}
                          aria-label={`Inspect indicator for ${item.title}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap"
                        >
                          Inspect Indicator
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={alreadyConfirmed || item.status === 'dismissed'}
                        onClick={() => void handleConfirmSighting(item)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                        {alreadyConfirmed ? 'Sighting Confirmed' : 'I Saw This Too'}
                      </button>

                      {adminMode && !item.isSeeded && (
                        <div className="flex items-center gap-2">
                          {item.status !== 'verified_threat' && (
                            <button
                              type="button"
                              onClick={() => void handleModerate(item, 'verified_threat')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:text-[#061a14] bg-emerald-50 dark:bg-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-300 rounded-lg whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Verify
                            </button>
                          )}
                          {item.status !== 'dismissed' && (
                            <button
                              type="button"
                              onClick={() => void handleModerate(item, 'dismissed')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-stone-700 dark:text-[#c7d6d0] bg-stone-100 dark:bg-[#1b2421] hover:bg-stone-200 dark:hover:bg-[#232f2b] rounded-lg whitespace-nowrap"
                            >
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Dismiss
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
