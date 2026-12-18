import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { testFirestoreConnection } from './lib/firebase';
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
  loadLocalCommunityReports,
  loadLocalScanHistory,
  loadLocalTranslationHistory,
  saveCloudScanRecord,
  saveCloudTranslationRecord,
  saveLocalCommunityReport,
  saveLocalScanHistory,
  saveLocalTranslationHistory,
  submitCommunityScamReport,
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
  detectPreferredDarkMode,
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
import { downloadPortableOfflineDemo } from './utils/offlineDemo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CyberkavachLogo } from './components/CyberkavachLogo';
import { LanguagePicker } from './components/LanguagePicker';
import { AccountMenu } from './components/AccountMenu';
import { SignInModal } from './components/SignInModal';
import { ToastBanner, type ToastNotice } from './components/ToastBanner';
import { OverviewView } from './components/OverviewView';
import { MessageScannerView } from './components/MessageScannerView';
import { UrlScannerView } from './components/UrlScannerView';
import { QrScannerView } from './components/QrScannerView';
import { TranslatorView } from './components/TranslatorView';
import { AwarenessView } from './components/AwarenessView';
import {
  CommunityWatchView,
  type CommunityReportPrefill,
} from './components/CommunityWatchView';
import { HowToUseView } from './components/HowToUseView';

const PREFERENCES_STORAGE_KEY = 'cyberkavach_preferences_v1';
const HIGH_CONTRAST_STORAGE_KEY = 'cyberkavach_high_contrast_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  preferredLanguage: 'en',
  defaultTranslationTarget: 'en',
  largeTextMode: false,
  darkMode: false,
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
        darkMode: detectPreferredDarkMode(),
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
          : detectPreferredDarkMode(),
      localOnlyMode:
        typeof parsed.localOnlyMode === 'boolean'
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
    authNotice,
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

  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>(() =>
    loadLocalScanHistory()
  );
  const [translationHistory, setTranslationHistory] = useState<TranslationHistoryItem[]>(() =>
    loadLocalTranslationHistory()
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
  }, [preferences.preferredLanguage, preferences.localOnlyMode, Boolean(user)]);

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
  }, [activeModule, preferences.preferredLanguage, preferences.localOnlyMode]);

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

  // Initial & auth-scoped Firestore public + own Community Watch report load
  useEffect(() => {
    let active = true;
    const loadReports = async () => {
      setIsLoadingReports(true);
      try {
        const online = await testFirestoreConnection();
        if (!online || !active) {
          return;
        }
        const live = await fetchCommunityScamReports(user, isAdmin);
        if (!active) return;
        const local = loadLocalCommunityReports();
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
  }, [user, isAdmin]);

  // Hydrate cloud preferences & private scan/translation histories for verified accounts
  useEffect(() => {
    let active = true;
    if (!user || !user.emailVerified) {
      setScanHistory(loadLocalScanHistory());
      setTranslationHistory(loadLocalTranslationHistory());
      return;
    }

    const hydrateCloud = async () => {
      try {
        const [cloudPrefs, cloudScans, cloudTranslations] = await Promise.all([
          syncUserProfile(user, preferences),
          fetchCloudScanHistory(user.uid),
          fetchCloudTranslationHistory(user.uid),
        ]);
        if (!active) return;
        setPreferences((prev) => ({
          ...cloudPrefs,
          localOnlyMode:
            typeof cloudPrefs.localOnlyMode === 'boolean'
              ? cloudPrefs.localOnlyMode
              : prev.localOnlyMode,
        }));
        const localScans = loadLocalScanHistory();
        setScanHistory(mergeScanHistoryItems([...cloudScans, ...localScans], 25));

        const localTrn = loadLocalTranslationHistory();
        setTranslationHistory(
          mergeTranslationHistoryItems([...cloudTranslations, ...localTrn], 25)
        );
      } catch {
        // Fall back seamlessly to local history if Firestore read fails
      }
    };

    void hydrateCloud();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, user?.emailVerified, sessionRevision]);

  const updatePreferences = useCallback(
    (updater: (prev: UserPreferences) => UserPreferences) => {
      setPreferences((prev) => {
        const next = updater(prev);
        if (user && user.emailVerified) {
          void updateCloudUserPreferences(user, next).catch(() => {
            // Silently keep local preference if cloud sync is offline
          });
        }
        return next;
      });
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

      if (user && user.emailVerified && !saved.wasIncremented) {
        void submitCommunityScamReport(user, input)
          .then((cloudCreated) => {
            setCommunityReports((prev) => mergeCommunityReports([cloudCreated, ...prev]));
          })
          .catch(() => {
            // Local storage report already persisted cleanly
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
      showToast,
      handleNavigate,
      uiBundle.toastUpdatedReportCount,
      uiBundle.toastSavedReport,
      uiBundle.toastViewReportsBtn,
    ]
  );

  const handleScanCompleted = useCallback(
    (report: AnalysisReport, rawInput: string) => {
      if (report.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + report.redaction.redactionCount);
      }

      const snippet = (report.redaction.redactedText || rawInput).trim().slice(0, 220);

      if (user && user.emailVerified && !preferences.localOnlyMode) {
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
            saveLocalScanHistory(localItem);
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
      saveLocalScanHistory(localItem);
      setScanHistory((prev) => mergeScanHistoryItems([localItem, ...prev], 25));
    },
    [user, preferences.localOnlyMode]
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
        clearLocalScanHistory();
        remainingLocal.slice().reverse().forEach((entry) => saveLocalScanHistory(entry));
      }

      let undone = false;
      showToast(`${removedItem.scamType}`, 'info', {
        label: uiBundle.toastUndoBtn,
        onAction: () => {
          undone = true;
          setScanHistory((curr) => restoreRemovedItem(curr, removedItem, removedIndex));
          if (removedItem.source === 'local') {
            saveLocalScanHistory(removedItem);
          }
          setToast(null);
        },
      });

      if (removedItem.source === 'cloud' && user && user.emailVerified) {
        window.setTimeout(() => {
          if (undone) return;
          void deleteCloudScanRecord(user.uid, removedItem.id).catch(() => {
            setScanHistory((curr) => restoreRemovedItem(curr, removedItem, removedIndex));
            showToast(getUiText(uiBundle, 'cloudDeleteScanError'), 'error');
          });
        }, 400);
      }
    },
    [scanHistory, user, showToast, uiBundle]
  );

  const handleClearLocalHistory = useCallback(() => {
    const previous = scanHistory;
    clearLocalScanHistory();
    setScanHistory([]);
    if (user && user.emailVerified && previous.some((item) => item.source === 'cloud')) {
      void deleteAllCloudScanRecords(user.uid).catch(() => {
        setScanHistory(previous);
        showToast(getUiText(uiBundle, 'cloudDeleteScanError'), 'error');
      });
    }
    showToast(uiBundle.toastClearedHistory, 'info');
  }, [scanHistory, user, showToast, uiBundle]);

  const handleTranslationCompleted = useCallback(
    (rawSourceText: string, result: TextTranslationResult) => {
      if (result.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + result.redaction.redactionCount);
      }

      const sourceSnippet = (result.redaction.redactedText || rawSourceText).trim().slice(0, 220);
      const translatedSnippet = result.translatedText.trim().slice(0, 380);

      if (user && user.emailVerified) {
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
            saveLocalTranslationHistory(localItem);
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
      saveLocalTranslationHistory(localItem);
      setTranslationHistory((prev) =>
        mergeTranslationHistoryItems([localItem, ...prev], 25)
      );
    },
    [user]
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
        clearLocalTranslationHistory();
        remainingLocal
          .slice()
          .reverse()
          .forEach((entry) => saveLocalTranslationHistory(entry));
      }

      let undone = false;
      showToast(item.detectedLanguage, 'info', {
        label: uiBundle.toastUndoBtn,
        onAction: () => {
          undone = true;
          setTranslationHistory((curr) => restoreRemovedItem(curr, removedItem, removedIndex));
          if (removedItem.source === 'local') {
            saveLocalTranslationHistory(removedItem);
          }
          setToast(null);
        },
      });

      if (removedItem.source === 'cloud' && user && user.emailVerified) {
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
    [translationHistory, user, showToast, uiBundle]
  );

  const handleClearLocalTranslations = useCallback(() => {
    const previous = translationHistory;
    clearLocalTranslationHistory();
    setTranslationHistory([]);
    if (user && user.emailVerified && previous.some((item) => item.source === 'cloud')) {
      void deleteAllCloudTranslationRecords(user.uid).catch(() => {
        setTranslationHistory(previous);
        showToast(getUiText(uiBundle, 'cloudDeleteTranslationError'), 'error');
      });
    }
    showToast(uiBundle.toastClearedHistory, 'info');
  }, [translationHistory, user, showToast, uiBundle]);

  const handleDownloadOfflineDemo = useCallback(() => {
    try {
      const { filename } = downloadPortableOfflineDemo();
      showToast(`${uiBundle.toastOfflineDemoDownloaded} (${filename})`, 'success');
    } catch {
      showToast(uiBundle.toastOfflineDemoError, 'error');
    }
  }, [showToast, uiBundle.toastOfflineDemoDownloaded, uiBundle.toastOfflineDemoError]);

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
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#09111e] text-[#0F294A] dark:text-[#eef4fb] transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F294A] focus:text-white focus:text-xs focus:font-semibold"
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

      {/* Top Workspace Header */}
      <header className="no-print sticky top-0 z-40 bg-white/95 dark:bg-[#111b2b]/95 backdrop-blur border-b border-slate-200 dark:border-[#24344d]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          {/* Top Utility Row */}
          <div className="min-h-16 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="order-1 flex items-center gap-2 sm:gap-2.5 text-start shrink-0 rounded-lg focus:outline-none"
            >
              <CyberkavachLogo size={26} />
              <div>
                <div className="font-display text-sm sm:text-lg font-bold tracking-tight text-[#0F294A] dark:text-[#eef4fb] leading-none">
                  CyberKavach
                </div>
                <div className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 hidden sm:block mt-0.5">
                  {copy.tagline}
                </div>
              </div>
            </button>

            {/* Instant 1-Click English / Tamil Toggle */}
            <div
              role="group"
              aria-label={copy.languageLabel}
              className="order-2 ms-auto inline-flex items-center p-0.5 rounded-lg border border-slate-300 dark:border-[#2d405e] bg-[#f8fafc] dark:bg-[#0b1320] shrink-0"
            >
              <button
                type="button"
                data-testid="quick-lang-en"
                aria-pressed={preferences.preferredLanguage === 'en'}
                onClick={() =>
                  updatePreferences((prev) => ({ ...prev, preferredLanguage: 'en' }))
                }
                className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  preferences.preferredLanguage === 'en'
                    ? 'bg-[#0F294A] dark:bg-[#38BDF8] text-white dark:text-[#071526]'
                    : 'text-slate-600 dark:text-[#b2c4da] hover:text-[#0F294A] dark:hover:text-white'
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
                className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isTamil
                    ? 'bg-orange-600 dark:bg-orange-400 text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-[#b2c4da] hover:text-[#0F294A] dark:hover:text-white'
                }`}
              >
                தமிழ்
              </button>
            </div>

            <div className="order-4 w-full sm:order-3 sm:w-48 shrink-0 flex items-center gap-2">
              <div className="flex-1 min-w-0">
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
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/60 whitespace-nowrap shrink-0"
                >
                  {uiBundle.translatingUiLabel}
                </span>
              )}
            </div>

            {/* Right Utility Controls */}
            <div className="order-3 sm:order-4 flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  updatePreferences((prev) => ({ ...prev, darkMode: !prev.darkMode }))
                }
                aria-pressed={preferences.darkMode}
                aria-label={copy.darkThemeLabel}
                title={copy.darkThemeLabel}
                data-testid="theme-toggle-btn"
                className="p-2 rounded-lg border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#162236] text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-50 dark:hover:bg-[#1d2d47] transition-colors shrink-0"
              >
                {preferences.darkMode ? (
                  <Sun className="w-4 h-4 text-orange-400" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0F294A]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  updatePreferences((prev) => ({
                    ...prev,
                    largeTextMode: !prev.largeTextMode,
                  }))
                }
                aria-pressed={preferences.largeTextMode}
                title={copy.largeTextLabel}
                data-testid="large-text-toggle-btn"
                className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  preferences.largeTextMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-300'
                    : 'bg-white dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] text-slate-700 dark:text-[#c7d6e8] hover:bg-slate-50 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uiBundle.textPlusLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setHighContrastMode((prev) => !prev)}
                aria-pressed={highContrastMode}
                title={uiBundle.contrastLabel}
                data-testid="contrast-toggle-btn"
                className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  highContrastMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-300'
                    : 'bg-white dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] text-slate-700 dark:text-[#c7d6e8] hover:bg-slate-50 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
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
                title={copy.localOnlyLabel}
                data-testid="local-only-toggle-btn"
                className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  preferences.localOnlyMode
                    ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-300'
                    : 'bg-white dark:bg-[#162236] border-slate-300 dark:border-[#2d405e] text-slate-700 dark:text-[#c7d6e8] hover:bg-slate-50 dark:hover:bg-[#1d2d47]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uiBundle.localOnlyShortLabel}</span>
              </button>

              <AccountMenu
                user={user}
                isAdmin={isAdmin}
                authReady={authReady}
                isAuthenticating={isAuthenticating}
                localOnlyMode={preferences.localOnlyMode}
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

          {/* Primary Navigation Strip */}
          <nav
            aria-label={uiBundle.navAriaLabel}
            className="flex items-center justify-between gap-2 pb-2.5 overflow-x-auto md:overflow-visible md:flex-wrap no-scrollbar"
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
                    onClick={() => handleNavigate(id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0F294A] dark:bg-[#38BDF8] text-white dark:text-[#071526] font-semibold'
                        : 'text-slate-600 dark:text-[#b2c4da] hover:text-[#0F294A] dark:hover:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#162236]'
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
              onClick={() => handleNavigate('guide')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeModule === 'guide'
                  ? 'bg-orange-600 dark:bg-orange-400 text-white dark:text-slate-950 font-semibold'
                  : 'text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{uiBundle.howToUseBtn}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        {uiTranslationNotice && (
          <div
            role="status"
            data-testid="ui-translation-notice"
            className="no-print p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" aria-hidden="true" />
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
                  className="px-3 py-1 font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-lg transition-colors whitespace-nowrap"
                >
                  {uiBundle.signInBtnShort}
                </button>
              )}
              <button
                type="button"
                onClick={() => setUiTranslationNotice(null)}
                className="font-semibold text-orange-700 dark:text-orange-300 hover:underline whitespace-nowrap"
              >
                {uiBundle.dismissLabel}
              </button>
            </div>
          </div>
        )}

        {authNotice && !isSignInModalOpen && (
          <div
            role="status"
            className="no-print p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-[#0F294A] dark:text-blue-100"
          >
            <span>{localizeServiceMessage(authNotice, uiBundle)}</span>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap"
            >
              {uiBundle.dismissLabel}
            </button>
          </div>
        )}

        {user && !user.isAnonymous && !user.emailVerified && (
          <div
            role="status"
            className="no-print p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" aria-hidden="true" />
              <span>
                {uiBundle.verifyEmailBannerText}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void resendVerification()}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#162236] border border-amber-300 dark:border-amber-700/70 font-semibold hover:bg-amber-100/60 transition-colors text-center"
              >
                {uiBundle.resendEmailShortBtn}
              </button>
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void refreshSession()}
                className="px-2.5 py-1 rounded-lg bg-orange-600 text-white font-semibold hover:bg-orange-700 transition-colors text-center"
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
              if (/^(upi|paytmmp|phonepe|gpay):\/\//i.test(indicator)) {
                handleQuickCheck('qr', indicator);
              } else if (/^https?:\/\//i.test(indicator)) {
                handleQuickCheck('url', indicator);
              } else {
                handleQuickCheck('message', indicator);
              }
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
      </main>

      {/* Workspace Footer with Prominent Disclaimer */}
      <footer className="no-print border-t border-slate-200 dark:border-[#24344d] bg-white dark:bg-[#111b2b] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-600 dark:text-[#b2c4da]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#0F294A] dark:text-[#eef4fb] font-bold">
              <ShieldCheck className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
              <span>CyberKavach · {copy.tagline}</span>
            </div>
            <p className="font-medium text-[#0F294A] dark:text-[#eef4fb]" data-testid="footer-disclaimer">
              {uiBundle.disclaimerText}
            </p>
            <p className="text-slate-500 dark:text-[#96abc6]">
              {uiBundle.footerHelplinePrefix}{' '}
              <strong className="text-[#0F294A] dark:text-[#38BDF8]">cybercrime.gov.in</strong>{' '}
              {uiBundle.footerHelplineMiddle}{' '}
              <strong className="text-orange-600 dark:text-orange-400">1930</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] bg-[#f8fafc] dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-100 dark:hover:bg-[#1d2d47] rounded-lg transition-colors text-center"
            >
              <HelpCircle className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
              <span>{uiBundle.howToUseBtn}</span>
            </button>
            <button
              type="button"
              data-testid="footer-download-offline-demo-btn"
              onClick={handleDownloadOfflineDemo}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-lg transition-colors text-center"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{uiBundle.offlineDemoBtn}</span>
            </button>
          </div>
        </div>
      </footer>

      <SignInModal bundle={uiBundle} />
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
