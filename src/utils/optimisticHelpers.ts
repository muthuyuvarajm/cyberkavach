import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach';
import { redactSensitiveInfo } from './privacy';
import { buildOfflineHeuristicReport, type ScanType } from './threatEngine';

/**
 * Generates an instant (<2ms) deterministic heuristic report so the UI can display
 * real risk scores, structural findings, and safety guidance immediately while AI
 * narrative enrichment completes in the background.
 */
export function buildInstantOptimisticReport(params: {
  scanType: ScanType;
  content: string;
  language: SupportedLanguage;
  redactPii: boolean;
}): AnalysisReport {
  const trimmed = params.content.trim();
  const redaction = params.redactPii
    ? redactSensitiveInfo(trimmed)
    : { redactedText: trimmed, redactionCount: 0, detectedTypes: [] };
  const offline = buildOfflineHeuristicReport(params.scanType, trimmed);

  return {
    scanType: params.scanType,
    language: params.language,
    ...offline,
    redaction,
    analyzedAt: new Date().toISOString(),
    analysisMode: 'local_only',
  };
}

/**
 * Optimistically removes an item by ID while preserving its original index for instant Undo.
 */
export function optimisticallyRemoveById<T extends { id: string }>(
  items: T[],
  id: string
): { next: T[]; removed: T | null; index: number } {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    return { next: items, removed: null, index: -1 };
  }
  const removed = items[index];
  const next = [...items.slice(0, index), ...items.slice(index + 1)];
  return { next, removed, index };
}

/**
 * Restores an optimistically removed item to its original position (idempotent if already present).
 */
export function restoreRemovedItem<T extends { id: string }>(
  items: T[],
  item: T,
  originalIndex: number
): T[] {
  if (items.some((existing) => existing.id === item.id)) {
    return items;
  }
  const safeIndex = Math.max(0, Math.min(originalIndex, items.length));
  return [...items.slice(0, safeIndex), item, ...items.slice(safeIndex)];
}

/**
 * Optimistically increments or rolls back a community report's sighting counter (clamped >= 0).
 */
export function applyOptimisticSighting<T extends { id: string; confirmCount: number }>(
  items: T[],
  reportId: string,
  delta: 1 | -1
): T[] {
  return items.map((item) =>
    item.id === reportId
      ? { ...item, confirmCount: Math.max(0, item.confirmCount + delta) }
      : item
  );
}
