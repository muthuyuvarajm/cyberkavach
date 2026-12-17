import type { AiRedFlag, AnalysisReport } from '../types/cyberkavach.ts';

export type UiLanguageCode =
  // India & South Asia (15)
  | 'en'
  | 'ta'
  | 'hi'
  | 'bn'
  | 'te'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'ne'
  | 'si'
  // Europe (20)
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'it'
  | 'nl'
  | 'ru'
  | 'uk'
  | 'pl'
  | 'cs'
  | 'ro'
  | 'el'
  | 'sv'
  | 'no'
  | 'da'
  | 'fi'
  | 'hu'
  | 'bg'
  | 'sr'
  | 'hr'
  // Middle East (4)
  | 'tr'
  | 'ar'
  | 'he'
  | 'fa'
  // East Asia (5)
  | 'zh'
  | 'zh-TW'
  | 'ja'
  | 'ko'
  | 'mn'
  // Southeast Asia (7)
  | 'th'
  | 'vi'
  | 'id'
  | 'ms'
  | 'tl'
  | 'my'
  | 'km'
  // Africa (6)
  | 'sw'
  | 'am'
  | 'ha'
  | 'yo'
  | 'zu'
  | 'af';

export const UI_LANGUAGE_CODES: readonly UiLanguageCode[] = [
  // India & South Asia (15)
  'en',
  'ta',
  'hi',
  'bn',
  'te',
  'mr',
  'gu',
  'kn',
  'ml',
  'pa',
  'or',
  'as',
  'ur',
  'ne',
  'si',
  // Europe (20)
  'es',
  'fr',
  'de',
  'pt',
  'it',
  'nl',
  'ru',
  'uk',
  'pl',
  'cs',
  'ro',
  'el',
  'sv',
  'no',
  'da',
  'fi',
  'hu',
  'bg',
  'sr',
  'hr',
  // Middle East (4)
  'tr',
  'ar',
  'he',
  'fa',
  // East Asia (5)
  'zh',
  'zh-TW',
  'ja',
  'ko',
  'mn',
  // Southeast Asia (7)
  'th',
  'vi',
  'id',
  'ms',
  'tl',
  'my',
  'km',
  // Africa (6)
  'sw',
  'am',
  'ha',
  'yo',
  'zu',
  'af',
] as const;

const UI_LANGUAGE_SET = new Set<string>(UI_LANGUAGE_CODES);

export function isSupportedUiLanguage(code: string): code is UiLanguageCode {
  return UI_LANGUAGE_SET.has(code);
}

export function detectBrowserUiLanguage(candidates?: readonly string[]): UiLanguageCode {
  const rawList: string[] = [];
  if (Array.isArray(candidates) && candidates.length > 0) {
    rawList.push(...candidates);
  } else if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) {
      rawList.push(...navigator.languages);
    }
    if (typeof navigator.language === 'string') {
      rawList.push(navigator.language);
    }
  }

  for (const tag of rawList) {
    if (typeof tag !== 'string' || !tag.trim()) continue;
    const normalized = tag.trim();
    const lower = normalized.toLowerCase();
    if (lower === 'zh-tw' || lower === 'zh-hant' || lower.startsWith('zh-hant-')) {
      return 'zh-TW';
    }
    if (lower === 'fil' || lower.startsWith('fil-')) {
      return 'tl';
    }
    if (lower === 'nb' || lower === 'nn' || lower.startsWith('nb-') || lower.startsWith('nn-')) {
      return 'no';
    }
    if (lower === 'iw' || lower.startsWith('iw-')) {
      return 'he';
    }
    if (isSupportedUiLanguage(normalized)) {
      return normalized;
    }
    const base = lower.split(/[-_]/)[0] ?? '';
    if (isSupportedUiLanguage(base)) {
      return base;
    }
  }

  return 'en';
}

export type TranslationLanguageCode =
  | UiLanguageCode
  // Additional Indian Scheduled & South Asian (21)
  | 'mai'
  | 'sat'
  | 'ks'
  | 'kok'
  | 'sd'
  | 'doi'
  | 'mni'
  | 'brx'
  | 'sa'
  | 'bho'
  | 'raj'
  | 'hne'
  | 'bgc'
  | 'tcy'
  | 'lus'
  | 'awa'
  | 'mag'
  | 'mwr'
  | 'kha'
  | 'ps'
  | 'dz'
  | 'dv'
  // Additional East & Southeast Asia (5)
  | 'yue'
  | 'lo'
  | 'jv'
  | 'su'
  | 'ceb'
  // Additional Europe (9)
  | 'sk'
  | 'sl'
  | 'lt'
  | 'lv'
  | 'et'
  | 'sq'
  | 'ca'
  | 'eu'
  | 'ga'
  // Additional Middle East, North Africa & Central Asia (8)
  | 'ku'
  | 'ckb'
  | 'az'
  | 'ka'
  | 'hy'
  | 'kk'
  | 'uz'
  | 'ky'
  // Additional Sub-Saharan Africa (6)
  | 'ig'
  | 'xh'
  | 'so'
  | 'om'
  | 'rw'
  | 'mg'
  // Americas & Oceania (8)
  | 'ht'
  | 'qu'
  | 'gn'
  | 'mi'
  | 'sm'
  | 'haw'
  | 'fj'
  | 'to';

export type TranslationLanguageGroup =
  | 'indian_official'
  | 'south_asia_regional'
  | 'east_se_asia'
  | 'europe'
  | 'mena_central_asia'
  | 'africa'
  | 'americas_oceania';

export interface TranslationLanguageOption {
  code: TranslationLanguageCode;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  group: TranslationLanguageGroup;
}

export const TRANSLATION_LANGUAGES: TranslationLanguageOption[] = [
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

  // 2. South Asia & Indian Regional (15)
  { code: 'bho', label: 'Bhojpuri', nativeLabel: 'भोजपुरी', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'raj', label: 'Rajasthani', nativeLabel: 'राजस्थानी', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'hne', label: 'Chhattisgarhi', nativeLabel: 'छत्तीसगढ़ी', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'bgc', label: 'Haryanvi', nativeLabel: 'हरियाणवी', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'awa', label: 'Awadhi', nativeLabel: 'अवधी', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'mag', label: 'Magahi', nativeLabel: 'मगही', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'mwr', label: 'Marwari', nativeLabel: 'मारवाड़ी', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'tcy', label: 'Tulu', nativeLabel: 'ತುಳು', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'lus', label: 'Mizo', nativeLabel: 'Mizo ṭawng', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'kha', label: 'Khasi', nativeLabel: 'Khasi', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'si', label: 'Sinhala', nativeLabel: 'සිංහල', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'ps', label: 'Pashto', nativeLabel: 'پښتو', dir: 'rtl', group: 'south_asia_regional' },
  { code: 'my', label: 'Burmese', nativeLabel: 'မြန်မာ', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'dz', label: 'Dzongkha', nativeLabel: 'རྫོང་ཁ', dir: 'ltr', group: 'south_asia_regional' },
  { code: 'dv', label: 'Dhivehi (Maldivian)', nativeLabel: 'ދިވެހި', dir: 'rtl', group: 'south_asia_regional' },

  // 3. East & Southeast Asia (16)
  { code: 'zh', label: 'Chinese (Simplified)', nativeLabel: '简体中文', dir: 'ltr', group: 'east_se_asia' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', nativeLabel: '繁體中文', dir: 'ltr', group: 'east_se_asia' },
  { code: 'yue', label: 'Cantonese', nativeLabel: '粵語', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', dir: 'ltr', group: 'east_se_asia' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ms', label: 'Malay', nativeLabel: 'Bahasa Melayu', dir: 'ltr', group: 'east_se_asia' },
  { code: 'tl', label: 'Filipino (Tagalog)', nativeLabel: 'Filipino', dir: 'ltr', group: 'east_se_asia' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt', dir: 'ltr', group: 'east_se_asia' },
  { code: 'th', label: 'Thai', nativeLabel: 'ไทย', dir: 'ltr', group: 'east_se_asia' },
  { code: 'km', label: 'Khmer (Cambodian)', nativeLabel: 'ភាសាខ្មែរ', dir: 'ltr', group: 'east_se_asia' },
  { code: 'lo', label: 'Lao', nativeLabel: 'ພາສາລາວ', dir: 'ltr', group: 'east_se_asia' },
  { code: 'jv', label: 'Javanese', nativeLabel: 'Basa Jawa', dir: 'ltr', group: 'east_se_asia' },
  { code: 'su', label: 'Sundanese', nativeLabel: 'Basa Sunda', dir: 'ltr', group: 'east_se_asia' },
  { code: 'ceb', label: 'Cebuano', nativeLabel: 'Cebuano', dir: 'ltr', group: 'east_se_asia' },
  { code: 'mn', label: 'Mongolian', nativeLabel: 'Монгол', dir: 'ltr', group: 'east_se_asia' },

  // 4. Europe (29)
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', dir: 'ltr', group: 'europe' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr', group: 'europe' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', dir: 'ltr', group: 'europe' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano', dir: 'ltr', group: 'europe' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', dir: 'ltr', group: 'europe' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', dir: 'ltr', group: 'europe' },
  { code: 'nl', label: 'Dutch', nativeLabel: 'Nederlands', dir: 'ltr', group: 'europe' },
  { code: 'pl', label: 'Polish', nativeLabel: 'Polski', dir: 'ltr', group: 'europe' },
  { code: 'uk', label: 'Ukrainian', nativeLabel: 'Українська', dir: 'ltr', group: 'europe' },
  { code: 'el', label: 'Greek', nativeLabel: 'Ελληνικά', dir: 'ltr', group: 'europe' },
  { code: 'sv', label: 'Swedish', nativeLabel: 'Svenska', dir: 'ltr', group: 'europe' },
  { code: 'ro', label: 'Romanian', nativeLabel: 'Română', dir: 'ltr', group: 'europe' },
  { code: 'cs', label: 'Czech', nativeLabel: 'Čeština', dir: 'ltr', group: 'europe' },
  { code: 'hu', label: 'Hungarian', nativeLabel: 'Magyar', dir: 'ltr', group: 'europe' },
  { code: 'fi', label: 'Finnish', nativeLabel: 'Suomi', dir: 'ltr', group: 'europe' },
  { code: 'da', label: 'Danish', nativeLabel: 'Dansk', dir: 'ltr', group: 'europe' },
  { code: 'no', label: 'Norwegian', nativeLabel: 'Norsk', dir: 'ltr', group: 'europe' },
  { code: 'bg', label: 'Bulgarian', nativeLabel: 'Български', dir: 'ltr', group: 'europe' },
  { code: 'hr', label: 'Croatian', nativeLabel: 'Hrvatski', dir: 'ltr', group: 'europe' },
  { code: 'sr', label: 'Serbian', nativeLabel: 'Српски', dir: 'ltr', group: 'europe' },
  { code: 'sk', label: 'Slovak', nativeLabel: 'Slovenčina', dir: 'ltr', group: 'europe' },
  { code: 'sl', label: 'Slovenian', nativeLabel: 'Slovenščina', dir: 'ltr', group: 'europe' },
  { code: 'lt', label: 'Lithuanian', nativeLabel: 'Lietuvių', dir: 'ltr', group: 'europe' },
  { code: 'lv', label: 'Latvian', nativeLabel: 'Latviešu', dir: 'ltr', group: 'europe' },
  { code: 'et', label: 'Estonian', nativeLabel: 'Eesti', dir: 'ltr', group: 'europe' },
  { code: 'sq', label: 'Albanian', nativeLabel: 'Shqip', dir: 'ltr', group: 'europe' },
  { code: 'ca', label: 'Catalan', nativeLabel: 'Català', dir: 'ltr', group: 'europe' },
  { code: 'eu', label: 'Basque', nativeLabel: 'Euskara', dir: 'ltr', group: 'europe' },
  { code: 'ga', label: 'Irish', nativeLabel: 'Gaeilge', dir: 'ltr', group: 'europe' },

  // 5. Middle East, North Africa & Central Asia (12)
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'fa', label: 'Persian (Farsi)', nativeLabel: 'فارسی', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'he', label: 'Hebrew', nativeLabel: 'עברית', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'ku', label: 'Kurdish (Kurmanji)', nativeLabel: 'Kurdî', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'ckb', label: 'Kurdish (Sorani)', nativeLabel: 'کوردی', dir: 'rtl', group: 'mena_central_asia' },
  { code: 'az', label: 'Azerbaijani', nativeLabel: 'Azərbaycan', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'ka', label: 'Georgian', nativeLabel: 'ქართული', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'hy', label: 'Armenian', nativeLabel: 'Հայերեն', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'kk', label: 'Kazakh', nativeLabel: 'Қазақша', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'uz', label: 'Uzbek', nativeLabel: 'Oʻzbekcha', dir: 'ltr', group: 'mena_central_asia' },
  { code: 'ky', label: 'Kyrgyz', nativeLabel: 'Кыргызча', dir: 'ltr', group: 'mena_central_asia' },

  // 6. Sub-Saharan Africa (12)
  { code: 'sw', label: 'Swahili', nativeLabel: 'Kiswahili', dir: 'ltr', group: 'africa' },
  { code: 'am', label: 'Amharic', nativeLabel: 'አማርኛ', dir: 'ltr', group: 'africa' },
  { code: 'yo', label: 'Yoruba', nativeLabel: 'Yorùbá', dir: 'ltr', group: 'africa' },
  { code: 'ha', label: 'Hausa', nativeLabel: 'Hausa', dir: 'ltr', group: 'africa' },
  { code: 'ig', label: 'Igbo', nativeLabel: 'Asụsụ Igbo', dir: 'ltr', group: 'africa' },
  { code: 'zu', label: 'Zulu', nativeLabel: 'isiZulu', dir: 'ltr', group: 'africa' },
  { code: 'xh', label: 'Xhosa', nativeLabel: 'isiXhosa', dir: 'ltr', group: 'africa' },
  { code: 'af', label: 'Afrikaans', nativeLabel: 'Afrikaans', dir: 'ltr', group: 'africa' },
  { code: 'so', label: 'Somali', nativeLabel: 'Soomaali', dir: 'ltr', group: 'africa' },
  { code: 'om', label: 'Oromo', nativeLabel: 'Afaan Oromoo', dir: 'ltr', group: 'africa' },
  { code: 'rw', label: 'Kinyarwanda', nativeLabel: 'Ikinyarwanda', dir: 'ltr', group: 'africa' },
  { code: 'mg', label: 'Malagasy', nativeLabel: 'Malagasy', dir: 'ltr', group: 'africa' },

  // 7. Americas & Oceania Regional (8)
  { code: 'ht', label: 'Haitian Creole', nativeLabel: 'Kreyòl ayisyen', dir: 'ltr', group: 'americas_oceania' },
  { code: 'qu', label: 'Quechua', nativeLabel: 'Runa Simi', dir: 'ltr', group: 'americas_oceania' },
  { code: 'gn', label: 'Guarani', nativeLabel: 'Avañeʼẽ', dir: 'ltr', group: 'americas_oceania' },
  { code: 'mi', label: 'Māori', nativeLabel: 'Te Reo Māori', dir: 'ltr', group: 'americas_oceania' },
  { code: 'sm', label: 'Samoan', nativeLabel: 'Gagana Samoa', dir: 'ltr', group: 'americas_oceania' },
  { code: 'haw', label: 'Hawaiian', nativeLabel: 'ʻŌlelo Hawaiʻi', dir: 'ltr', group: 'americas_oceania' },
  { code: 'fj', label: 'Fijian', nativeLabel: 'Na Vosa Vakaviti', dir: 'ltr', group: 'americas_oceania' },
  { code: 'to', label: 'Tongan', nativeLabel: 'Lea faka-Tonga', dir: 'ltr', group: 'americas_oceania' },
];

export const INDIAN_OFFICIAL_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'indian_official'
);

export const REGIONAL_SOUTH_ASIAN_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'south_asia_regional'
);

export const EAST_SE_ASIA_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'east_se_asia'
);

export const EUROPE_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'europe'
);

export const MENA_CENTRAL_ASIA_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'mena_central_asia'
);

export const AFRICA_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'africa'
);

export const AMERICAS_OCEANIA_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'americas_oceania'
);

export const INDIAN_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'indian_official' || lang.group === 'south_asia_regional'
);

export const GLOBAL_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group !== 'indian_official' && lang.group !== 'south_asia_regional'
);

export const TRANSLATION_REGION_GROUPS: Array<{
  id: TranslationLanguageGroup;
  label: string;
  languages: TranslationLanguageOption[];
}> = [
  {
    id: 'indian_official',
    label: 'India — Official (22 + English)',
    languages: INDIAN_OFFICIAL_TRANSLATION_LANGUAGES,
  },
  {
    id: 'south_asia_regional',
    label: 'South Asia & Indian Regional',
    languages: REGIONAL_SOUTH_ASIAN_TRANSLATION_LANGUAGES,
  },
  {
    id: 'east_se_asia',
    label: 'East & Southeast Asia',
    languages: EAST_SE_ASIA_TRANSLATION_LANGUAGES,
  },
  {
    id: 'europe',
    label: 'Europe',
    languages: EUROPE_TRANSLATION_LANGUAGES,
  },
  {
    id: 'mena_central_asia',
    label: 'Middle East, North Africa & Central Asia',
    languages: MENA_CENTRAL_ASIA_TRANSLATION_LANGUAGES,
  },
  {
    id: 'africa',
    label: 'Sub-Saharan Africa',
    languages: AFRICA_TRANSLATION_LANGUAGES,
  },
  {
    id: 'americas_oceania',
    label: 'Americas & Oceania Regional',
    languages: AMERICAS_OCEANIA_TRANSLATION_LANGUAGES,
  },
];

export interface TranslatedReportPayload {
  scamType: string;
  verdictHeadline: string;
  summary: string;
  redFlags: AiRedFlag[];
  recommendedActions: string[];
  heuristicSignals?: Array<{
    id?: string;
    title?: string;
    detail?: string;
  }>;
}

const TRANSLATION_LANGUAGE_MAP = new Map<string, TranslationLanguageOption>(
  TRANSLATION_LANGUAGES.map((item) => [item.code, item])
);

export function isSupportedTranslationLanguage(code: string): code is TranslationLanguageCode {
  return TRANSLATION_LANGUAGE_MAP.has(code);
}

export function getTranslationLanguageOption(code: string): TranslationLanguageOption {
  return TRANSLATION_LANGUAGE_MAP.get(code) ?? TRANSLATION_LANGUAGES[0];
}

export function getLanguagePromptName(code: string): string {
  const opt = getTranslationLanguageOption(code);
  return opt.code === 'en' ? 'English' : `${opt.label} (${opt.nativeLabel})`;
}

export function validateTranslationText(input: unknown): {
  valid: boolean;
  normalizedText: string;
  error?: string;
} {
  if (typeof input !== 'string') {
    return {
      valid: false,
      normalizedText: '',
      error: 'Please enter text to translate.',
    };
  }
  const trimmed = input.trim();
  if (trimmed.length < 2) {
    return {
      valid: false,
      normalizedText: trimmed,
      error: 'Please enter at least 2 characters to translate.',
    };
  }
  if (trimmed.length > 4000) {
    return {
      valid: false,
      normalizedText: trimmed.slice(0, 4000),
      error: 'Text must be 4,000 characters or fewer.',
    };
  }
  return { valid: true, normalizedText: trimmed };
}

export function mergeTranslatedReportFields(
  original: AnalysisReport,
  translated: TranslatedReportPayload
): AnalysisReport {
  const safeRedFlags: AiRedFlag[] =
    Array.isArray(translated.redFlags) && translated.redFlags.length > 0
      ? translated.redFlags.map((flag, idx) => ({
          title:
            typeof flag.title === 'string' && flag.title.trim()
              ? flag.title.trim()
              : original.redFlags[idx]?.title ?? 'Signal',
          explanation:
            typeof flag.explanation === 'string' && flag.explanation.trim()
              ? flag.explanation.trim()
              : original.redFlags[idx]?.explanation ?? '',
          severity: original.redFlags[idx]?.severity ?? flag.severity ?? 'medium',
        }))
      : original.redFlags;

  const safeActions =
    Array.isArray(translated.recommendedActions) && translated.recommendedActions.length > 0
      ? translated.recommendedActions.filter(
          (step) => typeof step === 'string' && step.trim().length > 0
        )
      : original.recommendedActions;

  const translatedSignalById = new Map<string, { title?: string; detail?: string }>();
  if (Array.isArray(translated.heuristicSignals)) {
    translated.heuristicSignals.forEach((sig, idx) => {
      if (!sig || typeof sig !== 'object') return;
      const key = typeof sig.id === 'string' && sig.id.trim() ? sig.id.trim() : `__idx_${idx}`;
      translatedSignalById.set(key, sig);
    });
  }

  const safeHeuristicSignals = original.heuristicSignals.map((origSig, idx) => {
    const match =
      translatedSignalById.get(origSig.id) ?? translatedSignalById.get(`__idx_${idx}`);
    if (!match) return origSig;
    return {
      ...origSig,
      title: typeof match.title === 'string' && match.title.trim() ? match.title.trim() : origSig.title,
      detail:
        typeof match.detail === 'string' && match.detail.trim() ? match.detail.trim() : origSig.detail,
    };
  });

  return {
    ...original,
    scamType: translated.scamType?.trim() || original.scamType,
    verdictHeadline: translated.verdictHeadline?.trim() || original.verdictHeadline,
    summary: translated.summary?.trim() || original.summary,
    redFlags: safeRedFlags,
    recommendedActions: safeActions,
    heuristicSignals: safeHeuristicSignals,
  };
}
