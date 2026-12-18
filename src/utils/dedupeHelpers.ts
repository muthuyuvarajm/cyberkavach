import type {
  CommunityScamReport,
  ScamReportStatus,
  ScanHistoryItem,
  TranslationHistoryItem,
} from '../types/cyberkavach.ts';
import type { RiskLevel } from './threatEngine.ts';

const RISK_PRIORITY: Record<RiskLevel, number> = {
  Critical: 5,
  High: 4,
  Medium: 3,
  Low: 2,
  Safe: 1,
};

const STATUS_PRIORITY: Record<ScamReportStatus, number> = {
  verified_threat: 3,
  pending_review: 2,
  dismissed: 1,
};

const SEVERITY_PRIORITY: Record<string, number> = {
  critical: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function safeTimestampMs(iso: string): number {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Normalizes a URL, UPI string, or text snippet into a stable deduplication key
 * so trivial differences (http vs https, trailing slash, case, extra spaces)
 * match as the same threat indicator.
 */
export function normalizeIndicatorKey(indicator: string): string {
  const collapsed = normalizeWhitespace(indicator);
  if (!collapsed) return '';

  const lower = collapsed.toLowerCase();
  const looksLikeUrl =
    /^https?:\/\//i.test(collapsed) ||
    /^www\./i.test(collapsed) ||
    (!collapsed.includes(' ') && /^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#]|$)/i.test(collapsed));

  if (looksLikeUrl) {
    const candidate = /^https?:\/\//i.test(collapsed) ? collapsed : `https://${collapsed}`;
    try {
      const parsed = new URL(candidate);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      let pathname = parsed.pathname.toLowerCase();
      if (pathname.length > 1 && pathname.endsWith('/')) {
        pathname = pathname.slice(0, -1);
      }
      if (pathname === '/') {
        pathname = '';
      }
      const search = parsed.search ? parsed.search.toLowerCase() : '';
      return `url:${host}${pathname}${search}`;
    } catch {
      return lower.replace(/\/+$/, '');
    }
  }

  return lower;
}

function mergeTwoCommunityReports(
  primary: CommunityScamReport,
  incoming: CommunityScamReport
): CommunityScamReport {
  if (primary.id === incoming.id) {
    const newer =
      safeTimestampMs(incoming.createdAt) >= safeTimestampMs(primary.createdAt)
        ? incoming
        : primary;
    return {
      ...newer,
      confirmCount: Math.max(primary.confirmCount, incoming.confirmCount, 1),
    };
  }

  const primaryIsLocal = primary.id.startsWith('local_rpt_');
  const incomingIsLocal = incoming.id.startsWith('local_rpt_');
  const primaryIsSeeded = Boolean(primary.isSeeded);
  const incomingIsSeeded = Boolean(incoming.isSeeded);

  // Prefer live cloud report over local mirror, and non-seeded over seeded
  const preferredBase =
    !incomingIsSeeded && !incomingIsLocal && (primaryIsSeeded || primaryIsLocal)
      ? incoming
      : !primaryIsSeeded && !primaryIsLocal && (incomingIsSeeded || incomingIsLocal)
        ? primary
        : !incomingIsSeeded && primaryIsSeeded
          ? incoming
          : !primaryIsSeeded && incomingIsSeeded
            ? primary
            : safeTimestampMs(incoming.createdAt) > safeTimestampMs(primary.createdAt)
              ? incoming
              : primary;

  const secondary = preferredBase === primary ? incoming : primary;

  const isLocalCloudMirrorPair =
    (primaryIsLocal && !incomingIsLocal && !incomingIsSeeded) ||
    (incomingIsLocal && !primaryIsLocal && !primaryIsSeeded);

  const mergedCount =
    isLocalCloudMirrorPair || (primaryIsSeeded && incomingIsSeeded)
      ? Math.max(primary.confirmCount, incoming.confirmCount, 1)
      : Math.max(1, primary.confirmCount + incoming.confirmCount);

  const highestRisk =
    (RISK_PRIORITY[incoming.riskLevel] ?? 0) > (RISK_PRIORITY[primary.riskLevel] ?? 0)
      ? incoming.riskLevel
      : primary.riskLevel;

  const strongestStatus =
    (STATUS_PRIORITY[incoming.status] ?? 0) > (STATUS_PRIORITY[primary.status] ?? 0)
      ? incoming.status
      : primary.status;

  const latestCreatedAt =
    safeTimestampMs(incoming.createdAt) > safeTimestampMs(primary.createdAt)
      ? incoming.createdAt
      : primary.createdAt;

  return {
    ...preferredBase,
    title:
      preferredBase.title.trim().length >= secondary.title.trim().length
        ? preferredBase.title
        : secondary.title,
    description:
      preferredBase.description.trim().length >= secondary.description.trim().length
        ? preferredBase.description
        : secondary.description,
    riskLevel: highestRisk,
    status: strongestStatus,
    confirmCount: mergedCount,
    createdAt: latestCreatedAt,
    isSeeded: Boolean(primary.isSeeded && incoming.isSeeded),
  };
}

const REDACTED_PLACEHOLDER_ONLY_RE = /^\[REDACTED_[A-Z0-9_]+\]$/i;

/**
 * Merges duplicate community scam reports sharing the same ID or normalized
 * indicator, combining sighting counts without inflating synced local/cloud pairs.
 */
export function mergeCommunityReports(
  reports: CommunityScamReport[]
): CommunityScamReport[] {
  const byKey = new Map<string, CommunityScamReport>();
  const idToKey = new Map<string, string>();

  for (const raw of reports) {
    if (!raw || !raw.id || !raw.indicator) continue;
    const isRedactedPlaceholder = REDACTED_PLACEHOLDER_ONLY_RE.test(raw.indicator.trim());
    const normalizedIndicator = isRedactedPlaceholder ? '' : normalizeIndicatorKey(raw.indicator);
    const indicatorKey = normalizedIndicator || `id:${raw.id}`;
    const existingKey = idToKey.get(raw.id) ?? (byKey.has(indicatorKey) ? indicatorKey : undefined);

    if (existingKey && byKey.has(existingKey)) {
      const existing = byKey.get(existingKey)!;
      const merged = mergeTwoCommunityReports(existing, raw);
      byKey.set(existingKey, merged);
      idToKey.set(raw.id, existingKey);
      idToKey.set(merged.id, existingKey);
    } else {
      byKey.set(indicatorKey, { ...raw });
      idToKey.set(raw.id, indicatorKey);
    }
  }

  return Array.from(byKey.values()).sort(
    (a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt)
  );
}

/**
 * Deduplicates and merges scan history items by ID or normalized (channel + snippet),
 * keeping the newest assessment and preferring cloud-synced records on ties.
 */
export function mergeScanHistoryItems(
  items: ScanHistoryItem[],
  maxItems: number = 25
): ScanHistoryItem[] {
  const byKey = new Map<string, ScanHistoryItem>();

  for (const item of items) {
    if (!item || !item.id) continue;
    const snippetKey = normalizeIndicatorKey(item.previewSnippet || item.id);
    const dedupeKey = `${item.scanType}:${snippetKey}`;
    const existing = byKey.get(dedupeKey);

    if (!existing) {
      byKey.set(dedupeKey, item);
      continue;
    }

    const existingMs = safeTimestampMs(existing.createdAt);
    const incomingMs = safeTimestampMs(item.createdAt);
    const preferIncoming =
      incomingMs > existingMs ||
      (incomingMs === existingMs && item.source === 'cloud' && existing.source !== 'cloud');

    if (preferIncoming) {
      byKey.set(dedupeKey, item);
    }
  }

  return Array.from(byKey.values())
    .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt))
    .slice(0, maxItems);
}

/**
 * Deduplicates and merges translation history items by target language + source snippet.
 */
export function mergeTranslationHistoryItems(
  items: TranslationHistoryItem[],
  maxItems: number = 25
): TranslationHistoryItem[] {
  const byKey = new Map<string, TranslationHistoryItem>();

  for (const item of items) {
    if (!item || !item.id) continue;
    const snippetKey = normalizeIndicatorKey(item.sourceSnippet || item.id);
    const dedupeKey = `${item.targetLanguage}:${snippetKey}`;
    const existing = byKey.get(dedupeKey);

    if (!existing) {
      byKey.set(dedupeKey, item);
      continue;
    }

    const existingMs = safeTimestampMs(existing.createdAt);
    const incomingMs = safeTimestampMs(item.createdAt);
    const preferIncoming =
      incomingMs > existingMs ||
      (incomingMs === existingMs && item.source === 'cloud' && existing.source !== 'cloud');

    if (preferIncoming) {
      byKey.set(dedupeKey, item);
    }
  }

  return Array.from(byKey.values())
    .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt))
    .slice(0, maxItems);
}

/**
 * Merges duplicate red flag entries emitted by AI or heuristic rules, keeping the
 * highest severity and most informative explanation.
 */
export function dedupeRedFlags<
  T extends { title: string; explanation: string; severity?: string },
>(flags: T[]): T[] {
  const byTitle = new Map<string, T>();

  for (const flag of flags) {
    const rawTitle = normalizeWhitespace(flag?.title ?? '');
    if (!rawTitle) continue;
    const key = rawTitle.toLowerCase().replace(/[^a-z0-9\p{L}]+/gu, ' ').trim();
    if (!key) continue;

    const existing = byTitle.get(key);
    if (!existing) {
      byTitle.set(key, {
        ...flag,
        title: rawTitle,
        explanation: normalizeWhitespace(flag.explanation ?? ''),
      });
      continue;
    }

    const existingSev = SEVERITY_PRIORITY[String(existing.severity ?? 'medium').toLowerCase()] ?? 2;
    const incomingSev = SEVERITY_PRIORITY[String(flag.severity ?? 'medium').toLowerCase()] ?? 2;
    const incomingExplanation = normalizeWhitespace(flag.explanation ?? '');

    byTitle.set(key, {
      ...existing,
      severity: incomingSev > existingSev ? flag.severity : existing.severity,
      explanation:
        incomingExplanation.length > existing.explanation.length
          ? incomingExplanation
          : existing.explanation,
    });
  }

  return Array.from(byTitle.values());
}

/**
 * Removes duplicate recommended action strings (case- and punctuation-insensitive).
 */
export function dedupeRecommendedActions(actions: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of actions) {
    const clean = normalizeWhitespace(raw ?? '');
    if (!clean) continue;
    const key = clean.toLowerCase().replace(/[.!?।]+$/g, '');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }

  return result;
}
