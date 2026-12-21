import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampGaugeScore,
  computeGaugeBarScale,
  easeOutCubic,
  getGaugePulseTone,
  interpolateGaugeScore,
  resolveGaugeAnimationDuration,
} from './gaugeAnimation.ts';

test('clampGaugeScore bounds values to integer [0, 100]', () => {
  assert.equal(clampGaugeScore(-12), 0);
  assert.equal(clampGaugeScore(0), 0);
  assert.equal(clampGaugeScore(47.6), 48);
  assert.equal(clampGaugeScore(145), 100);
  assert.equal(clampGaugeScore(Number.NaN), 0);
  assert.equal(clampGaugeScore(Number.POSITIVE_INFINITY), 0);
});

test('easeOutCubic starts briskly and settles cleanly at 1', () => {
  assert.equal(easeOutCubic(-0.5), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(1.5), 1);
  const mid = easeOutCubic(0.5);
  assert.ok(mid > 0.8 && mid < 0.95, `expected easeOutCubic(0.5) near 0.875, got ${mid}`);
});

test('interpolateGaugeScore smoothly counts up from start to target', () => {
  assert.equal(interpolateGaugeScore(0, 100, 0), 0);
  assert.equal(interpolateGaugeScore(0, 100, 0.5), 88);
  assert.equal(interpolateGaugeScore(0, 100, 1), 100);
  assert.equal(interpolateGaugeScore(80, 92, 0), 80);
  assert.equal(interpolateGaugeScore(80, 92, 1), 92);
  assert.equal(interpolateGaugeScore(65, 65, 0.4), 65);
});

test('resolveGaugeAnimationDuration scales with score delta and returns 0 when unchanged', () => {
  assert.equal(resolveGaugeAnimationDuration(50, 50), 0);
  assert.equal(resolveGaugeAnimationDuration(0, 100), 760);
  const small = resolveGaugeAnimationDuration(80, 90);
  const large = resolveGaugeAnimationDuration(0, 85);
  assert.ok(small >= 320 && small < large);
});

test('computeGaugeBarScale keeps a minimum visible 4% indicator for safe zero scores', () => {
  assert.equal(computeGaugeBarScale(0), 0.04);
  assert.equal(computeGaugeBarScale(2), 0.04);
  assert.equal(computeGaugeBarScale(50), 0.5);
  assert.equal(computeGaugeBarScale(100), 1);
});

test('getGaugePulseTone maps three-tier statuses cleanly', () => {
  assert.equal(getGaugePulseTone('Safe'), 'safe');
  assert.equal(getGaugePulseTone('Suspicious'), 'suspicious');
  assert.equal(getGaugePulseTone('Dangerous'), 'dangerous');
});
