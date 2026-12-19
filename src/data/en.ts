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
  authActiveMethodLabel: string;
  authLinkGoogleBtn: string;
  authActiveGuestBtn: string;
  authUpgradeGuestHint: string;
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
  // Audit Additions: Errors, ARIA Labels, Alt Text, Presets & Picker
  errorBoundaryTitle: string;
  errorBoundaryMessage: string;
  errorBoundaryReloadBtn: string;
  accountMenuAriaLabel: string;
  accountOptionsAriaLabel: string;
  qrInspectFailedError: string;
  qrInvalidDimensionsError: string;
  qrDecoderInitError: string;
  qrPixelDecodeError: string;
  qrImageLoadError: string;
  qrNotImageFileError: string;
  qrFileTooLargeError: string;
  qrFileReadError: string;
  qrSampleRenderError: string;
  qrPreviewAlt: string;
  qrDeskGuideAlt: string;
  qrDefaultTitle: string;
  messageAnalyzeFailedError: string;
  urlInspectFailedError: string;
  urlDefaultTitle: string;
  trnDisableLocalOnlyError: string;
  trnEmptyTextError: string;
  trnFailedError: string;
  trnSwapAriaLabel: string;
  trnSwapTitle: string;
  trnOutputAriaLabel: string;
  deleteTranslationAriaLabel: string;
  trnSampleHindiKyc: string;
  trnSampleTamilReward: string;
  trnSampleEnglishPower: string;
  trnSampleSpanishBank: string;
  trnSampleUrduBank: string;
  trnSampleJapaneseParcel: string;
  trnSampleKannadaKyc: string;
  trnSampleArabicBank: string;
  trnSampleSwahiliMoney: string;
  trnSampleKoreanParcel: string;
  reportLocalOnlyError: string;
  reportTranslateFailedError: string;
  riskReportAriaLabel: string;
  reportSelectLangAriaLabel: string;
  reportTranslateLocalDisabledTitle: string;
  reportTranslateWaitAiTitle: string;
  shareAlertPrefix: string;
  shareNextStepsHeading: string;
  shareVerifiedFooter: string;
  overviewMetricsAriaLabel: string;
  exportReportAriaLabel: string;
  filterHistoryAriaLabel: string;
  deleteScanAriaLabel: string;
  recentDateFallback: string;
  communityMemberAlias: string;
  countUpdatedLocallyMsg: string;
  moderationUpdatedMsg: string;
  moderationFailedMsg: string;
  cloudDeleteScanError: string;
  cloudDeleteTranslationError: string;
  authModeTablistAriaLabel: string;
  authFullNamePlaceholder: string;
  showPasswordAriaLabel: string;
  hidePasswordAriaLabel: string;
  archPathPreviewAriaLabel: string;
  pickerDialogAriaLabel: string;
  pickerSearchAriaLabel: string;
  pickerClearSearchAriaLabel: string;
  pickerRegionFilterAriaLabel: string;
  pickerListboxAriaLabel: string;
  // Offline Verdicts, Rule Checklists & Auth/Service Notices
  highRiskThreatPattern: string;
  suspiciousPatternLabel: string;
  noStructuralRedFlags: string;
  offlineHighVerdict: string;
  offlineMediumVerdict: string;
  offlineLowVerdict: string;
  localOnlyReportSummary: string;
  aiUnavailableFallbackSummary: string;
  offlineRuleSummary: string;
  offlineRuleLowSummary: string;
  offlineActionRisky1: string;
  offlineActionRisky2: string;
  offlineActionRisky3: string;
  offlineActionSafe1: string;
  offlineActionSafe2: string;
  aiServiceUnavailableNotice: string;
  sigTitleInvalidUrl: string;
  sigDetailInvalidUrl: string;
  sigTitleInsecureHttp: string;
  sigDetailInsecureHttp: string;
  sigTitleIpHost: string;
  sigDetailIpHost: string;
  sigTitlePunycode: string;
  sigDetailPunycode: string;
  sigTitleAtObfuscation: string;
  sigDetailAtObfuscation: string;
  sigTitleUrlShortener: string;
  sigDetailUrlShortener: string;
  sigTitleSuspiciousTld: string;
  sigDetailSuspiciousTld: string;
  sigTitleBrandImpersonation: string;
  sigDetailBrandImpersonation: string;
  sigTitlePhishingKeywords: string;
  sigDetailPhishingKeywords: string;
  sigTitleExcessiveSubdomains: string;
  sigDetailExcessiveSubdomains: string;
  sigTitleHyphenatedDomain: string;
  sigDetailHyphenatedDomain: string;
  sigTitleVeryLongUrl: string;
  sigDetailVeryLongUrl: string;
  sigTitleTrustedDomain: string;
  sigDetailTrustedDomain: string;
  sigTitleEmbeddedUrl: string;
  sigDetailEmbeddedUrl: string;
  sigTitleEmbeddedHttp: string;
  sigDetailEmbeddedHttp: string;
  sigTitleUrgencyPressure: string;
  sigDetailUrgencyPressure: string;
  sigTitleParcelScam: string;
  sigDetailParcelScam: string;
  sigTitleUpiCollect: string;
  sigDetailUpiCollect: string;
  sigTitleCredentialRequest: string;
  sigDetailCredentialRequest: string;
  sigTitleFinancialLure: string;
  sigDetailFinancialLure: string;
  sigTitleUnverifiedCallback: string;
  sigDetailUnverifiedCallback: string;
  sigTitleUpiRefundScam: string;
  sigDetailUpiRefundScam: string;
  sigTitleUpiPresetAmount: string;
  sigDetailUpiPresetAmount: string;
  sigTitleUpiImpersonationVpa: string;
  sigDetailUpiImpersonationVpa: string;
  sigTitleUpiMerchantCode: string;
  sigDetailUpiMerchantCode: string;
  sigTitleQrTelSms: string;
  sigDetailQrTelSms: string;
  sigTitleQrWifi: string;
  sigDetailQrWifi: string;
  sigTitleQrPlainText: string;
  sigDetailQrPlainText: string;
  sigTitleDangerousScheme: string;
  sigDetailDangerousScheme: string;
  sigTitleZeroWidthObfuscation: string;
  sigDetailZeroWidthObfuscation: string;
  sigTitleOpenRedirect: string;
  sigDetailOpenRedirect: string;
  sigTitleUpiInvalidVpa: string;
  sigDetailUpiInvalidVpa: string;
  sigTitleUpiInvalidAmount: string;
  sigDetailUpiInvalidAmount: string;
  sigTitleUpiUnusualCurrency: string;
  sigDetailUpiUnusualCurrency: string;
  clearAllHistoryBtn: string;
  authSignupVerifyNotice: string;
  authResetSentNotice: string;
  authGuestSignedInNotice: string;
  authVerificationSentNotice: string;
  authEmailVerifiedNotice: string;
  authEmailStillUnverifiedNotice: string;
  authGuestUpgradedGoogleNotice: string;
  authGoogleLinkedNotice: string;
  authGuestUpgradedEmailNotice: string;
  errTranslationUnreachable: string;
  errTranslationEmpty: string;
  errReportTitleTooShort: string;
  errReportIndicatorTooShort: string;
  errReportDescTooShort: string;
  errAlreadyConfirmedSighting: string;
  errValEmailEmpty: string;
  errValEmailInvalid: string;
  errValPasswordEmpty: string;
  errValPasswordShort: string;
  errValPasswordWeak: string;
  errValNameEmpty: string;
  errValNameShort: string;
  errValNameLong: string;
  errAuthGeneric: string;
  aiAuthRequiredNotice: string;
  translateAuthRequiredNotice: string;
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
    'Luminous emerald-green glass and brushed titanium 3D CyberKavach shield with a white checkmark stopping crimson threats while protecting messages, links, QR codes, and UPI payments',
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
  gaugeSafe: 'Low Observed Risk',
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
  gaugeBandSafe: 'No Threat Detected 0–29',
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
  authActiveMethodLabel: 'Current sign-in method',
  authLinkGoogleBtn: 'Link Google Account',
  authActiveGuestBtn: 'Active Anonymous Guest Session',
  authUpgradeGuestHint: 'Upgrade this guest session by connecting Google or creating an email account.',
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
  riskLevelSafe: 'No Threat Detected',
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
  errorBoundaryTitle: 'Something went wrong',
  errorBoundaryMessage:
    'CyberKavach ran into an unexpected display error. Reloading restores the workspace safely.',
  errorBoundaryReloadBtn: 'Reload CyberKavach',
  accountMenuAriaLabel: 'Account menu for {name}',
  accountOptionsAriaLabel: 'Account options',
  qrInspectFailedError: 'Unable to inspect this QR payload right now. Please try again.',
  qrInvalidDimensionsError: 'The selected image has invalid dimensions and could not be decoded.',
  qrDecoderInitError: 'Unable to initialize image decoder.',
  qrPixelDecodeError:
    'Could not decode pixels from that image. Please try a standard PNG or JPG screenshot.',
  qrImageLoadError: 'Could not load the selected image file.',
  qrNotImageFileError:
    'Please upload an image file (PNG, JPG, WebP, or screenshot of a QR code).',
  qrFileTooLargeError:
    'Image file is too large (maximum 10 MB). Please choose a smaller screenshot.',
  qrFileReadError: 'Could not read the selected image file.',
  qrSampleRenderError: 'Could not render sample QR code.',
  qrPreviewAlt: 'Scanned QR code bitmap preview',
  qrDeskGuideAlt: 'Smartphone inspecting a QR payment card safely on a desk',
  qrDefaultTitle: 'Fraudulent QR',
  messageAnalyzeFailedError: 'Unable to analyze this message right now. Please try again.',
  urlInspectFailedError: 'Unable to inspect this URL right now. Please try again.',
  urlDefaultTitle: 'Suspicious Link',
  trnDisableLocalOnlyError:
    'Turn off Local-Only Mode to translate messages using AI translation.',
  trnEmptyTextError: 'Please enter text to translate.',
  trnFailedError: 'Unable to translate this message right now. Please try again.',
  trnSwapAriaLabel: 'Swap source and target languages',
  trnSwapTitle: 'Swap languages',
  trnOutputAriaLabel: 'Translated text output',
  deleteTranslationAriaLabel: 'Delete translation to {language}',
  trnSampleHindiKyc: 'Hindi Fake KYC SMS',
  trnSampleTamilReward: 'Tamil Prize Scam SMS',
  trnSampleEnglishPower: 'English Utility Threat → Hindi',
  trnSampleSpanishBank: 'Spanish Phishing Alert',
  trnSampleUrduBank: 'Urdu Bank Alert (RTL)',
  trnSampleJapaneseParcel: 'Japanese Parcel Scam',
  trnSampleKannadaKyc: 'Kannada Bank KYC Alert',
  trnSampleArabicBank: 'Arabic Bank Alert (RTL)',
  trnSampleSwahiliMoney: 'Swahili Mobile Money Scam',
  trnSampleKoreanParcel: 'Korean Parcel Smishing',
  reportLocalOnlyError: 'Turn off Local-Only Mode to translate this report using AI.',
  reportTranslateFailedError: 'Unable to translate this report right now.',
  riskReportAriaLabel: 'Threat analysis report',
  reportSelectLangAriaLabel: 'Select language to translate report',
  reportTranslateLocalDisabledTitle: 'Disable Local-Only Mode to translate reports',
  reportTranslateWaitAiTitle: 'Waiting for AI explanation before translating',
  shareAlertPrefix: 'CyberKavach Safety Alert',
  shareNextStepsHeading: 'Recommended Next Steps:',
  shareVerifiedFooter: 'Verified via CyberKavach — Always confirm through official channels.',
  overviewMetricsAriaLabel: 'Protection overview metrics',
  exportReportAriaLabel: 'Export scan history and risk summary as text report',
  filterHistoryAriaLabel: 'Filter scan history by channel',
  deleteScanAriaLabel: 'Delete scan {scamType}',
  recentDateFallback: 'Recent',
  communityMemberAlias: 'Community Member',
  countUpdatedLocallyMsg: 'Count updated locally on this device.',
  moderationUpdatedMsg: 'Updated status for "{title}" to {status}.',
  moderationFailedMsg: 'Moderation update failed.',
  cloudDeleteScanError: 'Could not delete cloud record. Item restored.',
  cloudDeleteTranslationError: 'Could not remove cloud translation. Restored.',
  authModeTablistAriaLabel: 'Email authentication mode',
  authFullNamePlaceholder: 'Priya Sharma',
  showPasswordAriaLabel: 'Show password',
  hidePasswordAriaLabel: 'Hide password',
  archPathPreviewAriaLabel: 'Preview architecture data path',
  pickerDialogAriaLabel: 'Select language',
  pickerSearchAriaLabel: 'Search languages by name, script, or region',
  pickerClearSearchAriaLabel: 'Clear language search',
  pickerRegionFilterAriaLabel: 'Filter languages by world region',
  pickerListboxAriaLabel: 'Available languages',
  highRiskThreatPattern: 'High-Risk Threat Pattern',
  suspiciousPatternLabel: 'Suspicious Pattern',
  noStructuralRedFlags: 'No Structural Red Flags',
  offlineHighVerdict: 'High-Risk Signals Detected — Do Not Proceed',
  offlineMediumVerdict: 'Suspicious Indicators Found — Verify Independently',
  offlineLowVerdict: 'No Rule-Based Threats Detected',
  localOnlyReportSummary:
    'Local-Only Mode is active. Analyzed strictly on this device without external AI requests. A low score does not establish safety.',
  aiUnavailableFallbackSummary:
    'Local rule-based inspection completed. AI explanation service was unavailable for this request.',
  offlineRuleSummary:
    'Analyzed entirely on your device using deterministic rules with zero network or AI transmission. A low score does not establish safety.',
  offlineRuleLowSummary:
    'No known scam patterns were triggered on your device. Still verify the sender independently before acting.',
  offlineActionRisky1: 'Do not click links, scan payment QRs, install apps, or share OTP or UPI PIN codes.',
  offlineActionRisky2:
    'Verify the request directly through the official bank app, courier portal, or official website.',
  offlineActionRisky3:
    'If you face suspicious demands or financial loss, report at cybercrime.gov.in or call 1930.',
  offlineActionSafe1:
    'Verify unexpected requests directly through official websites or printed helpline numbers.',
  offlineActionSafe2:
    'Remember: you never need to enter an OTP or UPI PIN to receive money or refunds.',
  aiServiceUnavailableNotice:
    'Unable to reach the AI explanation service. Showing local rule-based structural analysis instead.',
  sigTitleInvalidUrl: 'Malformed or Obfuscated Web Address',
  sigDetailInvalidUrl:
    'The entered address could not be parsed as a standard website URL. Scammers sometimes obfuscate links to bypass filters.',
  sigTitleInsecureHttp: 'Unencrypted Connection (HTTP)',
  sigDetailInsecureHttp:
    'This link uses plain HTTP instead of HTTPS encryption. Legitimate banks and payment portals always use HTTPS.',
  sigTitleIpHost: 'Direct IP Address Hosting',
  sigDetailIpHost:
    'The link points directly to an IP address rather than a registered official domain—a strong sign of a temporary scam page.',
  sigTitlePunycode: 'Lookalike Character Encoding (Punycode)',
  sigDetailPunycode:
    'The domain uses internationalized punycode encoding (xn--), often used to mimic trusted brand names with lookalike letters.',
  sigTitleAtObfuscation: 'Address Redirection Trick (@)',
  sigDetailAtObfuscation:
    'The URL contains an "@" symbol, which browsers use to disguise the true destination website.',
  sigTitleUrlShortener: 'Hidden Destination (URL Shortener)',
  sigDetailUrlShortener:
    'Shortened links hide the real destination website until after you click.',
  sigTitleSuspiciousTld: 'High-Abuse Top-Level Domain',
  sigDetailSuspiciousTld:
    'This domain ending is frequently used for disposable scam pages and rarely used by official banks or government agencies.',
  sigTitleBrandImpersonation: 'Possible Brand Impersonation',
  sigDetailBrandImpersonation:
    'The link references a known bank, wallet, or shopping brand on an unofficial domain.',
  sigTitlePhishingKeywords: 'Credential or Urgency Keywords in Link',
  sigDetailPhishingKeywords:
    'Contains common login, KYC, verify, or reward terms designed to pressure fast clicks.',
  sigTitleExcessiveSubdomains: 'Deeply Nested Subdomains',
  sigDetailExcessiveSubdomains:
    'Multiple sub-segments push the real untrusted domain out of view on phone screens.',
  sigTitleHyphenatedDomain: 'Multiple Hyphens in Domain Name',
  sigDetailHyphenatedDomain:
    'Legitimate institutions rarely register multi-hyphenated domain names.',
  sigTitleVeryLongUrl: 'Unusually Long Web Address',
  sigDetailVeryLongUrl:
    'Very long web addresses are often used to hide the true domain or disguise a fake login path.',
  sigTitleTrustedDomain: 'Recognized Official Domain',
  sigDetailTrustedDomain:
    'Matches a known legitimate institution domain with HTTPS encryption enabled.',
  sigTitleEmbeddedUrl: 'Suspicious Link Embedded in Message',
  sigDetailEmbeddedUrl:
    'The message contains a suspicious or risky link. Avoid tapping links inside unexpected messages.',
  sigTitleEmbeddedHttp: 'Unencrypted HTTP Link in Message',
  sigDetailEmbeddedHttp:
    'Contains a plain HTTP link without HTTPS encryption. Official portals always use HTTPS.',
  sigTitleUrgencyPressure: 'Artificial Urgency & Fear Tactics',
  sigDetailUrgencyPressure:
    'Uses pressure phrases like urgent, blocked, or KYC update to rush you before verifying independently.',
  sigTitleParcelScam: 'Suspicious Parcel or Customs Payment Claim',
  sigDetailParcelScam:
    'Claims a courier or parcel needs urgent action or a fee link via SMS.',
  sigTitleUpiCollect: 'UPI Collect / PIN-to-Receive Fraud',
  sigDetailUpiCollect:
    'Pressures you to approve a UPI request or enter your UPI PIN to claim money. Entering your PIN always sends money out.',
  sigTitleCredentialRequest: 'Requests Sensitive Credentials or Remote Control',
  sigDetailCredentialRequest:
    'Asks for OTP, PIN, Aadhaar, PAN, or remote-access apps. Official banks and agents never ask for these.',
  sigTitleFinancialLure: 'Unsolicited Reward or Easy-Income Lure',
  sigDetailFinancialLure:
    'Offers unexpected prizes, lottery wins, or easy daily income to entice quick action.',
  sigTitleUnverifiedCallback: 'Directs You to Call an Unverified Number',
  sigDetailUnverifiedCallback:
    'Includes personal mobile numbers pretending to be customer care. Always call the official number on your card or bank website.',
  sigTitleUpiRefundScam: 'Classic UPI "Receive Money" QR Fraud',
  sigDetailUpiRefundScam:
    'This QR code initiates an OUTGOING payment while claiming cashback or refund. Entering your UPI PIN will deduct money from your account.',
  sigTitleUpiPresetAmount: 'Pre-Filled Debit Amount in QR',
  sigDetailUpiPresetAmount:
    'This QR code automatically requests a fixed amount to be debited. Always verify the exact amount before approving.',
  sigTitleUpiImpersonationVpa: 'Suspicious Impersonation UPI Address',
  sigDetailUpiImpersonationVpa:
    'The UPI address uses official-sounding words without a verified merchant category code.',
  sigTitleUpiMerchantCode: 'Unverified Merchant Code Metadata Present',
  sigDetailUpiMerchantCode:
    'Includes self-declared merchant category metadata. This field can be spoofed in raw QR strings—always confirm the verified shop name inside your UPI app.',
  sigTitleQrTelSms: 'Triggers Automated Call or SMS',
  sigDetailQrTelSms:
    'This QR code tries to launch your dialer or pre-fill an SMS. Do not send verification messages from unknown QR codes.',
  sigTitleQrWifi: 'Wi-Fi Network Configuration',
  sigDetailQrWifi:
    'Connects your device to a Wi-Fi network. Avoid banking or entering passwords on unknown public Wi-Fi.',
  sigTitleQrPlainText: 'Plain Text Content',
  sigDetailQrPlainText:
    'This QR code contains plain text without a payment command or active web link.',
  sigTitleDangerousScheme: 'Dangerous Non-Web URL Scheme',
  sigDetailDangerousScheme:
    'This address uses a non-web scheme such as javascript:, data:, file:, or intent: instead of HTTPS. It can run scripts or trigger unintended device actions.',
  sigTitleZeroWidthObfuscation: 'Invisible Zero-Width Characters in Link',
  sigDetailZeroWidthObfuscation:
    'Hidden Unicode zero-width characters were detected inside the address to disguise lookalike text or evade inspection.',
  sigTitleOpenRedirect: 'Nested Redirect Parameter Detected',
  sigDetailOpenRedirect:
    'The query string contains an external redirect parameter often abused to bounce victims onto phishing sites.',
  sigTitleUpiInvalidVpa: 'Missing or Malformed UPI Payee Address',
  sigDetailUpiInvalidVpa:
    'The payment payload does not include a valid payee VPA address. Do not approve payments with malformed recipient details.',
  sigTitleUpiInvalidAmount: 'Malformed Payment Amount Field',
  sigDetailUpiInvalidAmount:
    'The preset payment amount is invalid or malformed. Do not scan or approve manipulated UPI strings.',
  sigTitleUpiUnusualCurrency: 'Non-Standard UPI Currency',
  sigDetailUpiUnusualCurrency:
    'Expected INR currency for UPI payments, but another currency code was specified.',
  clearAllHistoryBtn: 'Clear all history',
  authSignupVerifyNotice:
    'Account created. Check your inbox to verify your email address and unlock Cloud Sync and Community Watch reporting.',
  authResetSentNotice:
    'Password reset link sent. Check your inbox or spam folder to set a new password.',
  authGuestSignedInNotice:
    'Signed in as an Anonymous Guest. Sign in with Google or a verified email anytime to enable Cloud Sync.',
  authVerificationSentNotice:
    'Verification email sent. Open the link in your inbox, then click "Refresh Status".',
  authEmailVerifiedNotice:
    'Email verified. Private Cloud Sync and Community Watch reporting are now enabled.',
  authEmailStillUnverifiedNotice:
    'Email is still unverified. Click the verification link in your inbox, then refresh again.',
  authGuestUpgradedGoogleNotice:
    'Guest session upgraded with Google. Private Cloud Sync and Community Watch reporting are now enabled.',
  authGoogleLinkedNotice:
    'Google account linked as an additional sign-in method for this account.',
  authGuestUpgradedEmailNotice:
    'Guest session upgraded to an email account. Check your inbox to verify your email address and unlock Cloud Sync.',
  errTranslationUnreachable:
    'Unable to reach the translation service. Check your connection and try again.',
  errTranslationEmpty: 'Translation service returned an empty result. Please try again.',
  errReportTitleTooShort: 'Scam report title must be at least 5 characters after privacy masking.',
  errReportIndicatorTooShort: 'Suspicious indicator must be at least 4 characters after privacy masking.',
  errReportDescTooShort: 'Scam description must be at least 10 characters after privacy masking.',
  errAlreadyConfirmedSighting: 'You have already confirmed this scam sighting.',
  errValEmailEmpty: 'Enter your email address.',
  errValEmailInvalid: 'Enter a valid email address (for example, name@example.com).',
  errValPasswordEmpty: 'Enter your password.',
  errValPasswordShort: 'Use at least 8 characters for your password.',
  errValPasswordWeak: 'Include at least one letter and one number in your password.',
  errValNameEmpty: 'Enter your full name.',
  errValNameShort: 'Name must be at least 2 characters.',
  errValNameLong: 'Name must be 100 characters or fewer.',
  errAuthGeneric: 'Unable to complete sign-in right now. Check your details or connection and try again.',
  aiAuthRequiredNotice: 'Sign in to enable Gemini AI explanations on this deployment. Showing rule-based structural analysis.',
  translateAuthRequiredNotice: 'Sign in (or continue as Anonymous Guest) to unlock AI translation across additional languages.',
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
      (typeof import.meta !== 'undefined' &&
        Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV)) ||
      (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production');
    if (isDev && !warnedMissingKeys.has(String(key))) {
      warnedMissingKeys.add(String(key));
      console.warn(`[CyberKavach i18n] Missing UI translation key: "${String(key)}"`);
    }
    return interpolateTemplate(typeof fallback === 'string' ? fallback : String(key), vars);
  }
  return interpolateTemplate(raw, vars);
}
