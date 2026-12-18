import type { SupportedLanguage } from '../types/cyberkavach.ts';
import {
  ARCHITECTURE_LAYERS,
  ARCHITECTURE_STAGES,
  GUIDE_FAQS,
  GUIDE_QUICK_STEPS,
  GUIDE_TOOL_WALKTHROUGHS,
  RISK_SCORE_BANDS,
  type GuideToolId,
} from '../utils/howToUseGuide.ts';

export interface GuideQuickStepText {
  num: string;
  title: string;
  description: string;
}

export interface GuideArchStageText {
  id: 'input' | 'browser_guard' | 'ai_engine' | 'verdict_action';
  title: string;
  where: string;
  summary: string;
  offlineSummary?: string;
  highlights: string[];
  offlineHighlights?: string[];
}

export interface GuideArchLayerText {
  index: number;
  name: string;
  role: string;
  items: string;
}

export interface GuideToolText {
  id: GuideToolId;
  label: string;
  whenToUse: string;
  steps: string[];
  tip: string;
  liveDemoLabel?: string;
}

export interface GuideRiskBandText {
  level: 'Safe' | 'Low' | 'Medium' | 'High' | 'Critical';
  meaning: string;
  recommendedAction: string;
}

export interface GuideFaqText {
  id: string;
  question: string;
  answer: string;
}

export interface GuideUiBundle {
  eyebrow: string;
  title: string;
  subtitle: string;
  trySafeDemoBtn: string;
  backOverviewBtn: string;
  quickStartTitle: string;
  quickStartSubtitle: string;
  stepPrefix: string;
  archTitle: string;
  archSubtitle: string;
  onlineModeBtn: string;
  offlineModeBtn: string;
  bypassedLabel: string;
  directLocalTitle: string;
  directLocalDesc: string;
  hybridPathTitle: string;
  hybridPathDesc: string;
  turnOnOfflineBtn: string;
  switchToOnlineBtn: string;
  pausedOfflineRole: string;
  toolsTitle: string;
  toolsSubtitle: string;
  safeExampleLabel: string;
  safetyTipLabel: string;
  openPrefix: string;
  riskBandsTitle: string;
  riskBandsSubtitle: string;
  scorePrefix: string;
  nextStepLabel: string;
  controlsTitle: string;
  controlsSubtitle: string;
  offlineCardTitle: string;
  offlineCardDesc: string;
  offlineActiveBtn: string;
  offlineTryBtn: string;
  themeCardTitle: string;
  themeCardDesc: string;
  switchLightBtn: string;
  switchDarkBtn: string;
  textPlusOnBtn: string;
  textPlusBtn: string;
  contrastOnBtn: string;
  contrastBtn: string;
  piiCardTitle: string;
  piiCardDesc: string;
  langCardTitle: string;
  langCardDesc: string;
  faqTitle: string;
  faqSubtitle: string;
  faqSearchPlaceholder: string;
  faqNoMatch: string;
  faqShowAllBtn: string;
  quickSteps: GuideQuickStepText[];
  archStages: GuideArchStageText[];
  archLayers: GuideArchLayerText[];
  tools: GuideToolText[];
  riskBands: GuideRiskBandText[];
  faqs: GuideFaqText[];
}

export const ENGLISH_GUIDE_BUNDLE: GuideUiBundle = {
  eyebrow: 'Simple Guide · How CyberKavach Works',
  title: 'How to Use CyberKavach',
  subtitle:
    'Check any suspicious SMS, link, or QR code in seconds—no technical skills or account sign-in needed.',
  trySafeDemoBtn: 'Try a Safe Live Scan',
  backOverviewBtn: 'Back to Overview',
  quickStartTitle: 'Start in 3 Easy Steps',
  quickStartSubtitle: 'Takes under 15 seconds per check',
  stepPrefix: 'Step',
  archTitle: 'How It Works — Simple Architecture',
  archSubtitle: 'Follow how your text, link, or QR moves safely from input to verdict.',
  onlineModeBtn: 'Online AI + Rules',
  offlineModeBtn: 'Offline (Local-Only)',
  bypassedLabel: 'Bypassed',
  directLocalTitle: 'Direct Local Path:',
  directLocalDesc: '01 Safe Input → 02 Privacy Mask & Fast Rules → 04 Clear Verdict (0 bytes sent online).',
  hybridPathTitle: 'Protected Hybrid Path:',
  hybridPathDesc:
    '01 Safe Input → 02 Auto-Mask PII → 03 Secure AI Explanation (masked text only) → 04 Clear Verdict.',
  turnOnOfflineBtn: 'Turn on Offline Mode now',
  switchToOnlineBtn: 'Switch back to Online Mode',
  pausedOfflineRole: 'Paused in Offline Mode (zero network calls)',
  toolsTitle: 'How to Use Each Tool',
  toolsSubtitle: 'Pick any tool below for 3 simple steps and a safe example to try.',
  safeExampleLabel: 'Safe example to try',
  safetyTipLabel: 'Safety tip:',
  openPrefix: 'Open',
  riskBandsTitle: 'Reading Your Risk Score (0–100)',
  riskBandsSubtitle: 'Higher score = higher scam risk',
  scorePrefix: 'Score',
  nextStepLabel: 'Next step:',
  controlsTitle: 'Privacy & Display Controls',
  controlsSubtitle: 'Try toggling any setting right here',
  offlineCardTitle: 'Offline (Local-Only) Mode',
  offlineCardDesc: 'Runs scam, link, and QR checks inside your browser with zero network requests.',
  offlineActiveBtn: 'Offline Mode: Active',
  offlineTryBtn: 'Try Offline Mode',
  themeCardTitle: 'Light, Obsidian Dark & Text+',
  themeCardDesc:
    'Switch light or dark theme, enlarge text with Text+, or turn on High-Contrast borders.',
  switchLightBtn: 'Switch to Light',
  switchDarkBtn: 'Switch to Obsidian Dark',
  textPlusOnBtn: 'Text+: On',
  textPlusBtn: 'Text+',
  contrastOnBtn: 'Contrast: On',
  contrastBtn: 'Contrast',
  piiCardTitle: 'Automatic PII Masking',
  piiCardDesc:
    'OTPs, phone numbers, Aadhaar, PAN, emails, and card digits are masked automatically before AI analysis or saving.',
  langCardTitle: 'English, தமிழ் & 55+ Languages',
  langCardDesc:
    'Use the instant EN | தமிழ் header toggle anytime, switch across 57 UI languages, and listen to or print any risk report.',
  faqTitle: 'Common Questions & Emergency Help',
  faqSubtitle: 'Quick answers about safety, accounts, offline mode, and urgent next steps.',
  faqSearchPlaceholder: 'Search (e.g. OTP, offline)…',
  faqNoMatch: 'No matching help topics',
  faqShowAllBtn: 'Show all questions',
  quickSteps: GUIDE_QUICK_STEPS.map((s) => ({
    num: s.num,
    title: s.title,
    description: s.description,
  })),
  archStages: ARCHITECTURE_STAGES.map((s) => ({
    id: s.id,
    title: s.title,
    where: s.where,
    summary: s.summary,
    offlineSummary: s.offlineSummary,
    highlights: s.highlights,
    offlineHighlights: s.offlineHighlights,
  })),
  archLayers: ARCHITECTURE_LAYERS.map((layer, index) => ({
    index,
    name: layer.name,
    role: layer.role,
    items: layer.items,
  })),
  tools: GUIDE_TOOL_WALKTHROUGHS.map((tool) => ({
    id: tool.id,
    label: tool.label,
    whenToUse: tool.whenToUse,
    steps: tool.steps,
    tip: tool.tip,
    liveDemoLabel: tool.liveDemo?.label,
  })),
  riskBands: RISK_SCORE_BANDS.map((band) => ({
    level: band.level,
    meaning: band.meaning,
    recommendedAction: band.recommendedAction,
  })),
  faqs: GUIDE_FAQS.map((faq) => ({
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
  })),
};

export const TAMIL_GUIDE_BUNDLE: GuideUiBundle = {
  eyebrow: 'எளிய வழிகாட்டி · CyberKavach செயல்படும் விதம்',
  title: 'CyberKavach-ஐ பயன்படுத்துவது எப்படி',
  subtitle:
    'எந்தவொரு சந்தேகத்திற்குரிய SMS, லிங்க் அல்லது QR குறியீட்டையும் நொடிகளில் சோதியுங்கள்—தொழில்நுட்ப அறிவு அல்லது உள்நுழைவு தேவையில்லை.',
  trySafeDemoBtn: 'பாதுகாப்பான நேரடி சோதனையை முயற்சி செய்',
  backOverviewBtn: 'முகப்புக்குத் திரும்பு',
  quickStartTitle: '3 எளிய படிகளில் தொடங்குங்கள்',
  quickStartSubtitle: 'ஒரு சோதனைக்கு 15 வினாடிகளுக்குள்',
  stepPrefix: 'படி',
  archTitle: 'எவ்வாறு செயல்படுகிறது — எளிய அமைப்பு',
  archSubtitle: 'உங்கள் உரை, லிங்க் அல்லது QR எவ்வாறு பாதுகாப்பாக பரிசோதிக்கப்படுகிறது என்பதைப் பாருங்கள்.',
  onlineModeBtn: 'ஆன்லைன் AI + விதிகள்',
  offlineModeBtn: 'ஆஃப்லைன் (உள்ளூர் மட்டும்)',
  bypassedLabel: 'தவிர்க்கப்பட்டது',
  directLocalTitle: 'நேரடி உள்ளூர் பாதை:',
  directLocalDesc: '01 பாதுகாப்பான உள்ளீடு → 02 தனிநபர் மறைப்பு & விரைவு விதிகள் → 04 தெளிவான முடிவு (இணையத்திற்கு எதுவும் அனுப்பப்படாது).',
  hybridPathTitle: 'பாதுகாக்கப்பட்ட கலப்பு பாதை:',
  hybridPathDesc:
    '01 பாதுகாப்பான உள்ளீடு → 02 தனிப்பட்ட விவரம் மறைப்பு → 03 பாதுகாப்பான AI விளக்கம் → 04 தெளிவான முடிவு.',
  turnOnOfflineBtn: 'இப்போதே ஆஃப்லைன் பயன்முறையை இயக்கு',
  switchToOnlineBtn: 'மீண்டும் ஆன்லைன் பயன்முறைக்கு மாறு',
  pausedOfflineRole: 'ஆஃப்லைன் பயன்முறையில் நிறுத்தப்பட்டது (இணைய அழைப்புகள் இல்லை)',
  toolsTitle: 'ஒவ்வொரு கருவியையும் பயன்படுத்தும் விதம்',
  toolsSubtitle: '3 எளிய படிகள் மற்றும் பாதுகாப்பான உதாரணத்தைப் பார்க்க கீழே உள்ள கருவியைத் தேர்ந்தெடுக்கவும்.',
  safeExampleLabel: 'முயற்சி செய்ய பாதுகாப்பான உதாரணம்',
  safetyTipLabel: 'பாதுகாப்பு குறிப்பு:',
  openPrefix: 'திற:',
  riskBandsTitle: 'ஆபத்து மதிப்பெண்ணைப் புரிந்துகொள்ளுதல் (0–100)',
  riskBandsSubtitle: 'அதிக மதிப்பெண் = அதிக மோசடி ஆபத்து',
  scorePrefix: 'மதிப்பெண்',
  nextStepLabel: 'அடுத்த படி:',
  controlsTitle: 'தனியுரிமை & காட்சி அமைப்புகள்',
  controlsSubtitle: 'எந்த அமைப்பையும் இங்கேயே மாற்றி முயற்சிக்கலாம்',
  offlineCardTitle: 'ஆஃப்லைன் (உள்ளூர் மட்டும்) பயன்முறை',
  offlineCardDesc: 'இணையத் தொடர்பின்றி உங்கள் உலாவியிலேயே மோசடி, லிங்க் மற்றும் QR சோதனைகளை இயக்குகிறது.',
  offlineActiveBtn: 'ஆஃப்லைன் பயன்முறை: செயல்பாட்டில்',
  offlineTryBtn: 'ஆஃப்லைன் பயன்முறையை முயற்சி செய்',
  themeCardTitle: 'லைட், டார்க் நேவி & எழுத்து+',
  themeCardDesc: 'ஒளி அல்லது இருள் தீமை மாற்றவும், எழுத்து அளவைப் பெரிதாக்கவும் அல்லது உயர் மாறுபாட்டை இயக்கவும்.',
  switchLightBtn: 'லைட் தீமுக்கு மாறு',
  switchDarkBtn: 'டார்க் நேவிக்கு மாறு',
  textPlusOnBtn: 'எழுத்து+: செயலில்',
  textPlusBtn: 'எழுத்து+',
  contrastOnBtn: 'மாறுபாடு: செயலில்',
  contrastBtn: 'மாறுபாடு',
  piiCardTitle: 'தானியங்கி PII மறைப்பு',
  piiCardDesc: 'AI பகுப்பாய்வுக்கு முன் OTP, தொலைபேசி எண், ஆதார், PAN மற்றும் கார்டு எண்கள் தானாக மறைக்கப்படும்.',
  langCardTitle: 'ஆங்கிலம், தமிழ் & 55+ மொழிகள்',
  langCardDesc: 'மேலே உள்ள EN | தமிழ் பொத்தானை அழுத்தவும், 57 மொழிகளுக்கு மாறவும், அறிக்கையைக் கேட்கவும் அல்லது அச்சிடவும்.',
  faqTitle: 'பொதுவான கேள்விகள் & அவசர உதவி',
  faqSubtitle: 'பாதுகாப்பு, கணக்குகள், ஆஃப்லைன் பயன்முறை மற்றும் அவசர நடவடிக்கைகள் குறித்த விரைவான பதில்கள்.',
  faqSearchPlaceholder: 'தேடு (எ.கா., OTP, ஆஃப்லைன்)…',
  faqNoMatch: 'பொருத்தமான உதவித் தலைப்புகள் இல்லை',
  faqShowAllBtn: 'அனைத்து கேள்விகளையும் காட்டு',
  quickSteps: [
    {
      num: '01',
      title: 'நகலெடு — கிளிக் செய்யாதே',
      description: 'சந்தேகத்திற்குரிய SMS அல்லது லிங்கைத் திறக்காமல் நகலெடுக்கவும் அல்லது QR படம் எடுக்கவும்.',
    },
    {
      num: '02',
      title: 'ஒட்டி பாதுகாப்பாகச் சோதி',
      description: 'உடனடி சோதனையில் ஒட்டவும். OTP, தொலைபேசி எண்கள் மற்றும் கார்டு எண்கள் தானாக மறைக்கப்படும்.',
    },
    {
      num: '03',
      title: 'முடிவைப் படித்துப் பகிர்',
      description: '0–100 ஆபத்து மதிப்பெண்ணையும் அடுத்து செய்ய வேண்டியதையும் பார்த்து குடும்பத்தாரை எச்சரிக்கவும்.',
    },
  ],
  archStages: [
    {
      id: 'input',
      title: 'பாதுகாப்பான உள்ளீடு',
      where: 'உங்கள் சாதனம்',
      summary: 'SMS, லிங்க் அல்லது QR குறியீட்டை ஒட்டவும்.',
      highlights: ['லிங்கை ஒருபோதும் திறக்காது', 'UPI செயலியைத் தொடங்காது'],
    },
    {
      id: 'browser_guard',
      title: 'தனியுரிமை மறைப்பு & விரைவு விதிகள்',
      where: 'உங்கள் உலாவி',
      summary: 'தனிப்பட்ட எண்களை மறைத்து 0ms-ல் ஆபத்தை மதிப்பிடுகிறது.',
      highlights: ['OTP, எண்கள் & கார்டுகளை மறைக்கும்', 'போலி லிங்க் & UPI-ஐச் சோதிக்கும்'],
    },
    {
      id: 'ai_engine',
      title: 'AI விளக்கம் & மொழிபெயர்ப்பு',
      where: 'பாதுகாப்பான சர்வர்',
      summary: 'எளிய மொழியில் எச்சரிக்கைகளையும் 115 மொழி மாற்றத்தையும் சேர்க்கிறது.',
      offlineSummary: 'ஆஃப்லைன் பயன்முறையில் தவிர்க்கப்பட்டது — எந்தத் தகவலும் வெளியே செல்லாது.',
      highlights: ['மறைக்கப்பட்ட உரையை மட்டுமே பெறும்', 'API சாவிகள் சர்வரில் பாதுகாப்பாக இருக்கும்'],
      offlineHighlights: ['இணைய அழைப்புகள் இல்லை', '100% சாதனத்திற்குள்ளேயே சோதனை'],
    },
    {
      id: 'verdict_action',
      title: 'தெளிவான முடிவு & நடவடிக்கை',
      where: 'நீங்களும் குடும்பமும்',
      summary: 'குரல் வாசிப்பு, நகலெடுத்தல் அல்லது புகாரளித்தல் மூலம் பாதுகாப்பாகச் செயல்படுங்கள்.',
      highlights: ['0–100 ஆபத்து மதிப்பெண் & படிகள்', 'விருப்பமான கிளவுட் & சமூக ஒத்திசைவு'],
    },
  ],
  archLayers: [
    {
      index: 0,
      name: 'உலாவி அடுக்கு (சாதனத்தில்)',
      role: 'எந்த இணைய அழைப்புக்கும் முன் இயங்கும்',
      items: 'QR படப் படிப்பான், PII மறைப்பு, உடனடி ஃபிஷிங் & UPI விதிகள், 57 மொழிகள், லைட்/டார்க் தீம்.',
    },
    {
      index: 1,
      name: 'சர்வர் அடுக்கு (பாதுகாக்கப்பட்ட API)',
      role: 'ஆன்லைன் பயன்முறையில் மட்டும் பயன்படும்',
      items: 'சர்வர் வழி AI விளக்கம் மற்றும் 115 மொழி பெயர்ப்பு—API சாவிகள் உலாவிக்கு வராது.',
    },
    {
      index: 2,
      name: 'கிளவுட் அடுக்கு (Firebase - விருப்பம்)',
      role: 'உள்நுழைந்த பயனர்கள் & பொது எச்சரிக்கைகளுக்கு மட்டும்',
      items: 'சாதனங்களில் மறைக்கப்பட்ட சோதனை வரலாறு மற்றும் சமூக மோசடி புகார்கள்.',
    },
  ],
  tools: [
    {
      id: 'quick_check',
      label: 'உடனடி சோதனை',
      whenToUse: 'லிங்க், UPI QR அல்லது SMS எதுவாக இருந்தாலும் ஒரே பெட்டியில் விரைவாகச் சோதிக்க.',
      steps: [
        'முகப்பில் உள்ள உடனடி சோதனை பெட்டியைக் கிளிக் செய்யவும்.',
        'சந்தேகத்திற்குரிய லிங்க், UPI அல்லது செய்தியை ஒட்டவும்.',
        'பாதுகாப்பாகச் சோதி என்பதை அழுத்தி உடனடி மதிப்பெண்ணைப் பார்க்கவும்.',
      ],
      tip: 'கீழே உள்ள "முயற்சி செய்:" உதாரணங்களை ஒரே கிளிக்கில் சோதிக்கலாம்.',
      liveDemoLabel: 'போலி லிங்க் சோதனையை முயற்சி செய்',
    },
    {
      id: 'message',
      label: 'மோசடி செய்திகள்',
      whenToUse: 'அவசர SMS, WhatsApp செய்திகள், போலி KYC அல்லது பரிசு செய்திகளைச் சோதிக்க.',
      steps: [
        'மோசடி செய்திகள் பக்கத்தைத் திறந்து செய்தியை ஒட்டவும்.',
        'OTP மற்றும் எண்களை மறைக்கும் பெட்டி தேர்வு செய்யப்பட்டுள்ளதா எனப் பார்க்கவும்.',
        'ஆபத்தை ஆய்வு செய் என்பதை அழுத்தி அடுத்து செய்ய வேண்டியதைப் படிக்கவும்.',
      ],
      tip: 'கணக்கு முடக்கப்படும் என மிரட்டும் எந்த செய்தியையும் கிளிக் செய்யாமல் சோதியுங்கள்.',
      liveDemoLabel: 'போலி KYC SMS சோதனையை முயற்சி செய்',
    },
    {
      id: 'url',
      label: 'போலி இணைப்புகள்',
      whenToUse: 'அறியாத இணையதளம், சுருக்கப்பட்ட லிங்க் அல்லது வங்கி லிங்கைத் திறப்பதற்கு முன்.',
      steps: [
        'லிங்கைத் திறக்காமல் முகவரியை நகலெடுக்கவும்.',
        'போலி இணைப்புகள் பக்கத்தில் ஒட்டி இணைப்பைச் சோதி என்பதை அழுத்தவும்.',
        'அது அதிகாரப்பூர்வ தளமா அல்லது போலியா என்பதைச் சரிபார்க்கவும்.',
      ],
      tip: 'அதிகாரப்பூர்வ வங்கிகள் ஒருபோதும் .xyz, .top அல்லது bit.ly மூலம் KYC கேட்காது.',
      liveDemoLabel: 'மாதிரி URL சோதனையை முயற்சி செய்',
    },
    {
      id: 'qr',
      label: 'QR குறியீடு பாதுகாப்பு',
      whenToUse: 'பணம் திரும்பப் பெறும் QR, கேஷ்பேக் ஸ்டிக்கர் அல்லது கட்டண QR-ஐ ஸ்கேன் செய்யும் முன்.',
      steps: [
        'QR பாதுகாப்பு பக்கத்தில் QR படத்தைப் பதிவேற்றவும் அல்லது கேமராவைப் பயன்படுத்தவும்.',
        'செயலியைத் திறக்காமலேயே CyberKavach உள்ளிருக்கும் UPI முகவரியைப் படிக்கும்.',
        'பணம் செலுத்தும் முன் பெறுநர் பெயர், தொகை மற்றும் ஆபத்து மதிப்பெண்ணைச் சரிபார்க்கவும்.',
      ],
      tip: 'பொன் விதி: பணம் பெறுவதற்கு ஒருபோதும் QR ஸ்கேன் செய்யவோ UPI PIN போடவோ தேவையில்லை.',
      liveDemoLabel: 'போலி UPI QR-ஐ முயற்சி செய்',
    },
    {
      id: 'translate',
      label: 'மொழிபெயர்ப்பான்',
      whenToUse: 'தெரியாத மொழியில் வந்த சந்தேக செய்தியை உங்கள் மொழியில் படிக்க.',
      steps: [
        'மொழிபெயர்ப்பான் பக்கத்தில் 115 மொழிகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்.',
        'செய்தியை ஒட்டி (எண்கள் மறைக்கப்படும்) மொழிபெயர் என்பதை அழுத்தவும்.',
        'உடனே அதை மோசடி சோதனைக்கு அனுப்பி ஆபத்தைக் கண்டறியலாம்.',
      ],
      tip: 'ஒவ்வொரு ஆபத்து அறிக்கையிலும் நேரடி மொழிபெயர்ப்பு வசதி உள்ளது.',
    },
    {
      id: 'community',
      label: 'சமீபத்திய புகார்கள்',
      whenToUse: 'பிறர் புகாரளித்த மோசடிகளைப் பார்க்க அல்லது புதிய மோசடியை எச்சரிக்க.',
      steps: [
        'புகார்கள் பக்கத்தில் டொமைன், UPI ID அல்லது வகையின் அடிப்படையில் தேடவும்.',
        'இதைச் சோதி என்பதை அழுத்தி ஸ்கேன் செய்யவும் அல்லது +1 எனப் பதிவு செய்யவும்.',
        'புதிய மோசடியைப் புகாரளிக்கவும் (உள்நுழைவு தேவையில்லை; தனிநபர் விவரம் மறைக்கப்படும்).',
      ],
      tip: 'புகார்களைப் பார்க்கவும் தேடவும் கணக்கு உள்நுழைவு தேவையில்லை.',
    },
  ],
  riskBands: [
    {
      level: 'Safe',
      meaning: 'மோசடி அல்லது ஃபிஷிங் அறிகுறிகள் எதுவும் இல்லை.',
      recommendedAction: 'எதிர்பாராத பணக் கோரிக்கைகளை நேரடியாக உறுதிப்படுத்தவும்.',
    },
    {
      level: 'Low',
      meaning: 'சிறிய எச்சரிக்கை (அறியப்படாத அல்லது சுருக்கப்பட்ட லிங்க்).',
      recommendedAction: 'விவரங்களைப் பகிரும் முன் அனுப்பியவரை உறுதிப்படுத்தவும்.',
    },
    {
      level: 'Medium',
      meaning: 'சந்தேகத்திற்குரிய அவசரம் அல்லது சரிபார்க்கப்படாத டொமைன்.',
      recommendedAction: 'OTP உள்ளிடாதீர்கள்; அதிகாரப்பூர்வ செயலி மூலம் சரிபார்க்கவும்.',
    },
    {
      level: 'High',
      meaning: 'வலுவான மோசடி அறிகுறிகள் (போலி பிராண்ட் அல்லது பண நெருக்கடி).',
      recommendedAction: 'கிளிக் செய்யாதீர்கள், பதிலளிக்காதீர்கள். அனுப்புநரைத் தடுக்கவும்.',
    },
    {
      level: 'Critical',
      meaning: 'உறுதியான மோசடி (போலி KYC பக்கம் அல்லது UPI பணம் திரும்பப் பெறும் வலை).',
      recommendedAction: 'உடனே நிறுத்துங்கள், அழியுங்கள் மற்றும் புகார்கள் பக்கத்தில் பதிவு செய்யுங்கள்.',
    },
  ],
  faqs: [
    {
      id: 'safe-to-paste',
      question: 'சந்தேகத்திற்குரிய லிங்க் அல்லது SMS-ஐ இங்கே ஒட்டுவது பாதுகாப்பானதா?',
      answer:
        'ஆம். CyberKavach இணைப்புகளைத் திறக்காமல் எழுத்தை மட்டுமே படிக்கிறது. OTP, தொலைபேசி எண்கள், ஆதார், PAN, மின்னஞ்சல் மற்றும் கார்டு எண்கள் AI சோதனைக்கு முன் தானாக மறைக்கப்படும்.',
    },
    {
      id: 'need-account',
      question: 'CyberKavach-ஐப் பயன்படுத்த உள்நுழைய (Sign in) வேண்டுமா?',
      answer:
        'தேவையில்லை. அனைத்து சோதனைக் கருவிகள், மொழிபெயர்ப்பு மற்றும் புகார்கள் தேடல் உள்நுழைவு இன்றி இயங்கும். சாதனங்களில் வரலாற்றை ஒத்திசைக்க மட்டுமே உள்நுழைவு விருப்பம்.',
    },
    {
      id: 'offline-mode',
      question: 'ஆஃப்லைன் (உள்ளூர் மட்டும்) பயன்முறை என்ன செய்கிறது?',
      answer:
        'ஆஃப்லைன் பயன்முறை எந்த இணையத் தொடர்பும் இன்றி உங்கள் உலாவியிலேயே செய்தி, லிங்க் மற்றும் QR சோதனைகளை இயக்குகிறது. AI விளக்கம் தேவைப்படும்போது இதை அணைக்கலாம்.',
    },
    {
      id: 'languages-accessibility',
      question: 'மொழி, தீம் அல்லது எழுத்து அளவை மாற்றுவது எப்படி?',
      answer:
        'மேலே உள்ள பட்டையில் EN | தமிழ் பொத்தானைப் பயன்படுத்தலாம், 57 மொழிகளுக்கு மாறலாம், லைட்/டார்க் தீம், பெரிய எழுத்து+ மற்றும் உயர் மாறுபாட்டை இயக்கலாம்.',
    },
    {
      id: 'already-clicked',
      question: 'நான் ஏற்கனவே லிங்கை கிளிக் செய்துவிட்டால் அல்லது OTP பகிர்ந்துவிட்டால் என்ன செய்வது?',
      answer:
        'உடனே உங்கள் வங்கியைத் தொடர்புகொண்டு UPI மற்றும் கார்டுகளை முடக்கவும், கடவுச்சொற்களை மாற்றவும், AnyDesk/QuickSupport போன்ற செயலிகளை நீக்கவும் மற்றும் 1930 / cybercrime.gov.in-ல் புகார் செய்யவும்.',
    },
  ],
};

export function getStaticGuideBundle(language: SupportedLanguage): GuideUiBundle {
  if (language === 'ta') return TAMIL_GUIDE_BUNDLE;
  return ENGLISH_GUIDE_BUNDLE;
}

export function mergeGuideBundle(base: GuideUiBundle, raw: unknown): GuideUiBundle {
  if (!raw || typeof raw !== 'object') return base;
  const src = raw as Record<string, unknown>;
  const merged: GuideUiBundle = { ...base };

  const stringKeys: Array<keyof GuideUiBundle> = [
    'eyebrow',
    'title',
    'subtitle',
    'trySafeDemoBtn',
    'backOverviewBtn',
    'quickStartTitle',
    'quickStartSubtitle',
    'stepPrefix',
    'archTitle',
    'archSubtitle',
    'onlineModeBtn',
    'offlineModeBtn',
    'bypassedLabel',
    'directLocalTitle',
    'directLocalDesc',
    'hybridPathTitle',
    'hybridPathDesc',
    'turnOnOfflineBtn',
    'switchToOnlineBtn',
    'pausedOfflineRole',
    'toolsTitle',
    'toolsSubtitle',
    'safeExampleLabel',
    'safetyTipLabel',
    'openPrefix',
    'riskBandsTitle',
    'riskBandsSubtitle',
    'scorePrefix',
    'nextStepLabel',
    'controlsTitle',
    'controlsSubtitle',
    'offlineCardTitle',
    'offlineCardDesc',
    'offlineActiveBtn',
    'offlineTryBtn',
    'themeCardTitle',
    'themeCardDesc',
    'switchLightBtn',
    'switchDarkBtn',
    'textPlusOnBtn',
    'textPlusBtn',
    'contrastOnBtn',
    'contrastBtn',
    'piiCardTitle',
    'piiCardDesc',
    'langCardTitle',
    'langCardDesc',
    'faqTitle',
    'faqSubtitle',
    'faqSearchPlaceholder',
    'faqNoMatch',
    'faqShowAllBtn',
  ];

  stringKeys.forEach((key) => {
    const val = src[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      (merged as unknown as Record<string, unknown>)[key] = val.trim();
    }
  });

  if (Array.isArray(src.quickSteps)) {
    const arr = src.quickSteps as unknown[];
    merged.quickSteps = base.quickSteps.map((orig, idx) => {
      const c = arr[idx] as Record<string, unknown> | undefined;
      if (!c || typeof c !== 'object') return orig;
      return {
        num: orig.num,
        title: typeof c.title === 'string' && c.title.trim() ? c.title.trim() : orig.title,
        description:
          typeof c.description === 'string' && c.description.trim()
            ? c.description.trim()
            : orig.description,
      };
    });
  }

  if (Array.isArray(src.archStages)) {
    const arr = src.archStages as unknown[];
    const byId = new Map<string, Record<string, unknown>>();
    arr.forEach((item) => {
      if (item && typeof item === 'object' && typeof (item as Record<string, unknown>).id === 'string') {
        byId.set((item as Record<string, unknown>).id as string, item as Record<string, unknown>);
      }
    });
    merged.archStages = base.archStages.map((orig, idx) => {
      const c = byId.get(orig.id) ?? (arr[idx] as Record<string, unknown> | undefined);
      if (!c || typeof c !== 'object') return orig;
      const hi = Array.isArray(c.highlights)
        ? c.highlights.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : orig.highlights;
      const ohi = Array.isArray(c.offlineHighlights)
        ? c.offlineHighlights.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : orig.offlineHighlights;
      return {
        id: orig.id,
        title: typeof c.title === 'string' && c.title.trim() ? c.title.trim() : orig.title,
        where: typeof c.where === 'string' && c.where.trim() ? c.where.trim() : orig.where,
        summary: typeof c.summary === 'string' && c.summary.trim() ? c.summary.trim() : orig.summary,
        offlineSummary:
          typeof c.offlineSummary === 'string' && c.offlineSummary.trim()
            ? c.offlineSummary.trim()
            : orig.offlineSummary,
        highlights: hi.length > 0 ? hi : orig.highlights,
        offlineHighlights: ohi && ohi.length > 0 ? ohi : orig.offlineHighlights,
      };
    });
  }

  if (Array.isArray(src.archLayers)) {
    const arr = src.archLayers as unknown[];
    merged.archLayers = base.archLayers.map((orig, idx) => {
      const c = arr[idx] as Record<string, unknown> | undefined;
      if (!c || typeof c !== 'object') return orig;
      return {
        index: orig.index,
        name: typeof c.name === 'string' && c.name.trim() ? c.name.trim() : orig.name,
        role: typeof c.role === 'string' && c.role.trim() ? c.role.trim() : orig.role,
        items: typeof c.items === 'string' && c.items.trim() ? c.items.trim() : orig.items,
      };
    });
  }

  if (Array.isArray(src.tools)) {
    const arr = src.tools as unknown[];
    const byId = new Map<string, Record<string, unknown>>();
    arr.forEach((item) => {
      if (item && typeof item === 'object' && typeof (item as Record<string, unknown>).id === 'string') {
        byId.set((item as Record<string, unknown>).id as string, item as Record<string, unknown>);
      }
    });
    merged.tools = base.tools.map((orig, idx) => {
      const c = byId.get(orig.id) ?? (arr[idx] as Record<string, unknown> | undefined);
      if (!c || typeof c !== 'object') return orig;
      const steps = Array.isArray(c.steps)
        ? c.steps.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : orig.steps;
      return {
        id: orig.id,
        label: typeof c.label === 'string' && c.label.trim() ? c.label.trim() : orig.label,
        whenToUse:
          typeof c.whenToUse === 'string' && c.whenToUse.trim()
            ? c.whenToUse.trim()
            : orig.whenToUse,
        steps: steps.length > 0 ? steps : orig.steps,
        tip: typeof c.tip === 'string' && c.tip.trim() ? c.tip.trim() : orig.tip,
        liveDemoLabel:
          typeof c.liveDemoLabel === 'string' && c.liveDemoLabel.trim()
            ? c.liveDemoLabel.trim()
            : orig.liveDemoLabel,
      };
    });
  }

  if (Array.isArray(src.riskBands)) {
    const arr = src.riskBands as unknown[];
    const byLevel = new Map<string, Record<string, unknown>>();
    arr.forEach((item) => {
      if (item && typeof item === 'object' && typeof (item as Record<string, unknown>).level === 'string') {
        byLevel.set((item as Record<string, unknown>).level as string, item as Record<string, unknown>);
      }
    });
    merged.riskBands = base.riskBands.map((orig, idx) => {
      const c = byLevel.get(orig.level) ?? (arr[idx] as Record<string, unknown> | undefined);
      if (!c || typeof c !== 'object') return orig;
      return {
        level: orig.level,
        meaning:
          typeof c.meaning === 'string' && c.meaning.trim() ? c.meaning.trim() : orig.meaning,
        recommendedAction:
          typeof c.recommendedAction === 'string' && c.recommendedAction.trim()
            ? c.recommendedAction.trim()
            : orig.recommendedAction,
      };
    });
  }

  if (Array.isArray(src.faqs)) {
    const arr = src.faqs as unknown[];
    const byId = new Map<string, Record<string, unknown>>();
    arr.forEach((item) => {
      if (item && typeof item === 'object' && typeof (item as Record<string, unknown>).id === 'string') {
        byId.set((item as Record<string, unknown>).id as string, item as Record<string, unknown>);
      }
    });
    merged.faqs = base.faqs.map((orig, idx) => {
      const c = byId.get(orig.id) ?? (arr[idx] as Record<string, unknown> | undefined);
      if (!c || typeof c !== 'object') return orig;
      return {
        id: orig.id,
        question:
          typeof c.question === 'string' && c.question.trim()
            ? c.question.trim()
            : orig.question,
        answer:
          typeof c.answer === 'string' && c.answer.trim() ? c.answer.trim() : orig.answer,
      };
    });
  }

  return merged;
}
