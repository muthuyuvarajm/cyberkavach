import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyOptimisticSighting,
  buildInstantOptimisticReport,
  optimisticallyRemoveById,
  restoreRemovedItem,
} from './optimisticHelpers';

test('buildInstantOptimisticReport produces deterministic risk score and PII redaction synchronously', () => {
  const report = buildInstantOptimisticReport({
    scanType: 'message',
    content:
      'URGENT: Your bank PAN KYC expired. Update at http://sbi-kyc-verify-update.xyz and confirm OTP 482910.',
    language: 'en',
    redactPii: true,
  });

  assert.equal(report.scanType, 'message');
  assert.ok(report.riskScore >= 60, `Expected high risk score >= 60, got ${report.riskScore}`);
  assert.ok(report.redaction.redactionCount >= 1, 'Expected OTP to be masked');
  assert.ok(report.redFlags.length >= 1, 'Expected structural red flags immediately');
  assert.ok(report.recommendedActions.length >= 1, 'Expected immediate safety actions');
});

test('optimisticallyRemoveById and restoreRemovedItem support exact-position Undo idempotently', () => {
  const items = [
    { id: 'a', label: 'First' },
    { id: 'b', label: 'Second' },
    { id: 'c', label: 'Third' },
  ];

  const { next, removed, index } = optimisticallyRemoveById(items, 'b');
  assert.equal(index, 1);
  assert.deepEqual(removed, { id: 'b', label: 'Second' });
  assert.deepEqual(
    next.map((x) => x.id),
    ['a', 'c']
  );

  const restored = restoreRemovedItem(next, removed!, index);
  assert.deepEqual(
    restored.map((x) => x.id),
    ['a', 'b', 'c']
  );

  // Calling restore again is idempotent
  const restoredTwice = restoreRemovedItem(restored, removed!, index);
  assert.deepEqual(
    restoredTwice.map((x) => x.id),
    ['a', 'b', 'c']
  );
});

test('applyOptimisticSighting increments and rolls back safely without negative counts', () => {
  const reports = [
    { id: 'r1', confirmCount: 4 },
    { id: 'r2', confirmCount: 0 },
  ];

  const incremented = applyOptimisticSighting(reports, 'r1', 1);
  assert.equal(incremented[0].confirmCount, 5);
  assert.equal(incremented[1].confirmCount, 0);

  const rolledBack = applyOptimisticSighting(incremented, 'r1', -1);
  assert.equal(rolledBack[0].confirmCount, 4);

  const clamped = applyOptimisticSighting(reports, 'r2', -1);
  assert.equal(clamped[1].confirmCount, 0);
});
