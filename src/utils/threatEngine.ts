export type RiskLevel = 'Safe' | 'Low' | 'Medium' | 'High' | 'Critical';
export type ScanType = 'message' | 'url' | 'qr';

export interface ThreatSignal {
  id: string;
  title: string;
  detail: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  weight: number;
}

export interface UrlInspectionResult {
  originalInput: string;
  normalizedUrl: string;
  protocol: string;
  hostname: string;
  tld: string;
  path: string;
  isValidUrl: boolean;
  isTrustedDomain: boolean;
  riskScore: number;
  riskLevel: RiskLevel;
  signals: ThreatSignal[];
}

export interface MessageHeuristicResult {
  riskScore: number;
  riskLevel: RiskLevel;
  detectedCategory: string;
  signals: ThreatSignal[];
  extractedUrls: UrlInspectionResult[];
}

export interface UpiPaymentDetails {
  payeeVpa: string;
  payeeName: string;
  amount: string | null;
  currency: string;
  note: string;
  merchantCode: string | null;
  mode: string | null;
}

export interface QrInspectionResult {
  rawPayload: string;
  payloadType: 'upi_payment' | 'url' | 'tel_sms' | 'wifi' | 'plain_text';
  riskScore: number;
  riskLevel: RiskLevel;
  signals: ThreatSignal[];
  upiDetails?: UpiPaymentDetails;
  urlAnalysis?: UrlInspectionResult;
}

const TRUSTED_ROOT_DOMAINS = new Set([
  'google.com',
  'sbi.co.in',
  'onlinesbi.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'npci.org.in',
  'uidai.gov.in',
  'incometax.gov.in',
  'cybercrime.gov.in',
  'indiapost.gov.in',
  'epfindia.gov.in',
  'parivahan.gov.in',
  'irctc.co.in',
  'rbi.org.in',
  'amazon.in',
  'amazon.com',
  'flipkart.com',
  'paytm.com',
  'phonepe.com',
  'paypal.com',
  'microsoft.com',
  'apple.com',
  'github.com',
  'wikipedia.org',
]);

const DANGEROUS_URL_SCHEMES = new Set([
  'javascript:',
  'data:',
  'vbscript:',
  'file:',
  'intent:',
  'blob:',
  'ftp:',
  'about:',
]);

const OPEN_REDIRECT_PARAM_KEYS = new Set([
  'redirect',
  'redirect_uri',
  'redirect_url',
  'url',
  'next',
  'return',
  'returnurl',
  'goto',
  'target',
  'continue',
  'dest',
]);

const BRAND_TARGETS: Array<{ keyword: string; officialDomains: string[]; display: string }> = [
  { keyword: 'sbi', officialDomains: ['sbi.co.in', 'onlinesbi.sbi'], display: 'State Bank of India (SBI)' },
  { keyword: 'hdfc', officialDomains: ['hdfcbank.com'], display: 'HDFC Bank' },
  { keyword: 'icici', officialDomains: ['icicibank.com'], display: 'ICICI Bank' },
  { keyword: 'axis', officialDomains: ['axisbank.com'], display: 'Axis Bank' },
  { keyword: 'paytm', officialDomains: ['paytm.com'], display: 'Paytm' },
  { keyword: 'phonepe', officialDomains: ['phonepe.com'], display: 'PhonePe' },
  { keyword: 'gpay', officialDomains: ['google.com', 'pay.google.com'], display: 'Google Pay' },
  { keyword: 'npci', officialDomains: ['npci.org.in'], display: 'NPCI / UPI' },
  { keyword: 'uidai', officialDomains: ['uidai.gov.in'], display: 'UIDAI / Aadhaar' },
  { keyword: 'aadhaar', officialDomains: ['uidai.gov.in'], display: 'Aadhaar Portal' },
  { keyword: 'incometax', officialDomains: ['incometax.gov.in'], display: 'Income Tax Department' },
  { keyword: 'amazon', officialDomains: ['amazon.com', 'amazon.in'], display: 'Amazon' },
  { keyword: 'flipkart', officialDomains: ['flipkart.com'], display: 'Flipkart' },
  { keyword: 'paypal', officialDomains: ['paypal.com'], display: 'PayPal' },
  { keyword: 'fedex', officialDomains: ['fedex.com'], display: 'FedEx' },
  { keyword: 'dhl', officialDomains: ['dhl.com'], display: 'DHL' },
  { keyword: 'apple', officialDomains: ['apple.com'], display: 'Apple' },
  { keyword: 'microsoft', officialDomains: ['microsoft.com'], display: 'Microsoft' },
];

const HIGH_RISK_TLDS = new Set([
  'xyz', 'top', 'click', 'live', 'tk', 'ml', 'ga', 'cf', 'gq', 'buzz',
  'loan', 'work', 'support', 'club', 'icu', 'vip', 'shop', 'online', 'site',
  'cc', 'pw', 'info', 'win', 'bid', 'stream', 'download',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'cutt.ly', 'is.gd',
  'shorturl.at', 'ow.ly', 'goo.gl', 'tiny.cc', 'rebrand.ly',
]);

const PHISHING_URL_KEYWORDS = [
  'kyc', 'verify', 'verification', 'update', 'suspended', 'blocked',
  'unlock', 'login', 'signin', 'secure', 'free', 'refund', 'claim',
  'reward', 'prize', 'cashback', 'wallet', 'bonus', 'banking', 'pan-link',
];

export type ThreeTierGaugeStatus = 'Safe' | 'Suspicious' | 'Dangerous';

export function getThreeTierGaugeBand(score: number): {
  status: ThreeTierGaugeStatus;
  label: string;
} {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped >= 65) return { status: 'Dangerous', label: 'Dangerous' };
  if (clamped >= 30) return { status: 'Suspicious', label: 'Suspicious' };
  return { status: 'Safe', label: 'Low Observed Risk' };
}

export function classifyRiskLevel(score: number): RiskLevel {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped >= 80) return 'Critical';
  if (clamped >= 60) return 'High';
  if (clamped >= 35) return 'Medium';
  if (clamped >= 15) return 'Low';
  return 'Safe';
}

function getRootDomain(hostname: string): string {
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  const parts = clean.split('.');
  if (parts.length <= 2) return clean;
  // Handle common two-part public suffixes (.co.in, .gov.in, .org.in, .co.uk)
  const lastTwo = parts.slice(-2).join('.');
  if (['co.in', 'gov.in', 'org.in', 'nic.in', 'ac.in', 'co.uk'].includes(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

export function analyzeUrlHeuristics(rawInput: string): UrlInspectionResult {
  const trimmed = rawInput.trim();
  const compactSchemeCheck = trimmed
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF\s]+/g, '')
    .toLowerCase();
  const matchedDangerousScheme = Array.from(DANGEROUS_URL_SCHEMES).find((scheme) =>
    compactSchemeCheck.startsWith(scheme)
  );

  if (matchedDangerousScheme) {
    return {
      originalInput: rawInput,
      normalizedUrl: trimmed,
      protocol: matchedDangerousScheme,
      hostname: '',
      tld: '',
      path: '',
      isValidUrl: false,
      isTrustedDomain: false,
      riskScore: 92,
      riskLevel: 'Critical',
      signals: [
        {
          id: 'dangerous-url-scheme',
          title: `Dangerous Non-Web Scheme (${matchedDangerousScheme})`,
          detail: `This input uses the "${matchedDangerousScheme}" scheme instead of HTTPS. Such links can execute scripts, launch hidden app intents, or extract local files.`,
          severity: 'critical',
          weight: 92,
        },
      ],
    };
  }

  const explicitSchemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  const hasExplicitNonHttpScheme =
    Boolean(explicitSchemeMatch) &&
    !['http', 'https'].includes(explicitSchemeMatch![1].toLowerCase());
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme || hasExplicitNonHttpScheme ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
      throw new Error('Unsupported or empty URL host');
    }
  } catch {
    return {
      originalInput: rawInput,
      normalizedUrl: trimmed,
      protocol: 'invalid',
      hostname: '',
      tld: '',
      path: '',
      isValidUrl: false,
      isTrustedDomain: false,
      riskScore: 45,
      riskLevel: 'Medium',
      signals: [
        {
          id: 'malformed-url',
          title: 'Malformed or Obfuscated Link',
          detail: 'The entered address could not be parsed as a standard website URL. Scammers sometimes obfuscate links to bypass filters.',
          severity: 'medium',
          weight: 45,
        },
      ],
    };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  const rootDomain = getRootDomain(hostname);
  const parts = hostname.split('.');
  const tld = parts.length > 1 ? parts[parts.length - 1] : '';
  const isTrustedDomain = parsed.protocol === 'https:' && TRUSTED_ROOT_DOMAINS.has(rootDomain);
  const signals: ThreatSignal[] = [];
  let score = 0;

  const rawAuthority = trimmed.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '').split(/[/?#]/)[0] ?? '';
  const rawHost = rawAuthority.includes('@') ? rawAuthority.split('@').pop() ?? '' : rawAuthority;

  // 1. Insecure HTTP protocol
  if (parsed.protocol === 'http:') {
    score += 20;
    signals.push({
      id: 'insecure-http',
      title: 'Unencrypted Connection (HTTP)',
      detail: 'This link uses plain HTTP instead of HTTPS encryption. Legitimate banks and payment portals always use HTTPS.',
      severity: 'medium',
      weight: 20,
    });
  }

  // 2. Direct IPv4 address host
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    score += 40;
    signals.push({
      id: 'ip-address-host',
      title: 'Direct IP Address Hosting',
      detail: `The link points directly to an IP address (${hostname}) rather than a registered domain name—a strong indicator of temporary phishing infrastructure.`,
      severity: 'critical',
      weight: 40,
    });
  }

  // 3. Punycode / Unicode Homograph & Zero-Width Obfuscation
  if (hostname.includes('xn--') || /[^\x00-\x7F]/.test(rawHost) || /[^\x00-\x7F]/.test(hostname)) {
    score += 42;
    signals.push({
      id: 'punycode-homograph',
      title: 'Lookalike Character Encoding (Unicode / Punycode)',
      detail: 'The domain uses non-ASCII or punycode encoding (xn--), often abused in homograph attacks to mimic trusted brand names with visually identical characters.',
      severity: 'critical',
      weight: 42,
    });
  }

  if (/[\u200B-\u200D\uFEFF]/.test(trimmed)) {
    score += 35;
    signals.push({
      id: 'zero-width-obfuscation',
      title: 'Invisible Zero-Width Characters in Link',
      detail: 'Hidden zero-width Unicode characters were detected inside the address to evade spam filters or deceive readers.',
      severity: 'high',
      weight: 35,
    });
  }

  // 4. Credential '@' redirection trick
  if (parsed.username || trimmed.includes('@')) {
    score += 35;
    signals.push({
      id: 'at-symbol-obfuscation',
      title: 'Address Redirection Trick (@)',
      detail: 'The URL contains an "@" symbol, which browsers interpret as user credentials to disguise the real destination server.',
      severity: 'high',
      weight: 35,
    });
  }

  // 5. URL Shortener masking destination
  if (URL_SHORTENERS.has(rootDomain)) {
    score += 25;
    signals.push({
      id: 'url-shortener',
      title: 'Hidden Destination (URL Shortener)',
      detail: `Shortened links via ${rootDomain} conceal the actual destination website until clicked.`,
      severity: 'medium',
      weight: 25,
    });
  }

  // 6. High-risk TLD
  if (HIGH_RISK_TLDS.has(tld) && !isTrustedDomain) {
    score += 22;
    signals.push({
      id: 'suspicious-tld',
      title: `High-Abuse Top-Level Domain (.${tld})`,
      detail: `The ".${tld}" domain extension is frequently used for disposable scam pages and rarely used by official banks or government agencies.`,
      severity: 'high',
      weight: 22,
    });
  }

  // 7. Brand impersonation check
  const fullLower = `${hostname}${parsed.pathname}${parsed.search}`.toLowerCase();
  for (const brand of BRAND_TARGETS) {
    const matchedOfficial = brand.officialDomains.some(
      (official) => hostname === official || hostname.endsWith(`.${official}`)
    );
    if (!matchedOfficial && fullLower.includes(brand.keyword)) {
      score += 38;
      signals.push({
        id: `brand-impersonation-${brand.keyword}`,
        title: `Possible ${brand.display} Impersonation`,
        detail: `The link references "${brand.keyword}" but is hosted on "${rootDomain}" instead of the official domain (${brand.officialDomains.join(' or ')}).`,
        severity: 'critical',
        weight: 38,
      });
      break;
    }
  }

  // 8. Suspicious phishing keywords in hostname or path
  if (!isTrustedDomain) {
    const matchedKeywords = PHISHING_URL_KEYWORDS.filter((kw) => fullLower.includes(kw));
    if (matchedKeywords.length > 0) {
      const weight = Math.min(30, 12 + matchedKeywords.length * 6);
      score += weight;
      signals.push({
        id: 'phishing-keywords',
        title: 'Credential or Urgency Keywords in Link',
        detail: `Contains common phishing terms (${matchedKeywords.slice(0, 4).join(', ')}) designed to pressure quick logins or account updates.`,
        severity: matchedKeywords.length >= 2 ? 'high' : 'medium',
        weight,
      });
    }
  }

  // 9. Excessive subdomains or hyphens in domain
  if (parts.length >= 4 && !isTrustedDomain) {
    score += 14;
    signals.push({
      id: 'excessive-subdomains',
      title: 'Deeply Nested Subdomains',
      detail: `The hostname contains ${parts.length} nested segments, a technique used to push the true untrusted domain out of view on mobile screens.`,
      severity: 'medium',
      weight: 14,
    });
  }

  if (hostname.split('-').length >= 3 && !isTrustedDomain) {
    score += 12;
    signals.push({
      id: 'hyphenated-domain',
      title: 'Multiple Hyphens in Domain Name',
      detail: 'Legitimate institutions rarely register multi-hyphenated domains like "bank-kyc-verify-now".',
      severity: 'low',
      weight: 12,
    });
  }

  // 10. Very long URL masking true host or carrying tracking/phishing tokens
  if (!isTrustedDomain && (trimmed.length > 80 || parsed.pathname.length + parsed.search.length > 60)) {
    score += 14;
    signals.push({
      id: 'very-long-url',
      title: 'Unusually Long Web Address',
      detail: `At ${trimmed.length} characters, this long URL can hide the real domain name or disguise a fake login path.`,
      severity: 'medium',
      weight: 14,
    });
  }

  // 11. Embedded open-redirect URL parameters
  if (!isTrustedDomain) {
    let hasOpenRedirect = false;
    for (const [key, val] of parsed.searchParams.entries()) {
      if (OPEN_REDIRECT_PARAM_KEYS.has(key.toLowerCase()) && /^(https?:)?\/\//i.test(val.trim())) {
        hasOpenRedirect = true;
        break;
      }
    }
    if (hasOpenRedirect) {
      score += 22;
      signals.push({
        id: 'open-redirect-param',
        title: 'Nested Redirect Parameter Detected',
        detail: 'The query string forwards visitors to another external URL, a pattern commonly used in open-redirect phishing.',
        severity: 'high',
        weight: 22,
      });
    }
  }

  // Trusted domain baseline reassurance
  if (isTrustedDomain && signals.length === 0) {
    signals.push({
      id: 'trusted-domain',
      title: 'Recognized Official Domain',
      detail: `"${rootDomain}" matches a known legitimate institution domain with HTTPS encryption enabled.`,
      severity: 'info',
      weight: 0,
    });
  }

  const finalScore = Math.min(100, Math.max(0, score));
  return {
    originalInput: rawInput,
    normalizedUrl: parsed.href,
    protocol: parsed.protocol,
    hostname,
    tld,
    path: `${parsed.pathname}${parsed.search}`,
    isValidUrl: true,
    isTrustedDomain,
    riskScore: finalScore,
    riskLevel: classifyRiskLevel(finalScore),
    signals,
  };
}

export function extractUrlsFromText(text: string): string[] {
  const regex =
    /(?:https?:\/\/|www\.|file:\/\/\/?|javascript:|data:|vbscript:|intent:\/\/|blob:|ftp:\/\/|about:)[^\s<>"{}|\\^`[\]]+/gi;
  const matches = text.match(regex) ?? [];
  return Array.from(new Set(matches.map((u) => u.replace(/[.,;:!?)]+$/, ''))));
}

export function analyzeMessageHeuristics(text: string): MessageHeuristicResult {
  const lower = text.toLowerCase();
  const signals: ThreatSignal[] = [];
  let score = 0;
  let detectedCategory = 'General Communication';

  // Extract and analyze any embedded URLs
  const rawUrls = extractUrlsFromText(text);
  const extractedUrls = rawUrls.map((u) => analyzeUrlHeuristics(u));

  const maxUrlScore = extractedUrls.reduce((acc, u) => Math.max(acc, u.riskScore), 0);
  if (maxUrlScore >= 35) {
    const added = Math.round(maxUrlScore * 0.55);
    score += added;
    detectedCategory = 'Phishing Link Scam';
    signals.push({
      id: 'embedded-risky-url',
      title: 'Suspicious Link Embedded in Message',
      detail: `Detected ${extractedUrls.length} link(s) with heuristic risk up to ${maxUrlScore}/100. Avoid tapping links inside unexpected messages.`,
      severity: maxUrlScore >= 60 ? 'critical' : 'high',
      weight: added,
    });
  } else if (extractedUrls.some((u) => u.protocol === 'http:')) {
    score += 20;
    signals.push({
      id: 'embedded-insecure-http',
      title: 'Unencrypted HTTP Link in Message',
      detail: 'Contains a plain HTTP link without HTTPS encryption. Legitimate account portals always use HTTPS.',
      severity: 'medium',
      weight: 20,
    });
  }

  // Urgency & Fear engineering
  const urgencyTerms = [
    'blocked', 'suspended', 'deactivated', 'frozen', 'immediately', 'within 24 hours',
    'today only', 'urgent', 'act now', 'final warning', 'last notice', 'electricity will be disconnected',
    'legal action', 'arrest warrant', 'customs seized', 'digital arrest', 'police case',
  ];
  const matchedUrgency = urgencyTerms.filter((t) => lower.includes(t));
  if (matchedUrgency.length > 0) {
    const weight = Math.min(32, 16 + matchedUrgency.length * 6);
    score += weight;
    if (detectedCategory === 'General Communication') {
      detectedCategory = 'Account Suspension / Extortion Scam';
    }
    signals.push({
      id: 'urgency-pressure',
      title: 'Artificial Urgency & Fear Tactics',
      detail: `Uses pressure phrases (${matchedUrgency.slice(0, 3).join(', ')}) to rush you into acting before verifying independently.`,
      severity: 'high',
      weight,
    });
  }

  // Parcel / Delivery / Customs scams
  const parcelTerms = [
    'parcel', 'courier', 'customs', 'delivery failed', 'package held', 'redelivery',
    'customs duty', 'fedex', 'dhl', 'india post', 'warehouse fee', 'seized',
  ];
  const matchedParcel = parcelTerms.filter((t) => lower.includes(t));
  if (matchedParcel.length > 0 && (matchedUrgency.length > 0 || rawUrls.length > 0 || lower.includes('fee') || lower.includes('customs'))) {
    const weight = Math.min(28, 16 + matchedParcel.length * 6);
    score += weight;
    detectedCategory = 'Parcel/delivery scam';
    signals.push({
      id: 'parcel-delivery-scam',
      title: 'Suspicious Parcel or Customs Payment Claim',
      detail: `Claims a package or courier needs urgent action (${matchedParcel.slice(0, 3).join(', ')}). Genuine couriers do not ask for small fee links over random SMS.`,
      severity: 'high',
      weight,
    });
  }

  // UPI collect / PIN-to-receive fraud
  const upiTerms = [
    'upi collect', 'collect request', 'approve request', 'enter upi pin', 'enter pin to receive',
    'scan qr to receive', 'receive cashback', 'upi://pay', 'payment request',
  ];
  const matchedUpi = upiTerms.filter((t) => lower.includes(t));
  if (matchedUpi.length > 0 || (lower.includes('upi') && (lower.includes('pin') || lower.includes('collect') || lower.includes('receive')))) {
    const weight = Math.min(34, 22 + matchedUpi.length * 6);
    score += weight;
    detectedCategory = 'UPI collect fraud';
    signals.push({
      id: 'upi-collect-fraud',
      title: 'UPI Collect / PIN-to-Receive Fraud',
      detail: 'Pressures you to approve a UPI request or enter your PIN to claim money. Entering a UPI PIN always sends money out.',
      severity: 'critical',
      weight,
    });
  }

  // Sensitive credential / remote access harvesting
  const credentialTerms = [
    'otp', 'cvv', 'atm pin', 'upi pin', 'password', 'kyc', 'pan card', 'aadhaar',
    'anydesk', 'teamviewer', 'quicksupport', 'rustdesk', 'screen share', 'bank account number',
  ];
  const matchedCreds = credentialTerms.filter((t) => lower.includes(t));
  if (matchedCreds.length > 0) {
    const weight = Math.min(35, 18 + matchedCreds.length * 7);
    score += weight;
    if (lower.includes('kyc') || lower.includes('pan') || lower.includes('aadhaar')) {
      detectedCategory = 'KYC scam';
    } else if (detectedCategory === 'General Communication') {
      detectedCategory = 'KYC scam';
    }
    signals.push({
      id: 'credential-request',
      title: 'Requests Sensitive Credentials or Remote Control',
      detail: `Mentions restricted data or tools (${matchedCreds.slice(0, 3).join(', ')}). Genuine banks and support agents never ask for OTPs, PINs, or screen-sharing apps.`,
      severity: 'critical',
      weight,
    });
  }

  // Reward / Lottery / Job / Cashback lures
  const lureTerms = [
    'lottery', 'congratulations you won', 'won rs', 'won ₹', 'claim your prize', 'prize',
    'reward', 'free gift', 'cashback', 'receive money', 'refund approved', 'part-time job',
    'earn daily', 'work from home', 'guaranteed return', 'double your money',
  ];
  const matchedLures = lureTerms.filter((t) => lower.includes(t));
  if (matchedLures.length > 0) {
    const weight = Math.min(30, 16 + matchedLures.length * 6);
    score += weight;
    if (detectedCategory === 'General Communication' || detectedCategory === 'Phishing Link Scam') {
      detectedCategory = lower.includes('job') || lower.includes('earn daily') || lower.includes('work from home')
        ? 'Fake job offer'
        : 'Lottery/prize scam';
    }
    signals.push({
      id: 'financial-lure',
      title: 'Unsolicited Reward or Easy-Income Lure',
      detail: `Offers unexpected money, prizes, or unusually high daily earnings (${matchedLures.slice(0, 3).join(', ')}).`,
      severity: 'high',
      weight,
    });
  }

  // Call-back number pressure
  if (/(?:call|contact|whatsapp)\s*(?:immediately|now|us\s+at|on)?\s*(?:\+?\d[\d\s-]{8,})/i.test(text)) {
    score += 14;
    signals.push({
      id: 'unverified-callback',
      title: 'Directs You to Call an Unverified Number',
      detail: 'Scammers include personal mobile numbers pretending to be customer care. Always dial the official number printed on the back of your card or official website.',
      severity: 'medium',
      weight: 14,
    });
  }

  const finalScore = Math.min(100, Math.max(0, score));
  return {
    riskScore: finalScore,
    riskLevel: classifyRiskLevel(finalScore),
    detectedCategory: finalScore < 20 ? 'Legitimate' : detectedCategory,
    signals,
    extractedUrls,
  };
}

export function analyzeQrPayload(rawPayload: string): QrInspectionResult {
  const trimmed = rawPayload.trim();

  // 1. UPI Payment URI (incl. mandate/collect & popular PSP deep-links) or standalone UPI VPA handle
  const upiSchemeMatch = /^(upi:\/\/(pay|mandate|collect)|(?:paytmmp|phonepe|gpay|tez):\/\/upi\/pay|(?:paytmmp|phonepe|gpay|tez):\/\/pay)/i.exec(trimmed);
  const isUpiScheme = Boolean(upiSchemeMatch);
  const upiAction = (upiSchemeMatch?.[2] ?? 'pay').toLowerCase();
  const isBareUpiVpa =
    /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(trimmed) ||
    trimmed === '[REDACTED_UPI]';

  if (isUpiScheme || isBareUpiVpa) {
    const signals: ThreatSignal[] = [];
    let score = 10; // Payment QR/VPA merits payee verification without assuming malice

    let params: URLSearchParams;
    if (isBareUpiVpa) {
      params = new URLSearchParams({ pa: trimmed });
    } else {
      try {
        const normalized = trimmed.replace(
          /^(?:upi:\/\/(?:pay|mandate|collect)|(?:paytmmp|phonepe|gpay|tez):\/\/(?:upi\/)?pay)/i,
          'https://upi.local/pay'
        );
        params = new URL(normalized).searchParams;
      } catch {
        params = new URLSearchParams(trimmed.split('?')[1] ?? '');
      }
    }

    const allPa = params.getAll('pa').map((v) => v.trim()).filter(Boolean);
    const allAm = params.getAll('am').map((v) => v.trim()).filter(Boolean);
    const rawPa = allPa[0] ?? '';
    const payeeVpa = rawPa || 'Unknown VPA';
    const payeeName = params.get('pn')?.trim() || 'Unspecified Payee';
    const amount = allAm[0] ?? null;
    const minAmount = params.get('mam')?.trim() ?? null;
    const embeddedUrl = params.get('url')?.trim() ?? null;
    const currency = (params.get('cu')?.trim() || 'INR').toUpperCase();
    const note = params.get('tn')?.trim() ?? '';
    const merchantCode = params.get('mc')?.trim() ?? null;
    const mode = params.get('mode')?.trim() ?? null;

    const combinedText = `${payeeVpa} ${payeeName} ${note}`.toLowerCase();
    const numericAmount = amount ? Number(amount) : 0;
    const numericMinAmount = minAmount ? Number(minAmount) : 0;

    // Mandate / Collect deep links can authorize recurring auto-debits or unsolicited debits
    if (upiAction === 'mandate' || upiAction === 'collect') {
      score += 55;
      signals.push({
        id: 'upi-mandate-collect',
        title: upiAction === 'mandate' ? 'UPI AutoPay Mandate Request' : 'UPI Collect Debit Request',
        detail:
          upiAction === 'mandate'
            ? 'This QR code sets up a recurring UPI AutoPay mandate that can automatically debit your account. Never approve a mandate to claim refunds or prizes.'
            : 'This QR code triggers a UPI Collect debit request. Approving it with your PIN sends money out of your account.',
        severity: 'critical',
        weight: 55,
      });
    }

    // Parameter pollution: duplicate conflicting pa= or am= parameters can confuse some QR parsers
    if (new Set(allPa).size > 1 || new Set(allAm).size > 1) {
      score += 38;
      signals.push({
        id: 'upi-parameter-pollution',
        title: 'Conflicting Duplicate UPI Parameters',
        detail: 'This QR string contains multiple conflicting payee (pa) or amount (am) values—a common trick to disguise the real recipient or amount.',
        severity: 'critical',
        weight: 38,
      });
    }

    // Validate Payee VPA format (avoid penalizing intentionally privacy-redacted handles)
    const isValidVpaFormat =
      rawPa === '[REDACTED_UPI]' ||
      /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(rawPa);
    if (!isBareUpiVpa && !isValidVpaFormat) {
      score += 35;
      signals.push({
        id: 'upi-invalid-vpa',
        title: 'Missing or Malformed UPI Payee Address',
        detail: 'The payment payload is missing a valid UPI address (pa parameter). Do not approve payments with malformed payee metadata.',
        severity: 'high',
        weight: 35,
      });
    }

    // Non-ASCII / homograph character check on payee handle or payee display name (avoid flagging valid Indic scripts in plain note)
    const hasNonAsciiPa = rawPa !== '[REDACTED_UPI]' && /[^\x20-\x7E]/.test(rawPa);
    const hasMixedScriptName =
      payeeName !== 'Unspecified Payee' &&
      /[A-Za-z]/.test(payeeName) &&
      /[\u0400-\u04FF\u0370-\u03FF\u200B-\u200D\uFEFF]/.test(payeeName);
    if (hasNonAsciiPa || hasMixedScriptName) {
      score += 28;
      signals.push({
        id: 'upi-unicode-spoof',
        title: 'Lookalike or Hidden Characters in Payee Identity',
        detail: 'The payee handle or display name mixes non-standard or hidden characters that can impersonate trusted businesses.',
        severity: 'high',
        weight: 28,
      });
    }

    // Critical UPI Scam Pattern: "Refund / Cashback / Prize" QR code
    const refundLureKeywords = ['refund', 'cashback', 'prize', 'reward', 'lottery', 'claim', 'credit', 'receive', 'kyc'];
    const matchedRefundTerms = refundLureKeywords.filter((k) => combinedText.includes(k));
    if (matchedRefundTerms.length > 0) {
      score += 65;
      signals.push({
        id: 'upi-refund-scam',
        title: 'Classic UPI "Receive Money" QR Fraud',
        detail: `This QR code initiates an OUTGOING payment (upi://pay) while mentioning "${matchedRefundTerms.join(', ')}". Entering your UPI PIN will DEDUCT money from your account—you never need to scan a QR code or enter a PIN to receive money.`,
        severity: 'critical',
        weight: 65,
      });
    }

    // Coercive transaction note check (PIN / OTP / autopay manipulation)
    if (/(enter\s+pin|share\s+otp|verify\s+kyc|auto\s*-?\s*debit)/i.test(note) && matchedRefundTerms.length === 0) {
      score += 32;
      signals.push({
        id: 'upi-coercive-note',
        title: 'Suspicious Instructions in Payment Note',
        detail: 'The QR payment note urges PIN/OTP/KYC action or auto-debit approval. Never follow credential instructions embedded in payment codes.',
        severity: 'high',
        weight: 32,
      });
    }

    // Validate preset amount field
    if (amount !== null && amount.length > 0) {
      const validAmountSyntax = /^\d+(?:\.\d{1,2})?$/.test(amount);
      if (!validAmountSyntax || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        score += 24;
        signals.push({
          id: 'upi-invalid-amount',
          title: 'Malformed Payment Amount Field',
          detail: `The payment amount ("${amount}") is not a valid positive decimal value. Manipulated UPI strings may cause unexpected charges.`,
          severity: 'high',
          weight: 24,
        });
      } else {
        const weight = numericAmount >= 25000 ? 30 : numericAmount >= 5000 ? 22 : 12;
        score += weight;
        signals.push({
          id: 'upi-preset-amount',
          title: `Pre-Filled Debit Amount (${currency} ${numericAmount.toLocaleString('en-IN')})`,
          detail: `The QR code automatically requests ${currency} ${numericAmount.toLocaleString('en-IN')} to be paid out. Verify this amount and recipient inside your bank app before entering a PIN.`,
          severity: numericAmount >= 25000 ? 'critical' : numericAmount >= 5000 ? 'high' : 'medium',
          weight,
        });
      }
    }

    // Minimum amount (mam) mismatch check
    if (minAmount && amount && Number.isFinite(numericMinAmount) && Number.isFinite(numericAmount) && numericMinAmount > numericAmount) {
      score += 26;
      signals.push({
        id: 'upi-mam-mismatch',
        title: 'Conflicting Minimum Payment Amount (mam > am)',
        detail: 'The minimum amount field exceeds the displayed payment amount, indicating a malformed or manipulated payment request.',
        severity: 'high',
        weight: 26,
      });
    }

    // Embedded reference URL safety check
    if (embeddedUrl) {
      const embeddedCheck = analyzeUrlHeuristics(embeddedUrl);
      if (embeddedCheck.riskScore >= 35) {
        const embeddedWeight = Math.min(45, Math.round(embeddedCheck.riskScore * 0.6));
        score += embeddedWeight;
        signals.push({
          id: 'upi-embedded-url',
          title: 'Suspicious Reference URL Inside UPI QR',
          detail: 'This UPI QR embeds an external web link with phishing or unsafe URL indicators. Do not open links inside payment codes.',
          severity: embeddedCheck.riskScore >= 65 ? 'critical' : 'high',
          weight: embeddedWeight,
        });
      }
    }

    // Unusual currency field for Indian UPI
    if (currency !== 'INR') {
      score += 20;
      signals.push({
        id: 'upi-unusual-currency',
        title: `Non-Standard UPI Currency (${currency})`,
        detail: `Expected currency INR for UPI QR, but payload specifies "${currency}". Verify payment details carefully.`,
        severity: 'medium',
        weight: 20,
      });
    }

    // Impersonation VPA check (NEVER exempted by self-declared merchantCode)
    if (/(support|helpdesk|customercare|refund|kyc|sbi|hdfc|paytmcare|officer)/i.test(payeeVpa)) {
      score += 30;
      signals.push({
        id: 'upi-impersonation-vpa',
        title: 'Suspicious Impersonation VPA Handle',
        detail: 'The UPI payment handle uses institutional or support wording commonly abused in impersonation scams.',
        severity: 'critical',
        weight: 30,
      });
    }

    // Merchant Category Code is strictly informational unverified metadata — never lowers risk score
    if (merchantCode) {
      signals.push({
        id: 'upi-merchant-code',
        title: 'Unverified Merchant Code Metadata Present',
        detail: `Includes self-declared Merchant Category Code (${merchantCode}). This field can be spoofed in raw QR strings—always confirm the verified payee name inside your bank app.`,
        severity: 'info',
        weight: 0,
      });
    }

    const finalScore = Math.min(100, Math.max(0, score));
    return {
      rawPayload: trimmed,
      payloadType: 'upi_payment',
      riskScore: finalScore,
      riskLevel: classifyRiskLevel(finalScore),
      signals,
      upiDetails: {
        payeeVpa,
        payeeName,
        amount,
        currency,
        note,
        merchantCode,
        mode,
      },
    };
  }

  // 2. Website URL or dangerous-scheme QR
  const compactQrScheme = trimmed.replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF\s]+/g, '').toLowerCase();
  if (
    /^https?:\/\//i.test(trimmed) ||
    /^www\./i.test(trimmed) ||
    Array.from(DANGEROUS_URL_SCHEMES).some((scheme) => compactQrScheme.startsWith(scheme))
  ) {
    const urlAnalysis = analyzeUrlHeuristics(trimmed);
    return {
      rawPayload: trimmed,
      payloadType: 'url',
      riskScore: urlAnalysis.riskScore,
      riskLevel: urlAnalysis.riskLevel,
      signals: urlAnalysis.signals,
      urlAnalysis,
    };
  }

  // 3. Phone / SMS trigger QR
  if (/^(tel:|smsto:|sms:)/i.test(trimmed)) {
    return {
      rawPayload: trimmed,
      payloadType: 'tel_sms',
      riskScore: 42,
      riskLevel: 'Medium',
      signals: [
        {
          id: 'qr-tel-sms',
          title: 'Triggers Automated Call or SMS',
          detail: 'This QR code tries to launch your dialer or pre-fill an SMS. Do not send verification SMS messages from unknown QR codes.',
          severity: 'medium',
          weight: 42,
        },
      ],
    };
  }

  // 4. Wi-Fi Auto-connect QR
  if (/^wifi:/i.test(trimmed)) {
    return {
      rawPayload: trimmed,
      payloadType: 'wifi',
      riskScore: 28,
      riskLevel: 'Low',
      signals: [
        {
          id: 'qr-wifi',
          title: 'Wi-Fi Network Configuration',
          detail: 'Connects your device to a Wi-Fi network. Avoid banking or entering passwords on unverified public Wi-Fi hotspots.',
          severity: 'low',
          weight: 28,
        },
      ],
    };
  }

  // 5. Plain text QR
  const msgCheck = analyzeMessageHeuristics(trimmed);
  return {
    rawPayload: trimmed,
    payloadType: 'plain_text',
    riskScore: msgCheck.riskScore,
    riskLevel: msgCheck.riskLevel,
    signals:
      msgCheck.signals.length > 0
        ? msgCheck.signals
        : [
            {
              id: 'qr-plain-text',
              title: 'Plain Text Content',
              detail: 'This QR code contains plain text without an active web link or payment command.',
              severity: 'info',
              weight: 0,
            },
          ],
  };
}

/**
 * Deterministic risk fusion: combines rule-based heuristic risk with AI risk score.
 * Strictly non-downgrading: AI can raise the score when it spots subtle scams missed
 * by deterministic rules, but can never lower the deterministic baseline score.
 */
export function mergeAiAndHeuristicScores(heuristicScore: number, aiScore: number): number {
  const h = Math.max(0, Math.min(100, Math.round(heuristicScore)));
  const a = Math.max(0, Math.min(100, Math.round(aiScore)));
  const blended = Math.round(h * 0.4 + a * 0.6);
  return Math.max(0, Math.min(100, Math.max(h, blended)));
}

/**
 * Deterministic 64-bit FNV-1a hex fingerprint for normalized scam indicators
 * so duplicate community sightings map to a canonical document ID cleanly.
 */
export function computeIndicatorHash(rawIndicator: string): string {
  const normalized = rawIndicator
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/+$/, '')
    .replace(/\s+/g, ' ');
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  return `rpt_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export interface OfflineHeuristicReportData {
  riskScore: number;
  heuristicScore: number;
  riskLevel: RiskLevel;
  scamType: string;
  verdictHeadline: string;
  summary: string;
  confidence: 'High' | 'Medium' | 'Low';
  redFlags: Array<{
    title: string;
    explanation: string;
    severity: ThreatSignal['severity'];
  }>;
  recommendedActions: string[];
  heuristicSignals: ThreatSignal[];
  urlHeuristic?: UrlInspectionResult;
  msgHeuristic?: MessageHeuristicResult;
  qrHeuristic?: QrInspectionResult;
}

/**
 * Pure, zero-transmission browser-local heuristic evaluation for Offline / Local-Only mode.
 */
export function buildOfflineHeuristicReport(
  scanType: ScanType,
  content: string
): OfflineHeuristicReportData {
  const trimmed = content.trim();
  const urlHeuristic = scanType === 'url' ? analyzeUrlHeuristics(trimmed) : undefined;
  const msgHeuristic = scanType === 'message' ? analyzeMessageHeuristics(trimmed) : undefined;
  const qrHeuristic = scanType === 'qr' ? analyzeQrPayload(trimmed) : undefined;
  const score = urlHeuristic?.riskScore ?? msgHeuristic?.riskScore ?? qrHeuristic?.riskScore ?? 0;
  const signals = urlHeuristic?.signals ?? msgHeuristic?.signals ?? qrHeuristic?.signals ?? [];
  const riskLevel = classifyRiskLevel(score);

  return {
    riskScore: score,
    heuristicScore: score,
    riskLevel,
    scamType:
      msgHeuristic?.detectedCategory ??
      (score >= 60
        ? 'High-Risk Threat Pattern'
        : score >= 35
          ? 'Suspicious Pattern'
          : 'Few Local Indicators'),
    verdictHeadline:
      score >= 60
        ? 'High-Risk Indicators Detected — Do Not Proceed'
        : score >= 35
          ? 'Elevated Warning Signals — Verify Independently'
          : 'Few Rule-Based Indicators Found',
    summary:
      'Analyzed entirely on your device using deterministic rules with zero network or AI transmission. A low score does not establish safety.',
    confidence: signals.length >= 2 ? 'Medium' : 'Low',
    redFlags: signals.map((s) => ({
      title: s.title,
      explanation: s.detail,
      severity: s.severity,
    })),
    recommendedActions:
      score >= 30
        ? [
            'Do not click the link, reply, or share OTPs, PINs, or passwords.',
            'Verify the request directly through the official bank app or website you open yourself.',
            'If you lost money or shared OTPs, call 1930 immediately or report at cybercrime.gov.in.',
          ]
        : [
            'CyberKavach gives guidance, not a guarantee. Always confirm unexpected payment requests directly.',
            'Never enter your UPI PIN or share an OTP to receive money, refunds, or prizes.',
          ],
    heuristicSignals: signals,
    urlHeuristic,
    msgHeuristic,
    qrHeuristic,
  };
}

