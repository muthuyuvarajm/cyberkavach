import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach.ts';
import type { ThreatSignal } from '../utils/threatEngine.ts';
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

const SIGNAL_KEY_MAP: Record<
  string,
  { titleKey: keyof ExtendedUiBundle; detailKey: keyof ExtendedUiBundle }
> = {
  'invalid-url': { titleKey: 'sigTitleInvalidUrl', detailKey: 'sigDetailInvalidUrl' },
  'insecure-http': { titleKey: 'sigTitleInsecureHttp', detailKey: 'sigDetailInsecureHttp' },
  'ip-address-host': { titleKey: 'sigTitleIpHost', detailKey: 'sigDetailIpHost' },
  'punycode-homograph': { titleKey: 'sigTitlePunycode', detailKey: 'sigDetailPunycode' },
  'at-symbol-obfuscation': { titleKey: 'sigTitleAtObfuscation', detailKey: 'sigDetailAtObfuscation' },
  'url-shortener': { titleKey: 'sigTitleUrlShortener', detailKey: 'sigDetailUrlShortener' },
  'suspicious-tld': { titleKey: 'sigTitleSuspiciousTld', detailKey: 'sigDetailSuspiciousTld' },
  'phishing-keywords': { titleKey: 'sigTitlePhishingKeywords', detailKey: 'sigDetailPhishingKeywords' },
  'excessive-subdomains': {
    titleKey: 'sigTitleExcessiveSubdomains',
    detailKey: 'sigDetailExcessiveSubdomains',
  },
  'hyphenated-domain': { titleKey: 'sigTitleHyphenatedDomain', detailKey: 'sigDetailHyphenatedDomain' },
  'very-long-url': { titleKey: 'sigTitleVeryLongUrl', detailKey: 'sigDetailVeryLongUrl' },
  'trusted-domain': { titleKey: 'sigTitleTrustedDomain', detailKey: 'sigDetailTrustedDomain' },
  'embedded-risky-url': { titleKey: 'sigTitleEmbeddedUrl', detailKey: 'sigDetailEmbeddedUrl' },
  'embedded-insecure-http': { titleKey: 'sigTitleEmbeddedHttp', detailKey: 'sigDetailEmbeddedHttp' },
  'urgency-pressure': { titleKey: 'sigTitleUrgencyPressure', detailKey: 'sigDetailUrgencyPressure' },
  'parcel-delivery-scam': { titleKey: 'sigTitleParcelScam', detailKey: 'sigDetailParcelScam' },
  'upi-collect-fraud': { titleKey: 'sigTitleUpiCollect', detailKey: 'sigDetailUpiCollect' },
  'credential-request': { titleKey: 'sigTitleCredentialRequest', detailKey: 'sigDetailCredentialRequest' },
  'financial-lure': { titleKey: 'sigTitleFinancialLure', detailKey: 'sigDetailFinancialLure' },
  'unverified-callback': {
    titleKey: 'sigTitleUnverifiedCallback',
    detailKey: 'sigDetailUnverifiedCallback',
  },
  'upi-refund-scam': { titleKey: 'sigTitleUpiRefundScam', detailKey: 'sigDetailUpiRefundScam' },
  'upi-preset-amount': { titleKey: 'sigTitleUpiPresetAmount', detailKey: 'sigDetailUpiPresetAmount' },
  'upi-impersonation-vpa': {
    titleKey: 'sigTitleUpiImpersonationVpa',
    detailKey: 'sigDetailUpiImpersonationVpa',
  },
  'upi-merchant-code': { titleKey: 'sigTitleUpiMerchantCode', detailKey: 'sigDetailUpiMerchantCode' },
  'qr-tel-sms': { titleKey: 'sigTitleQrTelSms', detailKey: 'sigDetailQrTelSms' },
  'qr-wifi': { titleKey: 'sigTitleQrWifi', detailKey: 'sigDetailQrWifi' },
  'qr-plain-text': { titleKey: 'sigTitleQrPlainText', detailKey: 'sigDetailQrPlainText' },
  'dangerous-url-scheme': {
    titleKey: 'sigTitleDangerousScheme',
    detailKey: 'sigDetailDangerousScheme',
  },
  'zero-width-obfuscation': {
    titleKey: 'sigTitleZeroWidthObfuscation',
    detailKey: 'sigDetailZeroWidthObfuscation',
  },
  'open-redirect-param': {
    titleKey: 'sigTitleOpenRedirect',
    detailKey: 'sigDetailOpenRedirect',
  },
  'upi-invalid-vpa': { titleKey: 'sigTitleUpiInvalidVpa', detailKey: 'sigDetailUpiInvalidVpa' },
  'upi-invalid-amount': {
    titleKey: 'sigTitleUpiInvalidAmount',
    detailKey: 'sigDetailUpiInvalidAmount',
  },
  'upi-unusual-currency': {
    titleKey: 'sigTitleUpiUnusualCurrency',
    detailKey: 'sigDetailUpiUnusualCurrency',
  },
};

export function localizeHeuristicSignal(
  sig: ThreatSignal,
  bundle: ExtendedUiBundle
): ThreatSignal {
  const mapping = sig.id.startsWith('brand-impersonation-')
    ? { titleKey: 'sigTitleBrandImpersonation' as const, detailKey: 'sigDetailBrandImpersonation' as const }
    : SIGNAL_KEY_MAP[sig.id];
  if (!mapping) return sig;
  return {
    ...sig,
    title: getUiText(bundle, mapping.titleKey),
    detail: getUiText(bundle, mapping.detailKey),
  };
}

export function localizeOfflineScamCategory(
  raw: string,
  bundle: ExtendedUiBundle,
  score: number
): string {
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'high-risk threat pattern') return bundle.highRiskThreatPattern;
  if (normalized === 'suspicious pattern') return bundle.suspiciousPatternLabel;
  if (normalized === 'no structural red flags') return bundle.noStructuralRedFlags;
  if (normalized.includes('phishing link') || normalized.includes('phishing url')) return bundle.catPhishing;
  if (normalized.includes('upi') || normalized.includes('qr')) return bundle.catQr;
  if (normalized.includes('job')) return bundle.catJob;
  if (normalized.includes('extortion') || normalized.includes('suspension')) return bundle.catCall;
  if (normalized.includes('kyc') || normalized.includes('parcel') || normalized.includes('lottery')) {
    return bundle.catSms;
  }
  if (normalized === 'legitimate' || normalized === 'general communication') {
    return score >= 60
      ? bundle.highRiskThreatPattern
      : score >= 35
        ? bundle.suspiciousPatternLabel
        : bundle.noStructuralRedFlags;
  }
  return raw;
}

export function localizeServiceMessage(message: string, bundle: ExtendedUiBundle): string {
  const msg = message.trim();
  if (!msg) return msg;
  if (msg === 'Enter your email address.') return bundle.errValEmailEmpty;
  if (msg.startsWith('Enter a valid email address')) return bundle.errValEmailInvalid;
  if (msg === 'Enter your password.') return bundle.errValPasswordEmpty;
  if (msg.startsWith('Use at least 8 characters for your password')) return bundle.errValPasswordShort;
  if (msg.startsWith('Include at least one letter and one number')) return bundle.errValPasswordWeak;
  if (msg === 'Enter your full name.') return bundle.errValNameEmpty;
  if (msg.startsWith('Name must be at least 2')) return bundle.errValNameShort;
  if (msg.startsWith('Name must be 100 characters')) return bundle.errValNameLong;
  if (msg.startsWith('Account created. Check your inbox to verify')) return bundle.authSignupVerifyNotice;
  if (msg.startsWith('Password reset link sent to ')) return bundle.authResetSentNotice;
  if (msg.startsWith('Signed in as an Anonymous Guest.')) return bundle.authGuestSignedInNotice;
  if (msg.startsWith('Verification email sent.')) return bundle.authVerificationSentNotice;
  if (msg.startsWith('Email verified. Private Cloud Sync')) return bundle.authEmailVerifiedNotice;
  if (msg.startsWith('Email is still unverified.')) return bundle.authEmailStillUnverifiedNotice;
  if (msg.startsWith('Guest session upgraded with Google.')) {
    return bundle.authGuestUpgradedGoogleNotice;
  }
  if (msg.startsWith('Google account linked as an additional sign-in method')) {
    return bundle.authGoogleLinkedNotice;
  }
  if (msg.startsWith('Guest session upgraded to an email account.')) {
    return bundle.authGuestUpgradedEmailNotice;
  }
  if (msg.startsWith('Unable to reach the translation service.')) return bundle.errTranslationUnreachable;
  if (msg.startsWith('Translation service returned an empty result.')) return bundle.errTranslationEmpty;
  if (msg.startsWith('Unable to translate this text right now.')) return bundle.trnFailedError;
  if (msg.startsWith('Unable to translate this security report right now.')) {
    return bundle.reportTranslateFailedError;
  }
  if (msg.startsWith('Local-Only Mode is active.')) {
    return bundle.reportLocalOnlyError;
  }
  if (
    msg.startsWith('Sign-in required for AI endpoints') ||
    msg.startsWith('Sign in to enable Gemini AI explanations') ||
    msg.startsWith('Invalid or expired Firebase ID token') ||
    msg.startsWith('Malformed Authorization header')
  ) {
    return bundle.aiAuthRequiredNotice;
  }
  if (
    msg.startsWith('Unable to reach the AI analysis server.') ||
    msg.startsWith('AI explanation service is not configured') ||
    msg.startsWith('AI analysis is temporarily rate-limited') ||
    msg.startsWith('AI explanation service timed out') ||
    msg.startsWith('Unable to complete AI explanation right now.') ||
    msg.startsWith('AI explanation service returned an error.') ||
    msg.startsWith('Rate limit reached') ||
    msg.startsWith('Too many requests')
  ) {
    return bundle.aiServiceUnavailableNotice;
  }
  if (msg.startsWith('Scam report title must be at least 5')) return bundle.errReportTitleTooShort;
  if (msg.startsWith('Suspicious indicator must be at least 4')) return bundle.errReportIndicatorTooShort;
  if (msg.startsWith('Scam description must be at least 10')) return bundle.errReportDescTooShort;
  if (msg.startsWith('You have already confirmed this scam sighting')) {
    return bundle.errAlreadyConfirmedSighting;
  }
  if (
    msg.startsWith('Sign-in window was closed') ||
    msg.startsWith('Your browser blocked the Google') ||
    msg.startsWith('A sign-in request is already open') ||
    msg.startsWith('Unable to reach Firebase Authentication') ||
    msg.startsWith('This domain is not yet authorized') ||
    msg.startsWith('Email/Password sign-in is not enabled') ||
    msg.startsWith('Anonymous guest sign-in is not enabled') ||
    msg.startsWith('Google sign-in is currently disabled') ||
    msg.startsWith('That email address format') ||
    msg.startsWith('Incorrect email or password') ||
    msg.startsWith('An account with this email already exists') ||
    msg.startsWith('An account already exists with this email') ||
    msg.startsWith('This sign-in method is already linked') ||
    msg.startsWith('This sign-in provider is already connected') ||
    msg.startsWith('Verify your new email address') ||
    msg.startsWith('For security, please sign out') ||
    msg.startsWith('This verification or reset link has expired') ||
    msg.startsWith('Your sign-in session has expired') ||
    msg.startsWith('Your browser has storage disabled') ||
    msg.startsWith('Popup sign-in is restricted') ||
    msg.startsWith('Firebase configuration appears invalid') ||
    msg.startsWith('Authentication service quota was temporarily exceeded') ||
    msg.startsWith('Authentication timed out') ||
    msg.startsWith('Firebase Authentication encountered a temporary error') ||
    msg.startsWith('Choose a stronger password') ||
    msg.startsWith('Enter your password to continue') ||
    msg.startsWith('Enter your email address to continue') ||
    msg.startsWith('Too many authentication attempts') ||
    msg.startsWith('This account has been disabled') ||
    msg.startsWith('This sign-in method is restricted') ||
    msg.startsWith('The Google sign-in popup') ||
    msg.startsWith('Unable to complete email sign-in') ||
    msg.startsWith('Unable to start an anonymous guest') ||
    msg.startsWith('Unable to complete sign-in right now')
  ) {
    return bundle === EN_UI_CATALOG ? msg : bundle.errAuthGeneric;
  }
  return message;
}

export function localizeAnalysisReport(
  report: AnalysisReport,
  bundle: ExtendedUiBundle,
  targetLanguage: SupportedLanguage
): AnalysisReport {
  if (targetLanguage === 'en') return report;

  if (report.analysisMode !== 'local_only') {
    const needsSignalLocalization = report.heuristicSignals.some(
      (s) =>
        s.id in SIGNAL_KEY_MAP &&
        /^[A-Za-z0-9\s().,'"@/-]+$/.test(s.title) &&
        report.language === targetLanguage
    );
    if (!needsSignalLocalization && !report.aiNotice) {
      return report;
    }
    return {
      ...report,
      aiNotice: report.aiNotice ? localizeServiceMessage(report.aiNotice, bundle) : report.aiNotice,
      heuristicSignals: needsSignalLocalization
        ? report.heuristicSignals.map((s) => localizeHeuristicSignal(s, bundle))
        : report.heuristicSignals,
    };
  }

  const localizedSignals = report.heuristicSignals.map((s) => localizeHeuristicSignal(s, bundle));
  const localizedVerdict =
    report.riskScore >= 60
      ? bundle.offlineHighVerdict
      : report.riskScore >= 35
        ? bundle.offlineMediumVerdict
        : bundle.offlineLowVerdict;

  const localizedSummary = report.aiNotice
    ? bundle.aiUnavailableFallbackSummary
    : report.summary.includes('Local-Only Mode is active')
      ? bundle.localOnlyReportSummary
      : localizedSignals.length > 0
        ? bundle.offlineRuleSummary
        : bundle.offlineRuleLowSummary;

  const localizedActions =
    report.riskScore >= 35
      ? [bundle.offlineActionRisky1, bundle.offlineActionRisky2, bundle.offlineActionRisky3]
      : [bundle.offlineActionSafe1, bundle.offlineActionSafe2];

  const localizedRedFlags = localizedSignals
    .filter((s) => s.weight > 0)
    .map((s) => ({
      title: s.title,
      explanation: s.detail,
      severity: s.severity,
    }));

  return {
    ...report,
    scamType: localizeOfflineScamCategory(report.scamType, bundle, report.riskScore),
    verdictHeadline: localizedVerdict,
    summary: localizedSummary,
    redFlags: localizedRedFlags.length > 0 ? localizedRedFlags : report.redFlags,
    recommendedActions: localizedActions,
    heuristicSignals: localizedSignals,
    aiNotice: report.aiNotice ? localizeServiceMessage(report.aiNotice, bundle) : report.aiNotice,
  };
}

