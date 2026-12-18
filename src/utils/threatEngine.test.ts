import test from 'node:test';
import assert from 'node:assert/strict';
import { redactSensitiveInfo } from './privacy';
import {
  analyzeMessageHeuristics,
  analyzeQrPayload,
  analyzeUrlHeuristics,
  buildOfflineHeuristicReport,
  classifyRiskLevel,
  mergeAiAndHeuristicScores,
} from './threatEngine';

test('redactSensitiveInfo masks phone, email, OTP, Aadhaar, PAN, and card numbers', () => {
  const input =
    'Dear user, OTP is 482910 for card 4532-1190-2281-9901, PAN ABCDE1234F, Aadhaar 1234 5678 9012. Call +91 9876543210 or email victim@example.com';
  const result = redactSensitiveInfo(input);

  assert.equal(result.redactedText.includes('482910'), false);
  assert.equal(result.redactedText.includes('4532-1190-2281-9901'), false);
  assert.equal(result.redactedText.includes('ABCDE1234F'), false);
  assert.equal(result.redactedText.includes('1234 5678 9012'), false);
  assert.equal(result.redactedText.includes('9876543210'), false);
  assert.equal(result.redactedText.includes('victim@example.com'), false);
  assert.ok(result.redactionCount >= 5);
  assert.ok(result.detectedTypes.includes('OTP / Passcode'));
});

test('analyzeUrlHeuristics flags brand-impersonating phishing URL as High/Critical', () => {
  const result = analyzeUrlHeuristics('http://sbi-kyc-verify-update.xyz/login?acc=102');
  assert.equal(result.isValidUrl, true);
  assert.equal(result.isTrustedDomain, false);
  assert.ok(result.riskScore >= 75, `Expected >= 75, got ${result.riskScore}`);
  assert.ok(result.riskLevel === 'High' || result.riskLevel === 'Critical');
  assert.ok(result.signals.some((s) => s.id === 'brand-impersonation-sbi'));
  assert.ok(result.signals.some((s) => s.id === 'insecure-http'));
  assert.ok(result.signals.some((s) => s.id === 'suspicious-tld'));
});

test('analyzeUrlHeuristics recognizes legitimate official HTTPS domain as Safe', () => {
  const result = analyzeUrlHeuristics('https://www.sbi.co.in/web/personal-banking');
  assert.equal(result.isTrustedDomain, true);
  assert.equal(result.riskScore, 0);
  assert.equal(result.riskLevel, 'Safe');
});

test('analyzeUrlHeuristics catches punycode homograph and IP host attacks', () => {
  const ipResult = analyzeUrlHeuristics('http://185.220.101.4/hdfc-login');
  assert.ok(ipResult.signals.some((s) => s.id === 'ip-address-host'));
  assert.ok(ipResult.riskScore >= 70);

  const punyResult = analyzeUrlHeuristics('https://xn--pypal-4ve.com/signin');
  assert.ok(punyResult.signals.some((s) => s.id === 'punycode-homograph'));
});

test('analyzeMessageHeuristics catches fake KYC urgency + phishing URL scam', () => {
  const msg =
    'URGENT: Your SBI account will be blocked within 24 hours due to pending PAN KYC. Update immediately at http://sbi-kyc-help.xyz/verify or share OTP.';
  const result = analyzeMessageHeuristics(msg);
  assert.ok(result.riskScore >= 75);
  assert.ok(result.riskLevel === 'Critical' || result.riskLevel === 'High');
  assert.equal(result.extractedUrls.length, 1);
  assert.ok(result.signals.some((s) => s.id === 'urgency-pressure'));
  assert.ok(result.signals.some((s) => s.id === 'credential-request'));
});

test('analyzeQrPayload detects fraudulent UPI refund collect QR as Critical', () => {
  const scamQr =
    'upi://pay?pa=cashback.refund99@okaxis&pn=Official%20Cashback%20Refund&am=4999&cu=INR&tn=Scan%20to%20receive%20refund';
  const result = analyzeQrPayload(scamQr);
  assert.equal(result.payloadType, 'upi_payment');
  assert.equal(result.riskLevel, 'Critical');
  assert.ok(result.riskScore >= 85);
  assert.equal(result.upiDetails?.amount, '4999');
  assert.ok(result.signals.some((s) => s.id === 'upi-refund-scam'));
});

test('analyzeQrPayload recognizes verified merchant UPI QR as Safe', () => {
  const safeQr =
    'upi://pay?pa=sharmacoffee@icici&pn=Sharma%20Coffee%20House&cu=INR&mc=5814&mode=02';
  const result = analyzeQrPayload(safeQr);
  assert.equal(result.payloadType, 'upi_payment');
  assert.equal(result.riskLevel, 'Safe');
  assert.ok(result.riskScore <= 15);
});

test('analyzeQrPayload detects standalone suspicious UPI VPA handles routed from Instant Smart Check', () => {
  const bareVpa = 'cashback.refund@okaxis';
  const result = analyzeQrPayload(bareVpa);
  assert.equal(result.payloadType, 'upi_payment');
  assert.equal(result.upiDetails?.payeeVpa, bareVpa);
  assert.ok(result.riskScore >= 80, `Expected >= 80, got ${result.riskScore}`);
  assert.equal(result.riskLevel, 'Critical');
  assert.ok(result.signals.some((s) => s.id === 'upi-refund-scam'));
  assert.ok(result.signals.some((s) => s.id === 'upi-impersonation-vpa'));
});

test('classifyRiskLevel and mergeAiAndHeuristicScores preserve safety floor', () => {
  assert.equal(classifyRiskLevel(5), 'Safe');
  assert.equal(classifyRiskLevel(20), 'Low');
  assert.equal(classifyRiskLevel(45), 'Medium');
  assert.equal(classifyRiskLevel(68), 'High');
  assert.equal(classifyRiskLevel(92), 'Critical');

  // Even if AI returned a low score (20), a critical heuristic (90) must stay High+
  const merged = mergeAiAndHeuristicScores(90, 20);
  assert.ok(merged >= 75, `Expected safety floor >= 75, got ${merged}`);
});

test('buildOfflineHeuristicReport evaluates demo OTP + unencrypted HTTP sample locally with High risk', () => {
  const demoSample = 'Urgent! Act now to verify your account and share your OTP at http://example.invalid';
  const report = buildOfflineHeuristicReport('message', demoSample);
  assert.ok(report.riskScore >= 60, `Expected >= 60, got ${report.riskScore}`);
  assert.ok(report.riskLevel === 'High' || report.riskLevel === 'Critical');
  assert.ok(report.heuristicSignals.some((s) => s.id === 'embedded-insecure-http'));
  assert.ok(report.heuristicSignals.some((s) => s.id === 'urgency-pressure'));
  assert.ok(report.heuristicSignals.some((s) => s.id === 'credential-request'));
  assert.ok(report.summary.includes('zero network'));
});

test('analyzeUrlHeuristics flags .live TLD, secure/free keywords, and very long URLs', () => {
  const longUrl =
    'https://free-reward-claim.live/account/secure/update/session-token-verify-identity-portal-2026-india';
  const result = analyzeUrlHeuristics(longUrl);
  assert.ok(result.signals.some((s) => s.id === 'suspicious-tld'));
  assert.ok(result.signals.some((s) => s.id === 'phishing-keywords'));
  assert.ok(result.signals.some((s) => s.id === 'very-long-url'));
  assert.ok(result.riskScore >= 45);
});

test('analyzeMessageHeuristics classifies parcel scams and UPI collect fraud accurately', () => {
  const parcel = analyzeMessageHeuristics(
    'India Post: Your parcel is held at customs warehouse. Pay Rs 49 fee within 24 hours at http://indiapost-parcel-track.top/pay'
  );
  assert.equal(parcel.detectedCategory, 'Parcel/delivery scam');
  assert.ok(parcel.signals.some((s) => s.id === 'parcel-delivery-scam'));

  const upi = analyzeMessageHeuristics(
    'Approve the UPI collect request and enter your UPI PIN to receive cashback Rs 2500 immediately.'
  );
  assert.equal(upi.detectedCategory, 'UPI collect fraud');
  assert.ok(upi.signals.some((s) => s.id === 'upi-collect-fraud'));
});

test('analyzeMessageHeuristics extracts dangerous non-HTTP schemes and analyzeQrPayload omits raw VPA PII from signal details', () => {
  const msgWithFile = analyzeMessageHeuristics('Open attachment link file:///demo.txt to view KYC status.');
  assert.ok(msgWithFile.extractedUrls.some((u) => u.normalizedUrl.startsWith('file:///demo.txt')));
  assert.ok(msgWithFile.riskScore >= 75, `Expected >=75 for embedded file:/// scheme, got ${msgWithFile.riskScore}`);

  const qr = analyzeQrPayload('upi://pay?pa=secret.payee@okaxis&pn=Rahul%20Sharma&am=199&cu=INR');
  assert.equal(
    qr.signals.some((s) => s.detail.includes('secret.payee@okaxis') || s.detail.includes('Rahul Sharma')),
    false
  );

  const redactedQr = analyzeQrPayload('upi://pay?pa=[REDACTED_UPI]&pn=Merchant&am=250&cu=INR');
  assert.equal(redactedQr.signals.some((s) => s.id === 'upi-invalid-vpa'), false);
});
