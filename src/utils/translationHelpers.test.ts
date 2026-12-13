import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AFRICA_TRANSLATION_LANGUAGES,
  AMERICAS_OCEANIA_TRANSLATION_LANGUAGES,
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
import { SUPPORTED_LANGUAGES, UI_REGION_GROUPS, UI_TRANSLATIONS } from '../data/translations';
import type { AnalysisReport } from '../types/cyberkavach';

test('UI language catalog supports 57 languages across all 7 world regions with complete UI copy', () => {
  assert.equal(UI_LANGUAGE_CODES.length, 57);
  assert.equal(SUPPORTED_LANGUAGES.length, 57);
  assert.equal(new Set(UI_LANGUAGE_CODES).size, 57);
  assert.equal(UI_REGION_GROUPS.length, 7);

  const scheduled22 = [
    'hi', 'bn', 'te', 'mr', 'ta', 'ur', 'gu', 'kn', 'ml', 'or', 'pa',
    'as', 'mai', 'sat', 'ks', 'ne', 'kok', 'sd', 'doi', 'mni', 'brx', 'sa',
  ];
  for (const code of scheduled22) {
    assert.equal(isSupportedUiLanguage(code), true, `Missing scheduled language: ${code}`);
  }
  const worldRegionSample = [
    'bho', 'tcy', 'lus',
    'it', 'ru', 'nl', 'pl', 'uk',
    'zh', 'zh-TW', 'ko', 'id', 'ms', 'vi', 'th', 'tl',
    'fa', 'he', 'tr',
    'sw', 'am', 'yo', 'ha',
    'ht', 'mi',
  ];
  for (const code of worldRegionSample) {
    assert.equal(isSupportedUiLanguage(code), true, `Missing world-region UI language: ${code}`);
  }
  assert.equal(isSupportedUiLanguage('xx-invalid'), false);
  for (const code of UI_LANGUAGE_CODES) {
    assert.equal(isSupportedTranslationLanguage(code), true);
    assert.ok(UI_TRANSLATIONS[code]?.heroTitle, `Missing UI copy for ${code}`);
    assert.ok(UI_TRANSLATIONS[code]?.navTranslate, `Missing navTranslate copy for ${code}`);
  }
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
  });

  assert.equal(merged.riskScore, 88);
  assert.equal(merged.heuristicScore, 80);
  assert.equal(merged.riskLevel, 'Critical');
  assert.equal(merged.scamType, 'नकली KYC घोटाला');
  assert.equal(merged.verdictHeadline, 'इस लिंक पर क्लिक न करें');
  assert.equal(merged.redFlags[0].severity, 'critical');
  assert.equal(merged.redFlags[0].title, 'OTP की मांग');
  assert.equal(merged.heuristicSignals.length, 1);
  assert.equal(merged.redaction.redactionCount, 1);
});
