import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPrivacySafeAnalyzePayload,
  buildPrivacySafeTranslateReportPayload,
  buildPrivacySafeTranslateTextPayload,
  classifyGeminiError,
  extractJsonFromModelText,
  sanitizeOutgoingAiValue,
} from './geminiHelpers';
import { analyzeQrPayload } from './threatEngine';

test('classifyGeminiError triggers failover on 429 RESOURCE_EXHAUSTED quota errors', () => {
  const result = classifyGeminiError(
    new Error('{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","message":"Quota exceeded"}}')
  );
  assert.equal(result.shouldFailover, true);
  assert.equal(result.isQuotaExhausted, true);
});

test('classifyGeminiError triggers failover on 503 high demand and timeout aborts', () => {
  const overloaded = classifyGeminiError(new Error('503 UNAVAILABLE: high demand'));
  assert.equal(overloaded.shouldFailover, true);
  assert.equal(overloaded.isTransient, true);

  const aborted = classifyGeminiError(new Error('This operation was aborted'));
  assert.equal(aborted.shouldFailover, true);
  assert.equal(aborted.isTransient, true);
});

test('classifyGeminiError does not failover on invalid API key errors', () => {
  const invalidKey = classifyGeminiError(new Error('400 API_KEY_INVALID'));
  assert.equal(invalidKey.shouldFailover, false);
  assert.equal(invalidKey.isQuotaExhausted, false);
});

test('extractJsonFromModelText strips markdown json code fences and surrounding prose cleanly', () => {
  const fenced = '```json\n{"riskScore": 92, "scamType": "Phishing"}\n```';
  assert.equal(extractJsonFromModelText(fenced), '{"riskScore": 92, "scamType": "Phishing"}');

  const proseWrapped = 'Here is the analysis:\n{"ok": true, "score": 10}\nHope this helps!';
  assert.equal(extractJsonFromModelText(proseWrapped), '{"ok": true, "score": 10}');

  const plain = '  {"ok": true}  ';
  assert.equal(extractJsonFromModelText(plain), '{"ok": true}');
});

test('classifyGeminiError triggers failover on malformed JSON or empty model responses', () => {
  const syntaxErr = classifyGeminiError(new SyntaxError('Unexpected end of JSON input'));
  assert.equal(syntaxErr.shouldFailover, true);
  assert.equal(syntaxErr.isTransient, true);

  const invalidJson = classifyGeminiError(new Error('Invalid JSON returned by AI model'));
  assert.equal(invalidJson.shouldFailover, true);
  assert.equal(invalidJson.isTransient, true);
});

test('privacy payload builders scrub OTP, phone, Aadhaar, PAN, UPI ID, and email before transmission', () => {
  const analyzePayload = buildPrivacySafeAnalyzePayload({
    scanType: 'qr',
    content: 'upi://pay?pa=secret.user@okaxis&pn=Test%20Shop&am=500&cu=INR OTP ४८२९१०',
    language: 'en',
    redactPii: true,
  });
  const analyzeSerialized = JSON.stringify(analyzePayload);
  assert.equal(analyzeSerialized.includes('secret.user@okaxis'), false);
  assert.equal(analyzeSerialized.includes('४८२९१०'), false);

  const textPayload = buildPrivacySafeTranslateTextPayload({
    content: 'Call +91 9876543210, OTP 482910, PAN ABCDE1234F, pay scam@ybl',
    targetLanguage: 'ta',
    redactPii: true,
  });
  assert.equal(textPayload.content.includes('9876543210'), false);
  assert.equal(textPayload.content.includes('482910'), false);
  assert.equal(textPayload.content.includes('ABCDE1234F'), false);
  assert.equal(textPayload.content.includes('scam@ybl'), false);

  const qr = analyzeQrPayload('upi://pay?pa=secret.user@okaxis&pn=Test%20Shop&am=500&cu=INR');
  assert.equal(qr.signals.some((s) => s.detail.includes('secret.user@okaxis')), false);

  const reportPayload = buildPrivacySafeTranslateReportPayload({
    targetLanguage: 'hi',
    report: {
      scamType: 'UPI Scam',
      verdictHeadline: 'Payee fraud@ybl requested PIN',
      summary: 'Aadhaar 1234 5678 9012 and OTP 998877 demanded.',
      redFlags: [{ title: 'Email', explanation: 'Mail victim@example.com', severity: 'high' }],
      recommendedActions: ['Never pay to fraud@ybl'],
      heuristicSignals: [{ id: 's1', title: 'UPI', detail: 'Target fraud@ybl' }],
    },
  });
  const reportSerialized = JSON.stringify(reportPayload);
  assert.equal(reportSerialized.includes('fraud@ybl'), false);
  assert.equal(reportSerialized.includes('1234 5678 9012'), false);
  assert.equal(reportSerialized.includes('998877'), false);
  assert.equal(reportSerialized.includes('victim@example.com'), false);

  const sanitizedTree = sanitizeOutgoingAiValue({ nested: ['OTP 123456', { vpa: 'a.b@okaxis' }] });
  assert.equal(JSON.stringify(sanitizedTree).includes('123456'), false);
  assert.equal(JSON.stringify(sanitizedTree).includes('a.b@okaxis'), false);
});
