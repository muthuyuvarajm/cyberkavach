import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardList,
  Contrast,
  Download,
  Globe,
  Languages,
  Lock,
  MessageSquareWarning,
  Moon,
  Play,
  QrCode,
  Search,
  Server,
  Shield,
  ShieldCheck,
  Sun,
  Type as TypeIcon,
  Users,
  WifiOff,
} from 'lucide-react';
import type { ActiveModule, ScanType } from '../types/cyberkavach';
import {
  ARCHITECTURE_LAYERS,
  ARCHITECTURE_STAGES,
  GUIDE_FAQS,
  GUIDE_TOOL_WALKTHROUGHS,
  RISK_SCORE_BANDS,
  type ArchitectureStage,
  type GuideToolId,
} from '../utils/howToUseGuide';
import type { RiskLevel } from '../utils/threatEngine';
import { ENGLISH_GUIDE_BUNDLE, type GuideUiBundle } from '../data/guideBundle';
import {
  ENGLISH_EXTENDED_UI_BUNDLE,
  getUiText,
  localizeRiskLevel,
  type ExtendedUiBundle,
} from '../data/uiBundle';

interface HowToUseViewProps {
  bundle?: GuideUiBundle;
  uiBundle?: ExtendedUiBundle;
  localOnlyMode: boolean;
  darkMode: boolean;
  largeTextMode: boolean;
  highContrastMode: boolean;
  onToggleLocalOnly: () => void;
  onToggleDarkMode: () => void;
  onToggleLargeText: () => void;
  onToggleHighContrast: () => void;
  onNavigate: (module: ActiveModule) => void;
  onQuickCheck: (channel: ScanType, input: string) => void;
  onDownloadOfflineDemo?: () => void;
}

const TOOL_ICONS: Record<GuideToolId, React.ElementType> = {
  quick_check: Search,
  message: MessageSquareWarning,
  url: Globe,
  qr: QrCode,
  translate: Languages,
  community: Users,
};

const STAGE_ICONS: Record<ArchitectureStage['id'], React.ElementType> = {
  input: ClipboardList,
  browser_guard: Shield,
  ai_engine: Server,
  verdict_action: ShieldCheck,
};

function getBandBarClass(level: RiskLevel): string {
  if (level === 'Critical' || level === 'High') return 'bg-red-600 dark:bg-red-400';
  if (level === 'Medium') return 'bg-amber-500 dark:bg-amber-400';
  if (level === 'Safe') return 'bg-emerald-600 dark:bg-emerald-400';
  return 'bg-[#0F294A] dark:bg-[#38BDF8]';
}

function getBandTextClass(level: RiskLevel): string {
  if (level === 'Critical' || level === 'High') return 'text-red-700 dark:text-red-300';
  if (level === 'Medium') return 'text-amber-700 dark:text-amber-300';
  if (level === 'Safe') return 'text-emerald-700 dark:text-emerald-400';
  return 'text-[#0F294A] dark:text-[#38BDF8]';
}

export const HowToUseView: React.FC<HowToUseViewProps> = ({
  bundle = ENGLISH_GUIDE_BUNDLE,
  uiBundle = ENGLISH_EXTENDED_UI_BUNDLE,
  localOnlyMode,
  darkMode,
  largeTextMode,
  highContrastMode,
  onToggleLocalOnly,
  onToggleDarkMode,
  onToggleLargeText,
  onToggleHighContrast,
  onNavigate,
  onQuickCheck,
  onDownloadOfflineDemo,
}) => {
  const [selectedToolId, setSelectedToolId] = useState<GuideToolId>('quick_check');
  const [previewOffline, setPreviewOffline] = useState<boolean>(localOnlyMode);
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('safe-to-paste');

  useEffect(() => {
    setPreviewOffline(localOnlyMode);
  }, [localOnlyMode]);

  const activeToolBase = useMemo(
    () =>
      GUIDE_TOOL_WALKTHROUGHS.find((t) => t.id === selectedToolId) ??
      GUIDE_TOOL_WALKTHROUGHS[0],
    [selectedToolId]
  );

  const activeToolText = useMemo(
    () => bundle.tools.find((t) => t.id === selectedToolId) ?? bundle.tools[0],
    [bundle.tools, selectedToolId]
  );

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return bundle.faqs;
    return bundle.faqs.filter((faq) => {
      const baseFaq = GUIDE_FAQS.find((f) => f.id === faq.id);
      return (
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        Boolean(baseFaq?.keywords.some((kw) => kw.toLowerCase().includes(q)))
      );
    });
  }, [bundle.faqs, faqQuery]);

  const ActiveToolIcon = TOOL_ICONS[activeToolBase.id];

  return (
    <div className="space-y-8" data-testid="how-to-use-view">
      {/* Simple Intro Header */}
      <header className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,41,74,0.04)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-orange-600 dark:text-orange-400">
            {bundle.eyebrow}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-[-0.025em] leading-[1.15] text-balance">
            {bundle.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#b2c4da] leading-relaxed">
            {bundle.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="guide-try-demo-btn"
            onClick={() =>
              onQuickCheck('url', 'http://sbi-kyc-verify-update.xyz/pan-login')
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors text-center"
          >
            <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{bundle.trySafeDemoBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center"
          >
            {bundle.backOverviewBtn}
          </button>
        </div>
      </header>

      {/* Section 1: 3-Step Quick Start */}
      <section aria-label={bundle.quickStartTitle} className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#0F294A] dark:text-[#eef4fb]">
            {bundle.quickStartTitle}
          </h2>
          <span className="text-xs text-slate-500 dark:text-[#96abc6]">
            {bundle.quickStartSubtitle}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-slate-200 dark:divide-[#24344d] overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
          {bundle.quickSteps.map((step) => (
            <div key={step.num} className="p-5 sm:p-6 space-y-2">
              <span className="font-mono text-xs font-semibold text-orange-600 dark:text-orange-400 tabular-nums">
                {bundle.stepPrefix} {step.num}
              </span>
              <h3 className="font-display text-base font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Simple Architecture Diagram */}
      <section
        aria-label={bundle.archTitle}
        data-testid="architecture-diagram-section"
        className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]"
      >
        {/* Diagram Header + Online/Offline Path Switch */}
        <div className="p-6 border-b border-slate-200 dark:border-[#24344d] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.archTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-[#96abc6]">
              {bundle.archSubtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label={getUiText(uiBundle, 'archPathPreviewAriaLabel')}
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#0b1320] rounded-xl self-start md:self-auto"
          >
            <button
              type="button"
              data-testid="diagram-mode-online"
              aria-pressed={!previewOffline}
              onClick={() => setPreviewOffline(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                !previewOffline
                  ? 'bg-white dark:bg-[#162236] text-[#0F294A] dark:text-[#38BDF8] shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
              }`}
            >
              {bundle.onlineModeBtn}
            </button>
            <button
              type="button"
              data-testid="diagram-mode-offline"
              aria-pressed={previewOffline}
              onClick={() => setPreviewOffline(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                previewOffline
                  ? 'bg-white dark:bg-[#162236] text-[#0F294A] dark:text-[#38BDF8] shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
              }`}
            >
              {bundle.offlineModeBtn}
            </button>
          </div>
        </div>

        {/* Visual 4-Stage Flow Canvas */}
        <div className="p-5 sm:p-6 bg-[#f8fafc] dark:bg-[#0b1320] space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 lg:gap-4 items-stretch">
            {ARCHITECTURE_STAGES.map((stage, index) => {
              const localizedStage =
                bundle.archStages.find((s) => s.id === stage.id) ?? stage;
              const isBypassed = Boolean(previewOffline && stage.bypassedOffline);
              const summary =
                isBypassed && localizedStage.offlineSummary
                  ? localizedStage.offlineSummary
                  : localizedStage.summary;
              const highlights =
                isBypassed && localizedStage.offlineHighlights
                  ? localizedStage.offlineHighlights
                  : localizedStage.highlights;
              const StageIcon = isBypassed ? WifiOff : STAGE_ICONS[stage.id];
              const hasNext = index < ARCHITECTURE_STAGES.length - 1;
              const nextIsBypassed =
                hasNext &&
                Boolean(previewOffline && ARCHITECTURE_STAGES[index + 1].bypassedOffline);

              return (
                <div key={stage.id} className="relative flex flex-col">
                  <div
                    data-testid={`arch-stage-${stage.id}`}
                    data-bypassed={isBypassed ? 'true' : 'false'}
                    className={`flex-1 rounded-xl p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                      isBypassed
                        ? 'bg-slate-100/80 dark:bg-[#0e1726]/70 border border-dashed border-slate-300 dark:border-[#2d405e]'
                        : 'bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-[#96abc6] tabular-nums">
                          {stage.step} · {isBypassed ? bundle.bypassedLabel : localizedStage.where}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isBypassed
                              ? 'bg-slate-200/70 dark:bg-[#162236] text-slate-500 dark:text-[#7f99b8]'
                              : 'bg-blue-50 dark:bg-[#162236] text-[#0F294A] dark:text-[#38BDF8]'
                          }`}
                        >
                          <StageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3
                          className={`font-display text-sm font-semibold leading-snug ${
                            isBypassed
                              ? 'text-slate-500 dark:text-[#7f99b8]'
                              : 'text-[#0F294A] dark:text-[#eef4fb]'
                          }`}
                        >
                          {localizedStage.title}
                        </h3>
                        <p
                          className={`text-xs leading-relaxed ${
                            isBypassed
                              ? 'text-slate-500 dark:text-[#7f99b8]'
                              : 'text-slate-600 dark:text-[#b2c4da]'
                          }`}
                        >
                          {summary}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1.5 pt-2.5 border-t border-slate-200/80 dark:border-[#24344d]/90">
                      {highlights.map((item) => (
                        <li
                          key={item}
                          className={`flex items-start gap-1.5 text-[11px] leading-snug ${
                            isBypassed
                              ? 'text-slate-500 dark:text-[#7f99b8]'
                              : 'text-slate-700 dark:text-[#c7d6e8]'
                          }`}
                        >
                          <Check
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              isBypassed
                                ? 'text-slate-400 dark:text-[#6f85a6]'
                                : 'text-orange-600 dark:text-orange-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Desktop horizontal arrow connector between stages */}
                  {hasNext && (
                    <div
                      aria-hidden="true"
                      className={`hidden lg:flex absolute -end-4 top-1/2 -translate-y-1/2 z-10 w-5 h-5 rounded-full items-center justify-center border ${
                        nextIsBypassed || isBypassed
                          ? 'bg-slate-100 dark:bg-[#0e1726] border-dashed border-slate-300 dark:border-[#2d405e] text-slate-400 dark:text-[#6f85a6]'
                          : 'bg-white dark:bg-[#111b2b] border-slate-200 dark:border-[#24344d] text-orange-600 dark:text-orange-400'
                      }`}
                    >
                      <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                    </div>
                  )}

                  {/* Mobile vertical arrow connector between stages */}
                  {hasNext && (
                    <div
                      aria-hidden="true"
                      className="flex lg:hidden justify-center pt-2 text-orange-600 dark:text-orange-400"
                    >
                      <ArrowDown
                        className={`w-4 h-4 ${
                          nextIsBypassed || isBypassed
                            ? 'text-slate-400 dark:text-[#6f85a6]'
                            : ''
                        }`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Data Path Summary Line */}
          <div
            data-testid="arch-path-summary"
            className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600 dark:text-[#b2c4da]"
          >
            <div className="flex items-center gap-2">
              <Lock
                className="w-3.5 h-3.5 text-[#0F294A] dark:text-[#38BDF8] shrink-0"
                aria-hidden="true"
              />
              {previewOffline ? (
                <span>
                  <strong className="text-[#0F294A] dark:text-[#eef4fb]">
                    {bundle.directLocalTitle}
                  </strong>{' '}
                  {bundle.directLocalDesc}
                </span>
              ) : (
                <span>
                  <strong className="text-[#0F294A] dark:text-[#eef4fb]">
                    {bundle.hybridPathTitle}
                  </strong>{' '}
                  {bundle.hybridPathDesc}
                </span>
              )}
            </div>
            {previewOffline !== localOnlyMode && (
              <button
                type="button"
                onClick={onToggleLocalOnly}
                className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
              >
                {previewOffline
                  ? bundle.turnOnOfflineBtn
                  : bundle.switchToOnlineBtn}
              </button>
            )}
          </div>
        </div>

        {/* 3-Layer System Breakdown Strip */}
        <div className="border-t border-slate-200 dark:border-[#24344d] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-slate-200 dark:divide-[#24344d]">
          {ARCHITECTURE_LAYERS.map((layer, index) => {
            const localizedLayer = bundle.archLayers[index] ?? layer;
            const isPausedServer =
              previewOffline && (index === 2 || layer.name.startsWith('Server Layer'));
            return (
              <div key={layer.name} className="p-5 space-y-1.5">
                <div className="text-xs font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                  {localizedLayer.name}
                </div>
                <div className="text-[11px] font-medium text-orange-600 dark:text-orange-400">
                  {isPausedServer ? bundle.pausedOfflineRole : localizedLayer.role}
                </div>
                <p className="text-xs text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                  {localizedLayer.items}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Interactive Tool-by-Tool Walkthrough */}
      <section
        aria-label={bundle.toolsTitle}
        className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]"
      >
        <div className="p-6 border-b border-slate-200 dark:border-[#24344d] space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.toolsTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#96abc6]">
              {bundle.toolsSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={bundle.toolsTitle}
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0b1320] rounded-xl"
          >
            {GUIDE_TOOL_WALKTHROUGHS.map((tool) => {
              const localizedTool =
                bundle.tools.find((t) => t.id === tool.id) ?? tool;
              const isSelected = tool.id === selectedToolId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`guide-tab-${tool.id}`}
                  onClick={() => setSelectedToolId(tool.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-center ${
                    isSelected
                      ? 'bg-white dark:bg-[#162236] text-[#0F294A] dark:text-[#38BDF8] shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
                  }`}
                >
                  {localizedTool.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          data-testid="guide-tool-panel"
          className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-slate-200 dark:divide-[#24344d]"
        >
          {/* Left: Numbered Steps */}
          <div className="lg:col-span-7 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-[#162236] border border-slate-200 dark:border-[#2d405e] flex items-center justify-center text-[#0F294A] dark:text-[#38BDF8] shrink-0">
                <ActiveToolIcon className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                  {activeToolText.label}
                </h3>
                <p className="text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                  {activeToolText.whenToUse}
                </p>
              </div>
            </div>

            <ol className="space-y-3 pt-1">
              {activeToolText.steps.map((stepText, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-700 dark:text-[#c7d6e8] leading-relaxed"
                >
                  <span className="font-mono text-xs font-semibold text-orange-600 dark:text-orange-400 mt-0.5 tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: Sample Input, Tip & Direct Launch Actions */}
          <div className="lg:col-span-5 p-6 bg-[#f8fafc] dark:bg-[#0b1320] flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-[#c7d6e8]">
                  {bundle.safeExampleLabel}
                </div>
                <div className="p-3 bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-xl font-mono text-xs text-[#0F294A] dark:text-[#eef4fb] break-words leading-relaxed">
                  {activeToolBase.exampleInput}
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                <ShieldCheck
                  className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#0F294A] dark:text-[#eef4fb]">{bundle.safetyTipLabel}</strong>{' '}
                  {activeToolText.tip}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200 dark:border-[#24344d]">
              {activeToolBase.liveDemo && (
                <button
                  type="button"
                  data-testid="guide-launch-demo-btn"
                  onClick={() =>
                    onQuickCheck(
                      activeToolBase.liveDemo!.channel,
                      activeToolBase.liveDemo!.payload
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors text-center"
                >
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{activeToolText.liveDemoLabel || activeToolBase.liveDemo.label}</span>
                </button>
              )}
              <button
                type="button"
                data-testid="guide-open-module-btn"
                onClick={() => onNavigate(activeToolBase.targetModule)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-xl transition-colors text-center"
              >
                <span>{bundle.openPrefix} {activeToolText.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Understanding Your Cyber Risk Score (0-100) */}
      <section aria-label={bundle.riskBandsTitle} className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#0F294A] dark:text-[#eef4fb]">
            {bundle.riskBandsTitle}
          </h2>
          <span className="text-xs text-slate-500 dark:text-[#96abc6]">
            {bundle.riskBandsSubtitle}
          </span>
        </div>

        <div className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
          <ul className="divide-y divide-slate-200 dark:divide-[#24344d]">
            {RISK_SCORE_BANDS.map((band) => {
              const localizedBand =
                bundle.riskBands.find((b) => b.level === band.level) ?? band;
              return (
                <li
                  key={band.level}
                  className="p-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center"
                >
                  <div className="md:col-span-3 flex items-center justify-between md:justify-start gap-3">
                    <div className="space-y-0.5">
                      <div className={`text-sm font-semibold ${getBandTextClass(band.level)}`}>
                        {localizeRiskLevel(band.level, uiBundle)}
                      </div>
                      <div className="font-mono text-xs text-slate-500 dark:text-[#96abc6] tabular-nums">
                        {bundle.scorePrefix} {band.range}
                      </div>
                    </div>
                    <div
                      aria-hidden="true"
                      className="grid grid-cols-5 gap-1 w-20 shrink-0"
                    >
                      {[1, 2, 3, 4, 5].map((seg) => (
                        <span
                          key={seg}
                          className={`h-1.5 rounded-[1px] ${
                            seg <= band.segments
                              ? getBandBarClass(band.level)
                              : 'bg-slate-200 dark:bg-[#1d2d47]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="md:col-span-5 text-xs sm:text-sm text-slate-700 dark:text-[#c7d6e8] leading-relaxed">
                    {localizedBand.meaning}
                  </p>
                  <p className="md:col-span-4 text-xs text-slate-500 dark:text-[#96abc6] leading-relaxed">
                    <strong className="text-slate-700 dark:text-[#eef4fb]">{bundle.nextStepLabel}</strong>{' '}
                    {localizedBand.recommendedAction}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Section 5: Privacy, Language & Accessibility Controls */}
      <section aria-label={bundle.controlsTitle} className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#0F294A] dark:text-[#eef4fb]">
            {bundle.controlsTitle}
          </h2>
          <span className="text-xs text-slate-500 dark:text-[#96abc6]">
            {bundle.controlsSubtitle}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                <WifiOff className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
                <span>{bundle.offlineCardTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                {bundle.offlineCardDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleLocalOnly}
                aria-pressed={localOnlyMode}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors text-center ${
                  localOnlyMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-300'
                    : 'bg-[#f8fafc] dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{localOnlyMode ? bundle.offlineActiveBtn : bundle.offlineTryBtn}</span>
              </button>
              {onDownloadOfflineDemo && (
                <button
                  type="button"
                  data-testid="guide-download-offline-demo-btn"
                  onClick={onDownloadOfflineDemo}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-300 dark:border-[#2d405e] bg-[#f8fafc] dark:bg-[#162236] text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#1d2d47] transition-colors text-center"
                >
                  <Download className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
                  <span>{uiBundle.offlineDemoBtn}</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                {darkMode ? (
                  <Sun className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0F294A] shrink-0" aria-hidden="true" />
                )}
                <span>{bundle.themeCardTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
                {bundle.themeCardDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-pressed={darkMode}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-300 dark:border-[#2d405e] bg-[#f8fafc] dark:bg-[#162236] text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#1d2d47] transition-colors text-center"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span>{darkMode ? bundle.switchLightBtn : bundle.switchDarkBtn}</span>
              </button>
              <button
                type="button"
                onClick={onToggleLargeText}
                aria-pressed={largeTextMode}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors text-center ${
                  largeTextMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-300'
                    : 'bg-[#f8fafc] dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <TypeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{largeTextMode ? bundle.textPlusOnBtn : bundle.textPlusBtn}</span>
              </button>
              <button
                type="button"
                onClick={onToggleHighContrast}
                aria-pressed={highContrastMode}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors text-center ${
                  highContrastMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-300'
                    : 'bg-[#f8fafc] dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{highContrastMode ? bundle.contrastOnBtn : bundle.contrastBtn}</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              <Lock className="w-4 h-4 text-[#0F294A] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
              <span>{bundle.piiCardTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
              {bundle.piiCardDesc}
            </p>
          </div>

          <div className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              <Languages className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
              <span>{bundle.langCardTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
              {bundle.langCardDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Section 6: Frequently Asked Questions */}
      <section
        aria-label={bundle.faqTitle}
        className="bg-white dark:bg-[#111b2b] border border-slate-200/90 dark:border-[#24344d] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]"
      >
        <div className="p-6 border-b border-slate-200 dark:border-[#24344d] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.faqTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#96abc6]">
              {bundle.faqSubtitle}
            </p>
          </div>
          <div className="relative sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-[#7f99b8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              aria-label={bundle.faqTitle}
              placeholder={bundle.faqSearchPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] ps-8 pe-3 py-1.5 text-xs text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f99b8] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.faqNoMatch}
            </p>
            <button
              type="button"
              onClick={() => setFaqQuery('')}
              className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline"
            >
              {bundle.faqShowAllBtn}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-[#24344d]">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    data-testid={`faq-toggle-${faq.id}`}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-6 py-4 text-start flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-[#162236]/60 transition-colors"
                  >
                    <span className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 dark:text-[#96abc6] shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-orange-600 dark:text-orange-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      data-testid={`faq-answer-${faq.id}`}
                      className="px-6 pb-5 text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
