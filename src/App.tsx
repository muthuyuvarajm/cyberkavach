import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Contrast,
  Download,
  Globe,
  HelpCircle,
  Languages,
  LayoutDashboard,
  MessageSquareWarning,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  Type as TypeIcon,
  Users,
  WifiOff,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  clearLocalScanHistory,
  clearLocalTranslationHistory,
  deleteAllCloudScanRecords,
  deleteAllCloudTranslationRecords,
  deleteCloudScanRecord,
  deleteCloudTranslationRecord,
  fetchCloudScanHistory,
  fetchCloudTranslationHistory,
  fetchCommunityScamReports,
  fetchTranslatedGuideBundle,
  fetchTranslatedUiBundle,
  getCachedTranslatedUiBundle,
  isAiAuthRequired,
  loadLocalCommunityReports,
  loadLocalScanHistory,
  loadLocalTranslationHistory,
  saveCloudScanRecord,
  saveCloudTranslationRecord,
  saveLocalCommunityReport,
  saveLocalScanHistory,
  saveLocalTranslationHistory,
  submitCommunityScamReport,
  syncLocalHistoryToCloud,
  syncUserProfile,
  updateCloudUserPreferences,
  type UiTranslationFallbackReason,
} from './services/cyberkavachService';
import type {
  ActiveModule,
  AnalysisReport,
  CommunityScamReport,
  ScanHistoryItem,
  ScanType,
  SupportedLanguage,
  TextTranslationResult,
  TranslationHistoryItem,
  UserPreferences,
} from './types/cyberkavach';
import {
  SEEDED_COMMUNITY_REPORTS,
  UI_REGION_GROUPS,
  UI_TRANSLATIONS,
} from './data/translations';
import {
  getStaticExtendedUiBundle,
  getUiText,
  localizeServiceMessage,
  type ExtendedUiBundle,
} from './data/uiBundle';
import { interpolateTemplate } from './data/en';
import {
  getStaticGuideBundle,
  type GuideUiBundle,
} from './data/guideBundle';
import {
  detectPreferredHighContrast,
  getDocumentDirection,
  safeReadBooleanStorage,
  safeStorageGet,
  safeStorageSet,
} from './utils/browserCompat';
import {
  detectBrowserUiLanguage,
  getTranslationLanguageOption,
  isSupportedTranslationLanguage,
  isSupportedUiLanguage,
  type TranslationLanguageCode,
} from './utils/translationHelpers';
import {
  optimisticallyRemoveById,
  restoreRemovedItem,
} from './utils/optimisticHelpers';
import {
  mergeCommunityReports,
  mergeScanHistoryItems,
  mergeTranslationHistoryItems,
} from './utils/dedupeHelpers';
import { classifyThreatInput } from './utils/quickCheckHelpers';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CyberkavachLogo } from './components/CyberkavachLogo';
import { LanguagePicker } from './components/LanguagePicker';
import { AccountMenu } from './components/AccountMenu';
import { ToastBanner, type ToastNotice } from './components/ToastBanner';
import { OverviewView } from './components/OverviewView';
import type { CommunityReportPrefill } from './components/CommunityWatchView';

const MODULE_LOADERS = {
  signin: () => import('./components/SignInModal'),
  message: () => import('./components/MessageScannerView'),
  url: () => import('./components/UrlScannerView'),
  qr: () => import('./components/QrScannerView'),
  translate: () => import('./components/TranslatorView'),
  awareness: () => import('./components/AwarenessView'),
  community: () => import('./components/CommunityWatchView'),
  guide: () => import('./components/HowToUseView'),
} as const;

const prefetchedModules = new Set<keyof typeof MODULE_LOADERS>();

function prefetchModule(key: keyof typeof MODULE_LOADERS | 'overview'): void {
  if (key === 'overview' || prefetchedModules.has(key)) return;
  prefetchedModules.add(key);
  void MODULE_LOADERS[key]().catch(() => {
    prefetchedModules.delete(key);
  });
}

const REGIONAL_FONT_STYLESHEETS = {
  indic:
    'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Gujarati:wght@400;500;600;700&family=Noto+Sans+Gurmukhi:wght@400;500;600;700&family=Noto+Sans+Kannada:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Noto+Sans+Meetei+Mayek:wght@400;500;600;700&family=Noto+Sans+Ol+Chiki:wght@400;500;600;700&family=Noto+Sans+Oriya:wght@400;500;600;700&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap',
  global:
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+Ethiopic:wght@400;500;600;700&family=Noto+Sans+Hebrew:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+Khmer:wght@400;500;600;700&family=Noto+Sans+Myanmar:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap',
} as const;

const loadedFontGroups = new Set<keyof typeof REGIONAL_FONT_STYLESHEETS>();

function ensureRegionalFontStylesheet(group: keyof typeof REGIONAL_FONT_STYLESHEETS): void {
  if (typeof document === 'undefined' || loadedFontGroups.has(group)) return;
  loadedFontGroups.add(group);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = REGIONAL_FONT_STYLESHEETS[group];
  link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
}

const GLOBAL_SCRIPT_LANGS = new Set([
  'ar', 'fa', 'ur', 'he', 'am', 'ja', 'ko', 'zh', 'zh-TW', 'yue', 'th', 'km', 'my',
]);

const SignInModal = lazy(() =>
  MODULE_LOADERS.signin().then((m) => ({ default: m.SignInModal }))
);
const MessageScannerView = lazy(() =>
  MODULE_LOADERS.message().then((m) => ({ default: m.MessageScannerView }))
);
const UrlScannerView = lazy(() =>
  MODULE_LOADERS.url().then((m) => ({ default: m.UrlScannerView }))
);
const QrScannerView = lazy(() =>
  MODULE_LOADERS.qr().then((m) => ({ default: m.QrScannerView }))
);
const TranslatorView = lazy(() =>
  MODULE_LOADERS.translate().then((m) => ({ default: m.TranslatorView }))
);
const AwarenessView = lazy(() =>
  MODULE_LOADERS.awareness().then((m) => ({ default: m.AwarenessView }))
);
const CommunityWatchView = lazy(() =>
  MODULE_LOADERS.community().then((m) => ({ default: m.CommunityWatchView }))
);
const HowToUseView = lazy(() =>
  MODULE_LOADERS.guide().then((m) => ({ default: m.HowToUseView }))
);

const PREFERENCES_STORAGE_KEY = 'cyberkavach_preferences_v1';
const HIGH_CONTRAST_STORAGE_KEY = 'cyberkavach_high_contrast_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  preferredLanguage: 'en',
  defaultTranslationTarget: 'en',
  largeTextMode: false,
  darkMode: true,
  localOnlyMode: import.meta.env.MODE === 'pages',
};

function loadInitialPreferences(): UserPreferences {
  try {
    const raw = safeStorageGet(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      const detectedLang = detectBrowserUiLanguage();
      return {
        ...DEFAULT_PREFERENCES,
        preferredLanguage: detectedLang,
        darkMode: true,
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      preferredLanguage:
        typeof parsed.preferredLanguage === 'string' &&
        isSupportedUiLanguage(parsed.preferredLanguage)
          ? parsed.preferredLanguage
          : detectBrowserUiLanguage(),
      defaultTranslationTarget:
        typeof parsed.defaultTranslationTarget === 'string' &&
        isSupportedTranslationLanguage(parsed.defaultTranslationTarget)
          ? parsed.defaultTranslationTarget
          : DEFAULT_PREFERENCES.defaultTranslationTarget,
      largeTextMode:
        typeof parsed.largeTextMode === 'boolean'
          ? parsed.largeTextMode
          : DEFAULT_PREFERENCES.largeTextMode,
      darkMode:
        typeof parsed.darkMode === 'boolean'
          ? parsed.darkMode
          : DEFAULT_PREFERENCES.darkMode,
      localOnlyMode:
        import.meta.env.MODE === 'pages'
          ? true
          : typeof parsed.localOnlyMode === 'boolean'
            ? parsed.localOnlyMode
            : DEFAULT_PREFERENCES.localOnlyMode,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function makeUiId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function CyberkavachWorkspace() {
  const {
    user,
    isAdmin,
    sessionRevision,
    authReady,
    isAuthenticating,
    isSignInModalOpen,
    authError,
    authNotice,
    clearAuthError,
    clearAuthNotice,
    openSignInModal,
    resendVerification,
    refreshSession,
    switchAccount,
    signOut,
  } = useAuth();

  const [activeModule, setActiveModule] = useState<ActiveModule>('overview');
  const [preferences, setPreferences] = useState<UserPreferences>(loadInitialPreferences);
  const [highContrastMode, setHighContrastMode] = useState<boolean>(() =>
    safeReadBooleanStorage(HIGH_CONTRAST_STORAGE_KEY, detectPreferredHighContrast())
  );

  const historyScopeUid = user?.uid ?? null;

  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>(() =>
    loadLocalScanHistory(user?.uid ?? null)
  );
  const [translationHistory, setTranslationHistory] = useState<TranslationHistoryItem[]>(() =>
    loadLocalTranslationHistory(user?.uid ?? null)
  );
  const [communityReports, setCommunityReports] = useState<CommunityScamReport[]>(() =>
    mergeCommunityReports([...loadLocalCommunityReports(), ...SEEDED_COMMUNITY_REPORTS])
  );
  const [isLoadingReports, setIsLoadingReports] = useState<boolean>(true);
  const [totalRedactions, setTotalRedactions] = useState<number>(0);

  const [quickMessagePrefill, setQuickMessagePrefill] = useState<string | null>(null);
  const [quickUrlPrefill, setQuickUrlPrefill] = useState<string | null>(null);
  const [quickQrPrefill, setQuickQrPrefill] = useState<string | null>(null);
  const [communityPrefill, setCommunityPrefill] =
    useState<CommunityReportPrefill | null>(null);

  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [isTranslatingUi, setIsTranslatingUi] = useState<boolean>(false);
  const [uiTranslationNotice, setUiTranslationNotice] =
    useState<UiTranslationFallbackReason>(null);
  const effectiveDisplayLanguage: SupportedLanguage =
    (uiTranslationNotice || isTranslatingUi) &&
    preferences.preferredLanguage !== 'en' &&
    preferences.preferredLanguage !== 'ta'
      ? 'en'
      : preferences.preferredLanguage;
  const copy = UI_TRANSLATIONS[effectiveDisplayLanguage] ?? UI_TRANSLATIONS.en;
  const [uiBundle, setUiBundle] = useState<ExtendedUiBundle>(
    () =>
      getCachedTranslatedUiBundle(preferences.preferredLanguage) ??
      getStaticExtendedUiBundle(preferences.preferredLanguage)
  );
  const [guideBundle, setGuideBundle] = useState<GuideUiBundle>(() =>
    getStaticGuideBundle(preferences.preferredLanguage)
  );
  const [liveLanguageAnnouncement, setLiveLanguageAnnouncement] = useState<string>('');
  const uiBundleReqRef = useRef(0);
  const guideBundleReqRef = useRef(0);
  const prevLanguageRef = useRef(preferences.preferredLanguage);

  const hasUser = Boolean(user);

  useEffect(() => {
    const lang = preferences.preferredLanguage;
    const reqId = ++uiBundleReqRef.current;

    const announceSwitch = (resolvedBundle: ExtendedUiBundle) => {
      if (prevLanguageRef.current !== lang) {
        prevLanguageRef.current = lang;
        const langMeta = getTranslationLanguageOption(lang);
        setLiveLanguageAnnouncement(
          interpolateTemplate(resolvedBundle.languageChangedAnnouncement, {
            language: `${langMeta.nativeLabel} (${langMeta.label})`,
          })
        );
      }
    };

    if (lang === 'en' || lang === 'ta') {
      const staticBundle = getStaticExtendedUiBundle(lang);
      setUiBundle(staticBundle);
      setIsTranslatingUi(false);
      setUiTranslationNotice(null);
      announceSwitch(staticBundle);
      return;
    }

    const cached = getCachedTranslatedUiBundle(lang);
    if (cached) {
      setUiBundle(cached);
      setIsTranslatingUi(false);
      setUiTranslationNotice(null);
      announceSwitch(cached);
      return;
    }

    if (preferences.localOnlyMode) {
      const fallbackBundle = getStaticExtendedUiBundle(lang);
      setUiBundle(fallbackBundle);
      setIsTranslatingUi(false);
      setUiTranslationNotice('local_only_uncached');
      announceSwitch(fallbackBundle);
      return;
    }

    setUiTranslationNotice(null);
    setIsTranslatingUi(true);

    let active = true;
    void fetchTranslatedUiBundle(lang, { localOnly: preferences.localOnlyMode })
      .then((result) => {
        if (!active || uiBundleReqRef.current !== reqId) return;
        setUiBundle(result.bundle);
        setIsTranslatingUi(false);
        setUiTranslationNotice(result.fallbackReason);
        announceSwitch(result.bundle);
      })
      .catch(() => {
        if (!active || uiBundleReqRef.current !== reqId) return;
        const fallbackBundle = getStaticExtendedUiBundle(lang);
        setUiBundle(fallbackBundle);
        setIsTranslatingUi(false);
        setUiTranslationNotice('error');
        announceSwitch(fallbackBundle);
      });

    return () => {
      active = false;
    };
  }, [preferences.preferredLanguage, preferences.localOnlyMode, hasUser]);

  useEffect(() => {
    const lang = preferences.preferredLanguage;
    const reqId = ++guideBundleReqRef.current;
    setGuideBundle(getStaticGuideBundle(lang));

    if (activeModule !== 'guide' || lang === 'en' || lang === 'ta') {
      return;
    }

    let active = true;
    void fetchTranslatedGuideBundle(lang, { localOnly: preferences.localOnlyMode })
      .then((bundle) => {
        if (!active || guideBundleReqRef.current !== reqId) return;
        setGuideBundle(bundle);
      })
      .catch(() => {
        // Keep static fallback guide bundle gracefully
      });

    return () => {
      active = false;
    };
  }, [activeModule, preferences.preferredLanguage, preferences.localOnlyMode, hasUser]);

  const showToast = useCallback(
    (
      message: string,
      tone: 'success' | 'info' | 'error' = 'success',
      action?: { label: string; onAction: () => void }
    ) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: makeUiId('toast'),
        message,
        tone,
        actionLabel: action?.label,
        onAction: action?.onAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 4600);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Apply theme, typography, high-contrast, and RTL document direction
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', preferences.darkMode);
    root.classList.toggle('cyberkavach-large-text', preferences.largeTextMode);
    root.classList.toggle('cyberkavach-high-contrast', highContrastMode);
    root.lang = effectiveDisplayLanguage;
    root.dir = getDocumentDirection(effectiveDisplayLanguage);
    document.title = `CyberKavach · ${copy.tagline}`;
    safeStorageSet(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences, effectiveDisplayLanguage, highContrastMode, copy.tagline]);

  useEffect(() => {
    safeStorageSet(HIGH_CONTRAST_STORAGE_KEY, highContrastMode ? 'true' : 'false');
  }, [highContrastMode]);

  // Load regional Noto Sans webfonts asynchronously without blocking first paint
  useEffect(() => {
    if (preferences.localOnlyMode) return;
    const needsGlobal =
      GLOBAL_SCRIPT_LANGS.has(preferences.preferredLanguage) || activeModule === 'translate';
    const needsIndic = preferences.preferredLanguage !== 'en' || activeModule === 'translate';
    const timer = window.setTimeout(() => {
      if (needsIndic) ensureRegionalFontStylesheet('indic');
      if (needsGlobal) ensureRegionalFontStylesheet('global');
    }, 0);
    return () => window.clearTimeout(timer);
  }, [preferences.preferredLanguage, preferences.localOnlyMode, activeModule]);

  // Warm /api/health auth config and prefetch primary scanner tabs during browser idle time
  useEffect(() => {
    if (preferences.localOnlyMode) return;
    const warm = () => {
      void isAiAuthRequired();
      prefetchModule('url');
      prefetchModule('message');
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(warm, { timeout: 1500 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(warm, 600);
    return () => window.clearTimeout(timer);
  }, [preferences.localOnlyMode]);

  // Initial & auth-scoped Firestore public + own Community Watch report load (single parallel roundtrip)
  useEffect(() => {
    let active = true;
    const local = loadLocalCommunityReports();
    if (preferences.localOnlyMode) {
      setCommunityReports(mergeCommunityReports([...local, ...SEEDED_COMMUNITY_REPORTS]));
      setIsLoadingReports(false);
      return () => {
        active = false;
      };
    }

    const loadReports = async () => {
      setIsLoadingReports(true);
      try {
        const live = await fetchCommunityScamReports(user, isAdmin);
        if (!active) return;
        setCommunityReports(
          mergeCommunityReports([...local, ...live, ...SEEDED_COMMUNITY_REPORTS])
        );
      } catch {
        // Keep local + seeded reports gracefully when Firestore is unavailable
      } finally {
        if (active) setIsLoadingReports(false);
      }
    };
    void loadReports();
    return () => {
      active = false;
    };
  }, [user, isAdmin, sessionRevision, preferences.localOnlyMode]);

  const preferencesRef = useRef<UserPreferences>(preferences);
  preferencesRef.current = preferences;
  const prefSyncTimerRef = useRef<number | null>(null);
  const lastSyncedPrefsJsonRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (prefSyncTimerRef.current !== null) {
        window.clearTimeout(prefSyncTimerRef.current);
      }
    };
  }, []);

  // Reset in-memory sensitive counters when switching between accounts or guest mode
  const prevHistoryScopeRef = useRef<string | null>(historyScopeUid);
  useEffect(() => {
    if (prevHistoryScopeRef.current !== historyScopeUid) {
      prevHistoryScopeRef.current = historyScopeUid;
      setTotalRedactions(0);
      setScanHistory(loadLocalScanHistory(historyScopeUid));
      setTranslationHistory(loadLocalTranslationHistory(historyScopeUid));
    }
  }, [historyScopeUid]);

  // Hydrate cloud preferences & private scan/translation histories for verified accounts
  useEffect(() => {
    let active = true;
    const scopeUid = user?.uid ?? null;
    if (!user || user.isAnonymous || !user.emailVerified || preferences.localOnlyMode) {
      setScanHistory(loadLocalScanHistory(scopeUid));
      setTranslationHistory(loadLocalTranslationHistory(scopeUid));
      return;
    }

    const hydrateCloud = async () => {
      try {
        const [profileRes, scansRes, translationsRes] = await Promise.allSettled([
          syncUserProfile(user, preferencesRef.current),
          fetchCloudScanHistory(user.uid),
          fetchCloudTranslationHistory(user.uid),
        ]);
        if (!active) return;

        if (profileRes.status === 'fulfilled') {
          const cloudPrefs = profileRes.value;
          const resolvedPrefs: UserPreferences = {
            ...cloudPrefs,
            localOnlyMode: preferencesRef.current.localOnlyMode
              ? true
              : typeof cloudPrefs.localOnlyMode === 'boolean'
                ? cloudPrefs.localOnlyMode
                : preferencesRef.current.localOnlyMode,
          };
          lastSyncedPrefsJsonRef.current = JSON.stringify(resolvedPrefs);
          setPreferences(resolvedPrefs);
        }

        const cloudScans = scansRes.status === 'fulfilled' ? scansRes.value : [];
        const cloudTranslations =
          translationsRes.status === 'fulfilled' ? translationsRes.value : [];

        // Render only this verified account's cloud records + its own offline queue
        const localScans = loadLocalScanHistory(user.uid);
        const localTranslations = loadLocalTranslationHistory(user.uid);
        setScanHistory(mergeScanHistoryItems([...cloudScans, ...localScans], 25));
        setTranslationHistory(
          mergeTranslationHistoryItems([...cloudTranslations, ...localTranslations], 25)
        );

        // Batch-upload unsynced offline records belonging strictly to this UID when both remote lists loaded cleanly
        if (scansRes.status === 'fulfilled' && translationsRes.status === 'fulfilled') {
          void syncLocalHistoryToCloud(user.uid, cloudScans, cloudTranslations)
            .then((synced) => {
              if (!active) return;
              if (synced.uploadedScans > 0 || synced.uploadedTranslations > 0) {
                setScanHistory(synced.scans);
                setTranslationHistory(synced.translations);
              }
            })
            .catch(() => {
              // Keep merged local items cleanly until next online hydration
            });
        }
      } catch {
        // Fall back seamlessly to this account's local history if Firestore read fails
      }
    };

    void hydrateCloud();
    return () => {
      active = false;
    };
  }, [user, sessionRevision, preferences.localOnlyMode]);

  const updatePreferences = useCallback(
    (updater: (prev: UserPreferences) => UserPreferences) => {
      const next = updater(preferencesRef.current);
      preferencesRef.current = next;
      setPreferences(next);
      if (user && user.emailVerified && !user.isAnonymous && !next.localOnlyMode) {
        const serialized = JSON.stringify(next);
        if (serialized === lastSyncedPrefsJsonRef.current) return;
        if (prefSyncTimerRef.current !== null) {
          window.clearTimeout(prefSyncTimerRef.current);
        }
        prefSyncTimerRef.current = window.setTimeout(() => {
          prefSyncTimerRef.current = null;
          lastSyncedPrefsJsonRef.current = serialized;
          void updateCloudUserPreferences(user, next).catch(() => {
            lastSyncedPrefsJsonRef.current = '';
            // Silently keep local preference if cloud sync is offline
          });
        }, 1000);
      }
    },
    [user]
  );

  const handleNavigate = useCallback((next: ActiveModule) => {
    setActiveModule(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickCheck = useCallback((channel: ScanType, input: string) => {
    const clean = input.trim();
    if (!clean) return;
    if (channel === 'url') {
      setQuickUrlPrefill(clean);
      setActiveModule('url');
    } else if (channel === 'qr') {
      setQuickQrPrefill(clean);
      setActiveModule('qr');
    } else {
      setQuickMessagePrefill(clean);
      setActiveModule('message');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickReportFromScan = useCallback(
    (input: {
      title: string;
      category: CommunityScamReport['category'];
      indicator: string;
      description: string;
      riskLevel: AnalysisReport['riskLevel'];
    }) => {
      const saved = saveLocalCommunityReport({
        ...input,
        reporterAlias: getUiText(uiBundle, 'communityMemberAlias'),
      });

      setCommunityReports((prev) => mergeCommunityReports([saved.report, ...prev]));

      if (user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode && !saved.wasIncremented) {
        void submitCommunityScamReport(user, input)
          .then((cloudCreated) => {
            setCommunityReports((prev) => mergeCommunityReports([cloudCreated, ...prev]));
          })
          .catch((err: unknown) => {
            const errMsg =
              err instanceof Error
                ? localizeServiceMessage(err.message, uiBundle)
                : getUiText(uiBundle, 'countUpdatedLocallyMsg');
            showToast(errMsg, 'info');
          });
      }

      showToast(
        saved.wasIncremented
          ? uiBundle.toastUpdatedReportCount
          : uiBundle.toastSavedReport,
        'success',
        {
          label: uiBundle.toastViewReportsBtn,
          onAction: () => {
            handleNavigate('community');
          },
        }
      );
    },
    [
      user,
      preferences.localOnlyMode,
      showToast,
      handleNavigate,
      uiBundle,
    ]
  );

  const handleScanCompleted = useCallback(
    (report: AnalysisReport, rawInput: string) => {
      if (report.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + report.redaction.redactionCount);
      }

      const snippet = (report.redaction.redactedText || rawInput).trim().slice(0, 220);

      if (user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode) {
        void saveCloudScanRecord(user.uid, report, rawInput)
          .then((saved) => {
            setScanHistory((prev) => mergeScanHistoryItems([saved, ...prev], 25));
          })
          .catch(() => {
            const localItem: ScanHistoryItem = {
              id: makeUiId('local_scan'),
              scanType: report.scanType,
              previewSnippet: snippet,
              riskScore: report.riskScore,
              riskLevel: report.riskLevel,
              scamType: report.scamType,
              language: report.language,
              createdAt: new Date().toISOString(),
              source: 'local',
            };
            saveLocalScanHistory(localItem, user.uid);
            setScanHistory((prev) => mergeScanHistoryItems([localItem, ...prev], 25));
          });
        return;
      }

      const localItem: ScanHistoryItem = {
        id: makeUiId('local_scan'),
        scanType: report.scanType,
        previewSnippet: snippet,
        riskScore: report.riskScore,
        riskLevel: report.riskLevel,
        scamType: report.scamType,
        language: report.language,
        createdAt: new Date().toISOString(),
        source: 'local',
      };
      saveLocalScanHistory(localItem, historyScopeUid);
      setScanHistory((prev) => mergeScanHistoryItems([localItem, ...prev], 25));
    },
    [user, historyScopeUid, preferences.localOnlyMode]
  );

  const handleDeleteHistoryItem = useCallback(
    (item: ScanHistoryItem) => {
      const result = optimisticallyRemoveById(scanHistory, item.id);
      if (!result.removed) return;
      const removedItem = result.removed;
      const removedIndex = result.index;
      setScanHistory(result.next);

      if (removedItem.source === 'local') {
        const remainingLocal = result.next.filter((x) => x.source === 'local');
        clearLocalScanHistory(historyScopeUid);
        remainingLocal
          .slice()
          .reverse()
          .forEach((entry) => saveLocalScanHistory(entry, historyScopeUid));
      }

      let undone = false;
      showToast(`${removedItem.scamType}`, 'info', {
        label: uiBundle.toastUndoBtn,
        onAction: () => {
          undone = true;
          setScanHistory((curr) => restoreRemovedItem(curr, removedItem, removedIndex));
          if (removedItem.source === 'local') {
            saveLocalScanHistory(removedItem, historyScopeUid);
          }
          setToast(null);
        },
      });

      if (removedItem.source === 'cloud' && user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode) {
        window.setTimeout(() => {
          if (undone) return;
          void deleteCloudScanRecord(user.uid, removedItem.id).catch(() => {
            setScanHistory((curr) => restoreRemovedItem(curr, removedItem, removedIndex));
            showToast(getUiText(uiBundle, 'cloudDeleteScanError'), 'error');
          });
        }, 400);
      }
    },
    [scanHistory, user, historyScopeUid, preferences.localOnlyMode, showToast, uiBundle]
  );

  const handleClearLocalHistory = useCallback(async () => {
    const previous = scanHistory;
    clearLocalScanHistory(historyScopeUid);
    setScanHistory([]);
    if (user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode) {
      try {
        await deleteAllCloudScanRecords(user.uid);
      } catch {
        setScanHistory(previous);
        showToast(getUiText(uiBundle, 'cloudDeleteScanError'), 'error');
        return;
      }
    }
    showToast(uiBundle.toastClearedHistory, 'info');
  }, [scanHistory, user, historyScopeUid, preferences.localOnlyMode, showToast, uiBundle]);

  const handleTranslationCompleted = useCallback(
    (rawSourceText: string, result: TextTranslationResult) => {
      if (result.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + result.redaction.redactionCount);
      }

      const sourceSnippet = (result.redaction.redactedText || rawSourceText).trim().slice(0, 220);
      const translatedSnippet = result.translatedText.trim().slice(0, 380);

      if (user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode) {
        void saveCloudTranslationRecord(user.uid, rawSourceText, result)
          .then((saved) => {
            setTranslationHistory((prev) =>
              mergeTranslationHistoryItems([saved, ...prev], 25)
            );
          })
          .catch(() => {
            const localItem: TranslationHistoryItem = {
              id: makeUiId('local_trn'),
              detectedLanguage: result.detectedLanguage,
              targetLanguage: result.targetLanguage,
              sourceSnippet,
              translatedSnippet,
              safetyToneNote: result.safetyToneNote,
              createdAt: new Date().toISOString(),
              source: 'local',
            };
            saveLocalTranslationHistory(localItem, user.uid);
            setTranslationHistory((prev) =>
              mergeTranslationHistoryItems([localItem, ...prev], 25)
            );
          });
        return;
      }

      const localItem: TranslationHistoryItem = {
        id: makeUiId('local_trn'),
        detectedLanguage: result.detectedLanguage,
        targetLanguage: result.targetLanguage,
        sourceSnippet,
        translatedSnippet,
        safetyToneNote: result.safetyToneNote,
        createdAt: new Date().toISOString(),
        source: 'local',
      };
      saveLocalTranslationHistory(localItem, historyScopeUid);
      setTranslationHistory((prev) =>
        mergeTranslationHistoryItems([localItem, ...prev], 25)
      );
    },
    [user, historyScopeUid, preferences.localOnlyMode]
  );

  const handleDeleteTranslationItem = useCallback(
    (item: TranslationHistoryItem) => {
      const result = optimisticallyRemoveById(translationHistory, item.id);
      if (!result.removed) return;
      const removedItem = result.removed;
      const removedIndex = result.index;
      setTranslationHistory(result.next);

      if (removedItem.source === 'local') {
        const remainingLocal = result.next.filter((x) => x.source === 'local');
        clearLocalTranslationHistory(historyScopeUid);
        remainingLocal
          .slice()
          .reverse()
          .forEach((entry) => saveLocalTranslationHistory(entry, historyScopeUid));
      }

      let undone = false;
      showToast(item.detectedLanguage, 'info', {
        label: uiBundle.toastUndoBtn,
        onAction: () => {
          undone = true;
          setTranslationHistory((curr) => restoreRemovedItem(curr, removedItem, removedIndex));
          if (removedItem.source === 'local') {
            saveLocalTranslationHistory(removedItem, historyScopeUid);
          }
          setToast(null);
        },
      });

      if (removedItem.source === 'cloud' && user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode) {
        window.setTimeout(() => {
          if (undone) return;
          void deleteCloudTranslationRecord(user.uid, removedItem.id).catch(() => {
            setTranslationHistory((curr) =>
              restoreRemovedItem(curr, removedItem, removedIndex)
            );
            showToast(getUiText(uiBundle, 'cloudDeleteTranslationError'), 'error');
          });
        }, 400);
      }
    },
    [translationHistory, user, historyScopeUid, preferences.localOnlyMode, showToast, uiBundle]
  );

  const handleClearLocalTranslations = useCallback(async () => {
    const previous = translationHistory;
    clearLocalTranslationHistory(historyScopeUid);
    setTranslationHistory([]);
    if (user && !user.isAnonymous && user.emailVerified && !preferences.localOnlyMode) {
      try {
        await deleteAllCloudTranslationRecords(user.uid);
      } catch {
        setTranslationHistory(previous);
        showToast(getUiText(uiBundle, 'cloudDeleteTranslationError'), 'error');
        return;
      }
    }
    showToast(uiBundle.toastClearedHistory, 'info');
  }, [translationHistory, user, historyScopeUid, preferences.localOnlyMode, showToast, uiBundle]);

  const handleDownloadOfflineDemo = useCallback(() => {
    void import('./utils/offlineDemo')
      .then(({ downloadPortableOfflineDemo }) => {
        const { filename } = downloadPortableOfflineDemo();
        showToast(`${uiBundle.toastOfflineDemoDownloaded} (${filename})`, 'success');
      })
      .catch(() => {
        showToast(uiBundle.toastOfflineDemoError, 'error');
      });
  }, [showToast, uiBundle.toastOfflineDemoDownloaded, uiBundle.toastOfflineDemoError]);

  const savedScanCount = useMemo(
    () => scanHistory.filter((item) => item.source === 'cloud').length,
    [scanHistory]
  );
  const savedTranslationCount = useMemo(
    () => translationHistory.filter((item) => item.source === 'cloud').length,
    [translationHistory]
  );

  const accountLabel = useMemo(() => {
    if (!user) return uiBundle.localBrowserLabel;
    if (user.isAnonymous) return uiBundle.anonymousGuestLabel;
    return user.displayName || user.email || uiBundle.verifiedAccountLabel;
  }, [user, uiBundle.localBrowserLabel, uiBundle.anonymousGuestLabel, uiBundle.verifiedAccountLabel]);

  const navItems: Array<{
    id: ActiveModule;
    label: string;
    Icon: React.ElementType;
  }> = [
    { id: 'overview', label: copy.navOverview, Icon: LayoutDashboard },
    { id: 'url', label: copy.navUrl, Icon: Globe },
    { id: 'message', label: copy.navMessage, Icon: MessageSquareWarning },
    { id: 'awareness', label: uiBundle.awarenessNav, Icon: BookOpenCheck },
    { id: 'community', label: uiBundle.recentReportsNav, Icon: Users },
    { id: 'qr', label: copy.navQr, Icon: QrCode },
    { id: 'translate', label: copy.navTranslate, Icon: Languages },
  ];

  const isTamil = preferences.preferredLanguage === 'ta';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] dark:bg-[#070B12] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F172A] dark:focus:bg-[#2DD4BF] focus:text-white dark:focus:text-[#042F2E] focus:text-xs focus:font-semibold"
      >
        {uiBundle.skipToContentLabel}
      </a>

      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        data-testid="language-live-announcer"
      >
        {liveLanguageAnnouncement}
      </div>

      {/* Top Enterprise Security Workspace Header */}
      <header className="no-print relative md:sticky md:top-0 z-40 bg-white/95 dark:bg-[#101827]/95 backdrop-blur border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Primary Brand + Global Utility Controls */}
          <div className="py-2.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="order-1 me-auto lg:me-0 flex items-center gap-2.5 text-start shrink-0 rounded-lg focus:outline-none"
            >
              <CyberkavachLogo size={30} />
              <div>
                <div className="font-brand text-base sm:text-[1.125rem] font-extrabold tracking-[0.06em] text-[#0F172A] dark:text-[#F1F5F9] leading-none">
                  CYBERKAVACH
                </div>
                <div className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] hidden sm:block mt-1">
                  {copy.tagline}
                </div>
              </div>
            </button>

            {/* Quick English / Tamil Switch + 57-Language Picker */}
            <div className="order-3 lg:order-2 w-full sm:w-auto lg:ms-auto flex items-center gap-1.5 sm:gap-2">
              <div
                role="group"
                aria-label={copy.languageLabel}
                className="inline-flex items-center p-0.5 rounded-lg border border-slate-300 dark:border-[#2D3F59] bg-[#F8FAFC] dark:bg-[#0B111C] shrink-0"
              >
                <button
                  type="button"
                  data-testid="quick-lang-en"
                  aria-pressed={preferences.preferredLanguage === 'en'}
                  onClick={() =>
                    updatePreferences((prev) => ({ ...prev, preferredLanguage: 'en' }))
                  }
                  className={`px-2.5 py-1 min-h-[40px] sm:min-h-[34px] min-w-[40px] text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    preferences.preferredLanguage === 'en'
                      ? 'bg-[#0F172A] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] font-semibold'
                      : 'text-slate-600 dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  data-testid="quick-lang-ta"
                  aria-pressed={isTamil}
                  onClick={() =>
                    updatePreferences((prev) => ({ ...prev, preferredLanguage: 'ta' }))
                  }
                  className={`px-2.5 py-1 min-h-[40px] sm:min-h-[34px] min-w-[44px] text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isTamil
                      ? 'bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] font-semibold'
                      : 'text-slate-600 dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  தமிழ்
                </button>
              </div>

              <div className="flex-1 sm:w-48 sm:flex-none min-w-0">
                <LanguagePicker
                  id="header-ui-language"
                  ariaLabel={copy.languageLabel}
                  testId="ui-language-picker"
                  value={preferences.preferredLanguage}
                  onChange={(code) => {
                    if (isSupportedUiLanguage(code)) {
                      updatePreferences((prev) => ({
                        ...prev,
                        preferredLanguage: code,
                      }));
                    }
                  }}
                  groups={UI_REGION_GROUPS}
                  size="sm"
                  align="right"
                  placement="bottom"
                  labels={{
                    searchPlaceholder: uiBundle.pickerSearchPlaceholder,
                    allLabel: uiBundle.pickerAllLabel,
                    noMatchLabel: uiBundle.pickerNoMatchLabel,
                    showAllBtn: uiBundle.pickerShowAllBtn,
                    languagesCountLabel: uiBundle.pickerLanguagesCountLabel,
                    dialogAriaLabel: getUiText(uiBundle, 'pickerDialogAriaLabel'),
                    searchAriaLabel: getUiText(uiBundle, 'pickerSearchAriaLabel'),
                    clearSearchAriaLabel: getUiText(uiBundle, 'pickerClearSearchAriaLabel'),
                    regionFilterAriaLabel: getUiText(uiBundle, 'pickerRegionFilterAriaLabel'),
                    listboxAriaLabel: getUiText(uiBundle, 'pickerListboxAriaLabel'),
                  }}
                />
              </div>

              {isTranslatingUi && (
                <span
                  data-testid="ui-translating-indicator"
                  className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0"
                >
                  {uiBundle.translatingUiLabel}
                </span>
              )}
            </div>

            {/* Accessibility & Local-Only Controls */}
            <div className="order-4 lg:order-3 w-full sm:w-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() =>
                  updatePreferences((prev) => ({
                    ...prev,
                    largeTextMode: !prev.largeTextMode,
                  }))
                }
                aria-pressed={preferences.largeTextMode}
                aria-label={copy.largeTextLabel}
                title={copy.largeTextLabel}
                data-testid="large-text-toggle-btn"
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[40px] sm:min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  preferences.largeTextMode
                    ? 'bg-teal-50 dark:bg-[#2DD4BF]/15 border-teal-400 dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'bg-white dark:bg-[#0B111C] border-slate-300 dark:border-[#2D3F59] text-slate-700 dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#162235]'
                }`}
              >
                <TypeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{uiBundle.textPlusLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setHighContrastMode((prev) => !prev)}
                aria-pressed={highContrastMode}
                aria-label={uiBundle.contrastLabel}
                title={uiBundle.contrastLabel}
                data-testid="contrast-toggle-btn"
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[40px] sm:min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  highContrastMode
                    ? 'bg-teal-50 dark:bg-[#2DD4BF]/15 border-teal-400 dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'bg-white dark:bg-[#0B111C] border-slate-300 dark:border-[#2D3F59] text-slate-700 dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#162235]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{uiBundle.contrastLabel}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  updatePreferences((prev) => ({
                    ...prev,
                    localOnlyMode: !prev.localOnlyMode,
                  }))
                }
                aria-pressed={preferences.localOnlyMode}
                aria-label={copy.localOnlyLabel}
                title={copy.localOnlyLabel}
                data-testid="local-only-toggle-btn"
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[40px] sm:min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  preferences.localOnlyMode
                    ? 'bg-teal-50 dark:bg-[#2DD4BF]/15 border-teal-400 dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'bg-white dark:bg-[#0B111C] border-slate-300 dark:border-[#2D3F59] text-slate-700 dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#162235]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{uiBundle.localOnlyShortLabel}</span>
              </button>
            </div>

            {/* Theme + Account Menu */}
            <div className="order-2 lg:order-4 flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  updatePreferences((prev) => ({ ...prev, darkMode: !prev.darkMode }))
                }
                aria-pressed={preferences.darkMode}
                aria-label={copy.darkThemeLabel}
                title={copy.darkThemeLabel}
                data-testid="theme-toggle-btn"
                className="p-2 min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-[#2D3F59] bg-white dark:bg-[#0B111C] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#162235] transition-colors shrink-0"
              >
                {preferences.darkMode ? (
                  <Sun className="w-4 h-4 text-[#2DD4BF]" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0F172A]" aria-hidden="true" />
                )}
              </button>

              <AccountMenu
                user={user}
                isAdmin={isAdmin}
                authReady={authReady}
                isAuthenticating={isAuthenticating}
                localOnlyMode={preferences.localOnlyMode}
                savedScanCount={savedScanCount}
                savedTranslationCount={savedTranslationCount}
                copy={copy}
                bundle={uiBundle}
                onOpenSignIn={() => openSignInModal('signin')}
                onSwitchGoogleAccount={() => void switchAccount()}
                onResendVerification={() => void resendVerification()}
                onRefreshSession={() => void refreshSession()}
                onSignOut={() => void signOut()}
              />
            </div>
          </div>

          {/* Primary Navigation Rail */}
          <nav
            aria-label={uiBundle.navAriaLabel}
            className="flex items-center justify-between gap-2 py-2 border-t border-slate-200/80 dark:border-[#1E293B] overflow-x-auto snap-x snap-proximity md:overflow-visible md:flex-wrap no-scrollbar"
          >
            <div className="flex items-center gap-1 md:flex-wrap">
              {navItems.map(({ id, label, Icon }) => {
                const active = activeModule === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`nav-tab-${id}`}
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={() => prefetchModule(id)}
                    onFocus={() => prefetchModule(id)}
                    onClick={() => handleNavigate(id)}
                    className={`snap-start inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] sm:min-h-[36px] text-xs sm:text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0F172A] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] font-semibold'
                        : 'text-slate-600 dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#162235]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="nav-tab-guide"
              aria-current={activeModule === 'guide' ? 'page' : undefined}
              onMouseEnter={() => prefetchModule('guide')}
              onFocus={() => prefetchModule('guide')}
              onClick={() => handleNavigate('guide')}
              className={`snap-start inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] sm:min-h-[36px] text-xs sm:text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeModule === 'guide'
                  ? 'bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] font-semibold'
                  : 'text-[#0F766E] dark:text-[#2DD4BF] hover:bg-teal-50 dark:hover:bg-[#162235]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{uiBundle.howToUseBtn}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {uiTranslationNotice && (
          <div
            role="status"
            data-testid="ui-translation-notice"
            className="no-print p-3.5 rounded-xl bg-amber-50 dark:bg-[#F59E0B]/10 border border-amber-200 dark:border-[#F59E0B]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-[#F1F5F9]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
              <span>
                {uiTranslationNotice === 'local_only_uncached'
                  ? uiBundle.translateLocalOnlyNotice
                  : uiTranslationNotice === 'auth_required'
                    ? uiBundle.translateAuthRequiredNotice
                    : uiBundle.translateFallbackNotice}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {uiTranslationNotice === 'auth_required' && !user && (
                <button
                  type="button"
                  onClick={() => openSignInModal('signin')}
                  className="px-3 py-1.5 min-h-[40px] sm:min-h-[32px] font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors whitespace-nowrap"
                >
                  {uiBundle.signInBtnShort}
                </button>
              )}
              <button
                type="button"
                onClick={() => setUiTranslationNotice(null)}
                className="font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap"
              >
                {uiBundle.dismissLabel}
              </button>
            </div>
          </div>
        )}

        {authError && !isSignInModalOpen && (
          <div
            role="alert"
            data-testid="global-auth-error"
            className="no-print p-3.5 rounded-xl bg-red-50 dark:bg-[#EF4444]/10 border border-red-200 dark:border-[#EF4444]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-[#DC2626] dark:text-[#FCA5A5]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444] shrink-0" aria-hidden="true" />
              <span>{localizeServiceMessage(authError, uiBundle)}</span>
            </div>
            <button
              type="button"
              onClick={clearAuthError}
              className="font-medium text-[#DC2626] dark:text-[#FCA5A5] hover:underline whitespace-nowrap"
            >
              {uiBundle.dismissLabel}
            </button>
          </div>
        )}

        {authNotice && !isSignInModalOpen && (
          <div
            role="status"
            className="no-print p-3.5 rounded-xl bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#2D3F59] flex flex-wrap items-center justify-between gap-3 text-xs text-[#0F172A] dark:text-[#F1F5F9]"
          >
            <span>{localizeServiceMessage(authNotice, uiBundle)}</span>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap"
            >
              {uiBundle.dismissLabel}
            </button>
          </div>
        )}

        {user && !user.isAnonymous && !user.emailVerified && (
          <div
            role="status"
            className="no-print p-3.5 rounded-xl bg-amber-50 dark:bg-[#F59E0B]/10 border border-amber-200 dark:border-[#F59E0B]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-[#F1F5F9]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
              <span>
                {uiBundle.verifyEmailBannerText}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void resendVerification()}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#101827] border border-amber-300 dark:border-[#2D3F59] font-medium hover:bg-amber-100/60 dark:hover:bg-[#162235] transition-colors text-center"
              >
                {uiBundle.resendEmailShortBtn}
              </button>
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void refreshSession()}
                className="px-2.5 py-1 rounded-lg bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] font-medium hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] transition-colors text-center"
              >
                {uiBundle.refreshStatusShortBtn}
              </button>
            </div>
          </div>
        )}

        {activeModule === 'overview' && (
          <OverviewView
            language={preferences.preferredLanguage}
            copy={copy}
            bundle={uiBundle}
            scanHistory={scanHistory}
            communityReports={communityReports}
            totalRedactions={totalRedactions}
            accountLabel={accountLabel}
            localOnlyMode={preferences.localOnlyMode}
            onToggleLocalOnly={() =>
              updatePreferences((prev) => ({
                ...prev,
                localOnlyMode: !prev.localOnlyMode,
              }))
            }
            onNavigate={handleNavigate}
            onQuickCheck={handleQuickCheck}
            onDeleteHistoryItem={handleDeleteHistoryItem}
            onClearLocalHistory={handleClearLocalHistory}
          />
        )}

        <Suspense
          fallback={
            <div
              role="status"
              aria-busy="true"
              aria-label={copy.tagline}
              className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl p-8 space-y-4"
            >
              <div className="h-6 w-48 bg-slate-200 dark:bg-[#1E293B] rounded-lg animate-pulse" />
              <div className="h-24 w-full bg-slate-100 dark:bg-[#0B111C] rounded-xl animate-pulse" />
            </div>
          }
        >
          {activeModule === 'url' && (
            <UrlScannerView
              language={preferences.preferredLanguage}
              copy={copy}
              bundle={uiBundle}
              localOnlyMode={preferences.localOnlyMode}
              prefillUrl={quickUrlPrefill}
              onClearPrefill={() => setQuickUrlPrefill(null)}
              onScanCompleted={handleScanCompleted}
              onSummaryCopied={() =>
                showToast(uiBundle.toastCopiedSummary, 'success')
              }
              onQuickReportScam={handleQuickReportFromScan}
            />
          )}

          {activeModule === 'message' && (
            <MessageScannerView
              language={preferences.preferredLanguage}
              copy={copy}
              bundle={uiBundle}
              localOnlyMode={preferences.localOnlyMode}
              prefillText={quickMessagePrefill}
              onClearPrefill={() => setQuickMessagePrefill(null)}
              onScanCompleted={handleScanCompleted}
              onSummaryCopied={() =>
                showToast(uiBundle.toastCopiedSummary, 'success')
              }
              onQuickReportScam={handleQuickReportFromScan}
            />
          )}

          {activeModule === 'awareness' && (
            <AwarenessView
              bundle={uiBundle}
              onCheckExample={handleQuickCheck}
            />
          )}

          {activeModule === 'qr' && (
            <QrScannerView
              language={preferences.preferredLanguage}
              copy={copy}
              bundle={uiBundle}
              localOnlyMode={preferences.localOnlyMode}
              prefillPayload={quickQrPrefill}
              onClearPrefill={() => setQuickQrPrefill(null)}
              onScanCompleted={handleScanCompleted}
              onSummaryCopied={() =>
                showToast(uiBundle.toastCopiedSummary, 'success')
              }
              onQuickReportScam={handleQuickReportFromScan}
            />
          )}

          {activeModule === 'translate' && (
            <TranslatorView
              language={preferences.preferredLanguage}
              copy={copy}
              bundle={uiBundle}
              localOnlyMode={preferences.localOnlyMode}
              defaultTargetLanguage={preferences.defaultTranslationTarget}
              onDefaultTargetLanguageChange={(lang: TranslationLanguageCode) =>
                updatePreferences((prev) => ({
                  ...prev,
                  defaultTranslationTarget: lang,
                }))
              }
              translationHistory={translationHistory}
              onTranslationCompleted={handleTranslationCompleted}
              onDeleteTranslationItem={handleDeleteTranslationItem}
              onClearLocalTranslations={handleClearLocalTranslations}
              onDisableLocalOnly={() =>
                updatePreferences((prev) => ({ ...prev, localOnlyMode: false }))
              }
              onSendToMessageScanner={(text) => handleQuickCheck('message', text)}
            />
          )}

          {activeModule === 'community' && (
            <CommunityWatchView
              user={user}
              isAdmin={isAdmin}
              language={preferences.preferredLanguage}
              localOnlyMode={preferences.localOnlyMode}
              bundle={uiBundle}
              reports={communityReports}
              isLoadingReports={isLoadingReports}
              prefill={communityPrefill}
              onClearPrefill={() => setCommunityPrefill(null)}
              onReportSubmitted={(created) =>
                setCommunityReports((prev) => mergeCommunityReports([created, ...prev]))
              }
              onReportUpdated={(reportId, patch) =>
                setCommunityReports((prev) =>
                  prev.map((item) => (item.id === reportId ? { ...item, ...patch } : item))
                )
              }
              onInspectIndicator={(indicator) => {
                const detection = classifyThreatInput(indicator);
                handleQuickCheck(detection.channel, detection.normalized || indicator);
              }}
              onNotify={(message, tone) => showToast(message, tone)}
            />
          )}

          {activeModule === 'guide' && (
            <HowToUseView
              bundle={guideBundle}
              uiBundle={uiBundle}
              localOnlyMode={preferences.localOnlyMode}
              darkMode={preferences.darkMode}
              largeTextMode={preferences.largeTextMode}
              highContrastMode={highContrastMode}
              onToggleLocalOnly={() =>
                updatePreferences((prev) => ({
                  ...prev,
                  localOnlyMode: !prev.localOnlyMode,
                }))
              }
              onToggleDarkMode={() =>
                updatePreferences((prev) => ({
                  ...prev,
                  darkMode: !prev.darkMode,
                }))
              }
              onToggleLargeText={() =>
                updatePreferences((prev) => ({
                  ...prev,
                  largeTextMode: !prev.largeTextMode,
                }))
              }
              onToggleHighContrast={() => setHighContrastMode((prev) => !prev)}
              onNavigate={handleNavigate}
              onQuickCheck={handleQuickCheck}
              onDownloadOfflineDemo={handleDownloadOfflineDemo}
            />
          )}
        </Suspense>
      </main>

      {/* Workspace Footer with Prominent Disclaimer */}
      <footer className="no-print border-t border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101827] mt-auto pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-600 dark:text-[#94A3B8]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#0F172A] dark:text-[#F1F5F9] font-medium">
              <ShieldCheck className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
              <span className="font-brand font-bold tracking-[0.06em] text-[13px]">CYBERKAVACH</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0F766E] dark:text-[#2DD4BF]">{copy.tagline}</span>
            </div>
            <p className="font-medium text-[#0F172A] dark:text-[#F1F5F9]" data-testid="footer-disclaimer">
              {uiBundle.disclaimerText}
            </p>
            <p className="text-slate-500 dark:text-[#94A3B8]">
              {uiBundle.footerHelplinePrefix}{' '}
              <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9]">cybercrime.gov.in</strong>{' '}
              {uiBundle.footerHelplineMiddle}{' '}
              <strong className="font-mono text-[#0F766E] dark:text-[#2DD4BF]">1930</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-lg transition-colors text-center"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
              <span>{uiBundle.howToUseBtn}</span>
            </button>
            <button
              type="button"
              data-testid="footer-download-offline-demo-btn"
              onClick={handleDownloadOfflineDemo}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] rounded-lg transition-colors text-center"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{uiBundle.offlineDemoBtn}</span>
            </button>
          </div>
        </div>
      </footer>

      {isSignInModalOpen && (
        <Suspense fallback={null}>
          <SignInModal bundle={uiBundle} />
        </Suspense>
      )}
      <ToastBanner
        toast={toast}
        closeLabel={uiBundle.closeToastAriaLabel}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CyberkavachWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
