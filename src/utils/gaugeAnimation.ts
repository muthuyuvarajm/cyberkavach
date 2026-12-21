import type { ThreeTierGaugeStatus } from './threatEngine.ts';

export type GaugePulseTone = 'safe' | 'suspicious' | 'dangerous';

export function clampGaugeScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function easeOutCubic(progress: number): number {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  return 1 - Math.pow(1 - clamped, 3);
}

export function interpolateGaugeScore(from: number, to: number, progress: number): number {
  const start = clampGaugeScore(from);
  const end = clampGaugeScore(to);
  if (start === end) return end;
  const eased = easeOutCubic(progress);
  return clampGaugeScore(start + (end - start) * eased);
}

export function resolveGaugeAnimationDuration(from: number, to: number): number {
  const delta = Math.abs(clampGaugeScore(to) - clampGaugeScore(from));
  if (delta === 0) return 0;
  // Smoothly scale between 320ms (small AI adjustment) and 760ms (full 0 -> 100 count-up)
  return Math.round(320 + (delta / 100) * 440);
}

export function computeGaugeBarScale(score: number): number {
  return Math.max(0.04, clampGaugeScore(score) / 100);
}

export function getGaugePulseTone(status: ThreeTierGaugeStatus): GaugePulseTone {
  if (status === 'Dangerous') return 'dangerous';
  if (status === 'Suspicious') return 'suspicious';
  return 'safe';
}
