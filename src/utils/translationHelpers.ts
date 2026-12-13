import type { AiRedFlag, AnalysisReport } from '../types/cyberkavach';

export type TranslationLanguageCode =
  | 'en'
  | 'hi'
  | 'ta'
  | 'te'
  | 'bn'
  | 'mr'
  | 'kn'
  | 'ml'
  | 'gu'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'ne'
  | 'si'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'ar'
  | 'fa'
  | 'tr'
  | 'id'
  | 'vi'
  | 'th'
  | 'nl'
  | 'sw';

export type TranslationLanguageGroup = 'indian' | 'global';

export interface TranslationLanguageOption {
  code: TranslationLanguageCode;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  group: TranslationLanguageGroup;
}

export const TRANSLATION_LANGUAGES: TranslationLanguageOption[] = [
  // Indian & South Asian Languages
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr', group: 'indian' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', dir: 'ltr', group: 'indian' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', dir: 'ltr', group: 'indian' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', dir: 'ltr', group: 'indian' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', dir: 'ltr', group: 'indian' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', dir: 'ltr', group: 'indian' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', dir: 'ltr', group: 'indian' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', dir: 'ltr', group: 'indian' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', dir: 'ltr', group: 'indian' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', dir: 'ltr', group: 'indian' },
  { code: 'or', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', dir: 'ltr', group: 'indian' },
  { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া', dir: 'ltr', group: 'indian' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', dir: 'rtl', group: 'indian' },
  { code: 'ne', label: 'Nepali', nativeLabel: 'नेपाली', dir: 'ltr', group: 'indian' },
  { code: 'si', label: 'Sinhala', nativeLabel: 'සිංහල', dir: 'ltr', group: 'indian' },

  // Global Languages
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', dir: 'ltr', group: 'global' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr', group: 'global' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', dir: 'ltr', group: 'global' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano', dir: 'ltr', group: 'global' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', dir: 'ltr', group: 'global' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', dir: 'ltr', group: 'global' },
  { code: 'zh', label: 'Chinese (Simplified)', nativeLabel: '简体中文', dir: 'ltr', group: 'global' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', dir: 'ltr', group: 'global' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', dir: 'ltr', group: 'global' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', group: 'global' },
  { code: 'fa', label: 'Persian', nativeLabel: 'فارسی', dir: 'rtl', group: 'global' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe', dir: 'ltr', group: 'global' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', dir: 'ltr', group: 'global' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt', dir: 'ltr', group: 'global' },
  { code: 'th', label: 'Thai', nativeLabel: 'ไทย', dir: 'ltr', group: 'global' },
  { code: 'nl', label: 'Dutch', nativeLabel: 'Nederlands', dir: 'ltr', group: 'global' },
  { code: 'sw', label: 'Swahili', nativeLabel: 'Kiswahili', dir: 'ltr', group: 'global' },
];

export const INDIAN_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'indian'
);

export const GLOBAL_TRANSLATION_LANGUAGES = TRANSLATION_LANGUAGES.filter(
  (lang) => lang.group === 'global'
);

export interface TranslatedReportPayload {
  scamType: string;
  verdictHeadline: string;
  summary: string;
  redFlags: AiRedFlag[];
  recommendedActions: string[];
}

export function isSupportedTranslationLanguage(code: string): code is TranslationLanguageCode {
  return TRANSLATION_LANGUAGES.some((item) => item.code === code);
}

export function getTranslationLanguageOption(code: string): TranslationLanguageOption {
  return (
    TRANSLATION_LANGUAGES.find((item) => item.code === code) ?? TRANSLATION_LANGUAGES[0]
  );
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

  return {
    ...original,
    scamType: translated.scamType?.trim() || original.scamType,
    verdictHeadline: translated.verdictHeadline?.trim() || original.verdictHeadline,
    summary: translated.summary?.trim() || original.summary,
    redFlags: safeRedFlags,
    recommendedActions: safeActions,
  };
}
