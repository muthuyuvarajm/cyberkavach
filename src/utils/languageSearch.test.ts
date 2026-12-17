import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterLanguageGroups,
  formatRiskSummaryForShare,
  getShortRegionLabel,
} from './languageSearch';
import { TRANSLATION_REGION_GROUPS } from './translationHelpers';
import type { AnalysisReport } from '../types/cyberkavach';

test('filterLanguageGroups filters by English name, native script, ISO code, and world region', () => {
  const byEnglish = filterLanguageGroups(TRANSLATION_REGION_GROUPS, 'swahili');
  assert.equal(byEnglish.length, 1);
  assert.equal(byEnglish[0].id, 'africa');
  assert.equal(byEnglish[0].languages[0].code, 'sw');

  const byNative = filterLanguageGroups(TRANSLATION_REGION_GROUPS, 'தமிழ்');
  assert.equal(byNative.length, 1);
  assert.equal(byNative[0].languages[0].code, 'ta');

  const byCode = filterLanguageGroups(TRANSLATION_REGION_GROUPS, 'zh-tw');
  assert.equal(byCode.length, 1);
  assert.equal(byCode[0].languages.some((l) => l.code === 'zh-TW'), true);

  const byRegionQuery = filterLanguageGroups(TRANSLATION_REGION_GROUPS, 'oceania');
  assert.equal(byRegionQuery.length, 1);
  assert.equal(byRegionQuery[0].id, 'americas_oceania');
  assert.equal(byRegionQuery[0].languages.length, 8);

  const byRegionTab = filterLanguageGroups(TRANSLATION_REGION_GROUPS, '', 'europe');
  assert.equal(byRegionTab.length, 1);
  assert.equal(byRegionTab[0].languages.length, 29);

  const noMatch = filterLanguageGroups(TRANSLATION_REGION_GROUPS, 'klingon-xyz');
  assert.equal(noMatch.length, 0);
});

test('getShortRegionLabel returns concise labels for UI and translation world regions', () => {
  assert.equal(getShortRegionLabel('india', 'x'), 'India');
  assert.equal(getShortRegionLabel('middle_east', 'x'), 'Middle East');
  assert.equal(getShortRegionLabel('east_asia', 'x'), 'East Asia');
  assert.equal(getShortRegionLabel('southeast_asia', 'x'), 'Southeast Asia');
  assert.equal(getShortRegionLabel('indian_official', 'x'), 'India Official');
  assert.equal(getShortRegionLabel('east_se_asia', 'x'), 'East & SE Asia');
  assert.equal(getShortRegionLabel('mena_central_asia', 'x'), 'MENA & Central Asia');
  assert.equal(getShortRegionLabel('africa', 'x'), 'Africa');
  assert.equal(getShortRegionLabel('americas_oceania', 'x'), 'Americas & Oceania');
});

test('formatRiskSummaryForShare builds clean plain-language warning summary', () => {
  const sampleReport: AnalysisReport = {
    scanType: 'url',
    language: 'en',
    riskScore: 91,
    heuristicScore: 85,
    riskLevel: 'Critical',
    scamType: 'Phishing Bank Portal',
    verdictHeadline: 'Do Not Enter Banking Credentials',
    summary: 'This link impersonates an official bank domain on an unencrypted .xyz host.',
    confidence: 'High',
    redFlags: [],
    recommendedActions: ['Close the link immediately', 'Use your bank official app'],
    heuristicSignals: [],
    redaction: { redactedText: '', redactionCount: 0, detectedTypes: [] },
    analyzedAt: '2026-12-13T00:00:00.000Z',
    analysisMode: 'ai_hybrid',
  };

  const formatted = formatRiskSummaryForShare(sampleReport);
  assert.match(formatted, /Critical Risk \(91\/100\)/);
  assert.match(formatted, /Phishing Bank Portal: Do Not Enter Banking Credentials/);
  assert.match(formatted, /1\. Close the link immediately/);
  assert.match(formatted, /2\. Use your bank official app/);
});
