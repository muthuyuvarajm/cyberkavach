import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReadableAlertSpeechText,
  copyTextWithFallback,
  getDocumentDirection,
  isRtlLanguageCode,
  safeReadBooleanStorage,
  safeStorageGet,
  safeStorageRemove,
  safeStorageSet,
} from './browserCompat';

test('getDocumentDirection identifies RTL and LTR languages including regional subtags', () => {
  assert.equal(getDocumentDirection('ar'), 'rtl');
  assert.equal(getDocumentDirection('ar-EG'), 'rtl');
  assert.equal(getDocumentDirection('ur'), 'rtl');
  assert.equal(getDocumentDirection('fa'), 'rtl');
  assert.equal(getDocumentDirection('he'), 'rtl');
  assert.equal(getDocumentDirection('ps'), 'rtl');
  assert.equal(getDocumentDirection('sd'), 'rtl');
  assert.equal(isRtlLanguageCode('ur'), true);

  assert.equal(getDocumentDirection('en'), 'ltr');
  assert.equal(getDocumentDirection('hi'), 'ltr');
  assert.equal(getDocumentDirection('ta'), 'ltr');
  assert.equal(getDocumentDirection('ja'), 'ltr');
  assert.equal(getDocumentDirection(''), 'ltr');
  assert.equal(getDocumentDirection(null), 'ltr');
  assert.equal(isRtlLanguageCode('en'), false);
});

test('safeStorage helpers handle working storage and throwing restricted storage gracefully', () => {
  const backing = new Map<string, string>();
  const mockStorage = {
    get length() {
      return backing.size;
    },
    clear: () => backing.clear(),
    key: (i: number) => Array.from(backing.keys())[i] ?? null,
    getItem: (k: string) => backing.get(k) ?? null,
    setItem: (k: string, v: string) => {
      backing.set(k, v);
    },
    removeItem: (k: string) => {
      backing.delete(k);
    },
  } as Storage;

  assert.equal(safeStorageSet('k1', 'true', mockStorage), true);
  assert.equal(safeStorageGet('k1', mockStorage), 'true');
  assert.equal(safeReadBooleanStorage('k1', false, mockStorage), true);
  assert.equal(safeReadBooleanStorage('missing', true, mockStorage), true);
  safeStorageRemove('k1', mockStorage);
  assert.equal(safeStorageGet('k1', mockStorage), null);

  // Restricted browser storage (Safari private mode / sandboxed iframe) throws SecurityError
  const throwingStorage = {
    length: 0,
    clear: () => {
      throw new Error('SecurityError');
    },
    key: () => {
      throw new Error('SecurityError');
    },
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('SecurityError');
    },
  } as Storage;

  assert.equal(safeStorageSet('k2', 'true', throwingStorage), false);
  assert.equal(safeStorageGet('k2', throwingStorage), null);
  assert.equal(safeReadBooleanStorage('k2', false, throwingStorage), false);
  assert.doesNotThrow(() => safeStorageRemove('k2', throwingStorage));
});

test('copyTextWithFallback succeeds via modern clipboard and falls back cleanly on permission denial', async () => {
  let captured = '';
  const modernOk = await copyTextWithFallback('CYBERKAVACH Alert', {
    writeClipboard: async (txt) => {
      captured = txt;
    },
    legacyCopy: () => false,
  });
  assert.equal(modernOk, true);
  assert.equal(captured, 'CYBERKAVACH Alert');

  // Simulate iframe/older browser rejecting navigator.clipboard.writeText
  let legacyCaptured = '';
  const fallbackOk = await copyTextWithFallback('Fallback warning summary', {
    writeClipboard: async () => {
      throw new Error('NotAllowedError');
    },
    legacyCopy: (txt) => {
      legacyCaptured = txt;
      return true;
    },
  });
  assert.equal(fallbackOk, true);
  assert.equal(legacyCaptured, 'Fallback warning summary');

  // Empty text safely returns false
  assert.equal(await copyTextWithFallback(''), false);
});

test('buildReadableAlertSpeechText builds clear spoken advisory text with top actions', () => {
  const spoken = buildReadableAlertSpeechText({
    riskLevel: 'High',
    riskScore: 86,
    scamType: 'Banking KYC Phishing',
    verdictHeadline: 'Likely Fake Bank Alert',
    summary: 'This message uses urgent account suspension pressure and an untrusted link.',
    recommendedActions: [
      'Do not click the link or share any OTP.',
      'Call the official number on the back of your bank card.',
      'Report the number to 1930.',
    ],
  });

  assert.match(spoken, /High risk, score 86 out of 100/);
  assert.match(spoken, /Banking KYC Phishing/);
  assert.match(spoken, /Likely Fake Bank Alert/);
  assert.match(spoken, /Do not click the link/);
  assert.match(spoken, /Call the official number/);
  assert.doesNotMatch(spoken, /1930/); // Keeps speech concise to top 2 actions
});
