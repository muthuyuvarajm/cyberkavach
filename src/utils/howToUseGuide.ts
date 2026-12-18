import type { ActiveModule, ScanType } from '../types/cyberkavach.ts';
import type { RiskLevel } from './threatEngine.ts';

export type GuideToolId =
  | 'quick_check'
  | 'message'
  | 'url'
  | 'qr'
  | 'translate'
  | 'community';

export interface GuideQuickStep {
  num: string;
  title: string;
  description: string;
}

export interface ArchitectureStage {
  id: 'input' | 'browser_guard' | 'ai_engine' | 'verdict_action';
  step: string;
  title: string;
  where: 'Your Device' | 'Your Browser' | 'Secure Server' | 'You & Family';
  summary: string;
  offlineSummary?: string;
  highlights: string[];
  offlineHighlights?: string[];
  bypassedOffline?: boolean;
}

export interface ArchitectureLayer {
  name: string;
  role: string;
  items: string;
}

export interface GuideToolWalkthrough {
  id: GuideToolId;
  label: string;
  targetModule: ActiveModule;
  whenToUse: string;
  steps: string[];
  exampleInput: string;
  tip: string;
  liveDemo?: {
    label: string;
    channel: ScanType;
    payload: string;
  };
}

export interface RiskScoreBand {
  level: RiskLevel;
  range: string;
  minScore: number;
  maxScore: number;
  segments: number;
  meaning: string;
  recommendedAction: string;
}

export interface GuideFaqItem {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const GUIDE_QUICK_STEPS: GuideQuickStep[] = [
  {
    num: '01',
    title: 'Copy — never click',
    description:
      'Copy the suspicious SMS, link, or save a QR screenshot instead of opening it.',
  },
  {
    num: '02',
    title: 'Paste and scan safely',
    description:
      'Drop it into Instant Smart Check. OTPs, phone numbers, and card digits are masked automatically.',
  },
  {
    num: '03',
    title: 'Read verdict & share',
    description:
      'See the 0–100 risk score, read clear next steps, translate into 115 languages, or warn family.',
  },
];

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: 'input',
    step: '01',
    title: 'Safe Input',
    where: 'Your Device',
    summary: 'Paste an SMS, link, or upload/scan a QR code.',
    highlights: ['Never opens the link', 'Never triggers UPI apps'],
  },
  {
    id: 'browser_guard',
    step: '02',
    title: 'Privacy Mask & Fast Rules',
    where: 'Your Browser',
    summary: 'Masks private numbers and scores threats in 0ms.',
    highlights: ['Hides OTPs, phones & cards', 'Checks phishing & UPI traps'],
  },
  {
    id: 'ai_engine',
    step: '03',
    title: 'AI Explanation & Translate',
    where: 'Secure Server',
    summary: 'Adds plain-language red flags and 115-language translation.',
    offlineSummary: 'Bypassed in Offline Mode — zero data leaves your device.',
    highlights: ['Receives masked text only', 'Keys stay private on server'],
    offlineHighlights: ['Zero network requests', '100% on-device checks'],
    bypassedOffline: true,
  },
  {
    id: 'verdict_action',
    step: '04',
    title: 'Clear Verdict & Action',
    where: 'You & Family',
    summary: 'Act safely with audio read-aloud, copy, or reporting.',
    highlights: ['0–100 Risk Score & steps', 'Optional cloud & community sync'],
  },
];

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    name: 'Browser Layer (On-Device)',
    role: 'Runs locally before any network call',
    items: 'QR image decoder, PII auto-masker, instant phishing & UPI rules, 57 UI languages, Light/Obsidian Dark & Text+ controls.',
  },
  {
    name: 'Server Layer (Protected API)',
    role: 'Only used when Online Mode is active',
    items: 'Server-side AI explanation and 115-language translation endpoints—API keys never reach your browser.',
  },
  {
    name: 'Optional Cloud Layer (Firebase)',
    role: 'Only for signed-in users & public alerts',
    items: 'Private redacted scan history across devices and moderated Community Watch scam alerts.',
  },
];

export const GUIDE_TOOL_WALKTHROUGHS: GuideToolWalkthrough[] = [
  {
    id: 'quick_check',
    label: 'Instant Smart Check',
    targetModule: 'overview',
    whenToUse: 'Fastest check when you want one box that auto-detects links, UPI QRs, or SMS.',
    steps: [
      'Click the Instant Smart Check box on Overview.',
      'Paste any link, UPI string, or suspicious message.',
      'Click Check Safely to open the matching scanner with an instant score.',
    ],
    exampleInput: 'http://sbi-kyc-verify-update.xyz/pan-login',
    tip: 'Click any "Try:" preset below the bar to test safely in one click.',
    liveDemo: {
      label: 'Try Phishing Link Check',
      channel: 'url',
      payload: 'http://sbi-kyc-verify-update.xyz/pan-login',
    },
  },
  {
    id: 'message',
    label: 'Scam Messages',
    targetModule: 'message',
    whenToUse: 'For urgent SMS, WhatsApp forwards, fake KYC alerts, or prize claims.',
    steps: [
      'Open Scam Messages and paste the message text.',
      'Keep personal detail masking checked so OTPs and numbers are hidden.',
      'Click Analyze Risk to see red flags and exact next steps.',
    ],
    exampleInput:
      'URGENT: Your bank account will be blocked tonight. Update PAN KYC immediately at http://bank-kyc-alert.xyz and confirm OTP 482910.',
    tip: 'Pause and scan whenever a message threatens urgent account closure or disconnection.',
    liveDemo: {
      label: 'Try Fake KYC SMS Scan',
      channel: 'message',
      payload:
        'URGENT: Your bank account will be blocked tonight. Update PAN KYC immediately at http://bank-kyc-alert.xyz and confirm OTP 482910.',
    },
  },
  {
    id: 'url',
    label: 'Phishing URLs',
    targetModule: 'url',
    whenToUse: 'Before tapping an unfamiliar website, shortened link, or bank login URL.',
    steps: [
      'Copy the link address without opening it.',
      'Paste it into Phishing URLs and click Check Link.',
      'Check the domain breakdown to see if it is an official site or lookalike.',
    ],
    exampleInput: 'http://sbi-kyc-verify-update.xyz/pan-login',
    tip: 'Official banks never ask for KYC on .xyz, .top, or shortened links.',
    liveDemo: {
      label: 'Try Sample URL Inspection',
      channel: 'url',
      payload: 'http://sbi-kyc-verify-update.xyz/pan-login',
    },
  },
  {
    id: 'qr',
    label: 'QR Code Safety',
    targetModule: 'qr',
    whenToUse: 'Before scanning a refund QR, cashback sticker, or payment request.',
    steps: [
      'Open QR Code Safety and upload a QR screenshot or use your camera.',
      'CyberKavach decodes the hidden link or UPI payee safely without opening it.',
      'Check the payee name, requested amount, and risk score before paying.',
    ],
    exampleInput:
      'upi://pay?pa=cashback.refund@okaxis&pn=Instant%20Refund&am=4999&tn=Receive%20Refund',
    tip: 'Golden Rule: You never scan a QR code or enter your UPI PIN to receive money.',
    liveDemo: {
      label: 'Try Fake UPI Refund QR',
      channel: 'qr',
      payload:
        'upi://pay?pa=cashback.refund@okaxis&pn=Instant%20Refund&am=4999&tn=Receive%20Refund',
    },
  },
  {
    id: 'translate',
    label: 'Language Translate',
    targetModule: 'translate',
    whenToUse: 'To read a suspicious message in your language or warn family in theirs.',
    steps: [
      'Open Language Translate and choose any of 115 target languages.',
      'Paste the message (sensitive numbers stay masked) and click Translate.',
      'Click Scan Translated Message to check it for scam tactics right away.',
    ],
    exampleInput:
      'तत्काल सूचना: प्रिय SBI ग्राहक, आपका PAN KYC अपडेट न होने के कारण आज रात 9 बजे आपका खाता बंद हो जाएगा।',
    tip: 'Every Risk Report also includes a built-in Translate button right in its toolbar.',
  },
  {
    id: 'community',
    label: 'Community Watch',
    targetModule: 'community',
    whenToUse: 'To check reported scam campaigns or warn others about a new fraud.',
    steps: [
      'Open Community Watch and search by domain, UPI ID, or category.',
      'Click Inspect Indicator to scan an alert, or I Saw This Too to confirm it.',
      'Click Report a Scam to share a new alert (no sign-in needed; personal data is masked).',
    ],
    exampleInput: 'http://sbi-kyc-verify-update.xyz/login',
    tip: 'Browsing and searching Community Watch works without signing in.',
  },
];

export const RISK_SCORE_BANDS: RiskScoreBand[] = [
  {
    level: 'Safe',
    range: '0 – 14',
    minScore: 0,
    maxScore: 14,
    segments: 1,
    meaning: 'No phishing or fraud signals found.',
    recommendedAction: 'Still verify unexpected money requests directly.',
  },
  {
    level: 'Low',
    range: '15 – 34',
    minScore: 15,
    maxScore: 34,
    segments: 2,
    meaning: 'Minor caution (unrecognized or shortened link).',
    recommendedAction: 'Confirm who sent it before sharing details.',
  },
  {
    level: 'Medium',
    range: '35 – 59',
    minScore: 35,
    maxScore: 59,
    segments: 3,
    meaning: 'Suspicious urgency or unverified domain.',
    recommendedAction: 'Do not enter OTPs; verify through the official app.',
  },
  {
    level: 'High',
    range: '60 – 79',
    minScore: 60,
    maxScore: 79,
    segments: 4,
    meaning: 'Strong scam signs (fake brand or payment pressure).',
    recommendedAction: 'Do not click or reply. Block the sender.',
  },
  {
    level: 'Critical',
    range: '80 – 100',
    minScore: 80,
    maxScore: 100,
    segments: 5,
    meaning: 'High-confidence scam (fake KYC portal or UPI refund trap).',
    recommendedAction: 'Stop immediately, delete it, and report in Community Watch.',
  },
];

export const GUIDE_FAQS: GuideFaqItem[] = [
  {
    id: 'safe-to-paste',
    question: 'Is it safe to paste a scam link or SMS here?',
    answer:
      'Yes. CyberKavach reads text and links safely without opening them or launching payment apps. OTPs, phone numbers, Aadhaar, PAN, emails, and card numbers are automatically masked before AI analysis.',
    keywords: ['safe', 'paste', 'privacy', 'pii', 'mask', 'otp', 'click'],
  },
  {
    id: 'need-account',
    question: 'Do I need to sign in to use CyberKavach?',
    answer:
      'No. All scanners, translations, display settings, and Community Watch search work without signing in. Sign-in is optional for syncing private history across devices and submitting new Community Watch alerts.',
    keywords: ['account', 'sign in', 'login', 'guest', 'free', 'sync'],
  },
  {
    id: 'offline-mode',
    question: 'What does Offline (Local-Only) Mode do?',
    answer:
      'Offline Mode runs every message, URL, and QR check strictly inside your browser with zero network transmission. Turn it off anytime to use AI explanations or 115-language translation.',
    keywords: ['offline', 'local', 'zero transmission', 'network', 'private'],
  },
  {
    id: 'languages-accessibility',
    question: 'How do I change language, theme, or text size?',
    answer:
      'Use the header bar right at the top to toggle EN | தமிழ், switch across 57 UI languages (including RTL scripts), Light or Obsidian Dark theme, larger Text+, and High-Contrast mode.',
    keywords: ['language', 'hindi', 'tamil', 'arabic', 'dark', 'font', 'text', 'contrast', 'accessibility'],
  },
  {
    id: 'already-clicked',
    question: 'What if I already clicked a link or shared an OTP?',
    answer:
      'Call your bank immediately using the number on the back of your card to block UPI or cards, change affected passwords, uninstall any remote-access apps (like AnyDesk or QuickSupport), and report to your national cybercrime helpline (1930 / cybercrime.gov.in in India).',
    keywords: ['clicked', 'victim', 'otp', 'bank', 'help', 'emergency', 'helpline', '1930'],
  },
];

export function getGuideToolById(id: GuideToolId): GuideToolWalkthrough {
  return (
    GUIDE_TOOL_WALKTHROUGHS.find((item) => item.id === id) ?? GUIDE_TOOL_WALKTHROUGHS[0]
  );
}

export function getArchitectureStageSummary(
  stage: ArchitectureStage,
  offlineMode: boolean
): { summary: string; highlights: string[]; isBypassed: boolean } {
  const isBypassed = Boolean(offlineMode && stage.bypassedOffline);
  return {
    summary: isBypassed && stage.offlineSummary ? stage.offlineSummary : stage.summary,
    highlights:
      isBypassed && stage.offlineHighlights ? stage.offlineHighlights : stage.highlights,
    isBypassed,
  };
}

export function filterGuideFaqs(query: string): GuideFaqItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return GUIDE_FAQS;
  return GUIDE_FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(q) ||
      faq.answer.toLowerCase().includes(q) ||
      faq.keywords.some((kw) => kw.toLowerCase().includes(q))
  );
}
