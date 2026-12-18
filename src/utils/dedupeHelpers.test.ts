import test from 'node:test';
import assert from 'node:assert/strict';
import type {
  CommunityScamReport,
  ScanHistoryItem,
  TranslationHistoryItem,
} from '../types/cyberkavach';
import {
  dedupeRecommendedActions,
  dedupeRedFlags,
  mergeCommunityReports,
  mergeScanHistoryItems,
  mergeTranslationHistoryItems,
  normalizeIndicatorKey,
} from './dedupeHelpers';

test('normalizeIndicatorKey unifies http/https, www, trailing slash, and case for URLs', () => {
  assert.equal(
    normalizeIndicatorKey('http://SBI-KYC.xyz/'),
    normalizeIndicatorKey('https://www.sbi-kyc.xyz')
  );
  assert.equal(
    normalizeIndicatorKey('HTTPS://Example.COM/Path/'),
    normalizeIndicatorKey('http://example.com/path')
  );
  assert.equal(
    normalizeIndicatorKey('  Urgent!   Share   OTP  '),
    normalizeIndicatorKey('urgent! share otp')
  );
});

test('mergeCommunityReports merges duplicate indicators by combining counts and upgrading risk/status', () => {
  const reports: CommunityScamReport[] = [
    {
      id: 'local_rpt_1',
      title: 'Fake KYC',
      category: 'Phishing URL',
      indicator: 'http://fake-kyc.xyz/',
      description: 'Short description.',
      riskLevel: 'Medium',
      status: 'pending_review',
      visibility: 'public',
      reporterId: 'local-device',
      reporterAlias: 'Member A',
      confirmCount: 2,
      createdAt: '2026-01-01T10:00:00.000Z',
    },
    {
      id: 'local_rpt_2',
      title: 'Fake SBI KYC Phishing Portal',
      category: 'Phishing URL',
      indicator: 'https://www.fake-kyc.xyz',
      description: 'Detailed explanation of fake KYC portal requesting OTP.',
      riskLevel: 'Critical',
      status: 'verified_threat',
      visibility: 'public',
      reporterId: 'local-device',
      reporterAlias: 'Member B',
      confirmCount: 3,
      createdAt: '2026-01-02T10:00:00.000Z',
    },
  ];

  const merged = mergeCommunityReports(reports);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].confirmCount, 5);
  assert.equal(merged[0].riskLevel, 'Critical');
  assert.equal(merged[0].status, 'verified_threat');
  assert.equal(merged[0].title, 'Fake SBI KYC Phishing Portal');
});

test('mergeCommunityReports collapses local + cloud mirror of same report without doubling count', () => {
  const reports: CommunityScamReport[] = [
    {
      id: 'local_rpt_10',
      title: 'Suspicious UPI Refund',
      category: 'QR / UPI Fraud',
      indicator: 'cashback.refund@okaxis',
      description: 'Asks for UPI PIN to claim cashback.',
      riskLevel: 'High',
      status: 'pending_review',
      visibility: 'public',
      reporterId: 'local-device',
      reporterAlias: 'Member',
      confirmCount: 1,
      createdAt: '2026-01-02T10:00:00.000Z',
    },
    {
      id: 'rpt_cloud_10',
      title: 'Suspicious UPI Refund',
      category: 'QR / UPI Fraud',
      indicator: 'cashback.refund@okaxis',
      description: 'Asks for UPI PIN to claim cashback.',
      riskLevel: 'High',
      status: 'verified_threat',
      visibility: 'public',
      reporterId: 'user-123',
      reporterAlias: 'Member',
      confirmCount: 1,
      createdAt: '2026-01-02T10:00:02.000Z',
    },
  ];

  const merged = mergeCommunityReports(reports);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, 'rpt_cloud_10');
  assert.equal(merged[0].confirmCount, 1);
  assert.equal(merged[0].status, 'verified_threat');
});

test('mergeScanHistoryItems deduplicates repeated scans of same URL or snippet and keeps latest', () => {
  const items: ScanHistoryItem[] = [
    {
      id: 'local_1',
      scanType: 'url',
      previewSnippet: 'http://sbi-kyc.xyz/',
      riskScore: 70,
      riskLevel: 'High',
      scamType: 'Phishing Link',
      language: 'en',
      createdAt: '2026-01-01T10:00:00.000Z',
      source: 'local',
    },
    {
      id: 'cloud_1',
      scanType: 'url',
      previewSnippet: 'https://sbi-kyc.xyz',
      riskScore: 85,
      riskLevel: 'Critical',
      scamType: 'Brand Impersonation',
      language: 'en',
      createdAt: '2026-01-02T10:00:00.000Z',
      source: 'cloud',
    },
  ];

  const merged = mergeScanHistoryItems(items);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, 'cloud_1');
  assert.equal(merged[0].riskScore, 85);
});

test('mergeTranslationHistoryItems deduplicates repeated translations into same target language', () => {
  const items: TranslationHistoryItem[] = [
    {
      id: 'local_trn_1',
      detectedLanguage: 'Hindi',
      targetLanguage: 'en',
      sourceSnippet: 'आपका खाता बंद हो जाएगा',
      translatedSnippet: 'Your account will be closed',
      safetyToneNote: 'Urgency detected',
      createdAt: '2026-01-01T08:00:00.000Z',
      source: 'local',
    },
    {
      id: 'trn_cloud_1',
      detectedLanguage: 'Hindi',
      targetLanguage: 'en',
      sourceSnippet: '  आपका खाता बंद हो जाएगा  ',
      translatedSnippet: 'Your bank account will be blocked',
      safetyToneNote: 'Urgency detected',
      createdAt: '2026-01-01T09:00:00.000Z',
      source: 'cloud',
    },
  ];

  const merged = mergeTranslationHistoryItems(items);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, 'trn_cloud_1');
});

test('dedupeRedFlags and dedupeRecommendedActions merge duplicate advice and warnings cleanly', () => {
  const flags = dedupeRedFlags([
    { title: 'Insecure HTTP!', explanation: 'No HTTPS.', severity: 'low' },
    {
      title: 'Insecure HTTP',
      explanation: 'Uses plain HTTP instead of HTTPS encryption for login.',
      severity: 'high',
    },
    { title: 'Urgency pressure', explanation: 'Threatens immediate closure.', severity: 'medium' },
  ]);

  assert.equal(flags.length, 2);
  assert.equal(flags[0].severity, 'high');
  assert.match(flags[0].explanation, /HTTPS encryption/);

  const actions = dedupeRecommendedActions([
    'Do not share OTP or UPI PIN.',
    '  do not share otp or upi pin  ',
    'Report at cybercrime.gov.in or call 1930.',
  ]);
  assert.deepEqual(actions, [
    'Do not share OTP or UPI PIN.',
    'Report at cybercrime.gov.in or call 1930.',
  ]);
});

test('mergeCommunityReports keeps distinct reports with [REDACTED_*] placeholders separate', () => {
  const merged = mergeCommunityReports([
    {
      id: 'rpt_a',
      title: 'Fake Bank Cashback UPI',
      category: 'QR / UPI Fraud',
      indicator: '[REDACTED_UPI]',
      description: 'Requested UPI PIN for cashback refund.',
      riskLevel: 'Critical',
      status: 'verified_threat',
      visibility: 'public',
      reporterId: 'u1',
      reporterAlias: 'Verified Member',
      confirmCount: 4,
      createdAt: '2026-01-03T10:00:00.000Z',
    },
    {
      id: 'rpt_b',
      title: 'Fake Courier Fee UPI',
      category: 'QR / UPI Fraud',
      indicator: '[REDACTED_UPI]',
      description: 'Requested payment for held parcel fee.',
      riskLevel: 'High',
      status: 'verified_threat',
      visibility: 'public',
      reporterId: 'u2',
      reporterAlias: 'Verified Member',
      confirmCount: 2,
      createdAt: '2026-01-04T10:00:00.000Z',
    },
  ]);

  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 'rpt_b');
  assert.equal(merged[1].id, 'rpt_a');
});
