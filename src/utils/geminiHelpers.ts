import { redactSensitiveInfo } from './privacy.ts';
import type { ThreatSignal, UpiPaymentDetails } from './threatEngine.ts';

export interface GeminiErrorClassification {
  shouldFailover: boolean;
  isQuotaExhausted: boolean;
  isRateLimited: boolean;
  isTransient: boolean;
}

export function classifyGeminiError(error: unknown): GeminiErrorClassification {
  const msg = (error instanceof Error ? error.message : String(error ?? '')).toLowerCase();

  const isQuotaExhausted =
    msg.includes('resource_exhausted') ||
    msg.includes('quota exceeded') ||
    msg.includes('generaterequestsperday') ||
    msg.includes('429');

  const isRateLimited = msg.includes('429') || msg.includes('rate limit');

  const isTransient =
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('aborted') ||
    msg.includes('timeout') ||
    msg.includes('overloaded') ||
    msg.includes('500') ||
    msg.includes('internal') ||
    msg.includes('empty response') ||
    msg.includes('invalid json') ||
    error instanceof SyntaxError;

  return {
    shouldFailover: isQuotaExhausted || isRateLimited || isTransient,
    isQuotaExhausted,
    isRateLimited,
    isTransient,
  };
}

export function extractJsonFromModelText(raw: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';

  // Strip leading/trailing markdown code fences if the model wrapped JSON
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }

  // Extract outermost JSON object if prose surrounded it
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1).trim();
  }

  return trimmed;
}

export function stripHtmlTags(input: unknown, maxLength = 800): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Isolates untrusted user content inside XML-like delimiter tags and neutralizes
 * closing delimiter breakout attempts to reduce prompt-injection risk.
 */
export function wrapUntrustedPromptInput(
  label: string,
  content: string,
  maxLength = 6000
): string {
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'input';
  const cleaned = content
    .replace(/<\/?untrusted_input[^>]*>/gi, '[TAG_REMOVED]')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, maxLength);
  return `<untrusted_input label="${safeLabel}">\n${cleaned}\n</untrusted_input>`;
}

/**
 * Scrubs VPA handles, payee names, and transaction notes before sending QR metadata to Gemini.
 */
export function redactUpiStructureForAi(
  upiDetails: UpiPaymentDetails | undefined
): Record<string, unknown> | undefined {
  if (!upiDetails) return undefined;
  return {
    payeeVpa: upiDetails.payeeVpa && upiDetails.payeeVpa !== 'Unknown VPA' ? '[REDACTED_UPI]' : 'Unknown VPA',
    payeeName: redactSensitiveInfo(upiDetails.payeeName ?? '').redactedText.slice(0, 80),
    amount: upiDetails.amount,
    currency: upiDetails.currency,
    note: redactSensitiveInfo(upiDetails.note ?? '').redactedText.slice(0, 160),
    merchantCode: upiDetails.merchantCode,
    mode: upiDetails.mode,
  };
}

const FABRICATED_INTEL_PATTERNS = [
  /\bwhois\b/i,
  /\bvirustotal\b/i,
  /\bshodan\b/i,
  /\bcve-\d{4}-\d{4,7}\b/i,
  /\bssl\s+certificate\s+(?:was\s+issued|verified\s+via\s+live|checked\s+live)\b/i,
  /\bdomain\s+was\s+(?:registered|created)\s+on\s+\d{4}/i,
  /\bdns\s+(?:lookup|records|check|query|scan)\b/i,
];

export function containsFabricatedThreatIntel(text: string): boolean {
  if (!text) return false;
  return FABRICATED_INTEL_PATTERNS.some((re) => re.test(text));
}

function scrubFabricatedClaims(text: string): string {
  if (!containsFabricatedThreatIntel(text)) return text;
  return 'Based only on the submitted text and structural rules, verify this item directly through official channels before taking action.';
}

const VALID_SEVERITIES = new Set(['info', 'low', 'medium', 'high', 'critical']);

export interface SanitizedAiRedFlag {
  title: string;
  explanation: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
}

export function sanitizeAiAnalysisResponse(
  aiData: Record<string, unknown>,
  opts: {
    heuristicScore: number;
    fallbackCategory: string;
    heuristicSignals: ThreatSignal[];
  }
): {
  rawAiScore: number;
  confidence: 'High' | 'Medium' | 'Low';
  scamType: string;
  verdictHeadline: string;
  summary: string;
  redFlags: SanitizedAiRedFlag[];
  recommendedActions: string[];
  signalTranslations: Map<string, { title?: string; detail?: string }>;
} {
  const rawAiScore =
    typeof aiData.riskScore === 'number' && Number.isFinite(aiData.riskScore)
      ? Math.max(0, Math.min(100, Math.round(aiData.riskScore)))
      : opts.heuristicScore;

  const confidence: 'High' | 'Medium' | 'Low' =
    aiData.confidence === 'High' || aiData.confidence === 'Medium' || aiData.confidence === 'Low'
      ? aiData.confidence
      : opts.heuristicSignals.length >= 2
        ? 'High'
        : 'Medium';

  const scamType =
    stripHtmlTags(aiData.scamType, 80) || opts.fallbackCategory || 'Security Inspection';
  const verdictHeadline =
    stripHtmlTags(aiData.verdictHeadline, 140) || 'Security Assessment Complete';

  const rawSummary = stripHtmlTags(aiData.summary, 600);
  const summary = rawSummary
    ? scrubFabricatedClaims(rawSummary)
    : 'Review the flagged indicators and recommended actions below before proceeding.';

  const redFlags: SanitizedAiRedFlag[] = Array.isArray(aiData.redFlags)
    ? aiData.redFlags
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 8)
        .map((item) => {
          const sev = typeof item.severity === 'string' ? item.severity.toLowerCase() : 'medium';
          const normalizedSev = (VALID_SEVERITIES.has(sev) ? sev : 'medium') as SanitizedAiRedFlag['severity'];
          const rawExpl = stripHtmlTags(item.explanation, 320);
          return {
            title: stripHtmlTags(item.title, 100) || 'Risk Signal',
            explanation: rawExpl ? scrubFabricatedClaims(rawExpl) : '',
            severity: normalizedSev,
          };
        })
        .filter((rf) => rf.title.length > 0)
    : opts.heuristicSignals.slice(0, 8).map((s) => ({
        title: s.title,
        explanation: s.detail,
        severity: s.severity,
      }));

  const recommendedActions = Array.isArray(aiData.recommendedActions)
    ? aiData.recommendedActions
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .slice(0, 6)
        .map((s) => stripHtmlTags(s, 220))
        .filter(Boolean)
    : [];

  const signalTranslations = new Map<string, { title?: string; detail?: string }>();
  if (Array.isArray(aiData.heuristicSignals)) {
    aiData.heuristicSignals.slice(0, 16).forEach((sig, idx) => {
      if (!sig || typeof sig !== 'object') return;
      const rec = sig as Record<string, unknown>;
      const key = stripHtmlTags(rec.id, 80) || `__idx_${idx}`;
      signalTranslations.set(key, {
        title: stripHtmlTags(rec.title, 120) || undefined,
        detail: stripHtmlTags(rec.detail, 320) || undefined,
      });
    });
  }

  return {
    rawAiScore,
    confidence,
    scamType,
    verdictHeadline,
    summary,
    redFlags,
    recommendedActions,
    signalTranslations,
  };
}

export function sanitizeTranslatedReportPayload(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    scamType: stripHtmlTags(raw.scamType, 80),
    verdictHeadline: stripHtmlTags(raw.verdictHeadline, 140),
    summary: stripHtmlTags(raw.summary, 600),
    redFlags: Array.isArray(raw.redFlags)
      ? raw.redFlags
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .slice(0, 8)
          .map((item) => ({
            title: stripHtmlTags(item.title, 120),
            explanation: stripHtmlTags(item.explanation, 320),
            severity: typeof item.severity === 'string' ? item.severity.toLowerCase() : 'medium',
          }))
      : [],
    recommendedActions: Array.isArray(raw.recommendedActions)
      ? raw.recommendedActions
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 6)
          .map((s) => stripHtmlTags(s, 220))
      : [],
    heuristicSignals: Array.isArray(raw.heuristicSignals)
      ? raw.heuristicSignals
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .slice(0, 16)
          .map((item) => ({
            id: stripHtmlTags(item.id, 80),
            title: stripHtmlTags(item.title, 120),
            detail: stripHtmlTags(item.detail, 320),
          }))
      : [],
  };
}

/**
 * Recursively redacts sensitive identifiers (OTP, PIN, Aadhaar, PAN, cards, phones, emails,
 * UPI VPAs) from nested values before transmitting requests to backend APIs or Gemini prompts.
 */
export function sanitizeOutgoingAiValue<T>(value: T): T {
  if (typeof value === 'string') {
    return redactSensitiveInfo(value).redactedText as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeOutgoingAiValue(item)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === 'payeeVpa') {
        out[k] = typeof v === 'string' && v !== 'Unknown VPA' ? '[REDACTED_UPI]' : v;
      } else {
        out[k] = sanitizeOutgoingAiValue(v);
      }
    }
    return out as T;
  }
  return value;
}

export function buildPrivacySafeAnalyzePayload(params: {
  scanType: 'message' | 'url' | 'qr';
  content: string;
  language: string;
  redactPii: boolean;
}): {
  scanType: 'message' | 'url' | 'qr';
  content: string;
  language: string;
  redactPii: boolean;
} {
  return {
    scanType: params.scanType,
    content: redactSensitiveInfo(params.content.trim()).redactedText,
    language: params.language,
    redactPii: params.redactPii,
  };
}

export function buildPrivacySafeTranslateTextPayload(params: {
  content: string;
  targetLanguage: string;
  sourceLanguage?: string;
  redactPii: boolean;
}): {
  mode: 'text';
  content: string;
  targetLanguage: string;
  sourceLanguage: string;
  redactPii: boolean;
} {
  return {
    mode: 'text',
    content: redactSensitiveInfo(params.content.trim()).redactedText,
    targetLanguage: params.targetLanguage,
    sourceLanguage: params.sourceLanguage ?? 'auto',
    redactPii: params.redactPii,
  };
}

export function buildPrivacySafeTranslateReportPayload(params: {
  targetLanguage: string;
  report: {
    scamType: string;
    verdictHeadline: string;
    summary: string;
    redFlags: Array<{ title: string; explanation: string; severity: string }>;
    recommendedActions: string[];
    heuristicSignals: Array<{ id: string; title: string; detail: string }>;
  };
}): {
  mode: 'report';
  targetLanguage: string;
  report: Record<string, unknown>;
} {
  return {
    mode: 'report',
    targetLanguage: params.targetLanguage,
    report: sanitizeOutgoingAiValue({
      scamType: params.report.scamType,
      verdictHeadline: params.report.verdictHeadline,
      summary: params.report.summary,
      redFlags: params.report.redFlags,
      recommendedActions: params.report.recommendedActions,
      heuristicSignals: params.report.heuristicSignals.map((s) => ({
        id: s.id,
        title: s.title,
        detail: s.detail,
      })),
    }),
  };
}

