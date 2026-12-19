import type { ScanHistoryItem, TranslationHistoryItem } from '../types/cyberkavach.ts';
import { normalizeIndicatorKey } from './dedupeHelpers.ts';

function readErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code?: unknown }).code ?? '').toLowerCase();
  }
  return '';
}

function readErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message.toLowerCase();
  return String(error ?? '').toLowerCase();
}

/**
 * Returns true when a Firestore query fails because a composite index
 * has not been created yet on the target database.
 */
export function isFirestoreMissingIndexError(error: unknown): boolean {
  const code = readErrorCode(error);
  const msg = readErrorMessage(error);
  return (
    code === 'failed-precondition' ||
    msg.includes('requires an index') ||
    msg.includes('failed-precondition')
  );
}

/**
 * Returns true when an updateDoc call fails because the target document
 * does not exist yet.
 */
export function isFirestoreNotFoundError(error: unknown): boolean {
  const code = readErrorCode(error);
  const msg = readErrorMessage(error);
  return (
    code === 'not-found' ||
    msg.includes('no document to update') ||
    msg.includes('not_found') ||
    msg.includes('not-found')
  );
}

/**
 * Returns true when a Firestore operation fails explicitly due to security
 * rules / insufficient permissions rather than a transient network or quota error.
 */
export function isFirestorePermissionDeniedError(error: unknown): boolean {
  const code = readErrorCode(error);
  const msg = readErrorMessage(error);
  return (
    code === 'permission-denied' ||
    code === 'firestore/permission-denied' ||
    msg.includes('permission-denied') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions')
  );
}

function buildScanSyncKey(item: Pick<ScanHistoryItem, 'scanType' | 'previewSnippet' | 'id'>): string {
  return `${item.scanType}:${normalizeIndicatorKey(item.previewSnippet || item.id)}`;
}

function buildTranslationSyncKey(
  item: Pick<TranslationHistoryItem, 'targetLanguage' | 'sourceSnippet' | 'id'>
): string {
  return `${item.targetLanguage}:${normalizeIndicatorKey(item.sourceSnippet || item.id)}`;
}

/**
 * Finds local-only scan history entries that do not already exist in the
 * signed-in member's Firestore cloud history.
 */
export function findUnsyncedLocalScans(
  localItems: ScanHistoryItem[],
  cloudItems: ScanHistoryItem[],
  maxItems = 20
): ScanHistoryItem[] {
  const existingCloudKeys = new Set(cloudItems.map(buildScanSyncKey));
  const queuedKeys = new Set<string>();
  const pending: ScanHistoryItem[] = [];

  for (const item of localItems) {
    if (!item || !item.id || item.source !== 'local') continue;
    const key = buildScanSyncKey(item);
    if (existingCloudKeys.has(key) || queuedKeys.has(key)) continue;
    queuedKeys.add(key);
    pending.push(item);
    if (pending.length >= maxItems) break;
  }

  return pending;
}

/**
 * Finds local-only translation history entries that do not already exist in the
 * signed-in member's Firestore cloud history.
 */
export function findUnsyncedLocalTranslations(
  localItems: TranslationHistoryItem[],
  cloudItems: TranslationHistoryItem[],
  maxItems = 20
): TranslationHistoryItem[] {
  const existingCloudKeys = new Set(cloudItems.map(buildTranslationSyncKey));
  const queuedKeys = new Set<string>();
  const pending: TranslationHistoryItem[] = [];

  for (const item of localItems) {
    if (!item || !item.id || item.source !== 'local') continue;
    const key = buildTranslationSyncKey(item);
    if (existingCloudKeys.has(key) || queuedKeys.has(key)) continue;
    queuedKeys.add(key);
    pending.push(item);
    if (pending.length >= maxItems) break;
  }

  return pending;
}
