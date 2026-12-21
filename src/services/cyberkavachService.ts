import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore/lite';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AnalysisReport,
  CommunityScamReport,
  ScamReportCategory,
  ScamReportStatus,
  ScanHistoryItem,
  SupportedLanguage,
  TextTranslationResult,
  TranslationHistoryItem,
  UserPreferences,
} from '../types/cyberkavach';
import {
  buildOfflineHeuristicReport,
  classifyRiskLevel,
  computeIndicatorHash,
  mergeAiAndHeuristicScores,
  type RiskLevel,
  type ScanType,
} from '../utils/threatEngine';
import { redactSensitiveInfo } from '../utils/privacy';
import {
  buildPrivacySafeAnalyzePayload,
  buildPrivacySafeTranslateReportPayload,
  buildPrivacySafeTranslateTextPayload,
} from '../utils/geminiHelpers';
import {
  isSupportedTranslationLanguage,
  isSupportedUiLanguage,
  mergeTranslatedReportFields,
  type TranslatedReportPayload,
  type TranslationLanguageCode,
} from '../utils/translationHelpers';
import {
  createBoundedTtlCache,
  createInFlightDeduper,
} from '../utils/translationCache';
import {
  safeStorageGet,
  safeStorageRemove,
  safeStorageSet,
} from '../utils/browserCompat';
import {
  mergeCommunityReports,
  mergeScanHistoryItems,
  mergeTranslationHistoryItems,
  normalizeIndicatorKey,
} from '../utils/dedupeHelpers';
import {
  findUnsyncedLocalScans,
  findUnsyncedLocalTranslations,
  isFirestoreMissingIndexError,
  isFirestoreNotFoundError,
  isFirestorePermissionDeniedError,
} from '../utils/cloudSyncHelpers';
import { computeCatalogHash } from '../data/en';
import {
  EN_CATALOG_HASH,
  ENGLISH_EXTENDED_UI_BUNDLE,
  getStaticExtendedUiBundle,
  mergeExtendedUiBundle,
  type ExtendedUiBundle,
  type LocalizedAdvisoryText,
} from '../data/uiBundle';
import {
  ENGLISH_GUIDE_BUNDLE,
  getStaticGuideBundle,
  mergeGuideBundle,
  type GuideUiBundle,
} from '../data/guideBundle';

const LOCAL_HISTORY_KEY = 'cyberkavach_local_scan_history_v1';
const LOCAL_TRANSLATIONS_KEY = 'cyberkavach_local_translation_history_v1';
const LOCAL_HISTORY_SCOPE_PREFIX = 'cyberkavach_local_scan_history_v2_';
const LOCAL_TRANSLATIONS_SCOPE_PREFIX = 'cyberkavach_local_translation_history_v2_';
const LOCAL_REPORTS_KEY = 'cyberkavach_local_community_reports_v1';

function getScopedHistoryKey(
  prefix: string,
  legacyGuestKey: string,
  scopeUid?: string | null
): string {
  const cleanUid = typeof scopeUid === 'string' ? scopeUid.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
  if (!cleanUid) {
    return legacyGuestKey;
  }
  return `${prefix}uid_${cleanUid}`;
}
const LOCAL_UI_BUNDLE_PREFIX = `cyberkavach_ui_catalog_${EN_CATALOG_HASH}_`;
const LOCAL_GUIDE_BUNDLE_PREFIX = 'cyberkavach_guide_bundle_v2_';
const LOCAL_ADVISORIES_PREFIX = `cyberkavach_advisories_${EN_CATALOG_HASH}_`;

const clientTextTranslationCache = createBoundedTtlCache<TextTranslationResult>({
  maxEntries: 100,
  ttlMs: 15 * 60 * 1000,
});
const clientTextTranslationInFlight = createInFlightDeduper<TextTranslationResult>();
const clientReportTranslationCache = createBoundedTtlCache<{
  report: AnalysisReport;
  targetLanguage: TranslationLanguageCode;
  targetLanguageLabel: string;
}>({
  maxEntries: 50,
  ttlMs: 15 * 60 * 1000,
});
const clientReportTranslationInFlight = createInFlightDeduper<{
  report: AnalysisReport;
  targetLanguage: TranslationLanguageCode;
  targetLanguageLabel: string;
}>();
const clientUiBundleInFlight = createInFlightDeduper<TranslatedUiFetchResult>();
const clientGuideBundleInFlight = createInFlightDeduper<GuideUiBundle>();
const clientAdvisoriesInFlight = createInFlightDeduper<LocalizedAdvisoryText[]>();
const clientAnalysisCache = createBoundedTtlCache<AnalysisReport>({
  maxEntries: 80,
  ttlMs: 15 * 60 * 1000,
});
const clientAnalysisInFlight = createInFlightDeduper<
  { ok: true; report: AnalysisReport } | { ok: false; json: Record<string, unknown> }
>();
const adminRoleCache = createBoundedTtlCache<boolean>({
  maxEntries: 10,
  ttlMs: 5 * 60 * 1000,
});

async function getAuthJsonHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const current = auth.currentUser;
  if (current) {
    try {
      const token = await current.getIdToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Proceed without Bearer header if token refresh fails
    }
  }
  return headers;
}

let cachedRequireAuthForAi: boolean | null = null;
let healthProbePromise: Promise<boolean> | null = null;

export async function isAiAuthRequired(): Promise<boolean> {
  if (cachedRequireAuthForAi !== null) {
    return cachedRequireAuthForAi;
  }
  if (!healthProbePromise) {
    healthProbePromise = fetch('/api/health', { method: 'GET' })
      .then(async (resp) => {
        if (!resp.ok) {
          healthProbePromise = null;
          return false;
        }
        const json = (await resp.json().catch(() => null)) as { requireAuthForAi?: unknown } | null;
        if (!json || typeof json.requireAuthForAi !== 'boolean') {
          healthProbePromise = null;
          return false;
        }
        cachedRequireAuthForAi = json.requireAuthForAi;
        return json.requireAuthForAi;
      })
      .catch(() => {
        healthProbePromise = null;
        return false;
      });
  }
  return healthProbePromise;
}

export function isAiAuthRequiredSync(): boolean {
  return cachedRequireAuthForAi === true;
}

function markAiAuthRequiredFromStatus(status: number): void {
  if (status === 401 && !auth.currentUser) {
    cachedRequireAuthForAi = true;
  }
}

export async function shouldDeferUnauthAiCall(): Promise<boolean> {
  if (auth.currentUser) {
    return false;
  }
  return isAiAuthRequired();
}

export async function checkAdminRole(user: User | null): Promise<boolean> {
  if (!user || user.isAnonymous || !user.emailVerified) {
    return false;
  }
  const cached = adminRoleCache.get(user.uid);
  if (cached !== undefined) {
    return cached;
  }
  try {
    const adminDoc = await getDoc(doc(db, 'admins', user.uid));
    const exists = adminDoc.exists();
    adminRoleCache.set(user.uid, exists);
    return exists;
  } catch {
    return false;
  }
}

export function clearAdminRoleCache(uid?: string): void {
  if (uid) {
    adminRoleCache.delete(uid);
  } else {
    adminRoleCache.clear();
  }
}

function makeCleanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

const VALID_RISK_LEVELS: ReadonlySet<string> = new Set([
  'Safe',
  'Low',
  'Medium',
  'High',
  'Critical',
]);

function toSafeRiskLevel(raw: unknown, fallbackScore: number): RiskLevel {
  if (typeof raw === 'string' && VALID_RISK_LEVELS.has(raw)) {
    return raw as RiskLevel;
  }
  return classifyRiskLevel(fallbackScore);
}

export async function analyzeDigitalContent(params: {
  scanType: ScanType;
  content: string;
  language: SupportedLanguage;
  redactPii: boolean;
  localOnly?: boolean;
}): Promise<AnalysisReport> {
  const { scanType, content, language, redactPii, localOnly = false } = params;
  const trimmed = content.trim();

  const localRedaction = redactSensitiveInfo(trimmed);
  const displayRedaction = redactPii
    ? localRedaction
    : { redactedText: localRedaction.redactedText, redactionCount: 0, detectedTypes: [] };
  const localOffline = buildOfflineHeuristicReport(scanType, trimmed);

  if (localOnly) {
    return {
      scanType,
      language,
      ...localOffline,
      redaction: displayRedaction,
      analyzedAt: new Date().toISOString(),
      analysisMode: 'local_only',
    };
  }

  const analysisCacheKey = `${scanType}:${language}:${computeCatalogHash({
    redacted: localRedaction.redactedText,
    heuristicScore: localOffline.heuristicScore,
  })}`;
  const cachedReport = clientAnalysisCache.get(analysisCacheKey);
  if (cachedReport) {
    return {
      ...cachedReport,
      qrHeuristic:
        !redactPii && localOffline.qrHeuristic ? localOffline.qrHeuristic : cachedReport.qrHeuristic,
      redaction: displayRedaction,
      analyzedAt: new Date().toISOString(),
    };
  }

  let payload: Record<string, unknown> = {};
  let networkErrorMessage: string | null = null;

  if (await shouldDeferUnauthAiCall()) {
    networkErrorMessage = 'Sign-in required for AI endpoints on this deployment.';
  } else {
    try {
      const fetchResult = await clientAnalysisInFlight.run(analysisCacheKey, async () => {
        const headers = await getAuthJsonHeaders();
        const safeBody = buildPrivacySafeAnalyzePayload({
          scanType,
          content: trimmed,
          language,
          redactPii,
        });
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers,
          body: JSON.stringify(safeBody),
        });

        markAiAuthRequiredFromStatus(response.status);
        const json = (await response.json().catch(() => ({ error: 'Invalid server response' }))) as Record<
          string,
          unknown
        >;
        if (!response.ok || typeof json.riskScore !== 'number') {
          return { ok: false as const, json };
        }
        const aiResult = json as unknown as AnalysisReport;
        const effectiveHeuristicScore = Math.max(
          localOffline.heuristicScore,
          typeof aiResult.heuristicScore === 'number' ? aiResult.heuristicScore : 0
        );
        const aiRawScore =
          typeof aiResult.aiRiskScore === 'number' ? aiResult.aiRiskScore : aiResult.riskScore;
        const combinedScore = Math.max(
          effectiveHeuristicScore,
          aiResult.riskScore,
          mergeAiAndHeuristicScores(effectiveHeuristicScore, aiRawScore)
        );
        const aiSignals = Array.isArray(aiResult.heuristicSignals)
          ? aiResult.heuristicSignals
          : [];
        const normalizedReport: AnalysisReport = {
          ...aiResult,
          riskScore: combinedScore,
          heuristicScore: effectiveHeuristicScore,
          riskLevel: classifyRiskLevel(combinedScore),
          heuristicSignals:
            localOffline.heuristicSignals.length > aiSignals.length
              ? localOffline.heuristicSignals
              : aiSignals,
          redaction: localRedaction,
          analysisMode: 'ai_hybrid',
        };
        clientAnalysisCache.set(analysisCacheKey, normalizedReport);
        return { ok: true as const, report: normalizedReport };
      });

      if (fetchResult.ok) {
        return {
          ...fetchResult.report,
          qrHeuristic:
            !redactPii && localOffline.qrHeuristic
              ? localOffline.qrHeuristic
              : fetchResult.report.qrHeuristic,
          redaction: displayRedaction,
          analyzedAt: new Date().toISOString(),
        };
      }
      payload = fetchResult.json;
    } catch {
      networkErrorMessage =
        'Unable to reach the AI analysis server. Showing local rule-based structural analysis instead.';
    }
  }

  // Honest fallback: display exact upstream error banner alongside deterministic structural signals
  const urlHeuristic = localOffline.urlHeuristic;
  const msgHeuristic = localOffline.msgHeuristic;
  const qrHeuristic = localOffline.qrHeuristic;
  const score = localOffline.riskScore;
  const signals = localOffline.heuristicSignals;
  const level = classifyRiskLevel(score);

  return {
    scanType,
    language,
    riskScore: score,
    heuristicScore: score,
    riskLevel: level,
    scamType:
      msgHeuristic?.detectedCategory ??
      (score >= 60 ? 'High-Risk Threat Pattern' : score >= 35 ? 'Suspicious Pattern' : 'No Structural Red Flags'),
    verdictHeadline:
      score >= 60
        ? 'High-Risk Signals Detected — Do Not Proceed'
        : score >= 35
          ? 'Suspicious Elements Found — Verify Carefully'
          : 'No Rule-Based Threats Detected',
    summary:
      'Local structural and rule-based inspection completed. AI narrative analysis was unavailable for this request.',
    confidence: signals.length > 0 ? 'Medium' : 'Low',
    redFlags: signals.map((s) => ({
      title: s.title,
      explanation: s.detail,
      severity: s.severity,
    })),
    recommendedActions:
      score >= 35
        ? [
            'Do not click links, install apps, or share OTP/PIN numbers.',
            'Verify independently through the official app or helpline printed on your card.',
            'Report this indicator in Community Watch to help protect others.',
          ]
        : [
            'Even when structural checks pass, confirm the sender identity before transferring money.',
            'Never enter your UPI PIN to receive a refund or prize.',
          ],
    heuristicSignals: signals,
    urlHeuristic,
    msgHeuristic,
    qrHeuristic,
    redaction: displayRedaction,
    analyzedAt: new Date().toISOString(),
    analysisMode: 'local_only',
    aiNotice:
      networkErrorMessage ??
      (typeof payload.error === 'string'
        ? payload.error
        : 'AI explanation service returned an error. Showing rule-based structural analysis.'),
  };
}

export async function translateTextContent(params: {
  content: string;
  targetLanguage: TranslationLanguageCode;
  sourceLanguage?: TranslationLanguageCode | 'auto';
  redactPii: boolean;
  localOnly?: boolean;
}): Promise<TextTranslationResult> {
  if (params.localOnly) {
    throw new Error('Local-Only Mode is active. Turn off Local-Only Mode to translate via AI.');
  }
  if (await shouldDeferUnauthAiCall()) {
    throw new Error('Sign-in required for AI endpoints on this deployment.');
  }

  const safePayload = buildPrivacySafeTranslateTextPayload({
    content: params.content,
    targetLanguage: params.targetLanguage,
    sourceLanguage: params.sourceLanguage ?? 'auto',
    redactPii: params.redactPii,
  });
  const cacheKey = `${params.targetLanguage}:${params.sourceLanguage ?? 'auto'}:${computeCatalogHash(safePayload.content)}`;
  const cached = clientTextTranslationCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  return clientTextTranslationInFlight.run(cacheKey, async () => {
    let response: Response;
    try {
      const headers = await getAuthJsonHeaders();
      response = await fetch('/api/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify(safePayload),
      });
    } catch {
      throw new Error('Unable to reach the translation service. Check your connection and try again.');
    }

    markAiAuthRequiredFromStatus(response.status);
    const payload = await response.json().catch(() => ({ error: 'Invalid server response.' }));
    if (!response.ok) {
      throw new Error(
        typeof payload.error === 'string'
          ? payload.error
          : 'Unable to translate this text right now.'
      );
    }

    if (typeof payload.translatedText !== 'string' || !payload.translatedText.trim()) {
      throw new Error('Translation service returned an empty result. Please try again.');
    }

    const result = payload as TextTranslationResult;
    clientTextTranslationCache.set(cacheKey, result);
    return result;
  });
}

export async function translateAnalysisReport(params: {
  report: AnalysisReport;
  targetLanguage: TranslationLanguageCode;
  localOnly?: boolean;
}): Promise<{
  report: AnalysisReport;
  targetLanguage: TranslationLanguageCode;
  targetLanguageLabel: string;
}> {
  if (params.localOnly) {
    throw new Error('Local-Only Mode is active. Turn off Local-Only Mode to translate reports.');
  }
  if (await shouldDeferUnauthAiCall()) {
    throw new Error('Sign-in required for AI endpoints on this deployment.');
  }

  const safePayload = buildPrivacySafeTranslateReportPayload({
    targetLanguage: params.targetLanguage,
    report: params.report,
  });
  const cacheKey = `${params.targetLanguage}:${computeCatalogHash(safePayload)}`;
  const cached = clientReportTranslationCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  return clientReportTranslationInFlight.run(cacheKey, async () => {
    let response: Response;
    try {
      const headers = await getAuthJsonHeaders();
      response = await fetch('/api/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify(safePayload),
      });
    } catch {
      throw new Error('Unable to reach the translation service. Check your connection and try again.');
    }

    markAiAuthRequiredFromStatus(response.status);
    const payload = await response.json().catch(() => ({ error: 'Invalid server response.' }));
    if (!response.ok) {
      throw new Error(
        typeof payload.error === 'string'
          ? payload.error
          : 'Unable to translate this security report right now.'
      );
    }

    const merged = mergeTranslatedReportFields(
      params.report,
      (payload.translatedReport ?? {}) as TranslatedReportPayload
    );

    const result = {
      report: merged,
      targetLanguage: params.targetLanguage,
      targetLanguageLabel: String(payload.targetLanguageLabel ?? params.targetLanguage),
    };
    clientReportTranslationCache.set(cacheKey, result);
    return result;
  });
}

export type UiTranslationFallbackReason = 'local_only_uncached' | 'auth_required' | 'error' | null;

export interface TranslatedUiFetchResult {
  bundle: ExtendedUiBundle;
  fromCache: boolean;
  fallbackReason: UiTranslationFallbackReason;
}

export function getCachedTranslatedUiBundle(
  targetLanguage: SupportedLanguage
): ExtendedUiBundle | null {
  if (targetLanguage === 'en' || targetLanguage === 'ta') {
    return getStaticExtendedUiBundle(targetLanguage);
  }
  const cacheKey = `${LOCAL_UI_BUNDLE_PREFIX}${targetLanguage}`;
  try {
    const cachedRaw = safeStorageGet(cacheKey);
    if (!cachedRaw) return null;
    const parsed = JSON.parse(cachedRaw) as Record<string, unknown>;
    const hasAllKeys = Object.keys(ENGLISH_EXTENDED_UI_BUNDLE).every((key) => key in parsed);
    if (!hasAllKeys) return null;
    return mergeExtendedUiBundle(ENGLISH_EXTENDED_UI_BUNDLE, parsed);
  } catch {
    return null;
  }
}

export async function fetchTranslatedUiBundle(
  targetLanguage: SupportedLanguage,
  options?: { localOnly?: boolean }
): Promise<TranslatedUiFetchResult> {
  if (targetLanguage === 'en' || targetLanguage === 'ta') {
    return {
      bundle: getStaticExtendedUiBundle(targetLanguage),
      fromCache: true,
      fallbackReason: null,
    };
  }

  const cached = getCachedTranslatedUiBundle(targetLanguage);
  if (cached) {
    return {
      bundle: cached,
      fromCache: true,
      fallbackReason: null,
    };
  }

  if (options?.localOnly) {
    return {
      bundle: ENGLISH_EXTENDED_UI_BUNDLE,
      fromCache: false,
      fallbackReason: 'local_only_uncached',
    };
  }

  if (await shouldDeferUnauthAiCall()) {
    return {
      bundle: ENGLISH_EXTENDED_UI_BUNDLE,
      fromCache: false,
      fallbackReason: 'auth_required',
    };
  }

  const cacheKey = `${LOCAL_UI_BUNDLE_PREFIX}${targetLanguage}`;
  return clientUiBundleInFlight.run(cacheKey, async () => {
    try {
      const headers = await getAuthJsonHeaders();
      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            mode: 'ui',
            targetLanguage,
            catalogHash: EN_CATALOG_HASH,
          }),
        });
        if (response.status === 401) {
          markAiAuthRequiredFromStatus(response.status);
          return {
            bundle: ENGLISH_EXTENDED_UI_BUNDLE,
            fromCache: false,
            fallbackReason: 'auth_required',
          };
        }
        if (
          (response.status === 429 ||
            response.status === 502 ||
            response.status === 503 ||
            response.status === 504) &&
          attempt < 2
        ) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          continue;
        }
        const payload = (await response.json().catch(() => ({}))) as { bundle?: unknown };
        if (response.ok && payload.bundle && typeof payload.bundle === 'object') {
          const merged = mergeExtendedUiBundle(ENGLISH_EXTENDED_UI_BUNDLE, payload.bundle);
          safeStorageSet(cacheKey, JSON.stringify(merged));
          return {
            bundle: merged,
            fromCache: false,
            fallbackReason: null,
          };
        }
        break;
      }
    } catch {
      // Graceful fallback below
    }

    return {
      bundle: ENGLISH_EXTENDED_UI_BUNDLE,
      fromCache: false,
      fallbackReason: 'error',
    };
  });
}

export async function fetchTranslatedGuideBundle(
  targetLanguage: SupportedLanguage,
  options?: { localOnly?: boolean }
): Promise<GuideUiBundle> {
  if (targetLanguage === 'en' || targetLanguage === 'ta') {
    return getStaticGuideBundle(targetLanguage);
  }

  const cacheKey = `${LOCAL_GUIDE_BUNDLE_PREFIX}${targetLanguage}`;
  try {
    const cachedRaw = safeStorageGet(cacheKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as Record<string, unknown>;
      const hasAllKeys = Object.keys(ENGLISH_GUIDE_BUNDLE).every(
        (key) => key in parsed
      );
      if (hasAllKeys) {
        return mergeGuideBundle(ENGLISH_GUIDE_BUNDLE, parsed);
      }
    }
  } catch {
    // Ignore invalid cached guide bundle
  }

  if (options?.localOnly || (await shouldDeferUnauthAiCall())) {
    return getStaticGuideBundle(targetLanguage);
  }

  return clientGuideBundleInFlight.run(cacheKey, async () => {
    try {
      const headers = await getAuthJsonHeaders();
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers,
          body: JSON.stringify({ mode: 'guide', targetLanguage }),
        });
        if (response.status === 401) {
          markAiAuthRequiredFromStatus(response.status);
          break;
        }
        if (
          (response.status === 429 ||
            response.status === 502 ||
            response.status === 503 ||
            response.status === 504) &&
          attempt === 0
        ) {
          await new Promise((r) => setTimeout(r, 700));
          continue;
        }
        const payload = (await response.json().catch(() => ({}))) as { bundle?: unknown };
        if (response.ok && payload.bundle && typeof payload.bundle === 'object') {
          const merged = mergeGuideBundle(ENGLISH_GUIDE_BUNDLE, payload.bundle);
          safeStorageSet(cacheKey, JSON.stringify(merged));
          return merged;
        }
        break;
      }
    } catch {
      // Graceful fallback below
    }

    return getStaticGuideBundle(targetLanguage);
  });
}

export async function fetchTranslatedAdvisories(
  targetLanguage: SupportedLanguage,
  advisories: LocalizedAdvisoryText[],
  options?: { localOnly?: boolean }
): Promise<LocalizedAdvisoryText[]> {
  if (targetLanguage === 'en' || advisories.length === 0) {
    return advisories;
  }

  const redacted = advisories.map((adv) => ({
    id: adv.id,
    title: redactSensitiveInfo(adv.title).redactedText,
    description: redactSensitiveInfo(adv.description).redactedText,
    indicator: redactSensitiveInfo(adv.indicator).redactedText,
  }));

  const cacheKey = `${LOCAL_ADVISORIES_PREFIX}${targetLanguage}_${computeCatalogHash(redacted)}`;
  try {
    const cachedRaw = safeStorageGet(cacheKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as LocalizedAdvisoryText[];
      }
    }
  } catch {
    // Ignore invalid advisory cache
  }

  if (options?.localOnly || (await shouldDeferUnauthAiCall())) {
    return advisories;
  }

  return clientAdvisoriesInFlight.run(cacheKey, async () => {
    try {
      const headers = await getAuthJsonHeaders();
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          mode: 'advisories',
          targetLanguage,
          advisories: redacted,
        }),
      });
      markAiAuthRequiredFromStatus(response.status);
      const payload = (await response.json().catch(() => ({}))) as {
        advisories?: LocalizedAdvisoryText[];
      };
      if (response.ok && Array.isArray(payload.advisories)) {
        safeStorageSet(cacheKey, JSON.stringify(payload.advisories));
        return payload.advisories;
      }
    } catch {
      // Keep original advisories gracefully
    }

    return advisories;
  });
}

// --- Local Scan History (Privacy-first account-scoped browser fallback) ---
export function loadLocalScanHistory(scopeUid?: string | null): ScanHistoryItem[] {
  const key = getScopedHistoryKey(LOCAL_HISTORY_SCOPE_PREFIX, LOCAL_HISTORY_KEY, scopeUid);
  try {
    const raw = safeStorageGet(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is ScanHistoryItem =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.scanType === 'string' &&
            typeof item.riskScore === 'number'
        )
    );
    return mergeScanHistoryItems(valid, 20);
  } catch {
    return [];
  }
}

export function saveLocalScanHistory(
  item: ScanHistoryItem,
  scopeUid?: string | null
): ScanHistoryItem[] {
  const key = getScopedHistoryKey(LOCAL_HISTORY_SCOPE_PREFIX, LOCAL_HISTORY_KEY, scopeUid);
  const existing = loadLocalScanHistory(scopeUid);
  const updated = mergeScanHistoryItems([item, ...existing], 20);
  safeStorageSet(key, JSON.stringify(updated));
  return updated;
}

export function clearLocalScanHistory(scopeUid?: string | null): void {
  const key = getScopedHistoryKey(LOCAL_HISTORY_SCOPE_PREFIX, LOCAL_HISTORY_KEY, scopeUid);
  safeStorageRemove(key);
}

export function removeLocalScanHistoryIds(
  ids: ReadonlySet<string>,
  scopeUid?: string | null
): ScanHistoryItem[] {
  if (ids.size === 0) return loadLocalScanHistory(scopeUid);
  const key = getScopedHistoryKey(LOCAL_HISTORY_SCOPE_PREFIX, LOCAL_HISTORY_KEY, scopeUid);
  const remaining = loadLocalScanHistory(scopeUid).filter((item) => !ids.has(item.id));
  if (remaining.length === 0) {
    safeStorageRemove(key);
  } else {
    safeStorageSet(key, JSON.stringify(remaining));
  }
  return remaining;
}

// --- Local Translation History (Privacy-first account-scoped browser fallback) ---
export function loadLocalTranslationHistory(scopeUid?: string | null): TranslationHistoryItem[] {
  const key = getScopedHistoryKey(
    LOCAL_TRANSLATIONS_SCOPE_PREFIX,
    LOCAL_TRANSLATIONS_KEY,
    scopeUid
  );
  try {
    const raw = safeStorageGet(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is TranslationHistoryItem =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.translatedSnippet === 'string' &&
            typeof item.targetLanguage === 'string'
        )
    );
    return mergeTranslationHistoryItems(valid, 20);
  } catch {
    return [];
  }
}

export function saveLocalTranslationHistory(
  item: TranslationHistoryItem,
  scopeUid?: string | null
): TranslationHistoryItem[] {
  const key = getScopedHistoryKey(
    LOCAL_TRANSLATIONS_SCOPE_PREFIX,
    LOCAL_TRANSLATIONS_KEY,
    scopeUid
  );
  const existing = loadLocalTranslationHistory(scopeUid);
  const updated = mergeTranslationHistoryItems([item, ...existing], 20);
  safeStorageSet(key, JSON.stringify(updated));
  return updated;
}

export function clearLocalTranslationHistory(scopeUid?: string | null): void {
  const key = getScopedHistoryKey(
    LOCAL_TRANSLATIONS_SCOPE_PREFIX,
    LOCAL_TRANSLATIONS_KEY,
    scopeUid
  );
  safeStorageRemove(key);
}

export function removeLocalTranslationHistoryIds(
  ids: ReadonlySet<string>,
  scopeUid?: string | null
): TranslationHistoryItem[] {
  if (ids.size === 0) return loadLocalTranslationHistory(scopeUid);
  const key = getScopedHistoryKey(
    LOCAL_TRANSLATIONS_SCOPE_PREFIX,
    LOCAL_TRANSLATIONS_KEY,
    scopeUid
  );
  const remaining = loadLocalTranslationHistory(scopeUid).filter((item) => !ids.has(item.id));
  if (remaining.length === 0) {
    safeStorageRemove(key);
  } else {
    safeStorageSet(key, JSON.stringify(remaining));
  }
  return remaining;
}

// --- Local Community Scam Reports (in-memory + localStorage with zero PII) ---
export function loadLocalCommunityReports(): CommunityScamReport[] {
  try {
    const raw = safeStorageGet(LOCAL_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is CommunityScamReport =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.indicator === 'string' &&
            typeof item.title === 'string'
        )
    );
    return mergeCommunityReports(valid).slice(0, 40);
  } catch {
    return [];
  }
}

export function saveLocalCommunityReport(input: {
  title: string;
  category: ScamReportCategory;
  indicator: string;
  description: string;
  riskLevel: RiskLevel;
  reporterAlias?: string;
}): {
  report: CommunityScamReport;
  reports: CommunityScamReport[];
  wasIncremented: boolean;
} {
  const cleanTitle = redactSensitiveInfo(input.title.trim()).redactedText.trim().slice(0, 120) || 'Reported Scam';
  const cleanIndicator = redactSensitiveInfo(input.indicator.trim()).redactedText.trim().slice(0, 280);
  const cleanDescription =
    redactSensitiveInfo(input.description.trim()).redactedText.trim().slice(0, 600) ||
    'Flagged via CyberKavach safety check.';

  const existing = loadLocalCommunityReports();
  const normalizedTarget = normalizeIndicatorKey(cleanIndicator);
  const existingMatch = existing.find(
    (item) => normalizeIndicatorKey(item.indicator) === normalizedTarget
  );

  const candidate: CommunityScamReport = {
    id: makeCleanId('local_rpt'),
    title: cleanTitle,
    category: input.category,
    indicator: cleanIndicator,
    description: cleanDescription,
    riskLevel: input.riskLevel,
    status: 'pending_review',
    visibility: 'public',
    reporterId: 'local-device',
    reporterAlias: input.reporterAlias?.trim().slice(0, 60) || 'Community Member',
    confirmCount: 1,
    createdAt: new Date().toISOString(),
  };

  const nextList = mergeCommunityReports([candidate, ...existing]).slice(0, 40);
  const mergedReport =
    nextList.find((item) => normalizeIndicatorKey(item.indicator) === normalizedTarget) ??
    candidate;

  safeStorageSet(LOCAL_REPORTS_KEY, JSON.stringify(nextList));
  return {
    report: mergedReport,
    reports: nextList,
    wasIncremented: Boolean(existingMatch),
  };
}

export function incrementLocalCommunityReportCount(reportId: string): CommunityScamReport[] {
  const existing = loadLocalCommunityReports();
  const next = existing.map((item) =>
    item.id === reportId
      ? { ...item, confirmCount: item.confirmCount + 1 }
      : item
  );
  safeStorageSet(LOCAL_REPORTS_KEY, JSON.stringify(next));
  return next;
}

// --- Firestore User Profile & Preferences ---
export async function syncUserProfile(
  user: User,
  defaults: UserPreferences
): Promise<UserPreferences> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const displayName = (user.displayName?.trim() || user.email?.split('@')[0]?.trim() || 'Member').slice(0, 100);
    const email = (user.email?.trim() || 'unknown@user.local').slice(0, 200);

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        preferredLanguage: defaults.preferredLanguage,
        defaultTranslationTarget: defaults.defaultTranslationTarget,
        largeTextMode: defaults.largeTextMode,
        darkMode: defaults.darkMode,
        localOnlyMode: defaults.localOnlyMode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return defaults;
    }

    const data = snap.data();
    const hydrated: UserPreferences = {
      preferredLanguage:
        typeof data.preferredLanguage === 'string' && isSupportedUiLanguage(data.preferredLanguage)
          ? data.preferredLanguage
          : defaults.preferredLanguage,
      defaultTranslationTarget:
        typeof data.defaultTranslationTarget === 'string' &&
        isSupportedTranslationLanguage(data.defaultTranslationTarget)
          ? data.defaultTranslationTarget
          : defaults.defaultTranslationTarget,
      largeTextMode:
        typeof data.largeTextMode === 'boolean' ? data.largeTextMode : defaults.largeTextMode,
      darkMode: typeof data.darkMode === 'boolean' ? data.darkMode : defaults.darkMode,
      localOnlyMode:
        typeof data.localOnlyMode === 'boolean' ? data.localOnlyMode : defaults.localOnlyMode,
    };

    // Only write back if profile metadata or missing preference fields need backfilling
    const needsBackfill =
      data.displayName !== displayName ||
      data.email !== email ||
      typeof data.darkMode !== 'boolean' ||
      typeof data.localOnlyMode !== 'boolean' ||
      typeof data.defaultTranslationTarget !== 'string';

    if (needsBackfill) {
      await updateDoc(userRef, {
        displayName,
        email,
        preferredLanguage: hydrated.preferredLanguage,
        defaultTranslationTarget: hydrated.defaultTranslationTarget,
        largeTextMode: hydrated.largeTextMode,
        darkMode: hydrated.darkMode,
        localOnlyMode: hydrated.localOnlyMode,
        updatedAt: serverTimestamp(),
      });
    }

    return hydrated;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCloudUserPreferences(
  user: User,
  prefs: UserPreferences
): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      preferredLanguage: prefs.preferredLanguage,
      defaultTranslationTarget: prefs.defaultTranslationTarget,
      largeTextMode: prefs.largeTextMode,
      darkMode: prefs.darkMode,
      localOnlyMode: prefs.localOnlyMode,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isFirestoreNotFoundError(error)) {
      await syncUserProfile(user, prefs);
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapTranslationSnapshotDoc(d: { id: string; data: () => Record<string, unknown> }): TranslationHistoryItem {
  const data = d.data();
  const rawTarget = String(data.targetLanguage ?? 'en');
  return {
    id: d.id,
    detectedLanguage: String(data.detectedLanguage ?? 'Detected').slice(0, 60),
    targetLanguage: isSupportedTranslationLanguage(rawTarget) ? rawTarget : 'en',
    sourceSnippet: String(data.sourceSnippet ?? '').slice(0, 240),
    translatedSnippet: String(data.translatedSnippet ?? '').slice(0, 400),
    safetyToneNote: String(data.safetyToneNote ?? '').slice(0, 240),
    createdAt: toIsoDate(data.createdAt),
    source: 'cloud' as const,
  };
}

let missingScanIndex = false;
let missingTranslationIndex = false;

// --- Firestore Private Translation History ---
export async function fetchCloudTranslationHistory(uid: string): Promise<TranslationHistoryItem[]> {
  const path = `users/${uid}/translations`;
  try {
    let snap;
    if (missingTranslationIndex) {
      snap = await getDocs(
        query(collection(db, 'users', uid, 'translations'), where('userId', '==', uid), limit(50))
      );
    } else {
      const orderedQuery = query(
        collection(db, 'users', uid, 'translations'),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      );
      try {
        snap = await getDocs(orderedQuery);
      } catch (queryErr) {
        if (!isFirestoreMissingIndexError(queryErr)) {
          throw queryErr;
        }
        missingTranslationIndex = true;
        // Fall back to single-field query when composite index is not yet created
        snap = await getDocs(
          query(collection(db, 'users', uid, 'translations'), where('userId', '==', uid), limit(50))
        );
      }
    }
    return snap.docs
      .map(mapTranslationSnapshotDoc)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 25);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudTranslationRecord(
  uid: string,
  rawSourceText: string,
  result: TextTranslationResult
): Promise<TranslationHistoryItem> {
  const translationId = makeCleanId('trn');
  const path = `users/${uid}/translations/${translationId}`;

  // Strict privacy-first redaction & blueprint volumetric bounds
  const sourceSnippet = (redactSensitiveInfo(rawSourceText.trim()).redactedText || 'Translated text').slice(0, 235);
  const translatedSnippet = (redactSensitiveInfo(result.translatedText.trim()).redactedText || 'Translated output').slice(0, 395);
  const detectedLanguage = (result.detectedLanguage || 'Detected').trim().slice(0, 58) || 'Detected';
  const safetyToneNote = (result.safetyToneNote || '').trim().slice(0, 235);
  const safeTargetLanguage: TranslationLanguageCode = isSupportedTranslationLanguage(result.targetLanguage)
    ? result.targetLanguage
    : 'en';

  try {
    await setDoc(doc(db, 'users', uid, 'translations', translationId), {
      userId: uid,
      detectedLanguage,
      targetLanguage: safeTargetLanguage,
      sourceSnippet,
      translatedSnippet,
      safetyToneNote,
      createdAt: serverTimestamp(),
    });

    return {
      id: translationId,
      detectedLanguage,
      targetLanguage: safeTargetLanguage,
      sourceSnippet,
      translatedSnippet,
      safetyToneNote,
      createdAt: new Date().toISOString(),
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudTranslationRecord(
  uid: string,
  translationId: string
): Promise<void> {
  const path = `users/${uid}/translations/${translationId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'translations', translationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllCloudTranslationRecords(uid: string): Promise<number> {
  const path = `users/${uid}/translations`;
  try {
    let totalDeleted = 0;
    while (true) {
      const q = query(
        collection(db, 'users', uid, 'translations'),
        where('userId', '==', uid),
        limit(250)
      );
      const snap = await getDocs(q);
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();
      totalDeleted += snap.size;
      if (snap.size < 250) break;
    }
    return totalDeleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapScanSnapshotDoc(d: { id: string; data: () => Record<string, unknown> }): ScanHistoryItem {
  const data = d.data();
  const rawType = String(data.scanType ?? 'message');
  const scanType: ScanType = rawType === 'url' || rawType === 'qr' ? rawType : 'message';
  const rawLang = String(data.language ?? 'en');
  return {
    id: d.id,
    scanType,
    previewSnippet: String(data.previewSnippet ?? ''),
    riskScore: Number(data.riskScore ?? 0),
    riskLevel: (data.riskLevel ?? 'Low') as RiskLevel,
    scamType: String(data.scamType ?? 'Scan'),
    language: isSupportedUiLanguage(rawLang) ? rawLang : 'en',
    createdAt: toIsoDate(data.createdAt),
    source: 'cloud' as const,
  };
}

// --- Firestore Private Scan History ---
export async function fetchCloudScanHistory(uid: string): Promise<ScanHistoryItem[]> {
  const path = `users/${uid}/scans`;
  try {
    let snap;
    if (missingScanIndex) {
      snap = await getDocs(
        query(collection(db, 'users', uid, 'scans'), where('userId', '==', uid), limit(50))
      );
    } else {
      const orderedQuery = query(
        collection(db, 'users', uid, 'scans'),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      );
      try {
        snap = await getDocs(orderedQuery);
      } catch (queryErr) {
        if (!isFirestoreMissingIndexError(queryErr)) {
          throw queryErr;
        }
        missingScanIndex = true;
        // Fall back to single-field query when composite index is not yet created
        snap = await getDocs(
          query(collection(db, 'users', uid, 'scans'), where('userId', '==', uid), limit(50))
        );
      }
    }
    return snap.docs
      .map(mapScanSnapshotDoc)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 25);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Uploads unsynced local scan and translation history entries into the verified
 * member's private Firestore subcollections in a single writeBatch roundtrip
 * (with parallel fallback) and removes only confirmed uploads from localStorage.
 */
export async function syncLocalHistoryToCloud(
  uid: string,
  cloudScans: ScanHistoryItem[],
  cloudTranslations: TranslationHistoryItem[]
): Promise<{
  scans: ScanHistoryItem[];
  translations: TranslationHistoryItem[];
  uploadedScans: number;
  uploadedTranslations: number;
}> {
  const pendingScans = findUnsyncedLocalScans(loadLocalScanHistory(uid), cloudScans, 20);
  const pendingTranslations = findUnsyncedLocalTranslations(
    loadLocalTranslationHistory(uid),
    cloudTranslations,
    20
  );

  if (pendingScans.length === 0 && pendingTranslations.length === 0) {
    return {
      scans: mergeScanHistoryItems(cloudScans, 25),
      translations: mergeTranslationHistoryItems(cloudTranslations, 25),
      uploadedScans: 0,
      uploadedTranslations: 0,
    };
  }

  const scanPayloads = pendingScans.map((item) => {
    const scanId = makeCleanId('scan');
    const scrubbed = redactSensitiveInfo(item.previewSnippet.trim()).redactedText.trim();
    const previewSnippet = (scrubbed || 'Scanned content').slice(0, 235);
    const scamType = (item.scamType?.trim() || 'Security Scan').slice(0, 118);
    const safeLanguage: SupportedLanguage = isSupportedUiLanguage(item.language)
      ? item.language
      : 'en';
    const safeRiskScore = Math.max(0, Math.min(100, Math.round(Number(item.riskScore) || 0)));
    const safeScanType: ScanType =
      item.scanType === 'url' || item.scanType === 'qr' ? item.scanType : 'message';
    const safeRiskLevel = toSafeRiskLevel(item.riskLevel, safeRiskScore);
    return {
      localId: item.id,
      ref: doc(db, 'users', uid, 'scans', scanId),
      data: {
        userId: uid,
        scanType: safeScanType,
        previewSnippet,
        riskScore: safeRiskScore,
        riskLevel: safeRiskLevel,
        scamType,
        language: safeLanguage,
        createdAt: serverTimestamp(),
      },
      record: {
        id: scanId,
        scanType: safeScanType,
        previewSnippet,
        riskScore: safeRiskScore,
        riskLevel: safeRiskLevel,
        scamType,
        language: safeLanguage,
        createdAt: item.createdAt || new Date().toISOString(),
        source: 'cloud' as const,
      },
    };
  });

  const translationPayloads = pendingTranslations.map((item) => {
    const translationId = makeCleanId('trn');
    const sourceSnippet = (
      redactSensitiveInfo(item.sourceSnippet.trim()).redactedText || 'Translated text'
    ).slice(0, 235);
    const translatedSnippet = (
      redactSensitiveInfo(item.translatedSnippet.trim()).redactedText || 'Translated output'
    ).slice(0, 395);
    const detectedLanguage = (item.detectedLanguage || 'Detected').trim().slice(0, 58) || 'Detected';
    const safetyToneNote = (item.safetyToneNote || '').trim().slice(0, 235);
    const safeTargetLanguage: TranslationLanguageCode = isSupportedTranslationLanguage(
      item.targetLanguage
    )
      ? item.targetLanguage
      : 'en';
    return {
      localId: item.id,
      ref: doc(db, 'users', uid, 'translations', translationId),
      data: {
        userId: uid,
        detectedLanguage,
        targetLanguage: safeTargetLanguage,
        sourceSnippet,
        translatedSnippet,
        safetyToneNote,
        createdAt: serverTimestamp(),
      },
      record: {
        id: translationId,
        detectedLanguage,
        targetLanguage: safeTargetLanguage,
        sourceSnippet,
        translatedSnippet,
        safetyToneNote,
        createdAt: item.createdAt || new Date().toISOString(),
        source: 'cloud' as const,
      },
    };
  });

  const uploadedScanItems: ScanHistoryItem[] = [];
  const uploadedScanIds = new Set<string>();
  const uploadedTranslationItems: TranslationHistoryItem[] = [];
  const uploadedTranslationIds = new Set<string>();

  try {
    const batch = writeBatch(db);
    scanPayloads.forEach((p) => batch.set(p.ref, p.data));
    translationPayloads.forEach((p) => batch.set(p.ref, p.data));
    await batch.commit();
    scanPayloads.forEach((p) => {
      uploadedScanIds.add(p.localId);
      uploadedScanItems.push(p.record);
    });
    translationPayloads.forEach((p) => {
      uploadedTranslationIds.add(p.localId);
      uploadedTranslationItems.push(p.record);
    });
  } catch {
    // Fallback to parallel individual writes so one rejected doc does not block valid items
    const [scanResults, translationResults] = await Promise.all([
      Promise.allSettled(scanPayloads.map((p) => setDoc(p.ref, p.data))),
      Promise.allSettled(translationPayloads.map((p) => setDoc(p.ref, p.data))),
    ]);
    scanResults.forEach((res, idx) => {
      if (res.status === 'fulfilled') {
        uploadedScanIds.add(scanPayloads[idx].localId);
        uploadedScanItems.push(scanPayloads[idx].record);
      }
    });
    translationResults.forEach((res, idx) => {
      if (res.status === 'fulfilled') {
        uploadedTranslationIds.add(translationPayloads[idx].localId);
        uploadedTranslationItems.push(translationPayloads[idx].record);
      }
    });
  }

  const remainingLocalScans = removeLocalScanHistoryIds(uploadedScanIds, uid);
  const remainingLocalTranslations = removeLocalTranslationHistoryIds(uploadedTranslationIds, uid);

  return {
    scans: mergeScanHistoryItems([...uploadedScanItems, ...cloudScans, ...remainingLocalScans], 25),
    translations: mergeTranslationHistoryItems(
      [...uploadedTranslationItems, ...cloudTranslations, ...remainingLocalTranslations],
      25
    ),
    uploadedScans: uploadedScanIds.size,
    uploadedTranslations: uploadedTranslationIds.size,
  };
}

export async function saveCloudScanRecord(
  uid: string,
  report: AnalysisReport,
  rawInput: string
): Promise<ScanHistoryItem> {
  const scanId = makeCleanId('scan');
  const path = `users/${uid}/scans/${scanId}`;
  // Always strip PII before persisting to cloud history
  const scrubbed = redactSensitiveInfo(rawInput.trim()).redactedText.trim();
  const previewSnippet = (scrubbed || 'Scanned content').slice(0, 235);
  const scamType = (report.scamType?.trim() || 'Security Scan').slice(0, 118);
  const safeLanguage: SupportedLanguage = isSupportedUiLanguage(report.language)
    ? report.language
    : 'en';
  const safeRiskScore = Math.max(0, Math.min(100, Math.round(Number(report.riskScore) || 0)));
  const safeScanType: ScanType =
    report.scanType === 'url' || report.scanType === 'qr' ? report.scanType : 'message';
  const safeRiskLevel = toSafeRiskLevel(report.riskLevel, safeRiskScore);

  try {
    await setDoc(doc(db, 'users', uid, 'scans', scanId), {
      userId: uid,
      scanType: safeScanType,
      previewSnippet,
      riskScore: safeRiskScore,
      riskLevel: safeRiskLevel,
      scamType,
      language: safeLanguage,
      createdAt: serverTimestamp(),
    });

    return {
      id: scanId,
      scanType: safeScanType,
      previewSnippet,
      riskScore: safeRiskScore,
      riskLevel: safeRiskLevel,
      scamType,
      language: safeLanguage,
      createdAt: new Date().toISOString(),
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudScanRecord(uid: string, scanId: string): Promise<void> {
  const path = `users/${uid}/scans/${scanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'scans', scanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllCloudScanRecords(uid: string): Promise<number> {
  const path = `users/${uid}/scans`;
  try {
    let totalDeleted = 0;
    while (true) {
      const q = query(
        collection(db, 'users', uid, 'scans'),
        where('userId', '==', uid),
        limit(250)
      );
      const snap = await getDocs(q);
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();
      totalDeleted += snap.size;
      if (snap.size < 250) break;
    }
    return totalDeleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapScamReportSnapshotDoc(d: { id: string; data: () => Record<string, unknown> }): CommunityScamReport {
  const data = d.data();
  return {
    id: d.id,
    title: String(data.title ?? ''),
    category: data.category as ScamReportCategory,
    indicator: String(data.indicator ?? ''),
    description: String(data.description ?? ''),
    riskLevel: (data.riskLevel ?? 'High') as RiskLevel,
    status: (data.status ?? 'pending_review') as ScamReportStatus,
    visibility: 'public' as const,
    reporterId: String(data.reporterId ?? ''),
    reporterAlias: String(data.reporterAlias ?? 'Community Member'),
    confirmCount: Number(data.confirmCount ?? 1),
    createdAt: toIsoDate(data.createdAt),
  };
}

// --- Firestore Community Scam Reports ---
export async function fetchCommunityScamReports(
  user?: User | null,
  isAdmin = false
): Promise<CommunityScamReport[]> {
  const path = 'scamReports';
  try {
    if (user && user.emailVerified && !user.isAnonymous && isAdmin) {
      const adminSnap = await getDocs(query(collection(db, 'scamReports'), limit(40)));
      return adminSnap.docs
        .map(mapScamReportSnapshotDoc)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const publicQuery = query(
      collection(db, 'scamReports'),
      where('status', '==', 'verified_threat'),
      where('visibility', '==', 'public'),
      limit(40)
    );

    if (user && user.emailVerified && !user.isAnonymous) {
      const ownQuery = query(
        collection(db, 'scamReports'),
        where('reporterId', '==', user.uid),
        where('status', '==', 'pending_review'),
        limit(20)
      );
      const [publicSnap, ownResult] = await Promise.all([
        getDocs(publicQuery),
        getDocs(ownQuery).catch(() => null),
      ]);
      const publicReports = publicSnap.docs.map(mapScamReportSnapshotDoc);
      const ownReports = ownResult ? ownResult.docs.map(mapScamReportSnapshotDoc) : [];
      if (ownReports.length > 0) {
        return mergeCommunityReports([...ownReports, ...publicReports]).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
      }
      return publicReports.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const publicSnap = await getDocs(publicQuery);
    const publicReports = publicSnap.docs.map(mapScamReportSnapshotDoc);
    return publicReports.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitCommunityScamReport(
  user: User,
  input: {
    title: string;
    category: ScamReportCategory;
    indicator: string;
    description: string;
    riskLevel: RiskLevel;
  }
): Promise<CommunityScamReport> {
  // Privacy-first sanitization & canonical hash deduplication
  const rawTrimmedIndicator = input.indicator.trim();
  const title = redactSensitiveInfo(input.title.trim()).redactedText.trim().slice(0, 120);
  const indicator = redactSensitiveInfo(rawTrimmedIndicator).redactedText.trim().slice(0, 280);
  const description = redactSensitiveInfo(input.description.trim()).redactedText.trim().slice(0, 600);
  const reporterAlias = 'Verified Member';

  if (title.length < 5) {
    throw new Error('Scam report title must be at least 5 characters after privacy masking.');
  }
  if (indicator.length < 4) {
    throw new Error('Suspicious indicator must be at least 4 characters after privacy masking.');
  }
  if (description.length < 10) {
    throw new Error('Scam description must be at least 10 characters after privacy masking.');
  }

  const isPurePlaceholder = /^\[REDACTED_[A-Z0-9_]+\]$/.test(indicator);
  const canonicalHash = isPurePlaceholder
    ? computeIndicatorHash(rawTrimmedIndicator)
    : computeIndicatorHash(indicator);

  let targetReportId = isPurePlaceholder ? makeCleanId('rpt') : canonicalHash;
  let path = `scamReports/${targetReportId}`;

  try {
    if (!isPurePlaceholder) {
      let existingSnap: Awaited<ReturnType<typeof getDoc>> | null = null;
      let permissionBlockedOnCanonical = false;
      try {
        existingSnap = await getDoc(doc(db, 'scamReports', targetReportId));
      } catch (getErr) {
        if (!isFirestorePermissionDeniedError(getErr)) {
          throw getErr;
        }
        // Canonical hash doc is private pending_review / dismissed from another user: persist under a unique doc ID
        permissionBlockedOnCanonical = true;
      }

      if (permissionBlockedOnCanonical) {
        targetReportId = makeCleanId('rpt');
        path = `scamReports/${targetReportId}`;
      } else if (existingSnap?.exists()) {
        const existingData = existingSnap.data();
        const mappedExisting = mapScamReportSnapshotDoc({
          id: existingSnap.id,
          data: () => existingData as Record<string, unknown>,
        });
        if (mappedExisting.status === 'verified_threat' && mappedExisting.reporterId !== user.uid) {
          try {
            await confirmCommunityScamSighting(user, targetReportId);
            return {
              ...mappedExisting,
              confirmCount: mappedExisting.confirmCount + 1,
            };
          } catch (confirmErr) {
            if (confirmErr instanceof Error && confirmErr.message.includes('already confirmed')) {
              return mappedExisting;
            }
            throw confirmErr;
          }
        }
        return mappedExisting;
      }
    }

    const safeRiskLevel = toSafeRiskLevel(input.riskLevel, 70);

    await setDoc(doc(db, 'scamReports', targetReportId), {
      title,
      category: input.category,
      indicator,
      indicatorHash: canonicalHash,
      description,
      riskLevel: safeRiskLevel,
      status: 'pending_review',
      visibility: 'public',
      reporterId: user.uid,
      reporterAlias,
      confirmCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: targetReportId,
      title,
      category: input.category,
      indicator,
      description,
      riskLevel: safeRiskLevel,
      status: 'pending_review',
      visibility: 'public',
      reporterId: user.uid,
      reporterAlias,
      confirmCount: 1,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function confirmCommunityScamSighting(user: User, reportId: string): Promise<void> {
  const path = `scamReports/${reportId}/confirmations/${user.uid}`;
  try {
    const confirmRef = doc(db, 'scamReports', reportId, 'confirmations', user.uid);
    const existingSnap = await getDoc(confirmRef);
    if (existingSnap.exists()) {
      throw new Error('You have already confirmed this scam sighting.');
    }

    const reportRef = doc(db, 'scamReports', reportId);
    const batch = writeBatch(db);
    batch.set(confirmRef, {
      userId: user.uid,
      reportId,
      createdAt: serverTimestamp(),
    });
    batch.update(reportRef, {
      confirmCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    if (error instanceof Error && error.message.includes('already confirmed')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function moderateCommunityScamReport(
  reportId: string,
  status: ScamReportStatus,
  riskLevel: RiskLevel
): Promise<void> {
  const path = `scamReports/${reportId}`;
  try {
    await updateDoc(doc(db, 'scamReports', reportId), {
      status,
      riskLevel,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
