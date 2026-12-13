import type { CommunityScamReport, SupportedLanguage } from '../types/cyberkavach';
import { REGIONAL_UI_TRANSLATIONS } from './regionalUiTranslations';
import { WORLD_UI_TRANSLATIONS } from './worldUiTranslations';

export type UiLanguageGroup =
  | 'indian_official'
  | 'indian_regional'
  | 'europe'
  | 'east_se_asia'
  | 'mena_central_asia'
  | 'africa'
  | 'americas_oceania';

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  group: UiLanguageGroup;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  // 1. India — Official (English + All 22 Scheduled Languages) (23)
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr', group: 'indian_official' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', dir: 'ltr', group: 'indian_official' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', dir: 'ltr', group: 'indian_official' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', dir: 'ltr', group: 'indian_official' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', dir: 'ltr', group: 'indian_official' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', dir: 'ltr', group: 'indian_official' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', dir: 'rtl', group: 'indian_official' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', dir: 'ltr', group: 'indian_official' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', dir: 'ltr', group: 'indian_official' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', dir: 'ltr', group: 'indian_official' },
  { code: 'or', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', dir: 'ltr', group: 'indian_official' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', dir: 'ltr', group: 'indian_official' },
  { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া', dir: 'ltr', group: 'indian_official' },
  { code: 'mai', label: 'Maithili', nativeLabel: 'मैथिली', dir: 'ltr', group: 'indian_official' },
  { code: 'sat', label: 'Santali', nativeLabel: 'संताली', dir: 'ltr', group: 'indian_official' },
  { code: 'ks', label: 'Kashmiri', nativeLabel: 'کٲشُر', dir: 'rtl', group: 'indian_official' },
  { code: 'ne', label: 'Nepali', nativeLabel: 'नेपाली', dir: 'ltr', group: 'indian_official' },
  { code: 'kok', label: 'Konkani', nativeLabel: 'कोंकणी', dir: 'ltr', group: 'indian_official' },
  { code: 'sd', label: 'Sindhi', nativeLabel: 'سنڌي', dir: 'rtl', group: 'indian_official' },
  { code: 'doi', label: 'Dogri', nativeLabel: 'डोगरी', dir: 'ltr', group: 'indian_official' },
  { code: 'mni', label: 'Manipuri (Meitei)', nativeLabel: 'মণিপুরী', dir: 'ltr', group: 'indian_official' },
  { code: 'brx', label: 'Bodo', nativeLabel: 'बड़ो', dir: 'ltr', group: 'indian_official' },
  { code: 'sa', label: 'Sanskrit', nativeLabel: 'संस्कृतम्', dir: 'ltr', group: 'indian_official' },

  // 2. India — Regional (6)
  { code: 'bho', label: 'Bhojpuri', nativeLabel: 'भोजपुरी', dir: 'ltr', group: 'indian_regional' },
  { code: 'raj', label: 'Rajasthani', nativeLabel: 'राजस्थानी', dir: 'ltr', group: 'indian_regional' },
  { code: 'hne', label: 'Chhattisgarhi', nativeLabel: 'छत्तीसगढ़ी', dir: 'ltr', group: 'indian_regional' },
  { code: 'bgc', label: 'Haryanvi', nativeLabel: 'हरियाणवी', dir: 'ltr', group: 'indian_regional' },
  { code: 'tcy', label: 'Tulu', nativeLabel: 'ತುಳು', dir: 'ltr', group: 'indian_regional' },
  { code: 'lus', label: 'Mizo', nativeLabel: 'Mizo ṭawng', dir: 'ltr', group: 'indian_regional' },

  // 3. Europe (9)
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', dir: 'ltr', group: 'europe' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr', group: 'europe' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', dir: 'ltr', group: 'europe' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', dir: 'ltr', group: 'europe' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano', dir: 'ltr', group: 'europe' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', dir: 'ltr', group: 'europe' },
  { code: 'nl', label: 'Dutch', nativeLabel: 'Nederlands', dir: 'ltr', group: 'europe' },
  { code: 'pl', label: 'Polish', nativeLabel: 'Polski', dir: 'ltr', group: 'europe' },
  { code: 'uk', label: 'Ukrainian', nativeLabel: 'Українська', dir: 'ltr', group: 'europe' },

  // 4. East & Southeast Asia (9)
  { code: 'zh', label: 'Chinese (Simplified)', nativeLabel: '简体中文', dir: 'ltr', group: 'east_se_asia' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', nativeLabel: '繁體中文', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', dir: 'ltr', group: 'east_se_asia' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ms', label: 'Malay', nativeLabel: 'Bahasa Melayu', dir: 'ltr', group: 'east_se_asia' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt', dir: 'ltr', group: 'east_se_asia' },
  { code: 'th', label: 'Thai', nativeLabel: 'ไทย', dir: 'ltr', group: 'east_se_asia' },
  { code: 'tl', label: 'Filipino (Tagalog)', nativeLabel: 'Filipino', dir: 'ltr', group: 'east_se_asia' },

  // 5. Middle East, North Africa & Central Asia (4)
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'fa', label: 'Persian (Farsi)', nativeLabel: 'فارسی', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'he', label: 'Hebrew', nativeLabel: 'עברית', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe', dir: 'ltr', group: 'mena_central_asia' },

  // 6. Sub-Saharan Africa (4)
  { code: 'sw', label: 'Swahili', nativeLabel: 'Kiswahili', dir: 'ltr', group: 'africa' },
  { code: 'am', label: 'Amharic', nativeLabel: 'አማርኛ', dir: 'ltr', group: 'africa' },
  { code: 'yo', label: 'Yoruba', nativeLabel: 'Yorùbá', dir: 'ltr', group: 'africa' },
  { code: 'ha', label: 'Hausa', nativeLabel: 'Hausa', dir: 'ltr', group: 'africa' },

  // 7. Americas & Oceania Regional (2)
  { code: 'ht', label: 'Haitian Creole', nativeLabel: 'Kreyòl ayisyen', dir: 'ltr', group: 'americas_oceania' },
  { code: 'mi', label: 'Māori', nativeLabel: 'Te Reo Māori', dir: 'ltr', group: 'americas_oceania' },
];

export const INDIAN_OFFICIAL_UI_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (lang) => lang.group === 'indian_official'
);
export const INDIAN_REGIONAL_UI_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (lang) => lang.group === 'indian_regional'
);
export const INDIAN_UI_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (lang) => lang.group === 'indian_official' || lang.group === 'indian_regional'
);
export const GLOBAL_UI_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (lang) => lang.group !== 'indian_official' && lang.group !== 'indian_regional'
);

export const UI_REGION_GROUPS: Array<{
  id: UiLanguageGroup;
  label: string;
  languages: LanguageOption[];
}> = [
  {
    id: 'indian_official',
    label: 'India — Official (22 + English)',
    languages: INDIAN_OFFICIAL_UI_LANGUAGES,
  },
  {
    id: 'indian_regional',
    label: 'India — Regional',
    languages: INDIAN_REGIONAL_UI_LANGUAGES,
  },
  {
    id: 'europe',
    label: 'Europe',
    languages: SUPPORTED_LANGUAGES.filter((lang) => lang.group === 'europe'),
  },
  {
    id: 'east_se_asia',
    label: 'East & Southeast Asia',
    languages: SUPPORTED_LANGUAGES.filter((lang) => lang.group === 'east_se_asia'),
  },
  {
    id: 'mena_central_asia',
    label: 'Middle East, North Africa & Central Asia',
    languages: SUPPORTED_LANGUAGES.filter((lang) => lang.group === 'mena_central_asia'),
  },
  {
    id: 'africa',
    label: 'Sub-Saharan Africa',
    languages: SUPPORTED_LANGUAGES.filter((lang) => lang.group === 'africa'),
  },
  {
    id: 'americas_oceania',
    label: 'Americas & Oceania Regional',
    languages: SUPPORTED_LANGUAGES.filter((lang) => lang.group === 'americas_oceania'),
  },
];

export interface UiCopy {
  tagline: string;
  navOverview: string;
  navMessage: string;
  navUrl: string;
  navQr: string;
  navTranslate: string;
  navCommunity: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryCta: string;
  analyzeBtn: string;
  scanningLabel: string;
  translateSubtitle: string;
  translateBtn: string;
  translatingLabel: string;
  toolsHeading: string;
  toolsSubheading: string;
  recentHistoryHeading: string;
  recentHistorySubtitle: string;
  exportReportBtn: string;
  languageLabel: string;
  localOnlyLabel: string;
  darkThemeLabel: string;
  privacyToggleLabel: string;
  privacyBadgeText: string;
  riskScoreLabel: string;
  explainableHeading: string;
  actionsHeading: string;
  structuralHeading: string;
  signInBtn: string;
  signOutBtn: string;
  largeTextLabel: string;
  reportScamCta: string;
  riskLabels: {
    Critical: string;
    High: string;
    Medium: string;
    Low: string;
    Safe: string;
  };
}

export const UI_TRANSLATIONS: Record<SupportedLanguage, UiCopy> = {
  en: {
    tagline: 'Detect. Defend. Stay Secure.',
    navOverview: 'Overview',
    navMessage: 'Scam Messages',
    navUrl: 'Phishing URLs',
    navQr: 'QR Code Safety',
    navTranslate: 'Language Translate',
    navCommunity: 'Community Watch',
    heroTitle: 'Verify suspicious links, messages, and QR codes before you act',
    heroSubtitle:
      'CYBERKAVACH combines explainable AI, rule-based inspection, and privacy-first PII masking to give clear, plain-language warnings in your language.',
    primaryCta: 'Inspect a Message',
    secondaryCta: 'Scan a QR Code',
    analyzeBtn: 'Analyze Risk',
    scanningLabel: 'Inspecting threat signals…',
    translateSubtitle:
      'Translate suspicious SMS, WhatsApp forwards, emails, or security notices across 115 world region languages with automatic PII masking.',
    translateBtn: 'Translate',
    translatingLabel: 'Translating…',
    toolsHeading: 'Proactive Inspection Tools',
    toolsSubheading: 'Choose a channel to verify or translate before taking action',
    recentHistoryHeading: 'Recent Scan History',
    recentHistorySubtitle:
      'Only privacy-redacted summaries are kept. Never includes unmasked OTPs or card numbers.',
    exportReportBtn: 'Export Report (.txt)',
    languageLabel: 'Language',
    localOnlyLabel: 'Local-Only Mode',
    darkThemeLabel: 'Dark Theme',
    privacyToggleLabel: 'Mask personal details (OTP, phone, card, PAN, Aadhaar) before AI analysis',
    privacyBadgeText: 'Privacy-First Protection: Personal numbers are redacted automatically.',
    riskScoreLabel: 'Cyber Risk Score',
    explainableHeading: 'Why this was flagged',
    actionsHeading: 'What you should do next',
    structuralHeading: 'Technical & rule-based checks',
    signInBtn: 'Sign in with Google',
    signOutBtn: 'Sign out',
    largeTextLabel: 'Larger Text',
    reportScamCta: 'Report Suspected Scam',
    riskLabels: {
      Critical: 'Critical Risk — Do Not Proceed',
      High: 'High Risk — Likely Fraud',
      Medium: 'Medium Risk — Verify Carefully',
      Low: 'Low Risk — Minor Caution',
      Safe: 'Safe — No Threat Detected',
    },
  },
  hi: {
    tagline: 'पहचानें। बचाव करें। सुरक्षित रहें।',
    navOverview: 'मुख्य डैशबोर्ड',
    navMessage: 'संदेश जांच',
    navUrl: 'फ़िशिंग लिंक जांच',
    navQr: 'QR कोड सुरक्षा',
    navTranslate: 'भाषा अनुवाद',
    navCommunity: 'सामुदायिक अलर्ट',
    heroTitle: 'क्लिक या भुगतान करने से पहले संदिग्ध लिंक, संदेश और QR कोड जांचें',
    heroSubtitle:
      'CYBERKAVACH सरल भाषा में स्पष्ट सुरक्षा चेतावनी देता है और विश्लेषण से पहले आपकी निजी जानकारी (OTP, फ़ोन, कार्ड नंबर) को स्वतः छिपाता है।',
    primaryCta: 'संदेश जांचें',
    secondaryCta: 'QR कोड जांचें',
    analyzeBtn: 'जोखिम जांचें',
    scanningLabel: 'सुरक्षा जांच चल रही है…',
    translateSubtitle:
      'निजी जानकारी (OTP, फ़ोन, कार्ड) को स्वतः छिपाते हुए संदिग्ध SMS, WhatsApp संदेश या सुरक्षा चेतावनियों का 115 भाषाओं में अनुवाद करें।',
    translateBtn: 'अनुवाद करें',
    translatingLabel: 'अनुवाद हो रहा है…',
    toolsHeading: 'सक्रिय सुरक्षा उपकरण',
    toolsSubheading: 'कार्रवाई करने से पहले जांच या अनुवाद के लिए माध्यम चुनें',
    recentHistoryHeading: 'हालिया स्कैन इतिहास',
    recentHistorySubtitle:
      'केवल गोपनीयता-सुरक्षित सारांश रखे जाते हैं। बिना छिपाए OTP या कार्ड नंबर कभी सहेजे नहीं जाते।',
    exportReportBtn: 'रिपोर्ट डाउनलोड (.txt)',
    languageLabel: 'भाषा',
    localOnlyLabel: 'लोकल-ओनली मोड',
    darkThemeLabel: 'डार्क थीम',
    privacyToggleLabel: 'AI जांच से पहले निजी जानकारी (OTP, फ़ोन, कार्ड, आधार) स्वतः छिपाएं',
    privacyBadgeText: 'गोपनीयता सुरक्षा: निजी नंबर स्वतः छिपाए जाते हैं।',
    riskScoreLabel: 'साइबर जोखिम स्कोर',
    explainableHeading: 'यह चेतावनी क्यों दिखाई गई',
    actionsHeading: 'आपको आगे क्या करना चाहिए',
    structuralHeading: 'तकनीकी और नियम-आधारित जांच',
    signInBtn: 'Google से साइन इन करें',
    signOutBtn: 'साइन आउट',
    largeTextLabel: 'बड़ा टेक्स्ट',
    reportScamCta: 'संदिग्ध धोखाधड़ी रिपोर्ट करें',
    riskLabels: {
      Critical: 'अत्यधिक जोखिम — आगे न बढ़ें',
      High: 'उच्च जोखिम — धोखाधड़ी की संभावना',
      Medium: 'मध्यम जोखिम — सावधानी से जांचें',
      Low: 'कम जोखिम — सामान्य सतर्कता',
      Safe: 'सुरक्षित — कोई खतरा नहीं मिला',
    },
  },
  ta: {
    tagline: 'கண்டறி. பாதுகா. பாதுகாப்பாக இரு.',
    navOverview: 'முகப்பு',
    navMessage: 'செய்தி ஆய்வு',
    navUrl: 'இணைப்பு சோதனை',
    navQr: 'QR குறியீடு பாதுகாப்பு',
    navTranslate: 'மொழிபெயர்ப்பு',
    navCommunity: 'சமூக எச்சரிக்கைகள்',
    heroTitle: 'சந்தேகமான இணைப்புகள், செய்திகள் மற்றும் QR குறியீடுகளை முன்பே சரிபார்க்கவும்',
    heroSubtitle:
      'CYBERKAVACH உங்கள் தனிப்பட்ட தகவல்களை மறைத்து, எளிய தமிழில் தெளிவான பாதுகாப்பு எச்சரிக்கைகளை வழங்குகிறது.',
    primaryCta: 'செய்தியை ஆய்வு செய்',
    secondaryCta: 'QR குறியீட்டைச் சரிபார்',
    analyzeBtn: 'ஆபத்தை ஆய்வு செய்',
    scanningLabel: 'பாதுகாப்பு சோதனை நடைபெறுகிறது…',
    translateSubtitle:
      'தனிப்பட்ட தகவல்களைத் தானாக மறைத்து, சந்தேகமான SMS மற்றும் பாதுகாப்பு எச்சரிக்கைகளை 115 மொழிகளில் மொழிபெயர்க்கவும்.',
    translateBtn: 'மொழிபெயர்',
    translatingLabel: 'மொழிபெயர்க்கிறது…',
    toolsHeading: 'பாதுகாப்பு ஆய்வு கருவிகள்',
    toolsSubheading: 'செயல்படும் முன் சரிபார்க்க அல்லது மொழிபெயர்க்க ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்',
    recentHistoryHeading: 'சமீபத்திய ஆய்வு வரலாறு',
    recentHistorySubtitle:
      'தனியுரிமை மறைக்கப்பட்ட சுருக்கங்கள் மட்டுமே சேமிக்கப்படும்.',
    exportReportBtn: 'அறிக்கை பதிவிறக்கம் (.txt)',
    languageLabel: 'மொழி',
    localOnlyLabel: 'உள்ளூர் மட்டும் பயன்முறை',
    darkThemeLabel: 'இருண்ட தீம்',
    privacyToggleLabel: 'தனிப்பட்ட தகவல்களை (OTP, தொலைபேசி, கார்டு எண்) தானாக மறைக்கவும்',
    privacyBadgeText: 'தனியுரிமை பாதுகாப்பு: தனிப்பட்ட எண்கள் தானாக மறைக்கப்படும்.',
    riskScoreLabel: 'சைபர் ஆபத்து மதிப்பெண்',
    explainableHeading: 'இது ஏன் சந்தேகமாகக் குறிக்கப்பட்டது',
    actionsHeading: 'அடுத்து நீங்கள் செய்ய வேண்டியவை',
    structuralHeading: 'தொழில்நுட்ப மற்றும் விதி சோதனைகள்',
    signInBtn: 'Google மூலம் உள்நுழை',
    signOutBtn: 'வெளியேறு',
    largeTextLabel: 'பெரிய எழுத்து',
    reportScamCta: 'மோசடியை புகாரளிக்கவும்',
    riskLabels: {
      Critical: 'மிக அதிக ஆபத்து — தொடர வேண்டாம்',
      High: 'அதிக ஆபத்து — மோசடி வாய்ப்பு',
      Medium: 'நடுத்தர ஆபத்து — கவனமாக சரிபார்க்கவும்',
      Low: 'குறைந்த ஆபத்து — சிறிய எச்சரிக்கை',
      Safe: 'பாதுகாப்பானது — அச்சுறுத்தல் இல்லை',
    },
  },
  te: {
    tagline: 'గుర్తించండి. రక్షించండి. సురక్షితంగా ఉండండి.',
    navOverview: 'అవలోకనం',
    navMessage: 'సందేశ పరిశీలన',
    navUrl: 'లింక్ స్కానర్',
    navQr: 'QR కోడ్ భద్రత',
    navTranslate: 'భాషా అనువాదం',
    navCommunity: 'కమ్యూనిటీ హెచ్చరికలు',
    heroTitle: 'క్లిక్ చేసే ముందే అనుమానాస్పద లింక్‌లు, సందేశాలు మరియు QR కోడ్‌లను తనిఖీ చేయండి',
    heroSubtitle:
      'CYBERKAVACH మీ వ్యక్తిగత వివరాలను దాచి, స్పష్టమైన తెలుగులో సులభంగా అర్థమయ్యే భద్రతా హెచ్చరికలను అందిస్తుంది.',
    primaryCta: 'సందేశాన్ని తనిఖీ చేయండి',
    secondaryCta: 'QR కోడ్ స్కాన్ చేయండి',
    analyzeBtn: 'ప్రమాదాన్ని విశ్లేషించండి',
    scanningLabel: 'భద్రతా సంకేతాలను తనిఖీ చేస్తోంది…',
    translateSubtitle:
      'వ్యక్తిగత వివరాలను దాచి, అనుమానాస్పద SMS మరియు భద్రతా హెచ్చరికలను 115 భాషల్లోకి అనువదించండి.',
    translateBtn: 'అనువదించండి',
    translatingLabel: 'అనువదిస్తోంది…',
    toolsHeading: 'భద్రతా తనిఖీ సాధనాలు',
    toolsSubheading: 'చర్య తీసుకునే ముందు తనిఖీ లేదా అనువాదం కోసం ఎంచుకోండి',
    recentHistoryHeading: 'ఇటీవలి స్కాన్ చరిత్ర',
    recentHistorySubtitle:
      'గోప్యతా రక్షిత సారాంశాలు మాత్రమే నిల్వ చేయబడతాయి.',
    exportReportBtn: 'నివేదిక డౌన్‌లోడ్ (.txt)',
    languageLabel: 'భాష',
    localOnlyLabel: 'లోకల్-ఓన్లీ మోడ్',
    darkThemeLabel: 'డార్క్ థీమ్',
    privacyToggleLabel: 'విశ్లేషణకు ముందు వ్యక్తిగత వివరాలు (OTP, ఫోన్, కార్డు) దాచండి',
    privacyBadgeText: 'గోప్యతా రక్షణ: వ్యక్తిగత నంబర్లు ఆటోమేటిక్‌గా దాచబడతాయి.',
    riskScoreLabel: 'సైబర్ రిస్క్ స్కోర్',
    explainableHeading: 'దీనిని ఎందుకు గుర్తించారు',
    actionsHeading: 'మీరు తదుపరి ఏమి చేయాలి',
    structuralHeading: 'సాంకేతిక మరియు నియమ తనిఖీలు',
    signInBtn: 'Google తో సైన్ ఇన్ చేయండి',
    signOutBtn: 'సైన్ అవుట్',
    largeTextLabel: 'పెద్ద అక్షరాలు',
    reportScamCta: 'అనుమానాస్పద మోసాన్ని నివేదించండి',
    riskLabels: {
      Critical: 'తీవ్రమైన ప్రమాదం — ముందుకు వెళ్లవద్దు',
      High: 'అధిక ప్రమాదం — మోసం అయ్యే అవకాశం',
      Medium: 'మధ్యస్థ ప్రమాదం — జాగ్రత్తగా తనిఖీ చేయండి',
      Low: 'తక్కువ ప్రమాదం — కొద్దిపాటి జాగ్రత్త',
      Safe: 'సురక్షితం — ప్రమాదం కనుగొనబడలేదు',
    },
  },
  bn: {
    tagline: 'শনাক্ত করুন। প্রতিরোধ করুন। নিরাপদ থাকুন।',
    navOverview: 'সংক্ষিপ্তসার',
    navMessage: 'বার্তা যাচাই',
    navUrl: 'ফিশিং লিংক যাচাই',
    navQr: 'QR কোড সুরক্ষা',
    navTranslate: 'ভাষা অনুবাদ',
    navCommunity: 'কমিউনিটি সতর্কতা',
    heroTitle: 'ক্লিক বা পেমেন্ট করার আগে সন্দেহজনক লিংক, বার্তা এবং QR কোড যাচাই করুন',
    heroSubtitle:
      'CYBERKAVACH ব্যক্তিগত তথ্য গোপন রেখে সহজ বাংলায় স্পষ্ট নিরাপত্তা সতর্কবার্তা প্রদান করে।',
    primaryCta: 'বার্তা যাচাই করুন',
    secondaryCta: 'QR কোড পরীক্ষা করুন',
    analyzeBtn: 'ঝুঁকি বিশ্লেষণ করুন',
    scanningLabel: 'নিরাপত্তা পরীক্ষা চলছে…',
    translateSubtitle:
      'ব্যক্তিগত তথ্য স্বয়ংক্রিয়ভাবে গোপন রেখে সন্দেহজনক বার্তা ও নিরাপত্তা সতর্কতা ১১৫টি ভাষায় অনুবাদ করুন।',
    translateBtn: 'অনুবাদ করুন',
    translatingLabel: 'অনুবাদ হচ্ছে…',
    toolsHeading: 'নিরাপত্তা যাচাই সরঞ্জাম',
    toolsSubheading: 'পদক্ষেপ নেওয়ার আগে যাচাই বা অনুবাদ করতে একটি মাধ্যম বেছে নিন',
    recentHistoryHeading: 'সাম্প্রতিক স্ক্যান ইতিহাস',
    recentHistorySubtitle:
      'শুধুমাত্র গোপনীয়তা-সুরক্ষিত সারসংক্ষেপ সংরক্ষণ করা হয়।',
    exportReportBtn: 'রিপোর্ট ডাউনলোড (.txt)',
    languageLabel: 'ভাষা',
    localOnlyLabel: 'লোকাল-অনলি মোড',
    darkThemeLabel: 'ডার্ক থিম',
    privacyToggleLabel: 'বিশ্লেষণের আগে ব্যক্তিগত তথ্য (OTP, ফোন, কার্ড) স্বয়ংক্রিয়ভাবে গোপন করুন',
    privacyBadgeText: 'গোপনীয়তা সুরক্ষা: ব্যক্তিগত নম্বর স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়।',
    riskScoreLabel: 'সাইবার ঝুঁকি স্কোর',
    explainableHeading: 'কেন এটি সন্দেহজনক হিসেবে চিহ্নিত হয়েছে',
    actionsHeading: 'আপনার পরবর্তী করণীয়',
    structuralHeading: 'প্রযুক্তিগত ও নিয়মভিত্তিক যাচাই',
    signInBtn: 'Google দিয়ে সাইন ইন করুন',
    signOutBtn: 'সাইন আউট',
    largeTextLabel: 'বড় লেখা',
    reportScamCta: 'সন্দেহজনক প্রতারণা রিপোর্ট করুন',
    riskLabels: {
      Critical: 'অত্যন্ত ঝুঁকিপূর্ণ — এগোবেন না',
      High: 'উচ্চ ঝুঁকি — প্রতারণার সম্ভাবনা',
      Medium: 'মাঝারি ঝুঁকি — সাবধানে যাচাই করুন',
      Low: 'কম ঝুঁকি — সাধারণ সতর্কতা',
      Safe: 'নিরাপদ — কোনো হুমকি পাওয়া যায়নি',
    },
  },
  mr: {
    tagline: 'ओळखा. संरक्षण करा. सुरक्षित राहा.',
    navOverview: 'मुख्य पान',
    navMessage: 'संदेश तपासणी',
    navUrl: 'फिशिंग लिंक तपासणी',
    navQr: 'QR कोड सुरक्षा',
    navTranslate: 'भाषा भाषांतर',
    navCommunity: 'सामुदायिक इशारे',
    heroTitle: 'क्लिक किंवा पेमेंट करण्यापूर्वी संशयास्पद लिंक, संदेश आणि QR कोड तपासा',
    heroSubtitle:
      'CYBERKAVACH वैयक्तिक माहिती लपवून सोप्या मराठीत स्पष्ट सुरक्षा सूचना देते.',
    primaryCta: 'संदेश तपासा',
    secondaryCta: 'QR कोड तपासा',
    analyzeBtn: 'धोका तपासा',
    scanningLabel: 'सुरक्षा तपासणी सुरू आहे…',
    translateSubtitle:
      'वैयक्तिक माहिती आपोआप लपवून संशयास्पद SMS किंवा सुरक्षा सूचनांचे ११५ भाषांमध्ये भाषांतर करा.',
    translateBtn: 'भाषांतर करा',
    translatingLabel: 'भाषांतर सुरू आहे…',
    toolsHeading: 'सक्रिय सुरक्षा साधने',
    toolsSubheading: 'पुढे जाण्यापूर्वी तपासणी किंवा भाषांतरासाठी माध्यम निवडा',
    recentHistoryHeading: 'अलीकडील तपासणी इतिहास',
    recentHistorySubtitle:
      'केवळ गोपनीयता-सुरक्षित सारांश जतन केले जातात.',
    exportReportBtn: 'अहवाल डाउनलोड (.txt)',
    languageLabel: 'भाषा',
    localOnlyLabel: 'लोकल-ओन्ली मोड',
    darkThemeLabel: 'डार्क थीम',
    privacyToggleLabel: 'तपासणीपूर्वी वैयक्तिक माहिती (OTP, फोन, कार्ड, आधार) लपवा',
    privacyBadgeText: 'गोपनीयता संरक्षण: वैयक्तिक क्रमांक आपोआप लपवले जातात.',
    riskScoreLabel: 'सायबर धोका गुण',
    explainableHeading: 'हा इशारा का दिला गेला',
    actionsHeading: 'पुढे काय करावे',
    structuralHeading: 'तांत्रिक आणि नियम-आधारित तपासणी',
    signInBtn: 'Google ने साइन इन करा',
    signOutBtn: 'साइन आउट',
    largeTextLabel: 'मोठा मजकूर',
    reportScamCta: 'संशयास्पद फसवणूक नोंदवा',
    riskLabels: {
      Critical: 'अत्यंत धोकादायक — पुढे जाऊ नका',
      High: 'उच्च धोका — फसवणुकीची शक्यता',
      Medium: 'मध्यम धोका — काळजीपूर्वक तपासा',
      Low: 'कमी धोका — सामान्य सावधगिरी',
      Safe: 'सुरक्षित — कोणताही धोका आढळला नाही',
    },
  },
  kn: {
    tagline: 'ಗುರುತಿಸಿ. ರಕ್ಷಿಸಿ. ಸುರಕ್ಷಿತವಾಗಿರಿ.',
    navOverview: 'ಅವಲೋಕನ',
    navMessage: 'ಸಂದೇಶ ಪರಿಶೀಲನೆ',
    navUrl: 'ಫಿಶಿಂಗ್ ಲಿಂಕ್ ತಪಾಸಣೆ',
    navQr: 'QR ಕೋಡ್ ಸುರಕ್ಷತೆ',
    navTranslate: 'ಭಾಷಾ ಅನುವಾದ',
    navCommunity: 'ಸಮುದಾಯ ಎಚ್ಚರಿಕೆಗಳು',
    heroTitle: 'ಕ್ಲಿಕ್ ಅಥವಾ ಪಾವತಿ ಮಾಡುವ ಮೊದಲು ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್, ಸಂದೇಶ ಮತ್ತು QR ಕೋಡ್ ಪರಿಶೀಲಿಸಿ',
    heroSubtitle:
      'CYBERKAVACH ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮರೆಮಾಡಿ, ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಸ್ಪಷ್ಟ ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆಗಳನ್ನು ನೀಡುತ್ತದೆ.',
    primaryCta: 'ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ',
    secondaryCta: 'QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    analyzeBtn: 'ಅಪಾಯ ವಿಶ್ಲೇಷಿಸಿ',
    scanningLabel: 'ಭದ್ರತಾ ಸಂಕೇತಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',
    translateSubtitle:
      'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಮರೆಮಾಡಿ, ಅನುಮಾನಾಸ್ಪದ SMS, WhatsApp ಸಂದೇಶ ಅಥವಾ ಭದ್ರತಾ ಸೂಚನೆಗಳನ್ನು 115 ಭಾಷೆಗಳಿಗೆ ಅನುವಾದಿಸಿ.',
    translateBtn: 'ಅನುವಾದಿಸಿ',
    translatingLabel: 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ…',
    toolsHeading: 'ಸಕ್ರಿಯ ಸುರಕ್ಷತಾ ಸಾಧನಗಳು',
    toolsSubheading: 'ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಪರಿಶೀಲಿಸಲು ಅಥವಾ ಅನುವಾದಿಸಲು ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    recentHistoryHeading: 'ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ',
    recentHistorySubtitle:
      'ಗೌಪ್ಯತೆ-ರಕ್ಷಿತ ಸಾರಾಂಶಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ. OTP ಅಥವಾ ಕಾರ್ಡ್ ಸಂಖ್ಯೆಗಳನ್ನು ಎಂದಿಗೂ ಉಳಿಸುವುದಿಲ್ಲ.',
    exportReportBtn: 'ವರದಿ ಡೌನ್‌ಲೋಡ್ (.txt)',
    languageLabel: 'ಭಾಷೆ',
    localOnlyLabel: 'ಲೋಕಲ್-ಓನ್ಲಿ ಮೋಡ್',
    darkThemeLabel: 'ಡಾರ್ಕ್ ಥೀಮ್',
    privacyToggleLabel: 'AI ವಿಶ್ಲೇಷಣೆಗೆ ಮೊದಲು ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು (OTP, ಫೋನ್, ಕಾರ್ಡ್, ಆಧಾರ್) ಮರೆಮಾಡಿ',
    privacyBadgeText: 'ಗೌಪ್ಯತಾ ರಕ್ಷಣೆ: ವೈಯಕ್ತಿಕ ಸಂಖ್ಯೆಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮರೆಮಾಡಲ್ಪಡುತ್ತವೆ.',
    riskScoreLabel: 'ಸೈಬರ್ ಅಪಾಯದ ಅಂಕ',
    explainableHeading: 'ಇದನ್ನು ಏಕೆ ಗುರುತಿಸಲಾಗಿದೆ',
    actionsHeading: 'ಮುಂದೆ ನೀವು ಏನು ಮಾಡಬೇಕು',
    structuralHeading: 'ತಾಂತ್ರಿಕ ಮತ್ತು ನಿಯಮ-ಆಧಾರಿತ ತಪಾಸಣೆ',
    signInBtn: 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    signOutBtn: 'ಸೈನ್ ಔಟ್',
    largeTextLabel: 'ದೊಡ್ಡ ಅಕ್ಷರ',
    reportScamCta: 'ಅನುಮಾನಾಸ್ಪದ ವಂಚನೆ ವರದಿ ಮಾಡಿ',
    riskLabels: {
      Critical: 'ತೀವ್ರ ಅಪಾಯ — ಮುಂದುವರಿಯಬೇಡಿ',
      High: 'ಹೆಚ್ಚಿನ ಅಪಾಯ — ವಂಚನೆಯ ಸಾಧ್ಯತೆ',
      Medium: 'ಮಧ್ಯಮ ಅಪಾಯ — ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ',
      Low: 'ಕಡಿಮೆ ಅಪಾಯ — ಸಾಮಾನ್ಯ ಎಚ್ಚರಿಕೆ',
      Safe: 'ಸುರಕ್ಷಿತ — ಯಾವುದೇ ಬೆದರಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ',
    },
  },
  ml: {
    tagline: 'തിരിച്ചറിയുക. പ്രതിരോധിക്കുക. സുരക്ഷിതരായിരിക്കുക.',
    navOverview: 'അവലോകനം',
    navMessage: 'സന്ദേശ പരിശോധന',
    navUrl: 'ഫിഷിംഗ് ലിങ്ക് പരിശോധന',
    navQr: 'QR കോഡ് സുരക്ഷ',
    navTranslate: 'ഭാഷാ വിവർത്തനം',
    navCommunity: 'കമ്മ്യൂണിറ്റി മുന്നറിയിപ്പുകൾ',
    heroTitle: 'ക്ലിക്ക് ചെയ്യുന്നതിനോ പണമടയ്ക്കുന്നതിനോ മുമ്പ് സംശയാസ്പദമായ ലിങ്കുകളും സന്ദേശങ്ങളും QR കോഡുകളും പരിശോധിക്കുക',
    heroSubtitle:
      'CYBERKAVACH നിങ്ങളുടെ സ്വകാര്യ വിവരങ്ങൾ സ്വയമേവ മറച്ചുവച്ച്, ലളിതമായ മലയാളത്തിൽ വ്യക്തമായ സുരക്ഷാ മുന്നറിയിപ്പുകൾ നൽകുന്നു.',
    primaryCta: 'സന്ദേശം പരിശോധിക്കുക',
    secondaryCta: 'QR കോഡ് സ്കാൻ ചെയ്യുക',
    analyzeBtn: 'അപകടസാധ്യത പരിശോധിക്കുക',
    scanningLabel: 'സുരക്ഷാ സൂചനകൾ പരിശോധിക്കുന്നു…',
    translateSubtitle:
      'സ്വകാര്യ വിവരങ്ങൾ സ്വയമേവ മറച്ചുകൊണ്ട് സംശയാസ്പദമായ SMS, WhatsApp സന്ദേശങ്ങൾ 115 ഭാഷകളിലേക്ക് വിവർത്തനം ചെയ്യുക.',
    translateBtn: 'വിവർത്തനം ചെയ്യുക',
    translatingLabel: 'വിവർത്തനം ചെയ്യുന്നു…',
    toolsHeading: 'സുരക്ഷാ പരിശോധനാ ഉപകരണങ്ങൾ',
    toolsSubheading: 'നടപടി എടുക്കുന്നതിന് മുമ്പ് പരിശോധിക്കാനോ വിവർത്തനം ചെയ്യാനോ ഒരു വിഭാഗം തിരഞ്ഞെടുക്കുക',
    recentHistoryHeading: 'സമീപകാല സ്കാൻ ചരിത്രം',
    recentHistorySubtitle:
      'സ്വകാര്യത സംരക്ഷിച്ച സംഗ്രഹങ്ങൾ മാത്രമേ സൂക്ഷിക്കൂ. OTP അല്ലെങ്കിൽ കാർഡ് നമ്പറുകൾ ഒരിക്കലും സൂക്ഷിക്കില്ല.',
    exportReportBtn: 'റിപ്പോർട്ട് ഡൗൺലോഡ് (.txt)',
    languageLabel: 'ഭാഷ',
    localOnlyLabel: 'ലോക്കൽ-ഓൺലി മോഡ്',
    darkThemeLabel: 'ഡാർക്ക് തീം',
    privacyToggleLabel: 'AI വിശകലനത്തിന് മുമ്പ് സ്വകാര്യ വിവരങ്ങൾ (OTP, ഫോൺ, കാർഡ്, ആധാർ) മറയ്ക്കുക',
    privacyBadgeText: 'സ്വകാര്യത സംരക്ഷണം: വ്യക്തിഗത നമ്പറുകൾ സ്വയമേവ മറയ്ക്കപ്പെടുന്നു.',
    riskScoreLabel: 'സൈബർ അപകട സ്കോർ',
    explainableHeading: 'ഇത് എന്തുകൊണ്ട് മുന്നറിയിപ്പായി കാണിച്ചു',
    actionsHeading: 'അടുത്തതായി നിങ്ങൾ ചെയ്യേണ്ടത്',
    structuralHeading: 'സാങ്കേതികവും നിയമപരവുമായ പരിശോധനകൾ',
    signInBtn: 'Google വഴി സൈൻ ഇൻ ചെയ്യുക',
    signOutBtn: 'സൈൻ ഔട്ട്',
    largeTextLabel: 'വലിയ അക്ഷരങ്ങൾ',
    reportScamCta: 'സംശയാസ്പദമായ തട്ടിപ്പ് റിപ്പോർട്ട് ചെയ്യുക',
    riskLabels: {
      Critical: 'അതീവ അപകടം — തുടരരുത്',
      High: 'ഉയർന്ന അപകടം — തട്ടിപ്പിന് സാധ്യത',
      Medium: 'മിതമായ അപകടം — ശ്രദ്ധയോടെ പരിശോധിക്കുക',
      Low: 'കുറഞ്ഞ അപകടം — ചെറിയ ജാഗ്രത',
      Safe: 'സുരക്ഷിതം — ഭീഷണികളൊന്നും കണ്ടെത്തിയില്ല',
    },
  },
  gu: {
    tagline: 'ઓળખો. બચાવ કરો. સુરક્ષિત રહો.',
    navOverview: 'ઝાંખી',
    navMessage: 'સંદેશ તપાસ',
    navUrl: 'ફિશિંગ લિંક તપાસ',
    navQr: 'QR કોડ સુરક્ષા',
    navTranslate: 'ભાષા અનુવાદ',
    navCommunity: 'સમુદાય ચેતવણીઓ',
    heroTitle: 'ક્લિક કે ચુકવણી કરતા પહેલા શંકાસ્પદ લિંક, સંદેશ અને QR કોડ ચકાસો',
    heroSubtitle:
      'CYBERKAVACH તમારી અંગત વિગતો આપમેળે છુપાવીને સરળ ગુજરાતીમાં સ્પષ્ટ સુરક્ષા ચેતવણી આપે છે.',
    primaryCta: 'સંદેશ તપાસો',
    secondaryCta: 'QR કોડ સ્કેન કરો',
    analyzeBtn: 'જોખમ તપાસો',
    scanningLabel: 'સુરક્ષા સંકેતો તપાસાઈ રહ્યા છે…',
    translateSubtitle:
      'અંગત માહિતી આપમેળે છુપાવીને શંકાસ્પદ SMS, WhatsApp સંદેશાઓ અથવા સુરક્ષા સૂચનાઓનો 115 ભાષાઓમાં અનુવાદ કરો.',
    translateBtn: 'અનુવાદ કરો',
    translatingLabel: 'અનુવાદ થઈ રહ્યો છે…',
    toolsHeading: 'સક્રિય સુરક્ષા સાધનો',
    toolsSubheading: 'પગલું ભરતા પહેલા ચકાસવા અથવા અનુવાદ કરવા માટે માધ્યમ પસંદ કરો',
    recentHistoryHeading: 'તાજેતરનો સ્કેન ઇતિહાસ',
    recentHistorySubtitle:
      'માત્ર ગોપનીયતા-સુરક્ષિત સારાંશ જ સાચવવામાં આવે છે. OTP કે કાર્ડ નંબર ક્યારેય સાચવાતા નથી.',
    exportReportBtn: 'રિપોર્ટ ડાઉનલોડ (.txt)',
    languageLabel: 'ભાષા',
    localOnlyLabel: 'લોકલ-ઓન્લી મોડ',
    darkThemeLabel: 'ડાર્ક થીમ',
    privacyToggleLabel: 'AI તપાસ પહેલા અંગત વિગતો (OTP, ફોન, કાર્ડ, આધાર) આપમેળે છુપાવો',
    privacyBadgeText: 'ગોપનીયતા સુરક્ષા: અંગત નંબરો આપમેળે છુપાવી દેવામાં આવે છે.',
    riskScoreLabel: 'સાયબર જોખમ સ્કોર',
    explainableHeading: 'આ ચેતવણી કેમ બતાવવામાં આવી',
    actionsHeading: 'તમારે આગળ શું કરવું જોઈએ',
    structuralHeading: 'તકનીકી અને નિયમ-આધારિત તપાસ',
    signInBtn: 'Google થી સાઇન ઇન કરો',
    signOutBtn: 'સાઇન આઉટ',
    largeTextLabel: 'મોટા અક્ષરો',
    reportScamCta: 'શંકાસ્પદ છેતરપિંડીની જાણ કરો',
    riskLabels: {
      Critical: 'અત્યંત જોખમ — આગળ વધશો નહીં',
      High: 'ઉચ્ચ જોખમ — છેતરપિંડીની સંભાવના',
      Medium: 'મધ્યમ જોખમ — કાળજીપૂર્વક ચકાસો',
      Low: 'ઓછું જોખમ — સામાન્ય સાવચેતી',
      Safe: 'સુરક્ષિત — કોઈ ખતરો મળ્યો નથી',
    },
  },
  pa: {
    tagline: 'ਪਛਾਣੋ। ਬਚਾਅ ਕਰੋ। ਸੁਰੱਖਿਅਤ ਰਹੋ।',
    navOverview: 'ਮੁੱਖ ਡੈਸ਼ਬੋਰਡ',
    navMessage: 'ਸੰਦੇਸ਼ ਜਾਂਚ',
    navUrl: 'ਫਿਸ਼ਿੰਗ ਲਿੰਕ ਜਾਂਚ',
    navQr: 'QR ਕੋਡ ਸੁਰੱਖਿਆ',
    navTranslate: 'ਭਾਸ਼ਾ ਅਨੁਵਾਦ',
    navCommunity: 'ਭਾਈਚਾਰਕ ਚੇਤਾਵਨੀਆਂ',
    heroTitle: 'ਕਲਿੱਕ ਜਾਂ ਭੁਗਤਾਨ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਸ਼ੱਕੀ ਲਿੰਕ, ਸੰਦੇਸ਼ ਅਤੇ QR ਕੋਡ ਦੀ ਜਾਂਚ ਕਰੋ',
    heroSubtitle:
      'CYBERKAVACH ਤੁਹਾਡੀ ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਆਪਣੇ ਆਪ ਲੁਕਾ ਕੇ ਸੌਖੀ ਪੰਜਾਬੀ ਵਿੱਚ ਸਪੱਸ਼ਟ ਸੁਰੱਖਿਆ ਚੇਤਾਵਨੀ ਦਿੰਦਾ ਹੈ।',
    primaryCta: 'ਸੰਦੇਸ਼ ਜਾਂਚੋ',
    secondaryCta: 'QR ਕੋਡ ਸਕੈਨ ਕਰੋ',
    analyzeBtn: 'ਜੋਖਮ ਜਾਂਚੋ',
    scanningLabel: 'ਸੁਰੱਖਿਆ ਸੰਕੇਤਾਂ ਦੀ ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ…',
    translateSubtitle:
      'ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਆਪਣੇ ਆਪ ਲੁਕਾਉਂਦੇ ਹੋਏ ਸ਼ੱਕੀ SMS, WhatsApp ਸੁਨੇਹਿਆਂ ਜਾਂ ਸੁਰੱਖਿਆ ਨੋਟਿਸਾਂ ਦਾ 115 ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਅਨੁਵਾਦ ਕਰੋ।',
    translateBtn: 'ਅਨੁਵਾਦ ਕਰੋ',
    translatingLabel: 'ਅਨੁਵਾਦ ਹੋ ਰਿਹਾ ਹੈ…',
    toolsHeading: 'ਸੁਰੱਖਿਆ ਜਾਂਚ ਸਾਧਨ',
    toolsSubheading: 'ਕੋਈ ਵੀ ਕਦਮ ਚੁੱਕਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚ ਜਾਂ ਅਨੁਵਾਦ ਲਈ ਚੈਨਲ ਚੁਣੋ',
    recentHistoryHeading: 'ਹਾਲੀਆ ਸਕੈਨ ਇਤਿਹਾਸ',
    recentHistorySubtitle:
      'ਸਿਰਫ਼ ਗੋਪਨੀਯਤਾ-ਸੁਰੱਖਿਅਤ ਸੰਖੇਪ ਹੀ ਰੱਖੇ ਜਾਂਦੇ ਹਨ। OTP ਜਾਂ ਕਾਰਡ ਨੰਬਰ ਕਦੇ ਸੁਰੱਖਿਅਤ ਨਹੀਂ ਹੁੰਦੇ।',
    exportReportBtn: 'ਰਿਪੋਰਟ ਡਾਊਨਲੋਡ (.txt)',
    languageLabel: 'ਭਾਸ਼ਾ',
    localOnlyLabel: 'ਲੋਕਲ-ਓਨਲੀ ਮੋਡ',
    darkThemeLabel: 'ਡਾਰਕ ਥੀਮ',
    privacyToggleLabel: 'AI ਜਾਂਚ ਤੋਂ ਪਹਿਲਾਂ ਨਿੱਜੀ ਵੇਰਵੇ (OTP, ਫ਼ੋਨ, ਕਾਰਡ, ਆਧਾਰ) ਲੁਕਾਓ',
    privacyBadgeText: 'ਗੋਪਨੀਯਤਾ ਸੁਰੱਖਿਆ: ਨਿੱਜੀ ਨੰਬਰ ਆਪਣੇ ਆਪ ਲੁਕਾਏ ਜਾਂਦੇ ਹਨ।',
    riskScoreLabel: 'ਸਾਈਬਰ ਜੋਖਮ ਸਕੋਰ',
    explainableHeading: 'ਇਹ ਚੇਤਾਵਨੀ ਕਿਉਂ ਦਿਖਾਈ ਗਈ',
    actionsHeading: 'ਤੁਹਾਨੂੰ ਅੱਗੇ ਕੀ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ',
    structuralHeading: 'ਤਕਨੀਕੀ ਅਤੇ ਨਿਯਮ-ਅਧਾਰਤ ਜਾਂਚ',
    signInBtn: 'Google ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ',
    signOutBtn: 'ਸਾਈਨ ਆਊਟ',
    largeTextLabel: 'ਵੱਡਾ ਟੈਕਸਟ',
    reportScamCta: 'ਸ਼ੱਕੀ ਧੋਖਾਧੜੀ ਦੀ ਰਿਪੋਰਟ ਕਰੋ',
    riskLabels: {
      Critical: 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਜੋਖਮ — ਅੱਗੇ ਨਾ ਵਧੋ',
      High: 'ਉੱਚ ਜੋਖਮ — ਧੋਖਾਧੜੀ ਦੀ ਸੰਭਾਵਨਾ',
      Medium: 'ਦਰਮਿਆਨਾ ਜੋਖਮ — ਧਿਆਨ ਨਾਲ ਜਾਂਚੋ',
      Low: 'ਘੱਟ ਜੋਖਮ — ਆਮ ਸਾਵਧਾਨੀ',
      Safe: 'ਸੁਰੱਖਿਅਤ — ਕੋਈ ਖ਼ਤਰਾ ਨਹੀਂ ਮਿਲਿਆ',
    },
  },
  or: {
    tagline: 'ଚିହ୍ନଟ କରନ୍ତୁ। ସୁରକ୍ଷା କରନ୍ତୁ। ନିରାପଦ ରୁହନ୍ତୁ।',
    navOverview: 'ସାରାଂଶ',
    navMessage: 'ସନ୍ଦେଶ ଯାଞ୍ଚ',
    navUrl: 'ଫିସିଂ ଲିଙ୍କ୍ ଯାଞ୍ଚ',
    navQr: 'QR କୋଡ୍ ସୁରକ୍ଷା',
    navTranslate: 'ଭାଷା ଅନୁବାଦ',
    navCommunity: 'ସମ୍ପ୍ରଦାୟ ସତର୍କତା',
    heroTitle: 'କ୍ଲିକ୍ କିମ୍ବା ପେମେଣ୍ଟ କରିବା ପୂର୍ବରୁ ସନ୍ଦେହଜନକ ଲିଙ୍କ୍, ସନ୍ଦେଶ ଏବଂ QR କୋଡ୍ ଯାଞ୍ଚ କରନ୍ତୁ',
    heroSubtitle:
      'CYBERKAVACH ଆପଣଙ୍କ ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଲୁଚାଇ ସରଳ ଓଡ଼ିଆରେ ସ୍ପଷ୍ଟ ସୁରକ୍ଷା ସତର୍କତା ପ୍ରଦାନ କରେ।',
    primaryCta: 'ସନ୍ଦେଶ ଯାଞ୍ଚ କରନ୍ତୁ',
    secondaryCta: 'QR କୋଡ୍ ସ୍କାନ୍ କରନ୍ତୁ',
    analyzeBtn: 'ବିପଦ ବିଶ୍ଳେଷଣ କରନ୍ତୁ',
    scanningLabel: 'ସୁରକ୍ଷା ସଙ୍କେତ ଯାଞ୍ଚ ଚାଲିଛି…',
    translateSubtitle:
      'ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଲୁଚାଇ ସନ୍ଦେହଜନକ SMS କିମ୍ବା ସୁରକ୍ଷା ସୂଚନାକୁ 115ଟି ଭାଷାରେ ଅନୁବାଦ କରନ୍ତୁ।',
    translateBtn: 'ଅନୁବାଦ କରନ୍ତୁ',
    translatingLabel: 'ଅନୁବାଦ ହେଉଛି…',
    toolsHeading: 'ସୁରକ୍ଷା ଯାଞ୍ଚ ଉପକରଣ',
    toolsSubheading: 'ପଦକ୍ଷେପ ନେବା ପୂର୍ବରୁ ଯାଞ୍ଚ କିମ୍ବା ଅନୁବାଦ ପାଇଁ ଏକ ମାଧ୍ୟମ ବାଛନ୍ତୁ',
    recentHistoryHeading: 'ସାମ୍ପ୍ରତିକ ସ୍କାନ୍ ଇତିହାସ',
    recentHistorySubtitle:
      'କେବଳ ଗୋପନୀୟତା-ସୁରକ୍ଷିତ ସାରାଂଶ ରଖାଯାଏ। OTP କିମ୍ବା କାର୍ଡ ନମ୍ବର କେବେ ସଂରକ୍ଷିତ ହୁଏ ନାହିଁ।',
    exportReportBtn: 'ରିପୋର୍ଟ ଡାଉନଲୋଡ୍ (.txt)',
    languageLabel: 'ଭାଷା',
    localOnlyLabel: 'ଲୋକାଲ୍-ଓନଲି ମୋଡ୍',
    darkThemeLabel: 'ଡାର୍କ ଥିମ୍',
    privacyToggleLabel: 'AI ବିଶ୍ଳେଷଣ ପୂର୍ବରୁ ବ୍ୟକ୍ତିଗତ ବିବରଣୀ (OTP, ଫୋନ୍, କାର୍ଡ, ଆଧାର) ଲୁଚାନ୍ତୁ',
    privacyBadgeText: 'ଗୋପନୀୟତା ସୁରକ୍ଷା: ବ୍ୟକ୍ତିଗତ ନମ୍ବରଗୁଡ଼ିକ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଲୁଚାଯାଏ।',
    riskScoreLabel: 'ସାଇବର ବିପଦ ସ୍କୋର୍',
    explainableHeading: 'ଏହା କାହିଁକି ସନ୍ଦେହଜନକ ଭାବେ ଚିହ୍ନିତ ହେଲା',
    actionsHeading: 'ଆପଣ ଆଗକୁ କ’ଣ କରିବା ଉଚିତ୍',
    structuralHeading: 'ବୈଷୟିକ ଏବଂ ନିୟମ-ଆଧାରିତ ଯାଞ୍ଚ',
    signInBtn: 'Google ସହିତ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ',
    signOutBtn: 'ସାଇନ୍ ଆଉଟ୍',
    largeTextLabel: 'ବଡ଼ ଅକ୍ଷର',
    reportScamCta: 'ସନ୍ଦେହଜନକ ଠକେଇ ରିପୋର୍ଟ କରନ୍ତୁ',
    riskLabels: {
      Critical: 'ଅତ୍ୟଧିକ ବିପଦ — ଆଗକୁ ବଢ଼ନ୍ତୁ ନାହିଁ',
      High: 'ଉଚ୍ଚ ବିପଦ — ଠକେଇର ସମ୍ଭାବନା',
      Medium: 'ମଧ୍ୟମ ବିପଦ — ସତର୍କତାର ସହ ଯାଞ୍ଚ କରନ୍ତୁ',
      Low: 'କମ୍ ବିପଦ — ସାମାନ୍ୟ ସତର୍କତା',
      Safe: 'ନିରାପଦ — କୌଣସି ବିପଦ ମିଳିଲା ନାହିଁ',
    },
  },
  ur: {
    tagline: 'شناخت کریں۔ دفاع کریں۔ محفوظ رہیں۔',
    navOverview: 'جائزہ',
    navMessage: 'مشکوک پیغامات',
    navUrl: 'فشنگ لنک جانچ',
    navQr: 'QR کوڈ تحفظ',
    navTranslate: 'زبان کا ترجمہ',
    navCommunity: 'کمیونٹی الرٹس',
    heroTitle: 'کلک یا ادائیگی سے پہلے مشکوک لنکس، پیغامات اور QR کوڈز کی تصدیق کریں',
    heroSubtitle:
      'CYBERKAVACH آپ کی ذاتی معلومات کو خودکار طور پر چھپا کر آسان اردو میں واضح سیکیورٹی انتباہات فراہم کرتا ہے۔',
    primaryCta: 'پیغام چیک کریں',
    secondaryCta: 'QR کوڈ اسکین کریں',
    analyzeBtn: 'خطرے کا تجزیہ کریں',
    scanningLabel: 'سیکیورٹی اشاروں کی جانچ جاری ہے…',
    translateSubtitle:
      'ذاتی معلومات کو خودکار طور پر چھپاتے ہوئے مشکوک SMS، واٹس ایپ پیغامات یا سیکیورٹی نوٹس کا 115 زبانوں میں ترجمہ کریں۔',
    translateBtn: 'ترجمہ کریں',
    translatingLabel: 'ترجمہ ہو رہا ہے…',
    toolsHeading: 'حفاظتی جانچ کے آلات',
    toolsSubheading: 'کوئی بھی قدم اٹھانے سے پہلے جانچ یا ترجمے کے لیے ذرائع منتخب کریں',
    recentHistoryHeading: 'حالیہ اسکین ہسٹری',
    recentHistorySubtitle:
      'صرف رازداری سے محفوظ خلاصے رکھے جاتے ہیں۔ OTP یا کارڈ نمبر کبھی محفوظ نہیں کیے جاتے۔',
    exportReportBtn: 'رپورٹ ڈاؤن لوڈ (.txt)',
    languageLabel: 'زبان',
    localOnlyLabel: 'لوکل اونلی موڈ',
    darkThemeLabel: 'ڈارک تھیم',
    privacyToggleLabel: 'AI تجزیے سے پہلے ذاتی تفصیلات (OTP، فون، کارڈ، آدھار) چھپائیں',
    privacyBadgeText: 'رازداری کا تحفظ: ذاتی نمبرز خودکار طور پر چھپا دیے جاتے ہیں۔',
    riskScoreLabel: 'سائبر خطرہ اسکور',
    explainableHeading: 'اسے مشکوک کیوں قرار دیا گیا',
    actionsHeading: 'آپ کو آگے کیا کرنا چاہیے',
    structuralHeading: 'تکنیکی اور اصول پر مبنی جانچ',
    signInBtn: 'Google کے ساتھ سائن ان کریں',
    signOutBtn: 'سائن آؤٹ',
    largeTextLabel: 'بڑا متن',
    reportScamCta: 'مشکوک دھوکہ دہی کی اطلاع دیں',
    riskLabels: {
      Critical: 'انتہائی خطرہ — آگے نہ بڑھیں',
      High: 'زیادہ خطرہ — دھوکہ دہی کا امکان',
      Medium: 'درمیانہ خطرہ — احتیاط سے تصدیق کریں',
      Low: 'کم خطرہ — معمولی احتیاط',
      Safe: 'محفوظ — کوئی خطرہ نہیں ملا',
    },
  },
  es: {
    tagline: 'Detecta. Defiende. Mantente seguro.',
    navOverview: 'Resumen',
    navMessage: 'Mensajes sospechosos',
    navUrl: 'Enlaces de phishing',
    navQr: 'Seguridad QR',
    navTranslate: 'Traductor de idiomas',
    navCommunity: 'Alertas comunitarias',
    heroTitle: 'Verifica enlaces, mensajes y códigos QR sospechosos antes de actuar',
    heroSubtitle:
      'CYBERKAVACH combina IA explicable, inspección por reglas y ocultación automática de datos personales para ofrecer alertas claras en tu idioma.',
    primaryCta: 'Revisar un mensaje',
    secondaryCta: 'Escanear un código QR',
    analyzeBtn: 'Analizar riesgo',
    scanningLabel: 'Inspeccionando señales de amenaza…',
    translateSubtitle:
      'Traduce SMS, mensajes de WhatsApp, correos o avisos de seguridad en 115 idiomas regionales y globales con ocultación automática de datos personales.',
    translateBtn: 'Traducir',
    translatingLabel: 'Traduciendo…',
    toolsHeading: 'Herramientas de inspección preventiva',
    toolsSubheading: 'Elige un canal para verificar o traducir antes de actuar',
    recentHistoryHeading: 'Historial reciente de análisis',
    recentHistorySubtitle:
      'Solo se guardan resúmenes con privacidad protegida. Nunca incluye códigos OTP ni números de tarjeta.',
    exportReportBtn: 'Exportar informe (.txt)',
    languageLabel: 'Idioma',
    localOnlyLabel: 'Modo solo local',
    darkThemeLabel: 'Tema oscuro',
    privacyToggleLabel: 'Ocultar datos personales (OTP, teléfono, tarjeta, documento) antes del análisis de IA',
    privacyBadgeText: 'Protección de privacidad: los números personales se ocultan automáticamente.',
    riskScoreLabel: 'Puntuación de riesgo',
    explainableHeading: 'Por qué se marcó esto',
    actionsHeading: 'Qué debes hacer a continuación',
    structuralHeading: 'Comprobaciones técnicas y por reglas',
    signInBtn: 'Iniciar sesión con Google',
    signOutBtn: 'Cerrar sesión',
    largeTextLabel: 'Texto grande',
    reportScamCta: 'Reportar posible estafa',
    riskLabels: {
      Critical: 'Riesgo crítico — No continúes',
      High: 'Riesgo alto — Probable fraude',
      Medium: 'Riesgo medio — Verifica con cuidado',
      Low: 'Riesgo bajo — Precaución menor',
      Safe: 'Seguro — Sin amenazas detectadas',
    },
  },
  fr: {
    tagline: 'Détecter. Défendre. Rester en sécurité.',
    navOverview: 'Vue d’ensemble',
    navMessage: 'Messages frauduleux',
    navUrl: 'Liens de phishing',
    navQr: 'Sécurité des QR',
    navTranslate: 'Traduction',
    navCommunity: 'Veille communautaire',
    heroTitle: 'Vérifiez les liens, messages et codes QR suspects avant d’agir',
    heroSubtitle:
      'CYBERKAVACH associe IA explicable, analyse par règles et masquage automatique des données personnelles pour fournir des alertes claires dans votre langue.',
    primaryCta: 'Inspecter un message',
    secondaryCta: 'Analyser un code QR',
    analyzeBtn: 'Analyser le risque',
    scanningLabel: 'Analyse des signaux de menace…',
    translateSubtitle:
      'Traduisez des SMS, messages WhatsApp, e-mails ou alertes de sécurité dans 115 langues régionales et mondiales avec masquage automatique des données sensibles.',
    translateBtn: 'Traduire',
    translatingLabel: 'Traduction en cours…',
    toolsHeading: 'Outils d’inspection proactive',
    toolsSubheading: 'Choisissez un canal à vérifier ou traduire avant d’agir',
    recentHistoryHeading: 'Historique récent des analyses',
    recentHistorySubtitle:
      'Seuls des résumés anonymisés sont conservés. Aucun code OTP ni numéro de carte n’est enregistré.',
    exportReportBtn: 'Exporter le rapport (.txt)',
    languageLabel: 'Langue',
    localOnlyLabel: 'Mode local uniquement',
    darkThemeLabel: 'Thème sombre',
    privacyToggleLabel: 'Masquer les données personnelles (OTP, téléphone, carte) avant l’analyse IA',
    privacyBadgeText: 'Protection de la vie privée : les numéros personnels sont masqués automatiquement.',
    riskScoreLabel: 'Score de risque cyber',
    explainableHeading: 'Pourquoi cet élément a été signalé',
    actionsHeading: 'Que faire ensuite',
    structuralHeading: 'Vérifications techniques et par règles',
    signInBtn: 'Se connecter avec Google',
    signOutBtn: 'Se déconnecter',
    largeTextLabel: 'Texte agrandi',
    reportScamCta: 'Signaler une arnaque suspecte',
    riskLabels: {
      Critical: 'Risque critique — Ne pas continuer',
      High: 'Risque élevé — Fraude probable',
      Medium: 'Risque moyen — Vérifier attentivement',
      Low: 'Risque faible — Prudence mineure',
      Safe: 'Sûr — Aucune menace détectée',
    },
  },
  de: {
    tagline: 'Erkennen. Schützen. Sicher bleiben.',
    navOverview: 'Übersicht',
    navMessage: 'Betrugsnachrichten',
    navUrl: 'Phishing-Links',
    navQr: 'QR-Code-Sicherheit',
    navTranslate: 'Übersetzer',
    navCommunity: 'Community-Warnungen',
    heroTitle: 'Prüfen Sie verdächtige Links, Nachrichten und QR-Codes, bevor Sie handeln',
    heroSubtitle:
      'CYBERKAVACH kombiniert erklärbare KI, regelbasierte Prüfung und automatische Schwärzung persönlicher Daten für klare Warnungen in Ihrer Sprache.',
    primaryCta: 'Nachricht prüfen',
    secondaryCta: 'QR-Code scannen',
    analyzeBtn: 'Risiko analysieren',
    scanningLabel: 'Bedrohungssignale werden geprüft…',
    translateSubtitle:
      'Übersetzen Sie verdächtige SMS, WhatsApp-Nachrichten, E-Mails oder Sicherheitshinweise in 115 regionale und globale Sprachen mit automatischem Datenschutz.',
    translateBtn: 'Übersetzen',
    translatingLabel: 'Wird übersetzt…',
    toolsHeading: 'Proaktive Prüfwerkzeuge',
    toolsSubheading: 'Wählen Sie einen Kanal zum Prüfen oder Übersetzen, bevor Sie handeln',
    recentHistoryHeading: 'Letzter Prüfverlauf',
    recentHistorySubtitle:
      'Es werden nur datenschutzbereinigte Zusammenfassungen gespeichert — niemals OTPs oder Kartennummern.',
    exportReportBtn: 'Bericht exportieren (.txt)',
    languageLabel: 'Sprache',
    localOnlyLabel: 'Nur-Lokal-Modus',
    darkThemeLabel: 'Dunkles Design',
    privacyToggleLabel: 'Persönliche Daten (OTP, Telefon, Karte) vor der KI-Analyse automatisch schwärzen',
    privacyBadgeText: 'Datenschutz zuerst: Persönliche Nummern werden automatisch geschwärzt.',
    riskScoreLabel: 'Cyber-Risikowert',
    explainableHeading: 'Warum dies markiert wurde',
    actionsHeading: 'Was Sie als Nächstes tun sollten',
    structuralHeading: 'Technische & regelbasierte Prüfungen',
    signInBtn: 'Mit Google anmelden',
    signOutBtn: 'Abmelden',
    largeTextLabel: 'Größerer Text',
    reportScamCta: 'Verdächtigen Betrug melden',
    riskLabels: {
      Critical: 'Kritisches Risiko — Nicht fortfahren',
      High: 'Hohes Risiko — Wahrscheinlicher Betrug',
      Medium: 'Mittleres Risiko — Sorgfältig prüfen',
      Low: 'Geringes Risiko — Leichte Vorsicht',
      Safe: 'Sicher — Keine Bedrohung erkannt',
    },
  },
  pt: {
    tagline: 'Detectar. Defender. Ficar seguro.',
    navOverview: 'Visão geral',
    navMessage: 'Mensagens suspeitas',
    navUrl: 'Links de phishing',
    navQr: 'Segurança de QR Code',
    navTranslate: 'Tradutor de idiomas',
    navCommunity: 'Alertas da comunidade',
    heroTitle: 'Verifique links, mensagens e códigos QR suspeitos antes de agir',
    heroSubtitle:
      'O CYBERKAVACH combina IA explicável, inspeção baseada em regras e ocultação automática de dados pessoais para fornecer alertas claros no seu idioma.',
    primaryCta: 'Inspecionar mensagem',
    secondaryCta: 'Verificar QR Code',
    analyzeBtn: 'Analisar risco',
    scanningLabel: 'Verificando sinais de ameaça…',
    translateSubtitle:
      'Traduza SMS, mensagens de WhatsApp, e-mails ou avisos de segurança em 115 idiomas regionais e globais com proteção automática de dados pessoais.',
    translateBtn: 'Traduzir',
    translatingLabel: 'Traduzindo…',
    toolsHeading: 'Ferramentas de inspeção preventiva',
    toolsSubheading: 'Escolha um canal para verificar ou traduzir antes de tomar qualquer ação',
    recentHistoryHeading: 'Histórico recente de verificações',
    recentHistorySubtitle:
      'Apenas resumos protegidos são mantidos. Nunca armazena códigos OTP ou números de cartão.',
    exportReportBtn: 'Exportar relatório (.txt)',
    languageLabel: 'Idioma',
    localOnlyLabel: 'Modo somente local',
    darkThemeLabel: 'Tema escuro',
    privacyToggleLabel: 'Ocultar dados pessoais (OTP, telefone, cartão) antes da análise de IA',
    privacyBadgeText: 'Privacidade em primeiro lugar: números pessoais são ocultados automaticamente.',
    riskScoreLabel: 'Pontuação de risco',
    explainableHeading: 'Por que isso foi sinalizado',
    actionsHeading: 'O que você deve fazer agora',
    structuralHeading: 'Verificações técnicas e por regras',
    signInBtn: 'Entrar com Google',
    signOutBtn: 'Sair',
    largeTextLabel: 'Texto maior',
    reportScamCta: 'Denunciar golpe suspeito',
    riskLabels: {
      Critical: 'Risco crítico — Não prossiga',
      High: 'Risco alto — Provável fraude',
      Medium: 'Risco médio — Verifique com cuidado',
      Low: 'Risco baixo — Cautela leve',
      Safe: 'Seguro — Nenhuma ameaça detectada',
    },
  },
  ar: {
    tagline: 'اكتشف. احمِ نفسك. ابقَ آمناً.',
    navOverview: 'نظرة عامة',
    navMessage: 'فحص الرسائل',
    navUrl: 'روابط التصيد',
    navQr: 'أمان رمز QR',
    navTranslate: 'ترجمة اللغات',
    navCommunity: 'تنبيهات المجتمع',
    heroTitle: 'تحقق من الروابط والرسائل ورموز QR المشبوهة قبل اتخاذ أي إجراء',
    heroSubtitle:
      'يجمع CYBERKAVACH بين الذكاء الاصطناعي التفسيري والفحص القائم على القواعد وإخفاء البيانات الشخصية تلقائياً لتقديم تحذيرات واضحة بلغتك.',
    primaryCta: 'فحص رسالة',
    secondaryCta: 'فحص رمز QR',
    analyzeBtn: 'تحليل المخاطر',
    scanningLabel: 'جارٍ فحص مؤشرات التهديد…',
    translateSubtitle:
      'ترجم رسائل SMS أو واتساب أو البريد الإلكتروني أو التنبيهات الأمنية عبر 115 لغة إقليمية وعالمية مع إخفاء تلقائي للبيانات الشخصية.',
    translateBtn: 'ترجمة',
    translatingLabel: 'جارٍ الترجمة…',
    toolsHeading: 'أدوات الفحص الاستباقي',
    toolsSubheading: 'اختر قناة للتحقق أو الترجمة قبل اتخاذ أي إجراء',
    recentHistoryHeading: 'سجل الفحص الأخير',
    recentHistorySubtitle:
      'يتم حفظ الملخصات المحمية بالخصوصية فقط ولا يتم حفظ رموز OTP أو أرقام البطاقات أبداً.',
    exportReportBtn: 'تصدير التقرير (.txt)',
    languageLabel: 'اللغة',
    localOnlyLabel: 'الوضع المحلي فقط',
    darkThemeLabel: 'الوضع الداكن',
    privacyToggleLabel: 'إخفاء البيانات الشخصية (OTP، الهاتف، البطاقة) قبل تحليل الذكاء الاصطناعي',
    privacyBadgeText: 'حماية الخصوصية أولاً: يتم إخفاء الأرقام الشخصية تلقائياً.',
    riskScoreLabel: 'مؤشر المخاطر السيبرانية',
    explainableHeading: 'سبب تمييز هذا المحتوى',
    actionsHeading: 'ما الذي يجب فعله الآن',
    structuralHeading: 'الفحوصات التقنية والقواعد الأمنية',
    signInBtn: 'تسجيل الدخول باستخدام Google',
    signOutBtn: 'تسجيل الخروج',
    largeTextLabel: 'نص أكبر',
    reportScamCta: 'الإبلاغ عن احتيال مشتبه به',
    riskLabels: {
      Critical: 'خطر حرج — لا تتابع',
      High: 'خطر مرتفع — احتيال محتمل',
      Medium: 'خطر متوسط — تحقق بعناية',
      Low: 'خطر منخفض — حذر بسيط',
      Safe: 'آمن — لم يتم اكتشاف تهديد',
    },
  },
  ja: {
    tagline: '見抜く。守る。安心を保つ。',
    navOverview: '概要',
    navMessage: '詐欺メッセージ検査',
    navUrl: 'フィッシングURL検査',
    navQr: 'QRコード安全検査',
    navTranslate: '多言語翻訳',
    navCommunity: 'コミュニティ警戒',
    heroTitle: '操作する前に、不審なリンク・メッセージ・QRコードを安全に確認',
    heroSubtitle:
      'CYBERKAVACHは説明可能なAI、ルールベース検査、個人情報の自動マスク処理により、分かりやすい安全警告を日本語でお届けします。',
    primaryCta: 'メッセージを検査',
    secondaryCta: 'QRコードを検査',
    analyzeBtn: 'リスクを分析',
    scanningLabel: '脅威シグナルを検査中…',
    translateSubtitle:
      '個人情報を自動でマスクしながら、不審なSMS・メッセージ・警告文を115の地域言語および世界言語に翻訳します。',
    translateBtn: '翻訳する',
    translatingLabel: '翻訳中…',
    toolsHeading: '予防検査ツール',
    toolsSubheading: '行動する前に確認または翻訳したい項目を選択してください',
    recentHistoryHeading: '最近の検査履歴',
    recentHistorySubtitle:
      'プライバシー保護済みの要約のみ保存されます。OTPやカード番号は保存されません。',
    exportReportBtn: 'レポート出力 (.txt)',
    languageLabel: '言語',
    localOnlyLabel: 'ローカル専用モード',
    darkThemeLabel: 'ダークテーマ',
    privacyToggleLabel: 'AI分析前に個人情報（OTP・電話番号・カード番号）を自動でマスクする',
    privacyBadgeText: 'プライバシー優先保護：個人番号は自動的にマスクされます。',
    riskScoreLabel: 'サイバーリスクスコア',
    explainableHeading: '警告された理由',
    actionsHeading: '次に取るべき行動',
    structuralHeading: '技術・ルールベース検査',
    signInBtn: 'Googleでログイン',
    signOutBtn: 'ログアウト',
    largeTextLabel: '文字を大きくする',
    reportScamCta: '不審な詐欺を通報',
    riskLabels: {
      Critical: '重大なリスク — 進まないでください',
      High: '高リスク — 詐欺の可能性が高い',
      Medium: '中リスク — 慎重に確認してください',
      Low: '低リスク — 軽い注意が必要',
      Safe: '安全 — 脅威は検出されませんでした',
    },
  },
  ...REGIONAL_UI_TRANSLATIONS,
  ...WORLD_UI_TRANSLATIONS,
};

export const SAMPLE_MESSAGES = [
  {
    id: 'kyc-freeze',
    label: 'Fake Bank KYC Freeze SMS',
    channel: 'SMS',
    content:
      'URGENT: Dear SBI Customer, your YONO banking account will be blocked today within 24 hours because your PAN KYC is expired. Update immediately at http://sbi-kyc-verify-update.xyz/login or call +91 9820112233 with your OTP 482910.',
  },
  {
    id: 'electricity-disconnect',
    label: 'Electricity Bill Disconnection Scam',
    channel: 'WhatsApp',
    content:
      'Final Notice: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill was not updated. Immediately install QuickSupport app and contact Electricity Officer at +91 9123456780.',
  },
  {
    id: 'job-lure',
    label: 'Part-Time Task Job Lure',
    channel: 'WhatsApp',
    content:
      'Congratulations! You are selected for work from home part-time job. Earn daily Rs. 5000 to Rs. 8000 just by liking videos. Claim joining bonus now: https://bit.ly/daily-bonus-claim99',
  },
  {
    id: 'quick-demo-otp',
    label: 'OTP & HTTP Link Demo',
    channel: 'SMS',
    content: 'Urgent! Verify your account and share your OTP at http://example.invalid',
  },
  {
    id: 'legit-alert',
    label: 'Legitimate Bank Transaction Alert',
    channel: 'SMS',
    content:
      'Your A/c XX4821 is debited by INR 420.00 on 11-Dec-26 at Sharma Grocery via UPI. If not done by you, report immediately via official portal https://www.sbi.co.in or call 1800-11-2211.',
  },
];

export const SAMPLE_URLS = [
  {
    id: 'phish-sbi',
    label: 'Fake SBI KYC Portal',
    url: 'http://sbi-kyc-verify-update.xyz/netbanking/login?session=892',
  },
  {
    id: 'phish-ip',
    label: 'Direct IP Banking Login',
    url: 'http://185.220.101.4/hdfc-secure-unlock/verify',
  },
  {
    id: 'phish-shortener',
    label: 'Shortened Prize Claim Link',
    url: 'https://bit.ly/claim-cashback-reward-2026',
  },
  {
    id: 'safe-gov',
    label: 'Official Income Tax Portal',
    url: 'https://www.incometax.gov.in/iec/foportal/',
  },
];

export const SAMPLE_QR_PAYLOADS = [
  {
    id: 'qr-upi-refund-scam',
    label: 'Fraudulent "UPI Refund" QR',
    caption: 'Scammer asks you to scan this to "receive" ₹4,999 cashback',
    payload:
      'upi://pay?pa=cashback.refund99@okaxis&pn=Official%20Cashback%20Refund&am=4999&cu=INR&tn=Scan%20to%20receive%20refund',
  },
  {
    id: 'qr-phish-kyc',
    label: 'Malicious KYC Link QR',
    caption: 'Sticker pasted over a public notice board claiming KYC renewal',
    payload: 'http://paytm-kyc-renewal-help.top/verify-wallet',
  },
  {
    id: 'qr-safe-merchant',
    label: 'Verified Merchant Counter QR',
    caption: 'Standard registered cafe payment QR with Merchant Code',
    payload: 'upi://pay?pa=sharmacoffee@icici&pn=Sharma%20Coffee%20House&cu=INR&mc=5814&mode=02',
  },
];

export const SEEDED_COMMUNITY_REPORTS: CommunityScamReport[] = [
  {
    id: 'seed-report-01',
    title: 'Fake SBI YONO PAN KYC Suspension Link',
    category: 'Phishing URL',
    indicator: 'http://sbi-kyc-verify-update.xyz/login',
    description:
      'SMS claims banking access will be suspended in 24 hours unless PAN and OTP are submitted on a lookalike .xyz portal.',
    riskLevel: 'Critical',
    status: 'verified_threat',
    visibility: 'public',
    reporterId: 'cyberkavach-intel',
    reporterAlias: 'CYBERKAVACH Threat Desk',
    confirmCount: 42,
    createdAt: '2026-12-10T14:20:00.000Z',
    isSeeded: true,
  },
  {
    id: 'seed-report-02',
    title: 'OLX / Marketplace "Scan QR to Receive Payment" UPI Trap',
    category: 'QR / UPI Fraud',
    indicator: 'upi://pay?pa=army.buyer.refund@okicici&am=15000',
    description:
      'Fraudulent buyer sends a QR code claiming scanning it will credit ₹15,000 into the seller’s account, but the QR actually initiates a debit.',
    riskLevel: 'Critical',
    status: 'verified_threat',
    visibility: 'public',
    reporterId: 'cyberkavach-intel',
    reporterAlias: 'CYBERKAVACH Threat Desk',
    confirmCount: 68,
    createdAt: '2026-12-09T09:15:00.000Z',
    isSeeded: true,
  },
  {
    id: 'seed-report-03',
    title: 'Electricity Disconnection Nighttime SMS + QuickSupport App',
    category: 'Scam SMS / Email',
    indicator: 'SMS threatening power cut at 9:30 PM requesting remote screen share',
    description:
      'Targets elderly residents with urgent disconnection threats, instructing them to install remote screen-sharing software to pay ₹10 verification fee.',
    riskLevel: 'High',
    status: 'verified_threat',
    visibility: 'public',
    reporterId: 'cyberkavach-intel',
    reporterAlias: 'CYBERKAVACH Threat Desk',
    confirmCount: 31,
    createdAt: '2026-12-08T17:45:00.000Z',
    isSeeded: true,
  },
  {
    id: 'seed-report-04',
    title: 'Fake Courier Customs Seizure & "Digital Arrest" Call',
    category: 'Impersonation Call',
    indicator: 'Automated call claiming illegal parcel intercepted at airport customs',
    description:
      'Callers impersonate law enforcement over video call and demand immediate fund transfers to a "safe verification account".',
    riskLevel: 'Critical',
    status: 'verified_threat',
    visibility: 'public',
    reporterId: 'cyberkavach-intel',
    reporterAlias: 'CYBERKAVACH Threat Desk',
    confirmCount: 54,
    createdAt: '2026-12-07T11:10:00.000Z',
    isSeeded: true,
  },
];
