import React from 'react';
import { ArrowRight, MessageSquareWarning, PhoneCall, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ScanType } from '../types/cyberkavach';
import { INDIAN_AWARENESS_SCAMS } from '../data/awarenessScams';
import type { ExtendedUiBundle } from '../data/uiBundle';

interface AwarenessViewProps {
  bundle: ExtendedUiBundle;
  onCheckExample: (channel: ScanType, input: string) => void;
}

export const AwarenessView: React.FC<AwarenessViewProps> = ({
  bundle,
  onCheckExample,
}) => {
  const cardById = new Map(bundle.awarenessCards.map((c) => [c.id, c]));

  return (
    <div className="space-y-6" data-testid="awareness-view">
      <header className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 sm:p-7 shadow-[0_1px_2px_rgba(15,41,74,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{bundle.awarenessNav}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight">
            {bundle.awarenessTitle}
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#b2c4da] leading-relaxed">
            {bundle.awarenessSubtitle}
          </p>
        </div>

        <div className="bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-200 dark:border-[#24344d] rounded-xl p-4 flex items-start gap-3 lg:max-w-xs shrink-0">
          <PhoneCall className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="space-y-1 text-xs">
            <div className="font-semibold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.helplineTitle}
            </div>
            <p className="text-slate-600 dark:text-[#b2c4da] leading-relaxed">
              {bundle.helplineNote}
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5" data-testid="awareness-scam-cards">
        {INDIAN_AWARENESS_SCAMS.map((scam, index) => {
          const localized = cardById.get(scam.id);
          const title = localized?.title ?? scam.title;
          const scamType = localized?.scamType ?? scam.scamType;
          const channel = localized?.channel ?? scam.channel;
          const whyRisky = localized?.whyRisky ?? scam.whyRisky;
          const tips = localized?.safetyTips ?? scam.safetyTips;

          return (
            <article
              key={scam.id}
              data-testid={`awareness-card-${scam.id}`}
              className="bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-[0_1px_2px_rgba(15,41,74,0.04)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
                    <span className="font-mono tabular-nums text-[#0F294A] dark:text-[#38BDF8]">
                      0{index + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{scamType}</span>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-[#8fa5c2]">
                    {channel}
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-[#eef4fb] leading-snug">
                  {title}
                </h2>

                <div className="p-3.5 rounded-xl bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-200 dark:border-[#24344d] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-[#8fa5c2]">
                    <MessageSquareWarning className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
                    <span>{bundle.realisticExampleLabel}</span>
                  </div>
                  <p className="font-mono text-xs text-slate-800 dark:text-[#e2ecf8] break-words leading-relaxed">
                    &ldquo;{scam.exampleText}&rdquo;
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#0F294A] dark:text-[#38BDF8]">
                    {bundle.whyRiskyHeading}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-[#c7d6e8] leading-relaxed">
                    {whyRisky}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-[#1e2c42]">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-[#96abc6]">
                    {bundle.tipsLabel}
                  </h3>
                  <ul className="space-y-1.5">
                    {tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-[#c7d6e8] leading-relaxed"
                      >
                        <ShieldCheck
                          className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#1e2c42] flex items-center justify-end">
                <button
                  type="button"
                  data-testid={`awareness-check-${scam.id}`}
                  onClick={() => onCheckExample(scam.checkChannel, scam.exampleText)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-xl transition-colors text-center"
                >
                  <span>{bundle.checkThisExampleBtn}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 dark:text-[#8fa5c2] text-center pt-1">
        {bundle.disclaimerText}
      </p>
    </div>
  );
};
