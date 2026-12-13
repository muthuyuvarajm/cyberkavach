/**
 * Cross-browser, assistive-technology, RTL, and restricted-environment
 * compatibility helpers for CYBERKAVACH.
 */

export const RTL_LANGUAGE_CODES = new Set<string>([
  'ar', // Arabic
  'ur', // Urdu
  'fa', // Persian / Farsi
  'he', // Hebrew
  'iw', // Legacy Hebrew tag
  'ps', // Pashto
  'sd', // Sindhi
  'ks', // Kashmiri
  'ku', // Kurdish (Sorani / Arabic script)
  'dv', // Dhivehi
  'ug', // Uyghur
  'yi', // Yiddish
]);

export function getDocumentDirection(langCode: string | null | undefined): 'ltr' | 'rtl' {
  if (!langCode || typeof langCode !== 'string') return 'ltr';
  const baseTag = langCode.trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return RTL_LANGUAGE_CODES.has(baseTag) ? 'rtl' : 'ltr';
}

export function isRtlLanguageCode(langCode: string | null | undefined): boolean {
  return getDocumentDirection(langCode) === 'rtl';
}

function resolveStorage(explicit?: Storage | null): Storage | null {
  if (explicit !== undefined) return explicit;
  try {
    if (typeof window !== 'undefined' && 'localStorage' in window) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function safeStorageGet(key: string, storage?: Storage | null): string | null {
  try {
    const store = resolveStorage(storage);
    return store ? store.getItem(key) : null;
  } catch {
    return null;
  }
}

export function safeStorageSet(key: string, value: string, storage?: Storage | null): boolean {
  try {
    const store = resolveStorage(storage);
    if (!store) return false;
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeStorageRemove(key: string, storage?: Storage | null): void {
  try {
    const store = resolveStorage(storage);
    store?.removeItem(key);
  } catch {
    // Storage restricted (Private Browsing / sandboxed iframe)
  }
}

export function safeReadBooleanStorage(
  key: string,
  fallback: boolean,
  storage?: Storage | null
): boolean {
  const raw = safeStorageGet(key, storage);
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return fallback;
}

export function detectPreferredHighContrast(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return (
      window.matchMedia('(prefers-contrast: more)').matches ||
      window.matchMedia('(forced-colors: active)').matches
    );
  } catch {
    return false;
  }
}

export function detectPreferredDarkMode(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export function isSpeechSynthesisSupported(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  } catch {
    return false;
  }
}

export interface CopyFallbackDeps {
  writeClipboard?: (text: string) => Promise<void>;
  legacyCopy?: (text: string) => boolean;
}

function defaultLegacyDocumentCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  const selection = document.getSelection?.();
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return typeof document.execCommand === 'function'
      ? document.execCommand('copy')
      : false;
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
    if (selection && previousRange) {
      try {
        selection.removeAllRanges();
        selection.addRange(previousRange);
      } catch {
        // Ignore selection restore issues in legacy browsers
      }
    }
  }
}

/**
 * Copies text across modern browsers, iOS Safari, older browsers, and
 * restricted iframe/non-HTTPS contexts using Clipboard API + execCommand fallback.
 */
export async function copyTextWithFallback(
  text: string,
  deps?: CopyFallbackDeps
): Promise<boolean> {
  if (!text) return false;

  const clipboardWriter =
    deps?.writeClipboard ??
    (typeof navigator !== 'undefined' && navigator.clipboard?.writeText
      ? (value: string) => navigator.clipboard.writeText(value)
      : undefined);

  if (clipboardWriter) {
    try {
      await clipboardWriter(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy when clipboard API is denied
    }
  }

  const legacyCopy = deps?.legacyCopy ?? defaultLegacyDocumentCopy;
  try {
    return legacyCopy(text);
  } catch {
    return false;
  }
}

export interface ReadableAlertInput {
  riskLevel: string;
  riskScore: number;
  scamType: string;
  verdictHeadline: string;
  summary: string;
  recommendedActions: string[];
}

/**
 * Builds a concise, natural spoken summary of a threat report for screen-free
 * listening via the Web Speech API.
 */
export function buildReadableAlertSpeechText(report: ReadableAlertInput): string {
  const parts: string[] = [
    `Cyberkavach risk verdict: ${report.riskLevel} risk, score ${Math.round(report.riskScore)} out of 100.`,
    report.scamType ? `Category: ${report.scamType}.` : '',
    report.verdictHeadline ? `${report.verdictHeadline}.` : '',
    report.summary || '',
  ].filter(Boolean);

  const topSteps = (report.recommendedActions ?? []).filter(Boolean).slice(0, 2);
  if (topSteps.length > 0) {
    parts.push(`Recommended steps: ${topSteps.join(' Next, ')}`);
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
