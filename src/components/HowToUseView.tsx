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
  filterGuideFaqs,
  getArchitectureStageSummary,
  getGuideToolById,
  GUIDE_QUICK_STEPS,
  GUIDE_TOOL_WALKTHROUGHS,
  RISK_SCORE_BANDS,
  type ArchitectureStage,
  type GuideToolId,
} from '../utils/howToUseGuide';
import type { RiskLevel } from '../utils/threatEngine';

interface HowToUseViewProps {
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
  return 'bg-stone-500 dark:bg-stone-400';
}

function getBandTextClass(level: RiskLevel): string {
  if (level === 'Critical' || level === 'High') return 'text-red-700 dark:text-red-300';
  if (level === 'Medium') return 'text-amber-700 dark:text-amber-300';
  if (level === 'Safe') return 'text-emerald-700 dark:text-emerald-400';
  return 'text-stone-700 dark:text-[#c7d6d0]';
}

export const HowToUseView: React.FC<HowToUseViewProps> = ({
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

  const activeTool = useMemo(() => getGuideToolById(selectedToolId), [selectedToolId]);
  const filteredFaqs = useMemo(() => filterGuideFaqs(faqQuery), [faqQuery]);
  const ActiveToolIcon = TOOL_ICONS[activeTool.id];

  return (
    <div className="space-y-8" data-testid="how-to-use-view">
      {/* Simple Intro Header */}
      <header className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(17,24,21,0.03)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
            Simple Guide · How CYBERKAVACH Works
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111815] dark:text-[#eef4f1] tracking-[-0.025em] leading-[1.15] text-balance">
            How to Use CYBERKAVACH
          </h1>
          <p className="text-sm sm:text-[15px] text-stone-600 dark:text-[#a6bab2] leading-relaxed">
            Check any suspicious SMS, link, or QR code in seconds—no technical skills or account sign-in needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="guide-try-demo-btn"
            onClick={() =>
              onQuickCheck('url', 'http://sbi-kyc-verify-update.xyz/pan-login')
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            Try a Safe Live Scan
          </button>
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Back to Overview
          </button>
        </div>
      </header>

      {/* Section 1: 3-Step Quick Start */}
      <section aria-label="Quick start in 3 steps" className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
            Start in 3 Easy Steps
          </h2>
          <span className="text-xs text-stone-500 dark:text-[#96aaa2]">
            Takes under 15 seconds per check
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-stone-200 dark:divide-[#24302c] overflow-hidden shadow-[0_1px_2px_rgba(17,24,21,0.03)]">
          {GUIDE_QUICK_STEPS.map((step) => (
            <div key={step.num} className="p-5 sm:p-6 space-y-2">
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Step {step.num}
              </span>
              <h3 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1]">
                {step.title}
              </h3>
              <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Simple Architecture Diagram */}
      <section
        aria-label="Simple system architecture diagram"
        data-testid="architecture-diagram-section"
        className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(17,24,21,0.03)]"
      >
        {/* Diagram Header + Online/Offline Path Switch */}
        <div className="p-6 border-b border-stone-200 dark:border-[#24302c] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
              How It Works — Simple Architecture
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-[#96aaa2]">
              Follow how your text, link, or QR moves safely from input to verdict.
            </p>
          </div>

          <div
            role="group"
            aria-label="Preview architecture data path"
            className="inline-flex items-center p-1 bg-stone-100 dark:bg-[#0e1412] rounded-xl self-start md:self-auto"
          >
            <button
              type="button"
              data-testid="diagram-mode-online"
              aria-pressed={!previewOffline}
              onClick={() => setPreviewOffline(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                !previewOffline
                  ? 'bg-white dark:bg-[#1b2421] text-[#111815] dark:text-emerald-300 shadow-xs font-semibold'
                  : 'text-stone-600 dark:text-[#96aaa2] hover:text-[#111815] dark:hover:text-[#eef4f1]'
              }`}
            >
              Online AI + Rules
            </button>
            <button
              type="button"
              data-testid="diagram-mode-offline"
              aria-pressed={previewOffline}
              onClick={() => setPreviewOffline(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                previewOffline
                  ? 'bg-white dark:bg-[#1b2421] text-[#111815] dark:text-emerald-300 shadow-xs font-semibold'
                  : 'text-stone-600 dark:text-[#96aaa2] hover:text-[#111815] dark:hover:text-[#eef4f1]'
              }`}
            >
              Offline (Local-Only)
            </button>
          </div>
        </div>

        {/* Visual 4-Stage Flow Canvas */}
        <div className="p-5 sm:p-6 bg-[#fafaf8] dark:bg-[#0e1412] space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 lg:gap-4 items-stretch">
            {ARCHITECTURE_STAGES.map((stage, index) => {
              const { summary, highlights, isBypassed } = getArchitectureStageSummary(
                stage,
                previewOffline
              );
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
                        ? 'bg-stone-100/80 dark:bg-[#111715]/70 border border-dashed border-stone-300 dark:border-[#2a3833]'
                        : 'bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-stone-500 dark:text-[#96aaa2] tabular-nums">
                          {stage.step} · {isBypassed ? 'Bypassed' : stage.where}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isBypassed
                              ? 'bg-stone-200/70 dark:bg-[#1b2421] text-stone-500 dark:text-[#7f948c]'
                              : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          <StageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3
                          className={`font-display text-sm font-semibold leading-snug ${
                            isBypassed
                              ? 'text-stone-500 dark:text-[#8ea39b]'
                              : 'text-[#111815] dark:text-[#eef4f1]'
                          }`}
                        >
                          {stage.title}
                        </h3>
                        <p
                          className={`text-xs leading-relaxed ${
                            isBypassed
                              ? 'text-stone-500 dark:text-[#7f948c]'
                              : 'text-stone-600 dark:text-[#a6bab2]'
                          }`}
                        >
                          {summary}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1.5 pt-2.5 border-t border-stone-200/80 dark:border-[#24302c]/90">
                      {highlights.map((item) => (
                        <li
                          key={item}
                          className={`flex items-start gap-1.5 text-[11px] leading-snug ${
                            isBypassed
                              ? 'text-stone-500 dark:text-[#8ea39b]'
                              : 'text-stone-700 dark:text-[#c7d6d0]'
                          }`}
                        >
                          <Check
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              isBypassed
                                ? 'text-stone-400 dark:text-[#6f857d]'
                                : 'text-emerald-700 dark:text-emerald-400'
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
                          ? 'bg-stone-100 dark:bg-[#111715] border-dashed border-stone-300 dark:border-[#2a3833] text-stone-400 dark:text-[#6f857d]'
                          : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                    </div>
                  )}

                  {/* Mobile vertical arrow connector between stages */}
                  {hasNext && (
                    <div
                      aria-hidden="true"
                      className="flex lg:hidden justify-center pt-2 text-emerald-700 dark:text-emerald-400"
                    >
                      <ArrowDown
                        className={`w-4 h-4 ${
                          nextIsBypassed || isBypassed
                            ? 'text-stone-400 dark:text-[#6f857d]'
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
            className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-stone-600 dark:text-[#a6bab2]"
          >
            <div className="flex items-center gap-2">
              <Lock
                className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              {previewOffline ? (
                <span>
                  <strong className="text-[#111815] dark:text-[#eef4f1]">
                    Direct Local Path:
                  </strong>{' '}
                  01 Safe Input → 02 Privacy Mask &amp; Fast Rules → 04 Clear Verdict (0 bytes sent online).
                </span>
              ) : (
                <span>
                  <strong className="text-[#111815] dark:text-[#eef4f1]">
                    Protected Hybrid Path:
                  </strong>{' '}
                  01 Safe Input → 02 Auto-Mask PII → 03 Secure AI Explanation (masked text only) → 04 Clear Verdict.
                </span>
              )}
            </div>
            {previewOffline !== localOnlyMode && (
              <button
                type="button"
                onClick={onToggleLocalOnly}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
              >
                {previewOffline
                  ? 'Turn on Offline Mode now'
                  : 'Switch back to Online Mode'}
              </button>
            )}
          </div>
        </div>

        {/* 3-Layer System Breakdown Strip */}
        <div className="border-t border-stone-200 dark:border-[#24302c] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-stone-200 dark:divide-[#24302c]">
          {ARCHITECTURE_LAYERS.map((layer) => {
            const isPausedServer =
              previewOffline && layer.name.startsWith('Server Layer');
            return (
              <div key={layer.name} className="p-5 space-y-1.5">
                <div className="text-xs font-semibold text-[#111815] dark:text-[#eef4f1]">
                  {layer.name}
                </div>
                <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {isPausedServer ? 'Paused in Offline Mode (zero network calls)' : layer.role}
                </div>
                <p className="text-xs text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                  {layer.items}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Interactive Tool-by-Tool Walkthrough */}
      <section
        aria-label="Tool-by-tool interactive guide"
        className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(17,24,21,0.03)]"
      >
        <div className="p-6 border-b border-stone-200 dark:border-[#24302c] space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
              How to Use Each Tool
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#96aaa2]">
              Pick any tool below for 3 simple steps and a safe example to try.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select a CYBERKAVACH tool to learn"
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-[#0e1412] rounded-xl"
          >
            {GUIDE_TOOL_WALKTHROUGHS.map((tool) => {
              const isSelected = tool.id === selectedToolId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`guide-tab-${tool.id}`}
                  onClick={() => setSelectedToolId(tool.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-white dark:bg-[#1b2421] text-[#111815] dark:text-emerald-300 shadow-xs font-semibold'
                      : 'text-stone-600 dark:text-[#96aaa2] hover:text-[#111815] dark:hover:text-[#eef4f1]'
                  }`}
                >
                  {tool.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          data-testid="guide-tool-panel"
          className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-stone-200 dark:divide-[#24302c]"
        >
          {/* Left: Numbered Steps */}
          <div className="lg:col-span-7 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                <ActiveToolIcon className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[#111815] dark:text-[#eef4f1]">
                  {activeTool.label}
                </h3>
                <p className="text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                  {activeTool.whenToUse}
                </p>
              </div>
            </div>

            <ol className="space-y-3 pt-1">
              {activeTool.steps.map((stepText, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-stone-700 dark:text-[#c7d6d0] leading-relaxed"
                >
                  <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: Sample Input, Tip & Direct Launch Actions */}
          <div className="lg:col-span-5 p-6 bg-[#fafaf8] dark:bg-[#0e1412] flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-stone-700 dark:text-[#c7d6d0]">
                  Safe example to try
                </div>
                <div className="p-3 bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#24302c] rounded-xl font-mono text-xs text-[#111815] dark:text-[#eef4f1] break-words leading-relaxed">
                  {activeTool.exampleInput}
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#111815] dark:text-[#eef4f1]">Safety tip:</strong>{' '}
                  {activeTool.tip}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-stone-200 dark:border-[#24302c]">
              {activeTool.liveDemo && (
                <button
                  type="button"
                  data-testid="guide-launch-demo-btn"
                  onClick={() =>
                    onQuickCheck(
                      activeTool.liveDemo!.channel,
                      activeTool.liveDemo!.payload
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  {activeTool.liveDemo.label}
                </button>
              )}
              <button
                type="button"
                data-testid="guide-open-module-btn"
                onClick={() => onNavigate(activeTool.targetModule)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#111815] dark:text-[#eef4f1] bg-white dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-50 dark:hover:bg-[#232f2b] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Open {activeTool.label}
                <ArrowRight className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Understanding Your Cyber Risk Score (0-100) */}
      <section aria-label="How to read your Cyber Risk Score" className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
            Reading Your Risk Score (0–100)
          </h2>
          <span className="text-xs text-stone-500 dark:text-[#96aaa2]">
            Higher score = higher scam risk
          </span>
        </div>

        <div className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(17,24,21,0.03)]">
          <ul className="divide-y divide-stone-200 dark:divide-[#24302c]">
            {RISK_SCORE_BANDS.map((band) => (
              <li
                key={band.level}
                className="p-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center"
              >
                <div className="md:col-span-3 flex items-center justify-between md:justify-start gap-3">
                  <div className="space-y-0.5">
                    <div className={`text-sm font-semibold ${getBandTextClass(band.level)}`}>
                      {band.level}
                    </div>
                    <div className="font-mono text-xs text-stone-500 dark:text-[#96aaa2] tabular-nums">
                      Score {band.range}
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
                            : 'bg-stone-200 dark:bg-[#1e2925]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="md:col-span-5 text-xs sm:text-sm text-stone-700 dark:text-[#c7d6d0] leading-relaxed">
                  {band.meaning}
                </p>
                <p className="md:col-span-4 text-xs text-stone-500 dark:text-[#96aaa2] leading-relaxed">
                  <strong className="text-stone-700 dark:text-[#eef4f1]">Next step:</strong>{' '}
                  {band.recommendedAction}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 5: Privacy, Language & Accessibility Controls */}
      <section aria-label="Privacy and accessibility controls" className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
            Privacy &amp; Display Controls
          </h2>
          <span className="text-xs text-stone-500 dark:text-[#96aaa2]">
            Try toggling any setting right here
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                <WifiOff className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Offline (Local-Only) Mode</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                Runs scam, link, and QR checks inside your browser with zero network requests.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleLocalOnly}
                aria-pressed={localOnlyMode}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  localOnlyMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[#fafaf8] dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] text-[#111815] dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#232f2b]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                {localOnlyMode ? 'Offline Mode: Active' : 'Try Offline Mode'}
              </button>
              {onDownloadOfflineDemo && (
                <button
                  type="button"
                  data-testid="guide-download-offline-demo-btn"
                  onClick={onDownloadOfflineDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-stone-300 dark:border-[#2a3833] bg-[#fafaf8] dark:bg-[#1b2421] text-[#111815] dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#232f2b] transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  Download Offline Demo (.html)
                </button>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                {darkMode ? (
                  <Sun className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                )}
                <span>Light, Obsidian Dark &amp; Text+</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
                Switch light or dark theme, enlarge text with Text+, or turn on High-Contrast borders.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-pressed={darkMode}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-stone-300 dark:border-[#2a3833] bg-[#fafaf8] dark:bg-[#1b2421] text-[#111815] dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#232f2b] transition-colors whitespace-nowrap"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
                {darkMode ? 'Switch to Light' : 'Switch to Obsidian'}
              </button>
              <button
                type="button"
                onClick={onToggleLargeText}
                aria-pressed={largeTextMode}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  largeTextMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[#fafaf8] dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] text-[#111815] dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#232f2b]'
                }`}
              >
                <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
                {largeTextMode ? 'Text+: On' : 'Text+'}
              </button>
              <button
                type="button"
                onClick={onToggleHighContrast}
                aria-pressed={highContrastMode}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  highContrastMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[#fafaf8] dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] text-[#111815] dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#232f2b]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                {highContrastMode ? 'Contrast: On' : 'Contrast'}
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
              <Lock className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Automatic PII Masking</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
              OTPs, phone numbers, Aadhaar, PAN, emails, and card digits are masked automatically before AI analysis or saving.
            </p>
          </div>

          <div className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
              <Languages className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>57 UI &amp; 115 Translation Languages</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed">
              Switch the interface language (including RTL scripts) and use Listen, Copy, or Print inside every risk report.
            </p>
          </div>
        </div>
      </section>

      {/* Section 6: Frequently Asked Questions */}
      <section
        aria-label="Frequently asked questions"
        className="bg-white dark:bg-[#131917] border border-stone-200/90 dark:border-[#24302c] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(17,24,21,0.03)]"
      >
        <div className="p-6 border-b border-stone-200 dark:border-[#24302c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111815] dark:text-[#eef4f1]">
              Common Questions &amp; Emergency Help
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#96aaa2]">
              Quick answers about safety, accounts, offline mode, and urgent next steps.
            </p>
          </div>
          <div className="relative sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-stone-400 dark:text-[#7f948c] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              aria-label="Search help questions"
              placeholder="Search (e.g. OTP, offline)…"
              className="w-full rounded-xl border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#0e1412] ps-8 pe-3 py-1.5 text-xs text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#111815] dark:text-[#eef4f1]">
              No matching help topics
            </p>
            <button
              type="button"
              onClick={() => setFaqQuery('')}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Show all questions
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone-200 dark:divide-[#24302c]">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    data-testid={`faq-toggle-${faq.id}`}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-6 py-4 text-start flex items-center justify-between gap-4 hover:bg-stone-50/70 dark:hover:bg-[#1b2421]/60 transition-colors"
                  >
                    <span className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-500 dark:text-[#96aaa2] shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-emerald-700 dark:text-emerald-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      data-testid={`faq-answer-${faq.id}`}
                      className="px-6 pb-5 text-sm text-stone-600 dark:text-[#a6bab2] leading-relaxed"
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
