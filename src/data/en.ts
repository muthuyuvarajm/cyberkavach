import { INDIAN_AWARENESS_SCAMS } from './awarenessScams.ts';

export interface LocalizedAwarenessCardText {
  id: string;
  scamType: string;
  title: string;
  channel: string;
  whyRisky: string;
  safetyTips: string[];
}

export interface LocalizedAdvisoryText {
  id: string;
  title: string;
  description: string;
  indicator: string;
}

export interface ExtendedUiBundle {
  // Header & Footer
  howToUseBtn: string;
  offlineDemoBtn: string;
  footerHelplinePrefix: string;
  footerHelplineMiddle: string;
  textPlusLabel: string;
  contrastLabel: string;
  localOnlyShortLabel: string;
  dismissLabel: string;
  // Translation Loading, Fallback, Accessibility & Templates
  translatingUiLabel: string;
  translateFallbackNotice: string;
  translateLocalOnlyNotice: string;
  languageChangedAnnouncement: string;
  heroImgAlt: string;
  skipToContentLabel: string;
  navAriaLabel: string;
  closeModalAriaLabel: string;
  closeToastAriaLabel: string;
  recentReportsCountTemplate: string;
  riskScoreTemplate: string;
  brandWarningTemplate: string;
  // Overview Hero & Metrics
  quickCheckLabel: string;
  quickCheckPlaceholder: string;
  checkSafelyBtn: string;
  tryPrefix: string;
  localOnlyActiveBtn: string;
  badgeNoVisit: string;
  badgeBilingual: string;
  badgeNoPii: string;
  checksRunLabel: string;
  checksRunSubSaved: string;
  checksRunSubReady: string;
  threatsSpottedLabel: string;
  threatsSpottedSub: string;
  trackedAlertsSub: string;
  detailsMaskedLabel: string;
  detailsMaskedSubActive: string;
  detailsMaskedSubReady: string;
  howToUseWebsiteBtn: string;
  // Overview Module Cards
  cardUrlDesc: string;
  cardUrlCta: string;
  cardMessageDesc: string;
  cardMessageCta: string;
  cardAwarenessDesc: string;
  cardAwarenessCta: string;
  cardReportsDesc: string;
  cardReportsCta: string;
  cardQrDesc: string;
  cardQrCta: string;
  cardTranslateDesc: string;
  // Overview History Table & Onboarding
  reportDownloadedBtn: string;
  clearLocalHistoryBtn: string;
  historySearchPlaceholder: string;
  historyTabAll: string;
  historyTabMessage: string;
  historyTabUrl: string;
  historyTabQr: string;
  historyColChannel: string;
  historyColContent: string;
  historyColClassification: string;
  historyColScore: string;
  historyColAction: string;
  onboarding01Title: string;
  onboarding01Desc: string;
  onboarding02Title: string;
  onboarding02Desc: string;
  onboarding03Title: string;
  onboarding03Desc: string;
  onboardingTryPrompt: string;
  noMatchingHistory: string;
  resetFiltersBtn: string;
  // Scanners
  urlSubtitle: string;
  urlSamplesLabel: string;
  urlInputLabel: string;
  urlInputPlaceholder: string;
  checkLinkBtn: string;
  urlLocalNotice: string;
  messageSubtitle: string;
  messageSamplesLabel: string;
  messageInputLabel: string;
  messageInputPlaceholder: string;
  messageLocalNotice: string;
  qrSubtitle: string;
  qrLocalNotice: string;
  pasteBtn: string;
  clearBtn: string;
  tryExampleBtn: string;
  // Awareness
  awarenessTitle: string;
  awarenessSubtitle: string;
  awarenessNav: string;
  helplineTitle: string;
  helplineNote: string;
  realisticExampleLabel: string;
  tipsLabel: string;
  checkThisExampleBtn: string;
  awarenessCards: LocalizedAwarenessCardText[];
  // Recent Reports / Community Watch
  recentReportsNav: string;
  recentReportsSubtitlePrefix: string;
  recentReportsSubtitleSuffix: string;
  addManualReportBtn: string;
  closeFormBtn: string;
  searchReportsPlaceholder: string;
  catAll: string;
  catPhishing: string;
  catSms: string;
  catQr: string;
  catCall: string;
  catJob: string;
  verifiedScamBadge: string;
  communityReportBadge: string;
  reportUnitSingular: string;
  reportUnitPlural: string;
  inspectIndicatorBtn: string;
  sawThisTooBtn: string;
  sightingRecordedBtn: string;
  formHeading: string;
  formSubheading: string;
  formTitleLabel: string;
  formCategoryLabel: string;
  formRiskLabel: string;
  formIndicatorLabel: string;
  formDescLabel: string;
  saveReportBtn: string;
  cancelBtn: string;
  seededAdvisories: LocalizedAdvisoryText[];
  // Risk Report Panel
  whyRiskyHeading: string;
  whatToDoHeading: string;
  ruleChecklistHeading: string;
  noTriggeredRules: string;
  noRedFlagsSafe: string;
  reportThisScamBtn: string;
  reportedSavedLabel: string;
  disclaimerText: string;
  gaugeSafe: string;
  gaugeSuspicious: string;
  gaugeDangerous: string;
  copySummaryBtn: string;
  copiedSummaryBtn: string;
  listenBtn: string;
  stopAudioBtn: string;
  printBtn: string;
  translateInlineLabel: string;
  originalBtn: string;
  aiEnhancingLabel: string;
  rulesLabel: string;
  aiLabel: string;
  confidenceLabel: string;
  localOnlyRulesBadge: string;
  retryAiBtn: string;
  protocolLabel: string;
  domainHostLabel: string;
  tldLabel: string;
  officialDomainLabel: string;
  verifiedOfficialLabel: string;
  notOfficialLabel: string;
  payeeNameLabel: string;
  upiAddressLabel: string;
  requestedDebitLabel: string;
  merchantCodeLabel: string;
  // Additional coverage
  localOnlyModeBtn: string;
  brandMetaSubtitle: string;
  openModulePrefix: string;
  routeLabel: string;
  validUrlError: string;
  validMessageError: string;
  validQrError: string;
  ctrlEnterAnalyzeHint: string;
  ctrlEnterTranslateHint: string;
  qrUploadBtn: string;
  qrCameraStartBtn: string;
  qrCameraStopBtn: string;
  qrCameraHint: string;
  qrSamplePrompt: string;
  qrDecodedTitle: string;
  qrManualLabel: string;
  qrInspectBtn: string;
  qrGoldenRuleTag: string;
  qrGoldenRuleTitle: string;
  qrGoldenRuleDesc: string;
  noMatchingReports: string;
  noMatchingReportsHint: string;
  reportedByLabel: string;
  riskSuffix: string;
  savingLabel: string;
  reportedPlusOne: string;
  translatorLocalNotice: string;
  translatorEnableOnlineBtn: string;
  translatorSampleLabel: string;
  translatorFromLabel: string;
  translatorToLabel: string;
  translatorAutoLabel: string;
  translatorInputLabel: string;
  translatorInputPlaceholder: string;
  translatorCopyBtn: string;
  translatorCopiedBtn: string;
  translatorScanBtn: string;
  translatorToneLabel: string;
  translatorHistoryTitle: string;
  translatorHistorySub: string;
  translatorHistoryEmpty: string;
  translatorScanShortBtn: string;
  gaugeBandSafe: string;
  gaugeBandSuspicious: string;
  gaugeBandDangerous: string;
  translatedToPrefix: string;
  autoTranslatingReportLabel: string;
  privacyMaskedSummary: string;
  // Auth Menu & Session Status
  checkingSessionLabel: string;
  signInBtnShort: string;
  signingInBtn: string;
  resendVerificationBtn: string;
  refreshVerificationBtn: string;
  changeSignInMethodBtn: string;
  switchGoogleAccountBtn: string;
  guestSessionLabel: string;
  anonymousGuestLabel: string;
  localBrowserLabel: string;
  localBrowserSessionRole: string;
  savedLocalOnlySync: string;
  noEmailLinkedLabel: string;
  anonymousGuestRole: string;
  signInForCloudSync: string;
  verifiedAdminRole: string;
  verifiedAccountLabel: string;
  unverifiedEmailRole: string;
  cloudSyncPausedLabel: string;
  cloudSyncActiveLabel: string;
  verifyEmailForSyncLabel: string;
  verifyEmailBannerText: string;
  resendEmailShortBtn: string;
  refreshStatusShortBtn: string;
  // Sign-In Modal
  authModalHeaderTag: string;
  authModalTitle: string;
  authModalSubtitle: string;
  authGoogleBtn: string;
  authGoogleConnecting: string;
  authGoogleHint: string;
  authOrEmailDivider: string;
  authTabSignIn: string;
  authTabCreate: string;
  authFullNameLabel: string;
  authEmailLabel: string;
  authPasswordLabel: string;
  authForgotPasswordBtn: string;
  authPasswordPlaceholder: string;
  authNewPasswordPlaceholder: string;
  authSubmitResetBtn: string;
  authSubmitSignUpBtn: string;
  authSubmitSignInBtn: string;
  authBackToSignInBtn: string;
  authContinueGuestBtn: string;
  authGuestHint: string;
  // Sample Labels & Risk/Confidence/Checklist Details
  quickSampleLink: string;
  quickSampleSms: string;
  quickSampleQr: string;
  quickCheckEmptyError: string;
  sampleUrlSbi: string;
  sampleUrlIp: string;
  sampleUrlShort: string;
  sampleUrlSafeSbi: string;
  sampleUrlSafeGov: string;
  sampleMsgKyc: string;
  sampleMsgParcel: string;
  sampleMsgJob: string;
  sampleMsgSafeBank: string;
  sampleMsgSafeOrder: string;
  sampleQrRefundTitle: string;
  sampleQrRefundCaption: string;
  sampleQrPhishTitle: string;
  sampleQrPhishCaption: string;
  sampleQrSafeTitle: string;
  sampleQrSafeCaption: string;
  riskLevelSafe: string;
  riskLevelLow: string;
  riskLevelMedium: string;
  riskLevelHigh: string;
  riskLevelCritical: string;
  severityInfo: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  clipboardUnsupportedError: string;
  clipboardEmptyError: string;
  clipboardBlockedError: string;
  qrLoadedFromSmartCheck: string;
  qrDecodedSafeStatus: string;
  qrDecodedCameraStatus: string;
  qrCameraUnavailableError: string;
  qrCameraDeniedError: string;
  qrNoCodeFoundError: string;
  unparsedLabel: string;
  noneLabel: string;
  userEnteredAmountLabel: string;
  personalUnregisteredLabel: string;
  toastSavedReport: string;
  toastUpdatedReportCount: string;
  toastViewReportsBtn: string;
  toastCopiedSummary: string;
  toastUndoBtn: string;
  toastClearedHistory: string;
  toastOfflineDemoError: string;
  toastOfflineDemoDownloaded: string;
  translatorDetectedPrefix: string;
  sourceCloudLabel: string;
  sourceLocalLabel: string;
  reportTitleError: string;
  reportIndicatorError: string;
  reportDescriptionError: string;
  reportMatchedIncremented: string;
  reportSavedMasked: string;
  verifyModerationBtn: string;
  pickerSearchPlaceholder: string;
  pickerAllLabel: string;
  pickerNoMatchLabel: string;
  pickerShowAllBtn: string;
  pickerLanguagesCountLabel: string;
}

export const EN_UI_CATALOG: ExtendedUiBundle = {
  howToUseBtn: 'How to Use',
  offlineDemoBtn: 'Download Portable Offline Demo (.html)',
  footerHelplinePrefix: 'Report cyber fraud in India at',
  footerHelplineMiddle: 'or call',
  textPlusLabel: 'Text+',
  contrastLabel: 'Contrast',
  localOnlyShortLabel: 'Local-Only',
  dismissLabel: 'Dismiss',
  translatingUiLabel: 'Translating…',
  translateFallbackNotice:
    'Live UI translation is unavailable right now (API key missing or network limit). Showing English.',
  translateLocalOnlyNotice:
    'Local-Only Mode is active. Using cached translations only — uncached languages display in English.',
  languageChangedAnnouncement: 'Language switched to {language}',
  heroImgAlt:
    'CyberKavach glowing saffron shield blocking fake SMS, QR code, malicious link, and UPI scam alerts',
  skipToContentLabel: 'Skip to main content',
  navAriaLabel: 'Primary security modules',
  closeModalAriaLabel: 'Close sign-in dialog',
  closeToastAriaLabel: 'Dismiss notification',
  recentReportsCountTemplate: '{count} total sightings',
  riskScoreTemplate: 'Risk Score: {score}/100',
  brandWarningTemplate: 'Check carefully for lookalike {brand} links',
  quickCheckLabel: 'Instant Smart Check — auto-detects links, UPI QRs, or SMS text',
  quickCheckPlaceholder: 'Paste a suspicious link, UPI ID, or message…',
  checkSafelyBtn: 'Check Safely',
  tryPrefix: 'Try:',
  localOnlyActiveBtn: 'Local-Only Active',
  badgeNoVisit: 'Never visits pasted links',
  badgeBilingual: 'Multilingual AI guidance',
  badgeNoPii: 'No personal data stored',
  checksRunLabel: 'Checks Run',
  checksRunSubSaved: 'Saved in redacted log',
  checksRunSubReady: 'Instant rule check ready',
  threatsSpottedLabel: 'Dangerous Threats Spotted',
  threatsSpottedSub: 'Score 60/100 or above',
  trackedAlertsSub: 'Tracked community alerts',
  detailsMaskedLabel: 'Personal Details Masked',
  detailsMaskedSubActive: 'OTPs, phones & cards stripped',
  detailsMaskedSubReady: 'Auto-masking active',
  howToUseWebsiteBtn: 'How to use this website',
  cardUrlDesc:
    'Check any website link without visiting it—spots brand lookalikes, risky TLDs, shorteners, and missing HTTPS.',
  cardUrlCta: 'Check a Link',
  cardMessageDesc:
    'Analyze SMS or WhatsApp texts for KYC fraud, UPI collect traps, fake jobs, and parcel scams in plain language.',
  cardMessageCta: 'Check a Message',
  cardAwarenessDesc:
    'Explore 5 common Indian scams ("Spot the scam") with realistic examples and one-click safety tests.',
  cardAwarenessCta: 'Spot the Scam',
  cardReportsDesc:
    'View recently reported scam links and messages with live report counts, or flag a scam you received.',
  cardReportsCta: 'Recent Reports',
  cardQrDesc: 'Decode UPI payment QRs or sticker links without opening payment apps.',
  cardQrCta: 'Inspect QR',
  cardTranslateDesc: 'Translate unfamiliar SMS warnings safely across Tamil, Hindi, and 115 languages.',
  reportDownloadedBtn: 'Report Downloaded',
  clearLocalHistoryBtn: 'Clear local history',
  historySearchPlaceholder: 'Filter history by keyword or risk…',
  historyTabAll: 'All',
  historyTabMessage: 'Message',
  historyTabUrl: 'Link',
  historyTabQr: 'QR Code',
  historyColChannel: 'Channel',
  historyColContent: 'Redacted Content',
  historyColClassification: 'Classification',
  historyColScore: 'Risk Score',
  historyColAction: 'Action',
  onboarding01Title: 'Paste safely without clicking',
  onboarding01Desc:
    'Paste any link or WhatsApp/SMS message—CyberKavach inspects text only and never visits URLs.',
  onboarding02Title: 'Plain-language guidance',
  onboarding02Desc:
    'See Safe, Suspicious, or Dangerous gauge verdicts, exact rules triggered, and what to do next.',
  onboarding03Title: 'Works in 57 languages',
  onboarding03Desc:
    'Switch UI and Gemini AI explanations across English, Tamil, Hindi, Indian, and global languages anytime.',
  onboardingTryPrompt: 'Try an instant scam check right now to see how CyberKavach explains risk:',
  noMatchingHistory: 'No matching history entries',
  resetFiltersBtn: 'Reset filters',
  urlSubtitle:
    'Analyze any link text safely without visiting or opening it. CyberKavach checks lookalike brands, risky extensions (.xyz, .top, .live), IP hosts, keywords, shorteners, and HTTPS.',
  urlSamplesLabel: 'Try one of 5 ready samples (3 scam, 2 safe):',
  urlInputLabel: 'Website URL to Check',
  urlInputPlaceholder: 'https://suspicious-link.example/login',
  checkLinkBtn: 'Check Link',
  urlLocalNotice: 'Local-Only Mode is active — URL rules run strictly on your device with zero network requests.',
  messageSubtitle:
    'Paste any suspicious SMS or WhatsApp message to classify KYC scams, UPI collect fraud, fake job offers, parcel scams, or lottery traps—and get plain-language advice.',
  messageSamplesLabel: 'Try one of 5 realistic samples (3 scam, 2 safe):',
  messageInputLabel: 'Suspicious SMS or WhatsApp Message',
  messageInputPlaceholder: 'Paste the exact message text you received (phone numbers & OTPs are automatically masked)…',
  messageLocalNotice: 'Local-Only Mode is active — analysis runs strictly in your browser with zero data transmission.',
  qrSubtitle:
    'Upload a QR screenshot, use camera scan, or inspect a UPI payment link without opening any payment app.',
  qrLocalNotice: 'Local-Only Mode is active — QR decoding and rules stay completely on your device.',
  pasteBtn: 'Paste',
  clearBtn: 'Clear',
  tryExampleBtn: 'Try an example',
  awarenessTitle: 'Spot the Scam — 5 Common Indian Scams',
  awarenessSubtitle:
    'Learn how scammers trick students, senior citizens, and everyday UPI users—and test any example safely with one click.',
  awarenessNav: 'Awareness',
  helplineTitle: 'India Cyber Helpline: 1930',
  helplineNote: 'Report cyber fraud in India at cybercrime.gov.in or call 1930',
  realisticExampleLabel: 'Realistic scam example',
  tipsLabel: 'Safety tips',
  checkThisExampleBtn: 'Check this example',
  awarenessCards: INDIAN_AWARENESS_SCAMS.map((s) => ({
    id: s.id,
    scamType: s.scamType,
    title: s.title,
    channel: s.channel,
    whyRisky: s.whyRisky,
    safetyTips: s.safetyTips,
  })),
  recentReportsNav: 'Recent Reports',
  recentReportsSubtitlePrefix: 'Browse reported scams with sighting counts',
  recentReportsSubtitleSuffix: 'or add a new scam warning—saved privately without personal details.',
  addManualReportBtn: 'Report a Scam',
  closeFormBtn: 'Close Report Form',
  searchReportsPlaceholder: 'Search reported links, UPI IDs, or scam types…',
  catAll: 'All',
  catPhishing: 'Phishing URL',
  catSms: 'Scam SMS / Email',
  catQr: 'QR / UPI Fraud',
  catCall: 'Impersonation Call',
  catJob: 'Fake Job / Investment',
  verifiedScamBadge: 'Verified Scam',
  communityReportBadge: 'Community Report',
  reportUnitSingular: 'report',
  reportUnitPlural: 'reports',
  inspectIndicatorBtn: 'Inspect Indicator',
  sawThisTooBtn: 'I Saw This Too (+1)',
  sightingRecordedBtn: 'Sighting Recorded',
  formHeading: 'Report a Scam Link or Message',
  formSubheading: 'Personal phone numbers, OTPs, and email addresses are masked automatically before saving.',
  formTitleLabel: 'Scam Type / Short Title',
  formCategoryLabel: 'Scam Category',
  formRiskLabel: 'Estimated Risk',
  formIndicatorLabel: 'Suspicious URL, UPI ID, or Message Snippet',
  formDescLabel: 'Why it is risky / How it operates',
  saveReportBtn: 'Save Report',
  cancelBtn: 'Cancel',
  seededAdvisories: [
    {
      id: 'seed-report-01',
      title: 'Fake SBI YONO PAN KYC Suspension Link',
      indicator: 'http://sbi-kyc-verify-update.xyz/login',
      description:
        'SMS claims banking access will be suspended in 24 hours unless PAN and OTP are submitted on a lookalike .xyz portal.',
    },
    {
      id: 'seed-report-02',
      title: 'OLX / Marketplace "Scan QR to Receive Payment" UPI Trap',
      indicator: 'upi://pay?pa=army.buyer.refund@okicici&am=15000',
      description:
        'Fraudulent buyer sends a QR code claiming scanning it will credit ₹15,000 into the seller’s account, but the QR actually initiates a debit.',
    },
    {
      id: 'seed-report-03',
      title: 'Electricity Disconnection Nighttime SMS + QuickSupport App',
      indicator: 'SMS threatening power cut at 9:30 PM requesting remote screen share',
      description:
        'Targets elderly residents with urgent disconnection threats, instructing them to install remote screen-sharing software to pay ₹10 verification fee.',
    },
    {
      id: 'seed-report-04',
      title: 'Fake Courier Customs Seizure & "Digital Arrest" Call',
      indicator: 'Automated call claiming illegal parcel intercepted at airport customs',
      description:
        'Callers impersonate law enforcement over video call and demand immediate fund transfers to a "safe verification account".',
    },
  ],
  whyRiskyHeading: 'Why this is risky',
  whatToDoHeading: 'What to do next',
  ruleChecklistHeading: 'Rule-based check checklist',
  noTriggeredRules: 'No warning rules were triggered for this web address.',
  noRedFlagsSafe: 'No deceptive language, phishing indicators, or fraudulent payment commands were found.',
  reportThisScamBtn: 'Report this scam',
  reportedSavedLabel: 'Saved to Recent Reports',
  disclaimerText: "CyberKavach gives guidance, not a guarantee. When in doubt, don't click.",
  gaugeSafe: 'Safe',
  gaugeSuspicious: 'Suspicious',
  gaugeDangerous: 'Dangerous',
  copySummaryBtn: 'Copy Safe Summary',
  copiedSummaryBtn: 'Summary Copied',
  listenBtn: 'Listen',
  stopAudioBtn: 'Stop Audio',
  printBtn: 'Print / PDF',
  translateInlineLabel: 'Translate:',
  originalBtn: 'Original',
  aiEnhancingLabel: 'Instant check complete — preparing plain-language guidance…',
  rulesLabel: 'Rules',
  aiLabel: 'AI',
  confidenceLabel: 'Confidence',
  localOnlyRulesBadge: 'Local-Only Rules',
  retryAiBtn: 'Retry AI Explanation',
  protocolLabel: 'Protocol',
  domainHostLabel: 'Domain Host',
  tldLabel: 'Extension (TLD)',
  officialDomainLabel: 'Known Official Domain',
  verifiedOfficialLabel: 'Verified Official',
  notOfficialLabel: 'Not in Official List',
  payeeNameLabel: 'Payee Name',
  upiAddressLabel: 'UPI Address (VPA)',
  requestedDebitLabel: 'Requested Debit',
  merchantCodeLabel: 'Merchant Code',
  localOnlyModeBtn: 'Local-Only Mode',
  brandMetaSubtitle: 'English, தமிழ் & 57 Languages',
  openModulePrefix: 'Open',
  routeLabel: 'Route:',
  validUrlError: 'Enter a valid website address (for example, https://example.com).',
  validMessageError: 'Please paste a message of at least 8 characters to analyze.',
  validQrError: 'Enter or scan a valid QR destination before analyzing.',
  ctrlEnterAnalyzeHint: 'Ctrl+Enter to analyze',
  ctrlEnterTranslateHint: 'Ctrl+Enter to translate',
  qrUploadBtn: 'Upload QR Image',
  qrCameraStartBtn: 'Scan with Camera',
  qrCameraStopBtn: 'Stop Camera',
  qrCameraHint: 'Point your camera at a QR code — destination will be inspected without opening',
  qrSamplePrompt: 'Or generate & decode a realistic test QR code:',
  qrDecodedTitle: 'Safely Decoded QR Destination (Not Opened)',
  qrManualLabel: 'Or paste a raw decoded QR string (e.g., upi://pay?pa=... or URL):',
  qrInspectBtn: 'Inspect Payload',
  qrGoldenRuleTag: 'Golden Rule of QR Payments',
  qrGoldenRuleTitle: 'Never scan a QR code to receive money',
  qrGoldenRuleDesc:
    'Scanning a payment QR code and entering your UPI PIN always sends money out of your bank account. Scammers posing as marketplace buyers or refund agents send debit QR codes disguised as cashback links.',
  noMatchingReports: 'No matching scam reports',
  noMatchingReportsHint: 'Try a different keyword or category, or add a new scam report above.',
  reportedByLabel: 'Reported by',
  riskSuffix: 'Risk',
  savingLabel: 'Saving…',
  reportedPlusOne: 'Reported (+1)',
  translatorLocalNotice: 'Local-Only Mode is active. Live language translation requires AI server connectivity.',
  translatorEnableOnlineBtn: 'Enable Online Translation',
  translatorSampleLabel: 'Try a multilingual scam message:',
  translatorFromLabel: 'From Language',
  translatorToLabel: 'Translate To',
  translatorAutoLabel: 'Auto-detect language',
  translatorInputLabel: 'Message or Security Warning to Translate',
  translatorInputPlaceholder:
    'Paste any suspicious SMS, WhatsApp forward, email, or security notice in any language…',
  translatorCopyBtn: 'Copy Translation',
  translatorCopiedBtn: 'Copied',
  translatorScanBtn: 'Scan Translated Message',
  translatorToneLabel: 'Safety tone check:',
  translatorHistoryTitle: 'Recent Redacted Translations',
  translatorHistorySub:
    'Synced privately when signed in. Personal numbers and OTPs are always stripped before saving.',
  translatorHistoryEmpty:
    'No translations recorded yet. Translate a message above to save a redacted summary here.',
  translatorScanShortBtn: 'Scan',
  gaugeBandSafe: 'Safe 0–29',
  gaugeBandSuspicious: 'Suspicious 30–64',
  gaugeBandDangerous: 'Dangerous 65+',
  translatedToPrefix: 'Translated to',
  autoTranslatingReportLabel: 'Translating explanation…',
  privacyMaskedSummary: 'personal detail(s) masked before checking',
  checkingSessionLabel: 'Checking session…',
  signInBtnShort: 'Sign in',
  signingInBtn: 'Signing in…',
  resendVerificationBtn: 'Resend Verification Email',
  refreshVerificationBtn: 'Refresh Verification Status',
  changeSignInMethodBtn: 'Change Sign-in Method',
  switchGoogleAccountBtn: 'Switch Google Account',
  guestSessionLabel: 'Guest Session',
  anonymousGuestLabel: 'Anonymous Guest',
  localBrowserLabel: 'Guest (Local Browser)',
  localBrowserSessionRole: 'Local Browser Session',
  savedLocalOnlySync: 'Saved only in this browser',
  noEmailLinkedLabel: 'Guest session (no email linked)',
  anonymousGuestRole: 'Anonymous Guest Session',
  signInForCloudSync: 'Sign in with Google or Email for Cloud Sync',
  verifiedAdminRole: 'Verified Admin Moderator',
  verifiedAccountLabel: 'Verified Account',
  unverifiedEmailRole: 'Unverified Email',
  cloudSyncPausedLabel: 'Cloud sync paused (Local-Only Mode)',
  cloudSyncActiveLabel: 'Private Cloud Sync Active',
  verifyEmailForSyncLabel: 'Verify email to enable Cloud Sync',
  verifyEmailBannerText: 'Verify your email address to enable Private Cloud Sync across devices.',
  resendEmailShortBtn: 'Resend Email',
  refreshStatusShortBtn: 'Refresh Status',
  authModalHeaderTag: 'CyberKavach Account',
  authModalTitle: 'Choose a Sign-in Method',
  authModalSubtitle: 'Optional: sync your scan history and preferences across devices securely.',
  authGoogleBtn: 'Continue with Google',
  authGoogleConnecting: 'Connecting to Google…',
  authGoogleHint: 'Instant verified sign-in — enables Private Cloud Sync immediately.',
  authOrEmailDivider: 'Or email & password',
  authTabSignIn: 'Email Sign In',
  authTabCreate: 'Create Account',
  authFullNameLabel: 'Full Name',
  authEmailLabel: 'Email Address',
  authPasswordLabel: 'Password',
  authForgotPasswordBtn: 'Forgot password?',
  authPasswordPlaceholder: 'Enter your password',
  authNewPasswordPlaceholder: 'At least 8 characters with letters & numbers',
  authSubmitResetBtn: 'Send Password Reset Email',
  authSubmitSignUpBtn: 'Create Account with Email',
  authSubmitSignInBtn: 'Sign In with Email',
  authBackToSignInBtn: 'Back to Email Sign In',
  authContinueGuestBtn: 'Continue as Anonymous Guest',
  authGuestHint:
    'Anonymous sessions keep scans local on this device; verify an email or sign in with Google to sync across devices.',
  quickSampleLink: 'Fake SBI link',
  quickSampleSms: 'Fake KYC SMS',
  quickSampleQr: 'Fake UPI QR',
  quickCheckEmptyError: 'Enter a link, UPI payload, or message to inspect.',
  sampleUrlSbi: 'Scam: Fake SBI KYC (.xyz)',
  sampleUrlIp: 'Scam: IP Address Login',
  sampleUrlShort: 'Scam: Shortened Prize Link',
  sampleUrlSafeSbi: 'Safe: Official SBI Portal',
  sampleUrlSafeGov: 'Safe: Income Tax Portal',
  sampleMsgKyc: 'Scam: Fake SBI KYC SMS',
  sampleMsgParcel: 'Scam: Parcel Customs Fee',
  sampleMsgJob: 'Scam: Part-Time Job Offer',
  sampleMsgSafeBank: 'Safe: Official Bank Debit Alert',
  sampleMsgSafeOrder: 'Safe: Normal Order Update',
  sampleQrRefundTitle: 'Fraudulent "UPI Refund" QR',
  sampleQrRefundCaption: 'Scammer asks you to scan this to "receive" ₹4,999 cashback',
  sampleQrPhishTitle: 'Malicious KYC Link QR',
  sampleQrPhishCaption: 'Sticker pasted over a public notice board claiming KYC renewal',
  sampleQrSafeTitle: 'Verified Merchant Counter QR',
  sampleQrSafeCaption: 'Standard registered cafe payment QR with Merchant Code',
  riskLevelSafe: 'Safe',
  riskLevelLow: 'Low',
  riskLevelMedium: 'Medium',
  riskLevelHigh: 'High',
  riskLevelCritical: 'Critical',
  severityInfo: 'Info',
  confidenceHigh: 'High',
  confidenceMedium: 'Medium',
  confidenceLow: 'Low',
  clipboardUnsupportedError: 'Clipboard read is not supported here — paste directly with Ctrl+V or Cmd+V.',
  clipboardEmptyError: 'Your clipboard is empty. Copy text first or type it below.',
  clipboardBlockedError: 'Browser blocked clipboard access — click the text box and press Ctrl+V or Cmd+V.',
  qrLoadedFromSmartCheck: 'Loaded from Instant Smart Check — inspecting destination without opening.',
  qrDecodedSafeStatus: 'Decoded safely without opening destination.',
  qrDecodedCameraStatus: 'Decoded live from camera without opening destination.',
  qrCameraUnavailableError: 'Camera access is not available in this browser. Upload a QR image or try a sample QR instead.',
  qrCameraDeniedError:
    'Camera permission was denied or no camera was found. You can upload a QR screenshot or test a sample QR code.',
  qrNoCodeFoundError:
    'No readable QR code was detected in that image. Try a clearer photo or paste the payload below.',
  unparsedLabel: 'Unparsed',
  noneLabel: 'None',
  userEnteredAmountLabel: 'User-entered amount',
  personalUnregisteredLabel: 'Unregistered / Personal',
  toastSavedReport: 'Saved to Recent Reports (no personal data stored).',
  toastUpdatedReportCount: 'Updated report count in Recent Reports.',
  toastViewReportsBtn: 'View Reports',
  toastCopiedSummary: 'Safe analysis summary copied to clipboard.',
  toastUndoBtn: 'Undo',
  toastClearedHistory: 'Cleared local browser history.',
  toastOfflineDemoError: 'Unable to generate offline demo file in this browser.',
  toastOfflineDemoDownloaded: 'Portable offline demo downloaded.',
  translatorDetectedPrefix: 'Detected:',
  sourceCloudLabel: 'Cloud synced',
  sourceLocalLabel: 'Local browser',
  reportTitleError: 'Title must be at least 5 characters.',
  reportIndicatorError: 'Enter the suspicious link, UPI handle, or message snippet (at least 4 characters).',
  reportDescriptionError: 'Describe what happened in at least 10 characters so others recognize the scam.',
  reportMatchedIncremented: 'Matched existing scam report — updated its report count in Recent Reports.',
  reportSavedMasked: 'Saved to Recent Reports! Personal details were masked automatically.',
  verifyModerationBtn: 'Verify',
  pickerSearchPlaceholder: 'Search languages or regions…',
  pickerAllLabel: 'All',
  pickerNoMatchLabel: 'No matching languages',
  pickerShowAllBtn: 'Show all languages',
  pickerLanguagesCountLabel: 'languages',
};

export function computeCatalogHash(catalog: unknown): string {
  const json = JSON.stringify(catalog);
  let hash = 2166136261;
  for (let i = 0; i < json.length; i++) {
    hash ^= json.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export const EN_CATALOG_HASH = computeCatalogHash(EN_UI_CATALOG);

export function extractPlaceholders(template: string): string[] {
  const matches = template.match(/\{[a-zA-Z0-9_]+\}/g);
  return matches ? Array.from(new Set(matches)).sort() : [];
}

export function interpolateTemplate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (full, key: string) => {
    return key in vars ? String(vars[key]) : full;
  });
}

const warnedMissingKeys = new Set<string>();

export function getUiText<K extends keyof ExtendedUiBundle>(
  bundle: ExtendedUiBundle,
  key: K,
  vars?: Record<string, string | number>
): string {
  const raw = (bundle as unknown as Record<string, unknown>)[key];
  const fallback = (EN_UI_CATALOG as unknown as Record<string, unknown>)[key];
  if (typeof raw !== 'string' || !raw.trim()) {
    const isDev =
      typeof import.meta !== 'undefined' &&
      Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
    if (isDev && !warnedMissingKeys.has(String(key))) {
      warnedMissingKeys.add(String(key));
      console.warn(`[CyberKavach i18n] Missing UI translation key: "${String(key)}"`);
    }
    return interpolateTemplate(typeof fallback === 'string' ? fallback : String(key), vars);
  }
  return interpolateTemplate(raw, vars);
}
