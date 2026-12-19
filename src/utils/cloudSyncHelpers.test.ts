import test from 'node:test';
import assert from 'node:assert/strict';
import type { ScanHistoryItem, TranslationHistoryItem } from '../types/cyberkavach.ts';
import {
  findUnsyncedLocalScans,
  findUnsyncedLocalTranslations,
  isFirestoreMissingIndexError,
  isFirestoreNotFoundError,
  isFirestorePermissionDeniedError,
} from './cloudSyncHelpers.ts';

test('isFirestoreMissingIndexError detects failed-precondition and missing index messages', () => {
  assert.equal(isFirestoreMissingIndexError({ code: 'failed-precondition' }), true);
  assert.equal(
    isFirestoreMissingIndexError(new Error('The query requires an index. You can create it here...')),
    true
  );
  assert.equal(isFirestoreMissingIndexError({ code: 'permission-denied' }), false);
  assert.equal(isFirestoreMissingIndexError(new Error('Network offline')), false);
});

test('isFirestoreNotFoundError detects missing document errors on updateDoc', () => {
  assert.equal(isFirestoreNotFoundError({ code: 'not-found' }), true);
  assert.equal(
    isFirestoreNotFoundError(new Error('No document to update: projects/test/databases/db/documents/users/u1')),
    true
  );
  assert.equal(isFirestoreNotFoundError({ code: 'permission-denied' }), false);
});

test('isFirestorePermissionDeniedError detects permission denials without matching transient errors', () => {
  assert.equal(isFirestorePermissionDeniedError({ code: 'permission-denied' }), true);
  assert.equal(isFirestorePermissionDeniedError({ code: 'firestore/permission-denied' }), true);
  assert.equal(
    isFirestorePermissionDeniedError(new Error('Missing or insufficient permissions.')),
    true
  );
  assert.equal(isFirestorePermissionDeniedError({ code: 'unavailable' }), false);
  assert.equal(isFirestorePermissionDeniedError(new Error('Network offline')), false);
  assert.equal(isFirestorePermissionDeniedError({ code: 'resource-exhausted' }), false);
});

test('findUnsyncedLocalScans skips cloud duplicates and caps batch size', () => {
  const cloud: ScanHistoryItem[] = [
    {
      id: 'cloud_1',
      scanType: 'url',
      previewSnippet: 'https://sbi-kyc.xyz/login/',
      riskScore: 88,
      riskLevel: 'Critical',
      scamType: 'Phishing Link',
      language: 'en',
      createdAt: '2026-12-19T10:00:00.000Z',
      source: 'cloud',
    },
  ];
  const local: ScanHistoryItem[] = [
    {
      id: 'local_dup',
      scanType: 'url',
      previewSnippet: 'http://www.sbi-kyc.xyz/login',
      riskScore: 88,
      riskLevel: 'Critical',
      scamType: 'Phishing Link',
      language: 'en',
      createdAt: '2026-12-19T09:00:00.000Z',
      source: 'local',
    },
    {
      id: 'local_new_1',
      scanType: 'message',
      previewSnippet: 'Urgent KYC update [REDACTED_OTP]',
      riskScore: 76,
      riskLevel: 'High',
      scamType: 'KYC scam',
      language: 'en',
      createdAt: '2026-12-19T09:30:00.000Z',
      source: 'local',
    },
    {
      id: 'local_new_dup',
      scanType: 'message',
      previewSnippet: 'urgent kyc update [redacted_otp]',
      riskScore: 76,
      riskLevel: 'High',
      scamType: 'KYC scam',
      language: 'en',
      createdAt: '2026-12-19T09:31:00.000Z',
      source: 'local',
    },
    {
      id: 'local_new_2',
      scanType: 'qr',
      previewSnippet: 'upi://pay?pa=[REDACTED_UPI]&am=4999',
      riskScore: 82,
      riskLevel: 'Critical',
      scamType: 'UPI collect fraud',
      language: 'ta',
      createdAt: '2026-12-19T09:40:00.000Z',
      source: 'local',
    },
  ];

  const unsynced = findUnsyncedLocalScans(local, cloud);
  assert.deepEqual(
    unsynced.map((item) => item.id),
    ['local_new_1', 'local_new_2']
  );

  assert.equal(findUnsyncedLocalScans(local, cloud, 1).length, 1);
});

test('findUnsyncedLocalTranslations skips cloud duplicates and non-local records', () => {
  const cloud: TranslationHistoryItem[] = [
    {
      id: 'trn_c1',
      detectedLanguage: 'Hindi',
      targetLanguage: 'ta',
      sourceSnippet: 'आपका खाता बंद होगा',
      translatedSnippet: 'உங்கள் கணக்கு முடக்கப்படும்',
      safetyToneNote: 'Urgency detected',
      createdAt: '2026-12-19T10:00:00.000Z',
      source: 'cloud',
    },
  ];
  const local: TranslationHistoryItem[] = [
    {
      id: 'trn_l_dup',
      detectedLanguage: 'Hindi',
      targetLanguage: 'ta',
      sourceSnippet: '  आपका   खाता बंद होगा ',
      translatedSnippet: 'உங்கள் கணக்கு முடக்கப்படும்',
      safetyToneNote: 'Urgency detected',
      createdAt: '2026-12-19T09:00:00.000Z',
      source: 'local',
    },
    {
      id: 'trn_l_new',
      detectedLanguage: 'Tamil',
      targetLanguage: 'en',
      sourceSnippet: 'உங்கள் KYC புதுப்பிக்கவும்',
      translatedSnippet: 'Update your KYC',
      safetyToneNote: 'KYC scam cue',
      createdAt: '2026-12-19T09:15:00.000Z',
      source: 'local',
    },
    {
      id: 'trn_already_cloud',
      detectedLanguage: 'English',
      targetLanguage: 'hi',
      sourceSnippet: 'Verify bank now',
      translatedSnippet: 'अभी बैंक सत्यापित करें',
      safetyToneNote: '',
      createdAt: '2026-12-19T09:20:00.000Z',
      source: 'cloud',
    },
  ];

  const unsynced = findUnsyncedLocalTranslations(local, cloud);
  assert.deepEqual(
    unsynced.map((item) => item.id),
    ['trn_l_new']
  );
});
