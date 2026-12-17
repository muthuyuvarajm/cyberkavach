import type { SupportedLanguage } from '../types/cyberkavach.ts';
import {
  EN_CATALOG_HASH,
  EN_UI_CATALOG,
  getUiText,
  type ExtendedUiBundle,
  type LocalizedAdvisoryText,
  type LocalizedAwarenessCardText,
} from './en.ts';
import { TA_UI_CATALOG } from './ta.ts';

export type { ExtendedUiBundle, LocalizedAdvisoryText, LocalizedAwarenessCardText };
export { EN_CATALOG_HASH, EN_UI_CATALOG, getUiText, TA_UI_CATALOG };

export const ENGLISH_EXTENDED_UI_BUNDLE = EN_UI_CATALOG;
export const TAMIL_EXTENDED_UI_BUNDLE = TA_UI_CATALOG;

export function getStaticExtendedUiBundle(language: SupportedLanguage): ExtendedUiBundle {
  if (language === 'ta') return TA_UI_CATALOG;
  return EN_UI_CATALOG;
}

export function mergeExtendedUiBundle(
  base: ExtendedUiBundle,
  raw: unknown
): ExtendedUiBundle {
  if (!raw || typeof raw !== 'object') return base;
  const src = raw as Record<string, unknown>;
  const merged: ExtendedUiBundle = { ...base };

  (Object.keys(base) as Array<keyof ExtendedUiBundle>).forEach((key) => {
    if (key === 'awarenessCards' || key === 'seededAdvisories') return;
    const val = src[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      (merged as unknown as Record<string, unknown>)[key] = val.trim();
    }
  });

  if (Array.isArray(src.awarenessCards)) {
    const cards: unknown[] = src.awarenessCards;
    const mapById = new Map<string, Record<string, unknown>>();
    cards.forEach((card) => {
      if (card && typeof card === 'object' && typeof (card as Record<string, unknown>).id === 'string') {
        mapById.set((card as Record<string, unknown>).id as string, card as Record<string, unknown>);
      }
    });
    merged.awarenessCards = base.awarenessCards.map((origCard, idx) => {
      const indexed = cards[idx];
      const candidate =
        mapById.get(origCard.id) ??
        (indexed && typeof indexed === 'object'
          ? (indexed as Record<string, unknown>)
          : undefined);
      if (!candidate) return origCard;
      const nextTips = Array.isArray(candidate.safetyTips)
        ? candidate.safetyTips.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        : origCard.safetyTips;
      return {
        id: origCard.id,
        scamType:
          typeof candidate.scamType === 'string' && candidate.scamType.trim()
            ? candidate.scamType.trim()
            : origCard.scamType,
        title:
          typeof candidate.title === 'string' && candidate.title.trim()
            ? candidate.title.trim()
            : origCard.title,
        channel:
          typeof candidate.channel === 'string' && candidate.channel.trim()
            ? candidate.channel.trim()
            : origCard.channel,
        whyRisky:
          typeof candidate.whyRisky === 'string' && candidate.whyRisky.trim()
            ? candidate.whyRisky.trim()
            : origCard.whyRisky,
        safetyTips: nextTips.length > 0 ? nextTips : origCard.safetyTips,
      };
    });
  }

  if (Array.isArray(src.seededAdvisories)) {
    const advs: unknown[] = src.seededAdvisories;
    const mapById = new Map<string, Record<string, unknown>>();
    advs.forEach((adv) => {
      if (adv && typeof adv === 'object' && typeof (adv as Record<string, unknown>).id === 'string') {
        mapById.set((adv as Record<string, unknown>).id as string, adv as Record<string, unknown>);
      }
    });
    merged.seededAdvisories = base.seededAdvisories.map((origAdv, idx) => {
      const indexed = advs[idx];
      const candidate =
        mapById.get(origAdv.id) ??
        (indexed && typeof indexed === 'object'
          ? (indexed as Record<string, unknown>)
          : undefined);
      if (!candidate) return origAdv;
      return {
        id: origAdv.id,
        title:
          typeof candidate.title === 'string' && candidate.title.trim()
            ? candidate.title.trim()
            : origAdv.title,
        indicator:
          typeof candidate.indicator === 'string' && candidate.indicator.trim()
            ? candidate.indicator.trim()
            : origAdv.indicator,
        description:
          typeof candidate.description === 'string' && candidate.description.trim()
            ? candidate.description.trim()
            : origAdv.description,
      };
    });
  }

  return merged;
}

export function localizeRiskLevel(level: string, bundle: ExtendedUiBundle): string {
  switch (level) {
    case 'Critical':
      return bundle.riskLevelCritical;
    case 'High':
      return bundle.riskLevelHigh;
    case 'Medium':
      return bundle.riskLevelMedium;
    case 'Low':
      return bundle.riskLevelLow;
    case 'Safe':
      return bundle.riskLevelSafe;
    default:
      return level;
  }
}

export function localizeConfidence(confidence: string, bundle: ExtendedUiBundle): string {
  switch (confidence) {
    case 'High':
      return bundle.confidenceHigh;
    case 'Medium':
      return bundle.confidenceMedium;
    case 'Low':
      return bundle.confidenceLow;
    default:
      return confidence;
  }
}

export function localizeSeverity(severity: string | undefined, bundle: ExtendedUiBundle): string {
  switch ((severity ?? 'medium').toLowerCase()) {
    case 'critical':
      return bundle.riskLevelCritical;
    case 'high':
      return bundle.riskLevelHigh;
    case 'medium':
      return bundle.riskLevelMedium;
    case 'low':
      return bundle.riskLevelLow;
    case 'info':
      return bundle.severityInfo;
    default:
      return severity ?? '';
  }
}

export function localizeUrlSampleLabel(id: string, fallback: string, bundle: ExtendedUiBundle): string {
  switch (id) {
    case 'phish-sbi':
      return bundle.sampleUrlSbi;
    case 'phish-ip':
      return bundle.sampleUrlIp;
    case 'phish-shortener':
      return bundle.sampleUrlShort;
    case 'safe-sbi':
      return bundle.sampleUrlSafeSbi;
    case 'safe-gov':
      return bundle.sampleUrlSafeGov;
    default:
      return fallback;
  }
}

export function localizeMessageSampleLabel(id: string, fallback: string, bundle: ExtendedUiBundle): string {
  switch (id) {
    case 'kyc-freeze':
      return bundle.sampleMsgKyc;
    case 'parcel-scam':
      return bundle.sampleMsgParcel;
    case 'job-lure':
      return bundle.sampleMsgJob;
    case 'legit-alert':
      return bundle.sampleMsgSafeBank;
    case 'legit-delivery':
      return bundle.sampleMsgSafeOrder;
    default:
      return fallback;
  }
}

export function localizeQrSampleText(
  id: string,
  fallbackLabel: string,
  fallbackCaption: string,
  bundle: ExtendedUiBundle
): { label: string; caption: string } {
  switch (id) {
    case 'qr-upi-refund-scam':
      return { label: bundle.sampleQrRefundTitle, caption: bundle.sampleQrRefundCaption };
    case 'qr-phish-kyc':
      return { label: bundle.sampleQrPhishTitle, caption: bundle.sampleQrPhishCaption };
    case 'qr-safe-merchant':
      return { label: bundle.sampleQrSafeTitle, caption: bundle.sampleQrSafeCaption };
    default:
      return { label: fallbackLabel, caption: fallbackCaption };
  }
}
