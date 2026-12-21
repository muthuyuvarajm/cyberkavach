export interface RedactionResult {
  redactedText: string;
  redactionCount: number;
  detectedTypes: string[];
}

const REGIONAL_ZERO_CODES = [
  0x0966, // Devanagari ०-९
  0x09e6, // Bengali / Assamese ০-৯
  0x0a66, // Gurmukhi (Punjabi) ੦-੯
  0x0ae6, // Gujarati ૦-૯
  0x0b66, // Odia ୦-૯
  0x0be6, // Tamil ௦-௯
  0x0c66, // Telugu ౦-౯
  0x0ce6, // Kannada ೦-೯
  0x0d66, // Malayalam ൦-൯
  0x0660, // Arabic-Indic ٠-٩
  0x06f0, // Extended Arabic-Indic (Urdu / Persian / Kashmiri / Sindhi) ۰-۹
];

/**
 * Converts Indic and Arabic-Indic decimal digits 1:1 into ASCII '0'-'9'
 * so length and UTF-16 character offsets remain identical.
 */
export function normalizeRegionalDigits(input: string): string {
  if (!input) return '';
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    let mapped = input[i];
    for (const base of REGIONAL_ZERO_CODES) {
      if (code >= base && code <= base + 9) {
        mapped = String(code - base);
        break;
      }
    }
    out += mapped;
  }
  return out;
}

const KNOWN_UPI_HANDLES = new Set([
  'okaxis',
  'okhdfcbank',
  'okicici',
  'oksbi',
  'ybl',
  'ibl',
  'axl',
  'paytm',
  'upi',
  'apl',
  'fbl',
  'sbi',
  'hdfcbank',
  'icici',
  'barodampay',
  'kotak',
  'indus',
  'federal',
  'cnrb',
  'pnb',
  'bob',
  'unionbank',
  'jupiteraxis',
  'slice',
  'cred',
  'naviaxis',
  'postbank',
  'airtel',
  'jio',
  'waicici',
  'wahdfcbank',
  'wasbi',
  'waaxis',
  'ptyes',
  'ptaxis',
  'pthdfc',
  'ptsbi',
  'yesbank',
  'rbl',
  'idfcfirst',
  'hsbc',
  'citi',
  'sc',
  'dbs',
  'aubank',
]);

/**
 * Privacy-first client- and server-side PII scrubber.
 * Strips personal identifiers (OTP/PIN codes, card numbers, Aadhaar-like IDs,
 * PAN identifiers, emails, UPI VPAs, phone numbers, and regional-language digits)
 * before AI processing, logs, or storage.
 */
export function redactSensitiveInfo(input: string): RedactionResult {
  if (!input) {
    return { redactedText: '', redactionCount: 0, detectedTypes: [] };
  }

  let text = input;
  let shadow = normalizeRegionalDigits(input);
  let count = 0;
  const detected = new Set<string>();

  const replaceShadowMatches = (
    regex: RegExp,
    label: string,
    buildReplacement: (origMatch: string, shadowMatch: string, groups: string[]) => string | null
  ) => {
    const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
    const re = new RegExp(regex.source, flags);
    let nextText = '';
    let nextShadow = '';
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = re.exec(shadow)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const origSlice = text.slice(start, end);
      if (origSlice.includes('[REDACTED_') || match[0].length === 0) {
        if (match[0].length === 0) re.lastIndex += 1;
        continue;
      }

      const replacement = buildReplacement(origSlice, match[0], match.slice(1));
      if (replacement === null) continue;

      nextText += text.slice(lastIdx, start) + replacement;
      nextShadow += shadow.slice(lastIdx, start) + replacement;
      lastIdx = end;
      count += 1;
      detected.add(label);
    }

    if (lastIdx > 0) {
      text = nextText + text.slice(lastIdx);
      shadow = nextShadow + shadow.slice(lastIdx);
    }
  };

  // 0. Bearer / JWT auth tokens (masked early so embedded dots/digits never leak or collide)
  replaceShadowMatches(
    /\bBearer\s+[A-Za-z0-9._\-+=]{12,}/gi,
    'Auth Token',
    () => 'Bearer [REDACTED_TOKEN]'
  );
  replaceShadowMatches(
    /\beyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\b/g,
    'Auth Token',
    () => '[REDACTED_TOKEN]'
  );

  // 1. Explicit OTP / PIN / verification codes (4-8 digits including regional numerals)
  replaceShadowMatches(
    /(^|[^\p{L}\p{N}_])(otp|code|pin|mpin|tpin|passcode|verification\s+code|ओटीपी|पिन|कोड|ஓடிபி|பின்|குறியீடு|رمز|کود)(\s*(?:is|:|-|#|number|है)?\s*)(\d{4,8})(?=$|[^\p{L}\p{N}_])/giu,
    'OTP / Passcode',
    (origSlice, _shadowSlice, groups) => {
      const leading = groups[0] ?? '';
      const keyword = origSlice.slice(leading.length, leading.length + (groups[1]?.length ?? 0));
      const sepStart = leading.length + (groups[1]?.length ?? 0);
      const sepLen = groups[2]?.length ?? 0;
      const sep = origSlice.slice(sepStart, sepStart + sepLen);
      return `${leading}${keyword}${sep}[REDACTED_OTP]`;
    }
  );

  // 1b. CVV / CVC / CSC card security codes (3-4 digits in contextual phrasing)
  replaceShadowMatches(
    /(^|[^\p{L}\p{N}_])(cvv|cvc|csc|security\s+code)(\s*(?:is|:|-|#)?\s*)(\d{3,4})(?=$|[^\p{L}\p{N}_])/giu,
    'CVV / Security Code',
    (origSlice, _shadowSlice, groups) => {
      const leading = groups[0] ?? '';
      const keyword = origSlice.slice(leading.length, leading.length + (groups[1]?.length ?? 0));
      const sepStart = leading.length + (groups[1]?.length ?? 0);
      const sepLen = groups[2]?.length ?? 0;
      const sep = origSlice.slice(sepStart, sepStart + sepLen);
      return `${leading}${keyword}${sep}[REDACTED_CVV]`;
    }
  );

  // 2. Contextual bank account numbers (9-18 digits following account/acct/a/c label — matched BEFORE card numbers)
  replaceShadowMatches(
    /(^|[^\p{L}\p{N}_])((?:bank\s+)?(?:account|acct|a\/c)(?:\s+(?:no\.?|number|#))?\s*(?:is|:|-|#)?\s*)(\d{9,18})(?=$|[^\d])/giu,
    'Bank Account Number',
    (origSlice, _shadowSlice, groups) => {
      const leading = groups[0] ?? '';
      const prefix = origSlice.slice(leading.length, leading.length + (groups[1]?.length ?? 0));
      return `${leading}${prefix}[REDACTED_ACCOUNT]`;
    }
  );

  // 2b. Credit / Debit card numbers (13 to 19 digits, optionally grouped by spaces/hyphens — never swallows trailing space)
  replaceShadowMatches(
    /(^|[^\d])(\d(?:[ -]?\d){12,18})(?=$|[^\d])/g,
    'Payment Card Number',
    (_orig, _shadow, groups) => `${groups[0] ?? ''}[REDACTED_CARD]`
  );

  // 3. Email addresses (matched BEFORE UPI handles so domain emails stay [REDACTED_EMAIL])
  replaceShadowMatches(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    'Email Address',
    () => '[REDACTED_EMAIL]'
  );

  // 4. International '+' phone numbers (matched BEFORE 12-digit Aadhaar so +919876543210 is Phone)
  replaceShadowMatches(
    /\+\d{1,3}[-.\s]?(?:\(?\d{2,5}\)?[-.\s]?){1,3}\d{3,10}/g,
    'Phone Number',
    () => '[REDACTED_PHONE]'
  );

  // 5. Aadhaar-style 12-digit national IDs (grouped 4-4-4 or contiguous 12 digits)
  replaceShadowMatches(
    /(?<![+\d])\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g,
    'National ID Number',
    () => '[REDACTED_ID]'
  );

  // 6. Indian PAN format (5 uppercase letters + 4 digits + 1 letter)
  replaceShadowMatches(
    /\b[A-Z]{5}\d{4}[A-Z]\b/g,
    'Tax / PAN ID',
    () => '[REDACTED_PAN]'
  );

  // 6b. Indian IFSC code format (4 uppercase letters + literal '0' + 6 alphanumeric chars)
  replaceShadowMatches(
    /\b[A-Z]{4}0[A-Z0-9]{6}\b/g,
    'IFSC Code',
    () => '[REDACTED_IFSC]'
  );

  // 7. UPI Payment Addresses (pa= parameter or VPA handles like 9876543210@ybl / merchant@okaxis)
  replaceShadowMatches(
    /(\bpa=)([^&\s#]+)/gi,
    'UPI ID',
    (_orig, _shadow, groups) => `${groups[0]}[REDACTED_UPI]`
  );

  replaceShadowMatches(
    /(?<![/\w.])([a-zA-Z0-9._-]{2,64})@([a-zA-Z0-9]{2,32})(?![.\w-])/g,
    'UPI ID',
    (_orig, _shadow, groups) => {
      const handle = (groups[1] ?? '').toLowerCase();
      // Only mask known UPI PSP handles or plausible numeric/alias VPAs (never host paths)
      const looksLikeVpa =
        KNOWN_UPI_HANDLES.has(handle) ||
        handle.startsWith('ok') ||
        /^\d{6,}$/.test(groups[0] ?? '') ||
        /[._]/.test(groups[0] ?? '');
      return looksLikeVpa ? '[REDACTED_UPI]' : null;
    }
  );

  // 8. Remaining phone numbers (10-digit mobile starting 6-9 or grouped phone numbers)
  replaceShadowMatches(
    /(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\b[6-9]\d{9}\b)/g,
    'Phone Number',
    () => '[REDACTED_PHONE]'
  );

  return {
    redactedText: text,
    redactionCount: count,
    detectedTypes: Array.from(detected),
  };
}
