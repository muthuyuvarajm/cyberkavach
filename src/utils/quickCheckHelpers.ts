import type { ScanHistoryItem, ScanType } from '../types/cyberkavach';

export interface QuickCheckDetection {
  valid: boolean;
  channel: ScanType;
  label: string;
  normalized: string;
  error?: string;
}

const DANGEROUS_URL_SCHEMES = [
  'javascript:',
  'data:',
  'vbscript:',
  'file:',
  'intent:',
  'blob:',
  'ftp:',
  'about:',
] as const;

const UPI_SCHEME_PATTERN = /^(upi|paytmmp|phonepe|gpay):\/\//i;
const QR_COMMAND_SCHEME_PATTERN = /^(tel:|smsto:|sms:|wifi:)/i;
const SINGLE_UPI_VPA_PATTERN = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/;
const URL_SCHEME_PATTERN = /^https?:\/\/\S+$/i;
const LOCALHOST_PATTERN = /^localhost(?::\d{1,5})?(?:[/?#]\S*)?$/i;
const BARE_DOMAIN_PATTERN = /^(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:[/?#]\S*)?$/;

function matchesDangerousUrlScheme(trimmedInput: string): boolean {
  const compact = trimmedInput
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF\s]+/g, '')
    .toLowerCase();
  return DANGEROUS_URL_SCHEMES.some((scheme) => compact.startsWith(scheme));
}

export function classifyThreatInput(rawInput: string): QuickCheckDetection {
  const trimmed = rawInput.trim();
  if (trimmed.length < 4) {
    return {
      valid: false,
      channel: 'message',
      label: 'Scam Message',
      normalized: trimmed,
      error: 'Paste a suspicious link, UPI handle, or message (at least 4 characters).',
    };
  }

  if (matchesDangerousUrlScheme(trimmed)) {
    return {
      valid: true,
      channel: 'url',
      label: 'Website Link',
      normalized: trimmed,
    };
  }

  if (
    UPI_SCHEME_PATTERN.test(trimmed) ||
    SINGLE_UPI_VPA_PATTERN.test(trimmed) ||
    (!trimmed.includes('\n') &&
      QR_COMMAND_SCHEME_PATTERN.test(trimmed) &&
      (!trimmed.includes(' ') || /^wifi:/i.test(trimmed)))
  ) {
    return {
      valid: true,
      channel: 'qr',
      label: 'QR / UPI Payload',
      normalized: trimmed,
    };
  }

  if (
    !trimmed.includes(' ') &&
    (URL_SCHEME_PATTERN.test(trimmed) ||
      LOCALHOST_PATTERN.test(trimmed) ||
      BARE_DOMAIN_PATTERN.test(trimmed))
  ) {
    return {
      valid: true,
      channel: 'url',
      label: 'Website Link',
      normalized: trimmed,
    };
  }

  return {
    valid: true,
    channel: 'message',
    label: 'Scam Message',
    normalized: trimmed,
  };
}

export function validateUrlScannerInput(rawInput: string): {
  valid: boolean;
  normalized: string;
} {
  const trimmed = rawInput.trim();
  if (trimmed.length < 4) {
    return { valid: false, normalized: trimmed };
  }
  if (matchesDangerousUrlScheme(trimmed)) {
    return { valid: true, normalized: trimmed };
  }
  if (/^https?:\/\/\S/i.test(trimmed) || /^localhost(?::\d{1,5})?(?:[/?#]\S*)?$/i.test(trimmed)) {
    return { valid: true, normalized: trimmed };
  }
  if (!trimmed.includes(' ') && trimmed.includes('.')) {
    return { valid: true, normalized: trimmed };
  }
  return { valid: false, normalized: trimmed };
}

export function detectQuickCheckTarget(rawInput: string): QuickCheckDetection {
  return classifyThreatInput(rawInput);
}

export function filterScanHistory(
  items: ScanHistoryItem[],
  channelFilter: 'all' | ScanType,
  searchQuery: string
): ScanHistoryItem[] {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (channelFilter !== 'all' && item.scanType !== channelFilter) {
      return false;
    }
    if (!q) return true;
    return (
      item.previewSnippet.toLowerCase().includes(q) ||
      item.scamType.toLowerCase().includes(q) ||
      item.riskLevel.toLowerCase().includes(q)
    );
  });
}
