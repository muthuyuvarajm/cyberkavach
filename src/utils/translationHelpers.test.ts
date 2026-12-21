import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AFRICA_TRANSLATION_LANGUAGES,
  AMERICAS_OCEANIA_TRANSLATION_LANGUAGES,
  detectBrowserUiLanguage,
  EAST_SE_ASIA_TRANSLATION_LANGUAGES,
  EUROPE_TRANSLATION_LANGUAGES,
  getLanguagePromptName,
  getTranslationLanguageOption,
  GLOBAL_TRANSLATION_LANGUAGES,
  INDIAN_OFFICIAL_TRANSLATION_LANGUAGES,
  INDIAN_TRANSLATION_LANGUAGES,
  isSupportedTranslationLanguage,
  isSupportedUiLanguage,
  MENA_CENTRAL_ASIA_TRANSLATION_LANGUAGES,
  mergeTranslatedReportFields,
  REGIONAL_SOUTH_ASIAN_TRANSLATION_LANGUAGES,
  TRANSLATION_LANGUAGES,
  TRANSLATION_REGION_GROUPS,
  UI_LANGUAGE_CODES,
  validateTranslationText,
} from './translationHelpers';
import { getDocumentDirection } from './browserCompat';
import { formatRiskSummaryForShare } from './languageSearch';
import { SUPPORTED_LANGUAGES, UI_REGION_GROUPS, UI_TRANSLATIONS } from '../data/translations';
import {
  computeCatalogHash,
  EN_CATALOG_HASH,
  EN_UI_CATALOG,
  extractPlaceholders,
  getUiText,
  interpolateTemplate,
} from '../data/en';
import { TA_UI_CATALOG } from '../data/ta';
import {
  ENGLISH_EXTENDED_UI_BUNDLE,
  localizeAnalysisReport,
  localizeConfidence,
  localizeMessageSampleLabel,
  localizeOfflineScamCategory,
  localizeQrSampleText,
  localizeRiskLevel,
  localizeServiceMessage,
  localizeSeverity,
  localizeUrlSampleLabel,
  mergeExtendedUiBundle,
  TAMIL_EXTENDED_UI_BUNDLE,
} from '../data/uiBundle';
import {
  ENGLISH_GUIDE_BUNDLE,
  getStaticGuideBundle,
  mergeGuideBundle,
  TAMIL_GUIDE_BUNDLE,
} from '../data/guideBundle';
import type { AnalysisReport } from '../types/cyberkavach';

test('UI language catalog supports exact 57 languages across 6 regions with complete UI copy', () => {
  assert.equal(UI_LANGUAGE_CODES.length, 57);
  assert.equal(SUPPORTED_LANGUAGES.length, 57);
  assert.equal(new Set(UI_LANGUAGE_CODES).size, 57);
  assert.equal(UI_REGION_GROUPS.length, 6);
  assert.deepEqual(
    UI_REGION_GROUPS.map((g) => g.id),
    ['india', 'europe', 'middle_east', 'east_asia', 'southeast_asia', 'africa']
  );

  const expected57 = [
    'en', 'ta', 'hi', 'bn', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'or', 'as', 'ur', 'ne', 'si',
    'es', 'fr', 'de', 'pt', 'it', 'nl', 'ru', 'uk', 'pl', 'cs', 'ro', 'el', 'sv', 'no', 'da', 'fi', 'hu', 'bg', 'sr', 'hr',
    'tr', 'ar', 'he', 'fa',
    'zh', 'zh-TW', 'ja', 'ko', 'mn',
    'th', 'vi', 'id', 'ms', 'tl', 'my', 'km',
    'sw', 'am', 'ha', 'yo', 'zu', 'af',
  ];
  for (const code of expected57) {
    assert.equal(isSupportedUiLanguage(code), true, `Missing requested UI language: ${code}`);
  }
  assert.equal(isSupportedUiLanguage('xx-invalid'), false);
  for (const code of UI_LANGUAGE_CODES) {
    assert.equal(isSupportedTranslationLanguage(code), true);
    assert.ok(UI_TRANSLATIONS[code]?.heroTitle, `Missing UI copy for ${code}`);
    assert.ok(UI_TRANSLATIONS[code]?.navTranslate, `Missing navTranslate copy for ${code}`);
  }
});

test('detectBrowserUiLanguage and RTL direction helper handle regional browser tags', () => {
  assert.equal(detectBrowserUiLanguage(['ta-IN', 'en-US']), 'ta');
  assert.equal(detectBrowserUiLanguage(['zh-Hant-TW', 'en']), 'zh-TW');
  assert.equal(detectBrowserUiLanguage(['zh-CN']), 'zh');
  assert.equal(detectBrowserUiLanguage(['fil-PH']), 'tl');
  assert.equal(detectBrowserUiLanguage(['nb-NO']), 'no');
  assert.equal(detectBrowserUiLanguage(['iw']), 'he');
  assert.equal(detectBrowserUiLanguage(['xx-UNSUPPORTED']), 'en');

  for (const rtl of ['ar', 'he', 'fa', 'ur']) {
    assert.equal(getDocumentDirection(rtl), 'rtl', `Expected rtl for ${rtl}`);
  }
  assert.equal(getDocumentDirection('en'), 'ltr');
  assert.equal(getDocumentDirection('ta'), 'ltr');
});

test('translation language catalog supports 115 languages across 7 world regions with RTL metadata', () => {
  assert.equal(TRANSLATION_LANGUAGES.length, 115);
  assert.equal(new Set(TRANSLATION_LANGUAGES.map((l) => l.code)).size, 115);
  assert.equal(TRANSLATION_REGION_GROUPS.length, 7);

  assert.equal(INDIAN_OFFICIAL_TRANSLATION_LANGUAGES.length, 23);
  assert.equal(REGIONAL_SOUTH_ASIAN_TRANSLATION_LANGUAGES.length, 15);
  assert.equal(EAST_SE_ASIA_TRANSLATION_LANGUAGES.length, 16);
  assert.equal(EUROPE_TRANSLATION_LANGUAGES.length, 29);
  assert.equal(MENA_CENTRAL_ASIA_TRANSLATION_LANGUAGES.length, 12);
  assert.equal(AFRICA_TRANSLATION_LANGUAGES.length, 12);
  assert.equal(AMERICAS_OCEANIA_TRANSLATION_LANGUAGES.length, 8);
  assert.equal(
    INDIAN_TRANSLATION_LANGUAGES.length + GLOBAL_TRANSLATION_LANGUAGES.length,
    TRANSLATION_LANGUAGES.length
  );

  for (const code of [
    'dv', 'yue', 'km', 'lo', 'jv', 'su', 'ceb', 'mn',
    'da', 'no', 'bg', 'hr', 'sr', 'sk', 'sl', 'lt', 'lv', 'et', 'sq', 'ca', 'eu', 'ga',
    'ku', 'ckb', 'az', 'ka', 'hy', 'kk', 'uz', 'ky',
    'am', 'yo', 'ha', 'ig', 'zu', 'xh', 'af', 'so', 'om', 'rw', 'mg',
    'ht', 'qu', 'gn', 'mi', 'sm', 'haw', 'fj', 'to',
  ]) {
    assert.equal(isSupportedTranslationLanguage(code), true, `Missing translation language: ${code}`);
  }

  assert.equal(isSupportedTranslationLanguage('xx-invalid'), false);
  for (const rtlCode of ['ur', 'ks', 'sd', 'ps', 'dv', 'ar', 'fa', 'he', 'ckb']) {
    assert.equal(getTranslationLanguageOption(rtlCode).dir, 'rtl', `Expected RTL for ${rtlCode}`);
  }
  assert.equal(getTranslationLanguageOption('sw').dir, 'ltr');
  assert.equal(getTranslationLanguageOption('am').dir, 'ltr');
  assert.equal(getTranslationLanguageOption('mi').dir, 'ltr');
  assert.equal(getLanguagePromptName('en'), 'English');
  assert.match(getLanguagePromptName('sw'), /Swahili/);
  assert.match(getLanguagePromptName('mi'), /Māori/);
  assert.match(getLanguagePromptName('ckb'), /Kurdish/);
});

test('validateTranslationText rejects empty, too short, and overly long inputs', () => {
  assert.equal(validateTranslationText('').valid, false);
  assert.equal(validateTranslationText('a').valid, false);
  assert.equal(validateTranslationText('x'.repeat(4001)).valid, false);

  const ok = validateTranslationText('  Urgent KYC alert  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedText, 'Urgent KYC alert');
});

test('mergeTranslatedReportFields updates copy while keeping deterministic risk scores immutable', () => {
  const original: AnalysisReport = {
    scanType: 'message',
    language: 'en',
    riskScore: 88,
    heuristicScore: 80,
    aiRiskScore: 92,
    riskLevel: 'Critical',
    scamType: 'Fake KYC Scam',
    verdictHeadline: 'Do Not Click This Link',
    summary: 'This SMS impersonates your bank and requests an OTP.',
    confidence: 'High',
    redFlags: [
      {
        title: 'OTP request',
        explanation: 'Legitimate banks never ask for OTPs via links.',
        severity: 'critical',
      },
    ],
    recommendedActions: ['Block sender', 'Delete the SMS'],
    heuristicSignals: [
      {
        id: 'otp',
        title: 'OTP solicitation',
        detail: 'Asks for OTP',
        severity: 'critical',
        weight: 35,
      },
    ],
    redaction: {
      redactedText: 'Share [REDACTED_OTP]',
      redactionCount: 1,
      detectedTypes: ['OTP'],
    },
    analyzedAt: '2026-12-11T00:00:00.000Z',
    analysisMode: 'ai_hybrid',
  };

  const merged = mergeTranslatedReportFields(original, {
    scamType: 'नकली KYC घोटाला',
    verdictHeadline: 'इस लिंक पर क्लिक न करें',
    summary: 'यह SMS आपके बैंक का रूप धारण करता है और OTP मांगता है।',
    redFlags: [
      {
        title: 'OTP की मांग',
        explanation: 'असली बैंक कभी लिंक के माध्यम से OTP नहीं मांगते।',
        severity: 'low',
      },
    ],
    recommendedActions: ['भेजने वाले को ब्लॉक करें', 'संदेश हटा दें'],
    heuristicSignals: [
      {
        id: 'otp',
        title: 'OTP की मांग',
        detail: 'संदेश में OTP मांगा गया है',
      },
    ],
  });

  assert.equal(merged.riskScore, 88);
  assert.equal(merged.heuristicScore, 80);
  assert.equal(merged.riskLevel, 'Critical');
  assert.equal(merged.scamType, 'नकली KYC घोटाला');
  assert.equal(merged.verdictHeadline, 'इस लिंक पर क्लिक न करें');
  assert.equal(merged.redFlags[0].severity, 'critical');
  assert.equal(merged.redFlags[0].title, 'OTP की मांग');
  assert.equal(merged.heuristicSignals.length, 1);
  assert.equal(merged.heuristicSignals[0].id, 'otp');
  assert.equal(merged.heuristicSignals[0].title, 'OTP की मांग');
  assert.equal(merged.heuristicSignals[0].detail, 'संदेश में OTP मांगा गया है');
  assert.equal(merged.heuristicSignals[0].weight, 35);
  assert.equal(merged.heuristicSignals[0].severity, 'critical');
  assert.equal(merged.redaction.redactionCount, 1);
});

test('mergeExtendedUiBundle merges translated strings and awareness cards safely with fallbacks', () => {
  const firstCardId = ENGLISH_EXTENDED_UI_BUNDLE.awarenessCards[0].id;
  const merged = mergeExtendedUiBundle(ENGLISH_EXTENDED_UI_BUNDLE, {
    checkLinkBtn: 'लिंक जांचें',
    whyRiskyHeading: '   ',
    awarenessCards: [
      {
        id: firstCardId,
        scamType: 'नकली KYC',
        title: 'बैंक KYC निलंबन चेतावनी',
        channel: 'SMS / WhatsApp',
        whyRisky: 'लिंक नकली साइट पर ले जाता है।',
        safetyTips: ['OTP साझा न करें', ''],
      },
    ],
  });

  assert.equal(merged.checkLinkBtn, 'लिंक जांचें');
  assert.equal(merged.whyRiskyHeading, ENGLISH_EXTENDED_UI_BUNDLE.whyRiskyHeading);
  assert.equal(merged.awarenessCards.length, ENGLISH_EXTENDED_UI_BUNDLE.awarenessCards.length);
  assert.equal(merged.awarenessCards[0].id, firstCardId);
  assert.equal(merged.awarenessCards[0].title, 'बैंक KYC निलंबन चेतावनी');
  assert.deepEqual(merged.awarenessCards[0].safetyTips, ['OTP साझा न करें']);
  assert.equal(
    merged.awarenessCards[1].title,
    ENGLISH_EXTENDED_UI_BUNDLE.awarenessCards[1].title
  );
  assert.equal(mergeExtendedUiBundle(ENGLISH_EXTENDED_UI_BUNDLE, null), ENGLISH_EXTENDED_UI_BUNDLE);
});

test('EN_UI_CATALOG and TA_UI_CATALOG have full key and placeholder parity plus localization helpers', () => {
  const enKeys = Object.keys(EN_UI_CATALOG).sort();
  const taKeys = Object.keys(TA_UI_CATALOG).sort();
  assert.deepEqual(taKeys, enKeys);
  assert.equal(EN_UI_CATALOG.awarenessCards.length, 5);
  assert.equal(TA_UI_CATALOG.awarenessCards.length, 5);
  assert.equal(EN_UI_CATALOG.seededAdvisories.length, 4);
  assert.equal(TA_UI_CATALOG.seededAdvisories.length, 4);

  for (const key of enKeys) {
    if (key === 'awarenessCards' || key === 'seededAdvisories') continue;
    const enVal = (EN_UI_CATALOG as unknown as Record<string, unknown>)[key];
    const taVal = (TA_UI_CATALOG as unknown as Record<string, unknown>)[key];
    assert.equal(typeof enVal, 'string', `Expected string for English key ${key}`);
    assert.equal(typeof taVal, 'string', `Expected string for Tamil key ${key}`);
    assert.ok((taVal as string).trim().length > 0, `Empty Tamil bundle key ${key}`);
    assert.deepEqual(
      extractPlaceholders(taVal as string),
      extractPlaceholders(enVal as string),
      `Placeholder mismatch for key ${key}`
    );
  }

  assert.equal(EN_CATALOG_HASH, computeCatalogHash(EN_UI_CATALOG));
  assert.equal(
    interpolateTemplate(EN_UI_CATALOG.recentReportsCountTemplate, { count: 42 }),
    '42 total sightings'
  );
  assert.equal(
    interpolateTemplate(EN_UI_CATALOG.riskScoreTemplate, { score: 85 }),
    'Risk Score: 85/100'
  );
  assert.equal(
    interpolateTemplate(EN_UI_CATALOG.brandWarningTemplate, { brand: 'SBI' }),
    'Check carefully for lookalike SBI links'
  );
  assert.equal(
    getUiText({ ...EN_UI_CATALOG, checkLinkBtn: '' }, 'checkLinkBtn'),
    EN_UI_CATALOG.checkLinkBtn
  );

  assert.equal(localizeRiskLevel('Safe', TAMIL_EXTENDED_UI_BUNDLE), TAMIL_EXTENDED_UI_BUNDLE.riskLevelSafe);
  assert.equal(
    localizeRiskLevel('Critical', TAMIL_EXTENDED_UI_BUNDLE),
    TAMIL_EXTENDED_UI_BUNDLE.riskLevelCritical
  );
  assert.equal(localizeConfidence('High', TAMIL_EXTENDED_UI_BUNDLE), TAMIL_EXTENDED_UI_BUNDLE.confidenceHigh);
  assert.equal(localizeSeverity('info', TAMIL_EXTENDED_UI_BUNDLE), TAMIL_EXTENDED_UI_BUNDLE.severityInfo);
  assert.equal(
    localizeUrlSampleLabel('phish-sbi', 'fallback', TAMIL_EXTENDED_UI_BUNDLE),
    TAMIL_EXTENDED_UI_BUNDLE.sampleUrlSbi
  );
  assert.equal(
    localizeMessageSampleLabel('kyc-freeze', 'fallback', TAMIL_EXTENDED_UI_BUNDLE),
    TAMIL_EXTENDED_UI_BUNDLE.sampleMsgKyc
  );
  assert.deepEqual(
    localizeQrSampleText('qr-upi-refund-scam', 'f1', 'f2', TAMIL_EXTENDED_UI_BUNDLE),
    {
      label: TAMIL_EXTENDED_UI_BUNDLE.sampleQrRefundTitle,
      caption: TAMIL_EXTENDED_UI_BUNDLE.sampleQrRefundCaption,
    }
  );
});

test('guide bundles have full parity and mergeGuideBundle preserves IDs and fallbacks', () => {
  assert.equal(getStaticGuideBundle('en'), ENGLISH_GUIDE_BUNDLE);
  assert.equal(getStaticGuideBundle('ta'), TAMIL_GUIDE_BUNDLE);
  assert.equal(getStaticGuideBundle('fr'), ENGLISH_GUIDE_BUNDLE);

  assert.equal(ENGLISH_GUIDE_BUNDLE.quickSteps.length, 3);
  assert.equal(TAMIL_GUIDE_BUNDLE.quickSteps.length, 3);
  assert.equal(ENGLISH_GUIDE_BUNDLE.archStages.length, 4);
  assert.equal(TAMIL_GUIDE_BUNDLE.archStages.length, 4);
  assert.equal(ENGLISH_GUIDE_BUNDLE.archLayers.length, 3);
  assert.equal(TAMIL_GUIDE_BUNDLE.archLayers.length, 3);
  assert.equal(ENGLISH_GUIDE_BUNDLE.tools.length, 6);
  assert.equal(TAMIL_GUIDE_BUNDLE.tools.length, 6);
  assert.equal(ENGLISH_GUIDE_BUNDLE.riskBands.length, 5);
  assert.equal(TAMIL_GUIDE_BUNDLE.riskBands.length, 5);
  assert.equal(ENGLISH_GUIDE_BUNDLE.faqs.length, 5);
  assert.equal(TAMIL_GUIDE_BUNDLE.faqs.length, 5);

  const merged = mergeGuideBundle(ENGLISH_GUIDE_BUNDLE, {
    title: 'CyberKavach का उपयोग कैसे करें',
    faqNoMatch: '   ',
    quickSteps: [{ title: 'कॉपी करें — क्लिक न करें', description: 'लिंक न खोलें।' }],
    tools: [
      {
        id: 'qr',
        label: 'QR कोड सुरक्षा',
        whenToUse: 'भुगतान QR स्कैन करने से पहले',
        steps: ['QR चित्र अपलोड करें', ''],
        tip: 'पैसे पाने के लिए कभी QR स्कैन न करें।',
      },
    ],
    riskBands: [
      {
        level: 'Critical',
        meaning: 'पक्का घोटाला',
        recommendedAction: 'तुरंत रुकें',
      },
    ],
    faqs: [
      {
        id: 'offline-mode',
        question: 'ऑफ़लाइन मोड क्या करता है?',
        answer: 'बिना इंटरनेट के ब्राउज़र में जांच करता है।',
      },
    ],
  });

  assert.equal(merged.title, 'CyberKavach का उपयोग कैसे करें');
  assert.equal(merged.faqNoMatch, ENGLISH_GUIDE_BUNDLE.faqNoMatch);
  assert.equal(merged.quickSteps[0].title, 'कॉपी करें — क्लिक न करें');
  assert.equal(merged.quickSteps[1].title, ENGLISH_GUIDE_BUNDLE.quickSteps[1].title);
  const qrTool = merged.tools.find((t) => t.id === 'qr');
  assert.equal(qrTool?.label, 'QR कोड सुरक्षा');
  assert.deepEqual(qrTool?.steps, ['QR चित्र अपलोड करें']);
  const criticalBand = merged.riskBands.find((b) => b.level === 'Critical');
  assert.equal(criticalBand?.meaning, 'पक्का घोटाला');
  const offlineFaq = merged.faqs.find((f) => f.id === 'offline-mode');
  assert.equal(offlineFaq?.question, 'ऑफ़लाइन मोड क्या करता है?');
  assert.equal(mergeGuideBundle(ENGLISH_GUIDE_BUNDLE, null), ENGLISH_GUIDE_BUNDLE);
});

test('README documents exact language counts and translation modes accurately', () => {
  const readme = fs.readFileSync(path.resolve(process.cwd(), 'README.md'), 'utf8');
  assert.match(readme, /57 UI languages.*6 regional groups/);
  assert.match(readme, /115 translation languages.*7 world regions/);
  assert.match(readme, /mode: "ui"/);
  assert.match(readme, /60-key/);
});

test('formatRiskSummaryForShare supports localized share labels and getUiText warns once in dev', () => {
  const report: AnalysisReport = {
    scanType: 'url',
    language: 'ta',
    riskScore: 90,
    heuristicScore: 90,
    riskLevel: 'Critical',
    scamType: 'Fake KYC',
    verdictHeadline: 'ஆபத்தான இணைப்பு',
    summary: 'போலி வங்கி தளம்.',
    confidence: 'High',
    redFlags: [],
    recommendedActions: ['கிளிக் செய்யாதீர்கள்'],
    heuristicSignals: [],
    redaction: { redactedText: 'http://fake.xyz', redactionCount: 0, detectedTypes: [] },
    analyzedAt: '2026-12-17T00:00:00.000Z',
    analysisMode: 'local_only',
  };

  const formatted = formatRiskSummaryForShare(report, {
    alertPrefix: TA_UI_CATALOG.shareAlertPrefix,
    nextStepsHeading: TA_UI_CATALOG.shareNextStepsHeading,
    verifiedFooter: TA_UI_CATALOG.shareVerifiedFooter,
    riskLevelLabel: localizeRiskLevel(report.riskLevel, TA_UI_CATALOG),
    riskSuffix: TA_UI_CATALOG.riskSuffix,
  });
  assert.match(formatted, /CyberKavach பாதுகாப்பு எச்சரிக்கை/);
  assert.match(formatted, new RegExp(TA_UI_CATALOG.shareNextStepsHeading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(formatted, /CyberKavach மூலம் சரிபார்க்கப்பட்டது/);

  const warnings: string[] = [];
  const originalWarn = console.warn;
  console.warn = (msg: unknown) => {
    warnings.push(String(msg));
  };
  try {
    const resolved = getUiText({ ...EN_UI_CATALOG, qrDefaultTitle: '' }, 'qrDefaultTitle');
    assert.equal(resolved, EN_UI_CATALOG.qrDefaultTitle);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /qrDefaultTitle/);
  } finally {
    console.warn = originalWarn;
  }
});

test('localizeAnalysisReport and localizeServiceMessage translate offline reports, signals, and notices into Tamil', () => {
  const offlineUrlReport: AnalysisReport = {
    scanType: 'url',
    language: 'en',
    riskScore: 85,
    heuristicScore: 85,
    riskLevel: 'Critical',
    scamType: 'High-Risk Threat Pattern',
    verdictHeadline: 'High-Risk Signals Detected — Do Not Proceed',
    summary:
      'Local-Only Mode is active. Analyzed strictly on this device without external AI requests. A low score does not establish safety.',
    confidence: 'High',
    redFlags: [
      {
        title: 'Unencrypted Connection (HTTP)',
        explanation: 'This link uses plain HTTP instead of HTTPS encryption.',
        severity: 'high',
      },
    ],
    recommendedActions: [
      'Do not click links, scan payment QRs, install apps, or share OTP or UPI PIN codes.',
    ],
    heuristicSignals: [
      {
        id: 'insecure-http',
        title: 'Unencrypted Connection (HTTP)',
        detail: 'Plain HTTP link',
        severity: 'high',
        weight: 20,
      },
      {
        id: 'brand-impersonation-sbi',
        title: 'Possible Brand Impersonation (sbi)',
        detail: 'Lookalike SBI domain',
        severity: 'critical',
        weight: 35,
      },
    ],
    redaction: { redactedText: 'http://sbi-kyc.xyz', redactionCount: 0, detectedTypes: [] },
    analyzedAt: '2026-12-17T00:00:00.000Z',
    analysisMode: 'local_only',
  };

  const localized = localizeAnalysisReport(offlineUrlReport, TAMIL_EXTENDED_UI_BUNDLE, 'ta');
  assert.equal(localized.scamType, TAMIL_EXTENDED_UI_BUNDLE.highRiskThreatPattern);
  assert.equal(localized.verdictHeadline, TAMIL_EXTENDED_UI_BUNDLE.offlineHighVerdict);
  assert.equal(localized.summary, TAMIL_EXTENDED_UI_BUNDLE.localOnlyReportSummary);
  assert.equal(localized.heuristicSignals[0].title, TAMIL_EXTENDED_UI_BUNDLE.sigTitleInsecureHttp);
  assert.equal(
    localized.heuristicSignals[1].title,
    TAMIL_EXTENDED_UI_BUNDLE.sigTitleBrandImpersonation
  );
  assert.equal(localized.redFlags[0].title, TAMIL_EXTENDED_UI_BUNDLE.sigTitleInsecureHttp);
  assert.equal(localized.recommendedActions[0], TAMIL_EXTENDED_UI_BUNDLE.offlineActionRisky1);

  const fallbackReport = localizeAnalysisReport(
    {
      ...offlineUrlReport,
      aiNotice:
        'Unable to reach the AI analysis server. Showing local rule-based structural analysis instead.',
    },
    TAMIL_EXTENDED_UI_BUNDLE,
    'ta'
  );
  assert.equal(fallbackReport.summary, TAMIL_EXTENDED_UI_BUNDLE.aiUnavailableFallbackSummary);
  assert.equal(fallbackReport.aiNotice, TAMIL_EXTENDED_UI_BUNDLE.aiServiceUnavailableNotice);

  assert.equal(
    localizeOfflineScamCategory('Phishing URL', TAMIL_EXTENDED_UI_BUNDLE, 75),
    TAMIL_EXTENDED_UI_BUNDLE.catPhishing
  );
  assert.equal(
    localizeServiceMessage('Enter your email address.', TAMIL_EXTENDED_UI_BUNDLE),
    TAMIL_EXTENDED_UI_BUNDLE.errValEmailEmpty
  );
  assert.equal(
    localizeServiceMessage(
      'Unable to reach the translation service. Check your connection and try again.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.errTranslationUnreachable
  );
  assert.equal(
    localizeServiceMessage(
      'Account created. Check your inbox to verify your email address and unlock Cloud Sync and Community Watch reporting.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.authSignupVerifyNotice
  );
  assert.equal(
    localizeServiceMessage(
      'This domain is not yet authorized in Firebase Authentication settings. Add this domain under Authorized Domains in the Firebase Console.',
      ENGLISH_EXTENDED_UI_BUNDLE
    ),
    'This domain is not yet authorized in Firebase Authentication settings. Add this domain under Authorized Domains in the Firebase Console.'
  );
  assert.equal(
    localizeServiceMessage(
      'This domain is not yet authorized in Firebase Authentication settings. Add this domain under Authorized Domains in the Firebase Console.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.errAuthGeneric
  );
  assert.equal(
    localizeServiceMessage(
      'Guest session upgraded with Google. Private Cloud Sync and Community Watch reporting are now enabled.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.authGuestUpgradedGoogleNotice
  );
  assert.equal(
    localizeServiceMessage(
      'Google account linked as an additional sign-in method for this account.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.authGoogleLinkedNotice
  );
  assert.equal(
    localizeServiceMessage(
      'Guest session upgraded to an email account. Check your inbox to verify your email address and unlock Cloud Sync.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.authGuestUpgradedEmailNotice
  );
  assert.equal(
    localizeServiceMessage(
      'This sign-in method is already linked to another account. Sign in directly with that account instead.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.errAuthGeneric
  );
  assert.equal(
    localizeServiceMessage(
      'Firebase Authentication encountered a temporary error. Please try again.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.errAuthGeneric
  );
  assert.equal(
    localizeServiceMessage(
      'Invalid or expired Firebase ID token.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.aiAuthRequiredNotice
  );
  assert.equal(
    localizeServiceMessage(
      'Malformed Authorization header. Expected Bearer <token>.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.aiAuthRequiredNotice
  );
  assert.equal(
    localizeServiceMessage(
      'Local-Only Mode is active. Turn off Local-Only Mode to translate via AI.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.reportLocalOnlyError
  );
  assert.equal(
    localizeServiceMessage(
      'Rate limit reached. Please try again shortly.',
      TAMIL_EXTENDED_UI_BUNDLE
    ),
    TAMIL_EXTENDED_UI_BUNDLE.aiServiceUnavailableNotice
  );
});
