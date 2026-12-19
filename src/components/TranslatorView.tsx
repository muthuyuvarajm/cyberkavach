import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  ClipboardPaste,
  Copy,
  Languages,
  Loader2,
  Lock,
  RotateCcw,
  ShieldAlert,
  Trash2,
  WifiOff,
} from 'lucide-react';
import type {
  SupportedLanguage,
  TextTranslationResult,
  TranslationHistoryItem,
} from '../types/cyberkavach';
import type { UiCopy } from '../data/translations';
import { getUiText, localizeServiceMessage, type ExtendedUiBundle } from '../data/uiBundle';
import { redactSensitiveInfo } from '../utils/privacy';
import {
  getTranslationLanguageOption,
  TRANSLATION_REGION_GROUPS,
  validateTranslationText,
  type TranslationLanguageCode,
} from '../utils/translationHelpers';
import { isAiAuthRequired, translateTextContent } from '../services/cyberkavachService';
import { useOptionalAuth } from '../context/AuthContext';
import { copyTextWithFallback } from '../utils/browserCompat';
import { LanguagePicker } from './LanguagePicker';

interface TranslatorViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  bundle: ExtendedUiBundle;
  localOnlyMode: boolean;
  defaultTargetLanguage: TranslationLanguageCode;
  onDefaultTargetLanguageChange: (lang: TranslationLanguageCode) => void;
  translationHistory: TranslationHistoryItem[];
  onTranslationCompleted: (rawSourceText: string, result: TextTranslationResult) => void;
  onDeleteTranslationItem: (item: TranslationHistoryItem) => void;
  onClearLocalTranslations: () => void;
  onDisableLocalOnly: () => void;
  onSendToMessageScanner: (text: string) => void;
}

const SAMPLE_MULTILINGUAL_TEXTS: Array<{
  id: string;
  labelKey:
    | 'trnSampleHindiKyc'
    | 'trnSampleTamilReward'
    | 'trnSampleEnglishPower'
    | 'trnSampleSpanishBank'
    | 'trnSampleUrduBank'
    | 'trnSampleJapaneseParcel'
    | 'trnSampleKannadaKyc'
    | 'trnSampleArabicBank'
    | 'trnSampleSwahiliMoney'
    | 'trnSampleKoreanParcel';
  source: TranslationLanguageCode | 'auto';
  suggestedTarget: TranslationLanguageCode;
  text: string;
}> = [
  {
    id: 'hindi-kyc',
    labelKey: 'trnSampleHindiKyc',
    source: 'hi',
    suggestedTarget: 'en',
    text: 'तत्काल सूचना: प्रिय SBI ग्राहक, आपका PAN KYC अपडेट न होने के कारण आज रात 9 बजे आपका खाता बंद हो जाएगा। अभी http://sbi-kyc-verify-update.xyz पर जाएं और अपना OTP 482910 दर्ज करें।',
  },
  {
    id: 'tamil-reward',
    labelKey: 'trnSampleTamilReward',
    source: 'ta',
    suggestedTarget: 'en',
    text: 'வாழ்த்துகள்! உங்களுக்கு ₹25,000 கேஷ்பேக் பரிசு கிடைத்துள்ளது. உடனே பெற https://bit.ly/claim-cashback-reward-2026 இணைப்பைத் திறந்து உங்கள் UPI PIN ஐ உள்ளிடவும்.',
  },
  {
    id: 'english-electricity',
    labelKey: 'trnSampleEnglishPower',
    source: 'en',
    suggestedTarget: 'hi',
    text: 'Final Notice: Your electricity power will be disconnected tonight at 9:30 PM because your bill was not updated. Immediately install QuickSupport app and call +91 9123456780.',
  },
  {
    id: 'spanish-bank',
    labelKey: 'trnSampleSpanishBank',
    source: 'es',
    suggestedTarget: 'en',
    text: 'Aviso urgente: Su cuenta bancaria ha sido bloqueada temporalmente. Verifique su identidad ahora en http://banco-seguro-verificar.xyz o perderá el acceso en 2 horas.',
  },
  {
    id: 'urdu-kyc',
    labelKey: 'trnSampleUrduBank',
    source: 'ur',
    suggestedTarget: 'en',
    text: 'فوری اطلاع: آپ کا بینک اکاؤنٹ آج رات بند کر دیا جائے گا۔ فوری طور پر http://bank-verify-update.xyz پر جائیں اور اپنا OTP 593021 درج کریں۔',
  },
  {
    id: 'japanese-phish',
    labelKey: 'trnSampleJapaneseParcel',
    source: 'ja',
    suggestedTarget: 'en',
    text: '【重要】お荷物の住所不明により配達できませんでした。24時間以内に http://jp-delivery-check.xyz から確認してください。',
  },
  {
    id: 'kannada-kyc',
    labelKey: 'trnSampleKannadaKyc',
    source: 'kn',
    suggestedTarget: 'en',
    text: 'ತುರ್ತು ಸೂಚನೆ: ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯ KYC ಅವಧಿ ಮುಗಿದಿದೆ. ಇಂದೇ http://bank-kyc-verify-now.xyz ಲಿಂಕ್ ತೆರೆದು ನಿಮ್ಮ OTP 742819 ನಮೂದಿಸಿ.',
  },
  {
    id: 'arabic-phish',
    labelKey: 'trnSampleArabicBank',
    source: 'ar',
    suggestedTarget: 'en',
    text: 'تنبيه عاجل: سيتم إيقاف حسابك البنكي اليوم ما لم تقم بتحديث بياناتك فوراً عبر الرابط http://secure-bank-check.xyz وإدخال رمز التحقق 619402.',
  },
  {
    id: 'swahili-mobile-money',
    labelKey: 'trnSampleSwahiliMoney',
    source: 'sw',
    suggestedTarget: 'en',
    text: 'TAHADHARI: Akaunti yako ya pesa kwa simu itafungwa leo saa 3 usiku. Ingia sasa http://mobile-wallet-verify.xyz na weka namba yako ya siri 842109.',
  },
  {
    id: 'korean-delivery',
    labelKey: 'trnSampleKoreanParcel',
    source: 'ko',
    suggestedTarget: 'en',
    text: '[긴급] 주소 불명으로 택배가 반송 예정입니다. 24시간 내에 http://kr-parcel-confirm.xyz 에서 주소를 확인하세요.',
  },
];

export const TranslatorView: React.FC<TranslatorViewProps> = ({
  language,
  copy,
  bundle,
  localOnlyMode,
  defaultTargetLanguage,
  onDefaultTargetLanguageChange,
  translationHistory,
  onTranslationCompleted,
  onDeleteTranslationItem,
  onClearLocalTranslations,
  onDisableLocalOnly,
  onSendToMessageScanner,
}) => {
  const [sourceLanguage, setSourceLanguage] = useState<TranslationLanguageCode | 'auto'>('auto');
  const [targetLanguage, setTargetLanguage] = useState<TranslationLanguageCode>(
    defaultTargetLanguage
  );
  const [sourceText, setSourceText] = useState('');
  const [redactPii, setRedactPii] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TextTranslationResult | null>(null);
  const [copied, setCopied] = useState(false);

  const authCtx = useOptionalAuth();
  const [aiAuthRequired, setAiAuthRequired] = useState(false);

  const prevUiLanguageRef = useRef<SupportedLanguage>(language);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    void isAiAuthRequired().then((required) => {
      if (mountedRef.current) setAiAuthRequired(required);
    });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setTargetLanguage(defaultTargetLanguage);
  }, [defaultTargetLanguage]);

  useEffect(() => {
    if (prevUiLanguageRef.current !== language) {
      prevUiLanguageRef.current = language;
      if (language !== 'en') {
        setTargetLanguage(language);
        onDefaultTargetLanguageChange(language);
      }
    }
  }, [language, onDefaultTargetLanguageChange]);

  const liveRedaction = useMemo(
    () =>
      redactPii
        ? redactSensitiveInfo(sourceText)
        : { redactedText: sourceText, redactionCount: 0, detectedTypes: [] },
    [sourceText, redactPii]
  );

  const targetLangMeta = getTranslationLanguageOption(targetLanguage);
  const sourceDir =
    sourceLanguage === 'auto' ? 'auto' : getTranslationLanguageOption(sourceLanguage).dir;

  const handlePasteClipboard = async () => {
    try {
      if (!navigator.clipboard?.readText) {
        setError(bundle.clipboardUnsupportedError);
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setSourceText(text.trim());
        setError(null);
      } else {
        setError(bundle.clipboardEmptyError);
      }
    } catch {
      setError(bundle.clipboardBlockedError);
    }
  };

  const handleSwapLanguages = () => {
    if (sourceLanguage === 'auto') return;
    const prevSource = sourceLanguage;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(prevSource);
    onDefaultTargetLanguageChange(prevSource);
    if (result?.translatedText) {
      setSourceText(result.translatedText);
      setResult(null);
      setCopied(false);
    }
  };

  const runTranslation = async () => {
    if (localOnlyMode) {
      setError(getUiText(bundle, 'trnDisableLocalOnlyError'));
      return;
    }

    const validation = validateTranslationText(sourceText);
    if (!validation.valid) {
      setError(getUiText(bundle, 'trnEmptyTextError'));
      return;
    }

    const reqId = ++requestIdRef.current;
    setError(null);
    setCopied(false);
    setIsTranslating(true);
    try {
      const translated = await translateTextContent({
        content: validation.normalizedText,
        targetLanguage,
        sourceLanguage,
        redactPii,
        localOnly: localOnlyMode,
      });
      if (reqId !== requestIdRef.current) return;
      onTranslationCompleted(validation.normalizedText, translated);
      if (mountedRef.current) {
        setResult(translated);
      }
    } catch (err: unknown) {
      if (!mountedRef.current || reqId !== requestIdRef.current) return;
      setError(
        err instanceof Error
          ? localizeServiceMessage(err.message, bundle)
          : getUiText(bundle, 'trnFailedError')
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsTranslating(false);
      }
    }
  };

  const handleTranslate = (e: React.FormEvent) => {
    e.preventDefault();
    void runTranslation();
  };

  const handleCopyTranslation = async () => {
    if (!result?.translatedText) return;
    const ok = await copyTextWithFallback(result.translatedText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-[2.125rem] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-[-0.02em] leading-[1.15]">
          {copy.navTranslate}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-[#94A3B8]">
          {copy.translateSubtitle}
        </p>
      </header>

      <section className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl p-6 space-y-5">
        {localOnlyMode && (
          <div className="p-3.5 rounded-xl bg-teal-50/90 dark:bg-[#2DD4BF]/10 border border-teal-300 dark:border-[#2DD4BF]/45 flex flex-wrap items-center justify-between gap-3 text-xs text-[#0F172A] dark:text-[#F1F5F9]">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
              <span>{bundle.translatorLocalNotice}</span>
            </div>
            <button
              type="button"
              onClick={onDisableLocalOnly}
              className="px-3 py-1.5 min-h-[34px] font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors text-center"
            >
              {bundle.translatorEnableOnlineBtn}
            </button>
          </div>
        )}

        {!localOnlyMode && aiAuthRequired && !authCtx?.user && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-[#F59E0B]/10 border border-amber-200 dark:border-[#F59E0B]/35 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-[#FDE68A]">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
              <span>{bundle.translateAuthRequiredNotice}</span>
            </div>
            {authCtx && (
              <button
                type="button"
                onClick={() => authCtx.openSignInModal('signin')}
                className="px-3 py-1.5 min-h-[34px] font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors text-center"
              >
                {bundle.signInBtnShort}
              </button>
            )}
          </div>
        )}

        {/* Multilingual Sample Presets */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-500 dark:text-[#94A3B8] block">
            {bundle.translatorSampleLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MULTILINGUAL_TEXTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  requestIdRef.current += 1;
                  setIsTranslating(false);
                  setSourceText(sample.text);
                  setSourceLanguage(sample.source);
                  setTargetLanguage(sample.suggestedTarget);
                  setError(null);
                  setResult(null);
                  setCopied(false);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#0B111C] hover:bg-slate-100 dark:hover:bg-[#162235] border border-slate-200 dark:border-[#2D3F59] rounded-lg transition-colors text-start"
              >
                {getUiText(bundle, sample.labelKey)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleTranslate} className="space-y-4">
          {/* Language Pair Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="translator-source-lang"
                className="text-xs font-medium text-slate-600 dark:text-[#CBD5E1] block"
              >
                {bundle.translatorFromLabel}
              </label>
              <LanguagePicker
                id="translator-source-lang"
                ariaLabel={bundle.translatorFromLabel}
                testId="translator-source-picker"
                value={sourceLanguage}
                onChange={(code) =>
                  setSourceLanguage(code as TranslationLanguageCode | 'auto')
                }
                groups={TRANSLATION_REGION_GROUPS}
                includeAutoOption
                autoOptionLabel={bundle.translatorAutoLabel}
                align="left"
                placement="bottom"
                labels={{
                  searchPlaceholder: bundle.pickerSearchPlaceholder,
                  allLabel: bundle.pickerAllLabel,
                  noMatchLabel: bundle.pickerNoMatchLabel,
                  showAllBtn: bundle.pickerShowAllBtn,
                  languagesCountLabel: bundle.pickerLanguagesCountLabel,
                  dialogAriaLabel: getUiText(bundle, 'pickerDialogAriaLabel'),
                  searchAriaLabel: getUiText(bundle, 'pickerSearchAriaLabel'),
                  clearSearchAriaLabel: getUiText(bundle, 'pickerClearSearchAriaLabel'),
                  regionFilterAriaLabel: getUiText(bundle, 'pickerRegionFilterAriaLabel'),
                  listboxAriaLabel: getUiText(bundle, 'pickerListboxAriaLabel'),
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleSwapLanguages}
              disabled={sourceLanguage === 'auto'}
              aria-label={getUiText(bundle, 'trnSwapAriaLabel')}
              title={getUiText(bundle, 'trnSwapTitle')}
              className="h-[44px] px-3 inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-[#2D3F59] bg-white dark:bg-[#0B111C] text-slate-600 dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-[#162235] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="space-y-1.5">
              <label
                htmlFor="translator-target-lang"
                className="text-xs font-medium text-slate-600 dark:text-[#CBD5E1] block"
              >
                {bundle.translatorToLabel}
              </label>
              <LanguagePicker
                id="translator-target-lang"
                ariaLabel={bundle.translatorToLabel}
                testId="translator-target-picker"
                value={targetLanguage}
                onChange={(code) => {
                  const nextLang = code as TranslationLanguageCode;
                  setTargetLanguage(nextLang);
                  onDefaultTargetLanguageChange(nextLang);
                }}
                groups={TRANSLATION_REGION_GROUPS}
                align="right"
                placement="bottom"
                labels={{
                  searchPlaceholder: bundle.pickerSearchPlaceholder,
                  allLabel: bundle.pickerAllLabel,
                  noMatchLabel: bundle.pickerNoMatchLabel,
                  showAllBtn: bundle.pickerShowAllBtn,
                  languagesCountLabel: bundle.pickerLanguagesCountLabel,
                  dialogAriaLabel: getUiText(bundle, 'pickerDialogAriaLabel'),
                  searchAriaLabel: getUiText(bundle, 'pickerSearchAriaLabel'),
                  clearSearchAriaLabel: getUiText(bundle, 'pickerClearSearchAriaLabel'),
                  regionFilterAriaLabel: getUiText(bundle, 'pickerRegionFilterAriaLabel'),
                  listboxAriaLabel: getUiText(bundle, 'pickerListboxAriaLabel'),
                }}
              />
            </div>
          </div>

          {/* Source Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="translator-source-input"
                className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
              >
                {bundle.translatorInputLabel}
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handlePasteClipboard()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                  {bundle.pasteBtn}
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
                  {sourceText.length}/4000
                </span>
              </div>
            </div>
            <textarea
              id="translator-source-input"
              rows={5}
              maxLength={4000}
              dir={sourceDir}
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isTranslating && !localOnlyMode) {
                  e.preventDefault();
                  void runTranslation();
                }
              }}
              placeholder={bundle.translatorInputPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-[#2D3F59] bg-white dark:bg-[#0B111C] px-3.5 py-2.5 text-sm sm:text-base text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8]/70 focus:border-[#0F766E] dark:focus:border-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 dark:focus:ring-[#2DD4BF]/20"
            />
            {error && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
                {error}
              </p>
            )}
          </div>

          {/* Privacy-First PII Redaction */}
          <div className="flex flex-col gap-2 py-3 px-4 bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-200 dark:border-[#1E293B] rounded-xl">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={redactPii}
                onChange={(e) => setRedactPii(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-[#2D3F59] accent-[#0F766E] dark:accent-[#2DD4BF]"
              />
              <span className="text-xs font-medium text-slate-800 dark:text-[#CBD5E1]">
                {copy.privacyToggleLabel}
              </span>
            </label>

            {redactPii && liveRedaction.redactionCount > 0 && (
              <div
                data-testid="translator-pii-preview"
                className="pt-2 border-t border-slate-200 dark:border-[#1E293B] space-y-1 text-xs"
              >
                <div className="flex items-center gap-1.5 text-[#0F766E] dark:text-[#2DD4BF] font-medium">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {liveRedaction.redactionCount} — {bundle.privacyMaskedSummary} (
                    {liveRedaction.detectedTypes.join(' · ')})
                  </span>
                </div>
                <p className="font-mono text-slate-600 dark:text-[#CBD5E1] bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-lg p-2 break-words">
                  {liveRedaction.redactedText}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isTranslating || localOnlyMode}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] disabled:opacity-55 rounded-xl transition-colors text-center"
            >
              <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isTranslating ? copy.translatingLabel : copy.translateBtn}</span>
            </button>
            {sourceText.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  requestIdRef.current += 1;
                  setIsTranslating(false);
                  setSourceText('');
                  setResult(null);
                  setError(null);
                  setCopied(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-xl transition-colors text-center"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{bundle.clearBtn}</span>
              </button>
            )}
            <span className="hidden sm:inline text-[11px] font-mono text-slate-400 dark:text-[#94A3B8] ms-auto">
              {bundle.ctrlEnterTranslateHint}
            </span>
          </div>
        </form>
      </section>

      {isTranslating && (
        <div
          aria-live="polite"
          className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl p-6 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span>{copy.translatingLabel}</span>
          </div>
          <div className="h-16 w-full bg-slate-100 dark:bg-[#0B111C] border border-slate-200 dark:border-[#1E293B] rounded-xl" />
        </div>
      )}

      {!isTranslating && result && (
        <section
          aria-label={getUiText(bundle, 'trnOutputAriaLabel')}
          data-testid="translation-result-panel"
          className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl overflow-hidden animate-fade-in"
        >
          <div className="px-6 py-4 border-b border-slate-200 dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B111C] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-[#CBD5E1]">
              <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {bundle.translatorDetectedPrefix} {result.detectedLanguage}
              </span>
              <span aria-hidden="true">→</span>
              <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                {result.targetLanguageLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyTranslation()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#101827] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-50 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981] shrink-0" aria-hidden="true" />
                    <span>{bundle.translatorCopiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{bundle.translatorCopyBtn}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onSendToMessageScanner(result.translatedText)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 min-h-[34px] text-xs font-medium text-white dark:text-[#042F2E] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors text-center"
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{bundle.translatorScanBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p
              dir={targetLangMeta.dir}
              data-testid="translated-output-text"
              className="text-base text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed whitespace-pre-wrap"
            >
              {result.translatedText}
            </p>

            {result.safetyToneNote && (
              <div className="pt-4 border-t border-slate-200 dark:border-[#1E293B] text-xs text-slate-700 dark:text-[#CBD5E1] leading-relaxed">
                <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {bundle.translatorToneLabel}{' '}
                </span>
                <span dir={targetLangMeta.dir}>{result.safetyToneNote}</span>
              </div>
            )}

            {result.redaction.redactionCount > 0 && (
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#94A3B8]">
                <Lock className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
                <span>
                  {result.redaction.redactionCount} — {bundle.privacyMaskedSummary}
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Synced Recent Translations History */}
      <section
        aria-label={bundle.translatorHistoryTitle}
        data-testid="translation-history-section"
        className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              {bundle.translatorHistoryTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              {bundle.translatorHistorySub}
            </p>
          </div>
          {translationHistory.length > 0 && (
            <button
              type="button"
              onClick={onClearLocalTranslations}
              data-testid="clear-translation-history-btn"
              className="text-xs font-medium text-slate-600 dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#EF4444] transition-colors whitespace-nowrap shrink-0"
            >
              {translationHistory.some((item) => item.source === 'cloud')
                ? bundle.clearAllHistoryBtn
                : bundle.clearLocalHistoryBtn}
            </button>
          )}
        </div>

        {translationHistory.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 dark:text-[#94A3B8]">
            {bundle.translatorHistoryEmpty}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-[#1E293B]">
            {translationHistory.slice(0, 8).map((item) => {
              const targetMeta = getTranslationLanguageOption(item.targetLanguage);
              return (
                <li
                  key={item.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-[#162235]/70 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {item.detectedLanguage}
                      </span>
                      <span aria-hidden="true">→</span>
                      <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                        {targetMeta.nativeLabel} ({targetMeta.label})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.source === 'cloud' ? bundle.sourceCloudLabel : bundle.sourceLocalLabel}
                      </span>
                    </div>
                    <p
                      dir={targetMeta.dir}
                      className="text-sm text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed line-clamp-2"
                    >
                      {item.translatedSnippet}
                    </p>
                    <p className="text-xs font-mono text-slate-500 dark:text-[#94A3B8] truncate">
                      {item.sourceSnippet}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSendToMessageScanner(item.translatedSnippet)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
                      {bundle.translatorScanShortBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTranslationItem(item)}
                      aria-label={getUiText(bundle, 'deleteTranslationAriaLabel', {
                        language: targetMeta.label,
                      })}
                      className="p-1.5 text-slate-400 dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#EF4444] rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
