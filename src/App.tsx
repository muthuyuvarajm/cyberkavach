import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Contrast,
  Download,
  Globe,
  Languages,
  LayoutDashboard,
  Menu,
  MessageSquareWarning,
  Moon,
  QrCode,
  Sun,
  Type as TypeIcon,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  SEEDED_COMMUNITY_REPORTS,
  UI_REGION_GROUPS,
  UI_TRANSLATIONS,
} from './data/translations';
import type {
  ActiveModule,
  AnalysisReport,
  CommunityScamReport,
  ScanHistoryItem,
  ScanType,
  SupportedLanguage,
  TextTranslationResult,
  TranslationHistoryItem,
} from './types/cyberkavach';
import {
  isSupportedUiLanguage,
  type TranslationLanguageCode,
} from './utils/translationHelpers';
import {
  clearLocalScanHistory,
  clearLocalTranslationHistory,
  deleteCloudScanRecord,
  deleteCloudTranslationRecord,
  fetchCloudScanHistory,
  fetchCloudTranslationHistory,
  fetchCommunityScamReports,
  loadLocalScanHistory,
  loadLocalTranslationHistory,
  saveCloudScanRecord,
  saveCloudTranslationRecord,
  saveLocalScanHistory,
  saveLocalTranslationHistory,
  syncUserProfile,
  updateCloudUserPreferences,
} from './services/cyberkavachService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AccountMenu } from './components/AccountMenu';
import { CyberkavachLogo } from './components/CyberkavachLogo';
import { SignInModal } from './components/SignInModal';
import { OverviewView } from './components/OverviewView';
import { MessageScannerView } from './components/MessageScannerView';
import { UrlScannerView } from './components/UrlScannerView';
import { QrScannerView } from './components/QrScannerView';
import { TranslatorView } from './components/TranslatorView';
import {
  CommunityWatchView,
  type CommunityReportPrefill,
} from './components/CommunityWatchView';
import { HowToUseView } from './components/HowToUseView';
import { LanguagePicker } from './components/LanguagePicker';
import { ToastBanner, type ToastNotice } from './components/ToastBanner';
import { detectQuickCheckTarget } from './utils/quickCheckHelpers';
import {
  optimisticallyRemoveById,
  restoreRemovedItem,
} from './utils/optimisticHelpers';
import {
  copyTextWithFallback,
  detectPreferredDarkMode,
  detectPreferredHighContrast,
  getDocumentDirection,
  safeReadBooleanStorage,
  safeStorageGet,
  safeStorageSet,
} from './utils/browserCompat';
import {
  downloadPortableOfflineDemo,
  OFFLINE_DEMO_FILENAME,
} from './utils/offlineDemo';
import { redactSensitiveInfo } from './utils/privacy';

const THEME_STORAGE_KEY = 'cyberkavach_theme_v1';
const LOCAL_ONLY_STORAGE_KEY = 'cyberkavach_local_only_v1';
const LANGUAGE_STORAGE_KEY = 'cyberkavach_language_v1';
const HIGH_CONTRAST_STORAGE_KEY = 'cyberkavach_high_contrast_v1';
const LARGE_TEXT_STORAGE_KEY = 'cyberkavach_large_text_v1';

function readLanguageStorage(): SupportedLanguage {
  const val = safeStorageGet(LANGUAGE_STORAGE_KEY);
  if (val && isSupportedUiLanguage(val)) return val;
  return 'en';
}

function CyberkavachApp() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('overview');
  const [language, setLanguage] = useState<SupportedLanguage>(() => readLanguageStorage());
  const [defaultTranslationTarget, setDefaultTranslationTarget] =
    useState<TranslationLanguageCode>('hi');
  const [largeTextMode, setLargeTextMode] = useState<boolean>(() =>
    safeReadBooleanStorage(LARGE_TEXT_STORAGE_KEY, false)
  );
  const [highContrastMode, setHighContrastMode] = useState<boolean>(() =>
    safeReadBooleanStorage(HIGH_CONTRAST_STORAGE_KEY, detectPreferredHighContrast())
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    safeReadBooleanStorage(THEME_STORAGE_KEY, detectPreferredDarkMode())
  );
  const [localOnlyMode, setLocalOnlyMode] = useState<boolean>(() =>
    safeReadBooleanStorage(LOCAL_ONLY_STORAGE_KEY, false)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  const {
    user,
    sessionRevision,
    authReady,
    isAuthenticating,
    authError,
    authNotice,
    isSignInModalOpen,
    clearAuthError,
    clearAuthNotice,
    openSignInModal,
    resendVerification,
    refreshSession,
    switchAccount,
    signOut,
  } = useAuth();

  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>(() =>
    loadLocalScanHistory()
  );
  const [translationHistory, setTranslationHistory] = useState<TranslationHistoryItem[]>(() =>
    loadLocalTranslationHistory()
  );
  const [totalRedactions, setTotalRedactions] = useState(0);
  const [communityReports, setCommunityReports] = useState<CommunityScamReport[]>(
    SEEDED_COMMUNITY_REPORTS
  );
  const [isLoadingReports, setIsLoadingReports] = useState(true);
  const [reportPrefill, setReportPrefill] = useState<CommunityReportPrefill | null>(null);
  const [messagePrefill, setMessagePrefill] = useState<string | null>(null);
  const [urlPrefill, setUrlPrefill] = useState<string | null>(null);
  const [qrPrefill, setQrPrefill] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const hydratedUidRef = useRef<string | null>(null);
  const lastSavedPrefsRef = useRef<string>('');
  const toastTimerRef = useRef<number | null>(null);
  const pendingCloudDeletesRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (notice: Omit<ToastNotice, 'id'>, durationMs = 4500) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToast({ ...notice, id });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
        toastTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  const handleDownloadOfflineDemo = useCallback(() => {
    try {
      const { filename, html } = downloadPortableOfflineDemo(OFFLINE_DEMO_FILENAME);
      showToast(
        {
          message: `Downloaded ${filename} — open it anytime in any browser without internet.`,
          tone: 'success',
          actionLabel: 'Copy HTML',
          onAction: () => {
            void copyTextWithFallback(html).then((copied) => {
              showToast(
                {
                  message: copied
                    ? 'Copied full standalone offline demo HTML to clipboard.'
                    : 'Could not access clipboard. Use the downloaded .html file directly.',
                  tone: copied ? 'success' : 'error',
                },
                3500
              );
            });
          },
        },
        6000
      );
    } catch {
      showToast(
        {
          message: 'Unable to start automatic download. Please try again.',
          tone: 'error',
        },
        4500
      );
    }
  }, [showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      pendingCloudDeletesRef.current.forEach((timerId) => window.clearTimeout(timerId));
      pendingCloudDeletesRef.current.clear();
    };
  }, []);

  const copy = UI_TRANSLATIONS[language] ?? UI_TRANSLATIONS.en;

  // Toggle accessible large-text mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (largeTextMode) {
      root.classList.add('large-text-mode');
    } else {
      root.classList.remove('large-text-mode');
    }
    safeStorageSet(LARGE_TEXT_STORAGE_KEY, String(largeTextMode));
  }, [largeTextMode]);

  // Toggle WCAG AAA High-Contrast mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (highContrastMode) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    safeStorageSet(HIGH_CONTRAST_STORAGE_KEY, String(highContrastMode));
  }, [highContrastMode]);

  // Toggle CYBERKAVACH Dark Navy & Teal theme on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    safeStorageSet(THEME_STORAGE_KEY, String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    safeStorageSet(LOCAL_ONLY_STORAGE_KEY, String(localOnlyMode));
  }, [localOnlyMode]);

  // Sync document language and writing direction (LTR / RTL) globally
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = getDocumentDirection(language);
    safeStorageSet(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  // Accessible mobile drawer Escape handling and focus management
  useEffect(() => {
    if (!mobileMenuOpen) return;
    window.setTimeout(() => {
      mobileCloseBtnRef.current?.focus();
    }, 20);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        window.setTimeout(() => mobileMenuTriggerRef.current?.focus(), 10);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Load public community reports from Firestore merged with baseline advisories
  useEffect(() => {
    let active = true;
    const loadReports = async () => {
      setIsLoadingReports(true);
      try {
        const cloudReports = await fetchCommunityScamReports();
        if (!active) return;
        const seen = new Set<string>();
        const merged = [...cloudReports, ...SEEDED_COMMUNITY_REPORTS].filter((r) => {
          if (seen.has(r.id)) return false;
          seen.add(r.id);
          return true;
        });
        setCommunityReports(merged);
      } catch (err) {
        console.error('Community feed load fallback:', err);
        if (active) {
          setCommunityReports(SEEDED_COMMUNITY_REPORTS);
        }
      } finally {
        if (active) setIsLoadingReports(false);
      }
    };
    void loadReports();
    return () => {
      active = false;
    };
  }, []);

  // Sync profile preferences and load cloud scan + translation history when verified user authenticates
  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      hydratedUidRef.current = null;
      lastSavedPrefsRef.current = '';
      setScanHistory(loadLocalScanHistory());
      setTranslationHistory(loadLocalTranslationHistory());
      return;
    }

    let cancelled = false;
    const loadUserWorkspace = async () => {
      try {
        const hydratedPrefs = await syncUserProfile(user, {
          preferredLanguage: language,
          defaultTranslationTarget,
          largeTextMode,
          darkMode,
          localOnlyMode,
        });
        if (!cancelled) {
          setLanguage(hydratedPrefs.preferredLanguage);
          setDefaultTranslationTarget(hydratedPrefs.defaultTranslationTarget);
          setLargeTextMode(hydratedPrefs.largeTextMode);
          setDarkMode(hydratedPrefs.darkMode);
          setLocalOnlyMode(hydratedPrefs.localOnlyMode);
          lastSavedPrefsRef.current = JSON.stringify(hydratedPrefs);
          hydratedUidRef.current = user.uid;
        }

        const [cloudScans, cloudTranslations] = await Promise.all([
          fetchCloudScanHistory(user.uid),
          fetchCloudTranslationHistory(user.uid),
        ]);
        if (!cancelled) {
          const localScans = loadLocalScanHistory();
          const scanMap = new Map<string, ScanHistoryItem>();
          for (const item of [...cloudScans, ...localScans]) {
            if (!scanMap.has(item.id)) scanMap.set(item.id, item);
          }
          setScanHistory(
            Array.from(scanMap.values())
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 25)
          );

          const localTranslations = loadLocalTranslationHistory();
          const trnMap = new Map<string, TranslationHistoryItem>();
          for (const item of [...cloudTranslations, ...localTranslations]) {
            if (!trnMap.has(item.id)) trnMap.set(item.id, item);
          }
          setTranslationHistory(
            Array.from(trnMap.values())
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 25)
          );
        }
      } catch (err) {
        console.error('Failed to sync user workspace:', err);
      }
    };
    void loadUserWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, sessionRevision]);

  // Debounced cloud sync whenever a verified signed-in user updates preferences (quota-efficient)
  useEffect(() => {
    if (!user || !user.emailVerified || hydratedUidRef.current !== user.uid) return;
    const currentPrefs = {
      preferredLanguage: language,
      defaultTranslationTarget,
      largeTextMode,
      darkMode,
      localOnlyMode,
    };
    const serialized = JSON.stringify(currentPrefs);
    if (serialized === lastSavedPrefsRef.current) return;

    const timer = window.setTimeout(() => {
      lastSavedPrefsRef.current = serialized;
      void updateCloudUserPreferences(user, currentPrefs).catch((err) => {
        console.error('Failed to persist user preferences:', err);
      });
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [user, language, defaultTranslationTarget, largeTextMode, darkMode, localOnlyMode]);

  const handleScanCompleted = useCallback(
    async (report: AnalysisReport, rawInput: string) => {
      if (report.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + report.redaction.redactionCount);
      }

      const scrubbedSnippet = redactSensitiveInfo(rawInput.trim()).redactedText.slice(0, 235);
      const localItem: ScanHistoryItem = {
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        scanType: report.scanType,
        previewSnippet: scrubbedSnippet || 'Scanned item',
        riskScore: report.riskScore,
        riskLevel: report.riskLevel,
        scamType: report.scamType,
        language: report.language,
        createdAt: report.analyzedAt,
        source: 'local',
      };

      // In Local-Only mode or with unverified email, never transmit scan records to cloud storage
      if (user && user.emailVerified && !localOnlyMode) {
        try {
          const savedCloud = await saveCloudScanRecord(user.uid, report, rawInput);
          setScanHistory((prev) => [savedCloud, ...prev].slice(0, 25));
          return;
        } catch (err) {
          console.error('Falling back to local scan history:', err);
        }
      }

      const updatedLocal = saveLocalScanHistory(localItem);
      setScanHistory((prev) => {
        const cloudOnly = prev.filter((item) => item.source === 'cloud');
        return [...updatedLocal, ...cloudOnly].slice(0, 25);
      });
    },
    [user, localOnlyMode]
  );

  const persistLocalScans = (items: ScanHistoryItem[]) => {
    safeStorageSet(
      'cyberkavach_local_scan_history_v1',
      JSON.stringify(items.filter((x) => x.source === 'local'))
    );
  };

  const handleDeleteHistoryItem = (item: ScanHistoryItem) => {
    const { next: initialNext, index } = optimisticallyRemoveById(scanHistory, item.id);
    const removedIndex = index === -1 ? 0 : index;
    setScanHistory((prev) => optimisticallyRemoveById(prev, item.id).next);
    if (item.source === 'local') {
      persistLocalScans(initialNext);
    }

    const deleteKey = `scan:${item.id}`;
    const existingTimer = pendingCloudDeletesRef.current.get(deleteKey);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      pendingCloudDeletesRef.current.delete(deleteKey);
    }

    if (item.source === 'cloud' && user) {
      const uid = user.uid;
      const timerId = window.setTimeout(() => {
        pendingCloudDeletesRef.current.delete(deleteKey);
        void deleteCloudScanRecord(uid, item.id).catch((err) => {
          console.error('Failed to delete cloud scan record:', err);
          setScanHistory((prev) => restoreRemovedItem(prev, item, removedIndex));
          showToast({
            message: 'Could not delete cloud scan entry — restored automatically.',
            tone: 'error',
          });
        });
      }, 4500);
      pendingCloudDeletesRef.current.set(deleteKey, timerId);
    }

    showToast({
      message: `Removed "${item.scamType}" from scan history.`,
      tone: 'info',
      actionLabel: 'Undo',
      onAction: () => {
        const pending = pendingCloudDeletesRef.current.get(deleteKey);
        if (pending !== undefined) {
          window.clearTimeout(pending);
          pendingCloudDeletesRef.current.delete(deleteKey);
        }
        setScanHistory((prev) => restoreRemovedItem(prev, item, removedIndex));
        if (item.source === 'local') {
          persistLocalScans(restoreRemovedItem(initialNext, item, removedIndex));
        }
        showToast({ message: 'Scan entry restored.', tone: 'success' }, 2600);
      },
    });
  };

  const handleClearLocalHistory = () => {
    const previousLocal = scanHistory.filter((item) => item.source === 'local');
    if (previousLocal.length === 0) return;
    clearLocalScanHistory();
    setScanHistory((prev) => prev.filter((x) => x.source !== 'local'));
    showToast({
      message: `Cleared ${previousLocal.length} local scan ${previousLocal.length === 1 ? 'entry' : 'entries'}.`,
      tone: 'info',
      actionLabel: 'Undo',
      onAction: () => {
        setScanHistory((prev) => {
          const merged = [...previousLocal, ...prev.filter((x) => x.source === 'cloud')].slice(0, 25);
          persistLocalScans(merged);
          return merged;
        });
        showToast({ message: 'Local scan history restored.', tone: 'success' }, 2600);
      },
    });
  };

  const handleTranslationCompleted = useCallback(
    async (rawSourceText: string, result: TextTranslationResult) => {
      if (result.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + result.redaction.redactionCount);
      }

      const sourceSnippet = (
        redactSensitiveInfo(rawSourceText.trim()).redactedText || 'Translated text'
      ).slice(0, 235);
      const translatedSnippet = (
        redactSensitiveInfo(result.translatedText.trim()).redactedText || 'Translated output'
      ).slice(0, 395);

      const localItem: TranslationHistoryItem = {
        id: `local_trn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        detectedLanguage: result.detectedLanguage || 'Detected',
        targetLanguage: result.targetLanguage,
        sourceSnippet,
        translatedSnippet,
        safetyToneNote: (result.safetyToneNote || '').slice(0, 235),
        createdAt: result.translatedAt,
        source: 'local',
      };

      if (user && user.emailVerified && !localOnlyMode) {
        try {
          const savedCloud = await saveCloudTranslationRecord(user.uid, rawSourceText, result);
          setTranslationHistory((prev) => [savedCloud, ...prev].slice(0, 25));
          return;
        } catch (err) {
          console.error('Falling back to local translation history:', err);
        }
      }

      const updatedLocal = saveLocalTranslationHistory(localItem);
      setTranslationHistory((prev) => {
        const cloudOnly = prev.filter((item) => item.source === 'cloud');
        return [...updatedLocal, ...cloudOnly].slice(0, 25);
      });
    },
    [user, localOnlyMode]
  );

  const persistLocalTranslations = (items: TranslationHistoryItem[]) => {
    safeStorageSet(
      'cyberkavach_local_translation_history_v1',
      JSON.stringify(items.filter((x) => x.source === 'local'))
    );
  };

  const handleDeleteTranslationItem = (item: TranslationHistoryItem) => {
    const { next: initialNext, index } = optimisticallyRemoveById(translationHistory, item.id);
    const removedIndex = index === -1 ? 0 : index;
    setTranslationHistory((prev) => optimisticallyRemoveById(prev, item.id).next);
    if (item.source === 'local') {
      persistLocalTranslations(initialNext);
    }

    const deleteKey = `trn:${item.id}`;
    const existingTimer = pendingCloudDeletesRef.current.get(deleteKey);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      pendingCloudDeletesRef.current.delete(deleteKey);
    }

    if (item.source === 'cloud' && user) {
      const uid = user.uid;
      const timerId = window.setTimeout(() => {
        pendingCloudDeletesRef.current.delete(deleteKey);
        void deleteCloudTranslationRecord(uid, item.id).catch((err) => {
          console.error('Failed to delete cloud translation record:', err);
          setTranslationHistory((prev) => restoreRemovedItem(prev, item, removedIndex));
          showToast({
            message: 'Could not delete cloud translation — restored automatically.',
            tone: 'error',
          });
        });
      }, 4500);
      pendingCloudDeletesRef.current.set(deleteKey, timerId);
    }

    showToast({
      message: 'Translation entry removed.',
      tone: 'info',
      actionLabel: 'Undo',
      onAction: () => {
        const pending = pendingCloudDeletesRef.current.get(deleteKey);
        if (pending !== undefined) {
          window.clearTimeout(pending);
          pendingCloudDeletesRef.current.delete(deleteKey);
        }
        setTranslationHistory((prev) => restoreRemovedItem(prev, item, removedIndex));
        if (item.source === 'local') {
          persistLocalTranslations(restoreRemovedItem(initialNext, item, removedIndex));
        }
        showToast({ message: 'Translation restored.', tone: 'success' }, 2600);
      },
    });
  };

  const handleClearLocalTranslations = () => {
    const previousLocal = translationHistory.filter((item) => item.source === 'local');
    if (previousLocal.length === 0) return;
    clearLocalTranslationHistory();
    setTranslationHistory((prev) => prev.filter((x) => x.source !== 'local'));
    showToast({
      message: `Cleared ${previousLocal.length} local translation ${previousLocal.length === 1 ? 'entry' : 'entries'}.`,
      tone: 'info',
      actionLabel: 'Undo',
      onAction: () => {
        setTranslationHistory((prev) => {
          const merged = [...previousLocal, ...prev.filter((x) => x.source === 'cloud')].slice(0, 25);
          persistLocalTranslations(merged);
          return merged;
        });
        showToast({ message: 'Local translation history restored.', tone: 'success' }, 2600);
      },
    });
  };

  const handlePrefillCommunityReport = useCallback((prefill: CommunityReportPrefill) => {
    setReportPrefill(prefill);
    setActiveModule('community');
  }, []);

  const handleSendToMessageScanner = useCallback((translatedText: string) => {
    setMessagePrefill(translatedText);
    setActiveModule('message');
  }, []);

  const handleClearMessagePrefill = useCallback(() => setMessagePrefill(null), []);
  const handleClearUrlPrefill = useCallback(() => setUrlPrefill(null), []);
  const handleClearQrPrefill = useCallback(() => setQrPrefill(null), []);
  const handleClearReportPrefill = useCallback(() => setReportPrefill(null), []);

  const handleQuickCheck = useCallback((channel: ScanType, input: string) => {
    if (channel === 'url') {
      setUrlPrefill(input);
      setActiveModule('url');
      return;
    }
    if (channel === 'qr') {
      setQrPrefill(input);
      setActiveModule('qr');
      return;
    }
    setMessagePrefill(input);
    setActiveModule('message');
  }, []);

  const navItems: Array<{ id: ActiveModule; label: string; Icon: React.ElementType }> = [
    { id: 'overview', label: copy.navOverview, Icon: LayoutDashboard },
    { id: 'message', label: copy.navMessage, Icon: MessageSquareWarning },
    { id: 'url', label: copy.navUrl, Icon: Globe },
    { id: 'qr', label: copy.navQr, Icon: QrCode },
    { id: 'translate', label: copy.navTranslate, Icon: Languages },
    { id: 'community', label: copy.navCommunity, Icon: Users },
  ];

  const activeNavLabel =
    activeModule === 'guide'
      ? 'How to Use'
      : navItems.find((n) => n.id === activeModule)?.label ?? copy.navOverview;

  const navigateTo = (module: ActiveModule) => {
    setActiveModule(module);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f4f5f3] dark:bg-[#0b0f0e] text-[#111815] dark:text-[#eef4f1] flex flex-col">
      {/* Skip-to-Main-Content Link for Keyboard & Screen Reader Users */}
      <a
        href="#main-content"
        data-testid="skip-to-content-link"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-emerald-700 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg dark:focus:bg-emerald-400 dark:focus:text-[#061a14] no-print"
      >
        Skip to main content
      </a>

      {/* Screen-Reader Live Route Announcement */}
      <div role="status" aria-live="polite" className="sr-only">
        Viewing {activeNavLabel}
      </div>

      {/* Top Navigation Bar (Strict 3-Zone Contract: Brand — Clean Nav Links — Primary Account Action) */}
      <header className="no-print sticky top-0 z-40 h-14 lg:h-16 bg-white/95 dark:bg-[#101614]/95 backdrop-blur-sm border-b border-stone-200 dark:border-[#24302c]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              ref={mobileMenuTriggerRef}
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-600 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className="inline-flex items-center gap-2.5 text-start group rounded-lg py-1 whitespace-nowrap shrink-0"
            >
              <CyberkavachLogo size={26} />
              <span className="font-display text-[16px] font-bold tracking-tight text-[#111815] dark:text-[#eef4f1] group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors whitespace-nowrap">
                CYBER<span className="text-emerald-700 dark:text-emerald-400">KAVACH</span>
              </span>
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Text Navigation Links */}
          <nav
            aria-label="Primary modules"
            className="hidden lg:flex items-center gap-1 xl:gap-2 min-w-0"
          >
            {navItems.map(({ id, label }) => {
              const active = activeModule === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigateTo(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 rounded-md ${
                    active
                      ? 'text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'text-stone-600 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] hover:bg-stone-100/80 dark:hover:bg-[#18211e]'
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-[15px] h-[2px] bg-emerald-700 dark:bg-emerald-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Account / Sign-in Action */}
          <div className="flex items-center gap-2 shrink-0">
            <AccountMenu
              user={user}
              authReady={authReady}
              isAuthenticating={isAuthenticating}
              localOnlyMode={localOnlyMode}
              copy={copy}
              onOpenSignIn={() => openSignInModal('signin')}
              onSwitchGoogleAccount={() => void switchAccount()}
              onResendVerification={() => void resendVerification()}
              onRefreshSession={() => void refreshSession()}
              onSignOut={() => void signOut()}
            />
          </div>
        </div>
      </header>

      {/* Non-Sticky Workspace Controls & Accessibility Ribbon */}
      <div className="no-print border-b border-stone-200/80 dark:border-[#1e2925] bg-[#fafaf8] dark:bg-[#0e1412]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-stone-500 dark:text-[#8fa59c] min-w-0">
            {activeModule === 'guide' ? (
              <span
                data-testid="open-how-to-use-btn"
                aria-current="page"
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>How to Use</span>
              </span>
            ) : (
              <>
                <span className="font-medium text-stone-700 dark:text-[#c7d6d0] truncate">
                  {activeNavLabel}
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  data-testid="open-how-to-use-btn"
                  onClick={() => navigateTo('guide')}
                  className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400 hover:underline transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>How to Use</span>
                </button>
              </>
            )}
            {localOnlyMode && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                  Local-Only Offline Mode
                </span>
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <div className="w-52">
              <label htmlFor="workspace-language-select" className="sr-only">
                {copy.languageLabel}
              </label>
              <LanguagePicker
                id="workspace-language-select"
                ariaLabel={copy.languageLabel}
                testId="sidebar-language-picker"
                value={language}
                onChange={(code) => setLanguage(code as SupportedLanguage)}
                groups={UI_REGION_GROUPS}
                placement="bottom"
                align="right"
                size="sm"
                popoverWidthClassName="w-72 sm:w-80"
              />
            </div>

            <div
              role="group"
              aria-label="Quick workspace and accessibility preferences"
              className="inline-flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setLocalOnlyMode((prev) => !prev)}
                aria-pressed={localOnlyMode}
                aria-label={`${copy.localOnlyLabel}: ${localOnlyMode ? 'On' : 'Off'}`}
                title={copy.localOnlyLabel}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  localOnlyMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-stone-600 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] hover:border-stone-300 dark:hover:border-[#32433d]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Offline</span>
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-pressed={darkMode}
                aria-label={`${copy.darkThemeLabel}: ${darkMode ? 'Dark' : 'Light'}`}
                title={copy.darkThemeLabel}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  darkMode
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                    : 'bg-white border-stone-200 text-stone-600 hover:text-[#111815] hover:border-stone-300'
                }`}
              >
                {darkMode ? (
                  <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{darkMode ? 'Obsidian' : 'Light'}</span>
              </button>

              <button
                type="button"
                data-testid="toggle-large-text-btn"
                onClick={() => setLargeTextMode((prev) => !prev)}
                aria-pressed={largeTextMode}
                aria-label={`${copy.largeTextLabel}: ${largeTextMode ? 'On' : 'Off'}`}
                title={copy.largeTextLabel}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  largeTextMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-stone-600 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] hover:border-stone-300 dark:hover:border-[#32433d]'
                }`}
              >
                <TypeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span dir="ltr">Text+</span>
              </button>

              <button
                type="button"
                data-testid="toggle-high-contrast-btn"
                onClick={() => setHighContrastMode((prev) => !prev)}
                aria-pressed={highContrastMode}
                aria-label={`High-Contrast Mode: ${highContrastMode ? 'On' : 'Off'}`}
                title="High-Contrast Accessibility Mode"
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  highContrastMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-stone-600 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] hover:border-stone-300 dark:hover:border-[#32433d]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Contrast</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
          >
            <Languages className="w-3.5 h-3.5" aria-hidden="true" />
            Language &amp; Display
          </button>
        </div>
      </div>

      {/* Mobile Navigation & Preferences Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0b0f0e]/60 backdrop-blur-[2px]"
            onClick={() => {
              setMobileMenuOpen(false);
              window.setTimeout(() => mobileMenuTriggerRef.current?.focus(), 10);
            }}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative w-80 max-w-[88vw] bg-white dark:bg-[#101614] h-full flex flex-col shadow-2xl border-e border-stone-200 dark:border-[#24302c]"
          >
            <div className="h-14 px-5 flex items-center justify-between border-b border-stone-200 dark:border-[#24302c]">
              <div className="flex items-center gap-2.5">
                <CyberkavachLogo size={24} />
                <span className="font-display text-[15px] font-bold tracking-tight text-[#111815] dark:text-[#eef4f1] whitespace-nowrap">
                  CYBER<span className="text-emerald-700 dark:text-emerald-400">KAVACH</span>
                </span>
              </div>
              <button
                ref={mobileCloseBtnRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.setTimeout(() => mobileMenuTriggerRef.current?.focus(), 10);
                }}
                className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-500 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] rounded-lg"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map(({ id, label, Icon }) => {
                const active = activeModule === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => navigateTo(id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold'
                        : 'text-stone-700 dark:text-[#c7d6d0] hover:bg-stone-100 dark:hover:bg-[#18211e]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-400 dark:text-[#7f948c]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
              <div className="pt-2 mt-2 border-t border-stone-200 dark:border-[#24302c]">
                <button
                  type="button"
                  aria-current={activeModule === 'guide' ? 'page' : undefined}
                  onClick={() => navigateTo('guide')}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeModule === 'guide'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'text-stone-700 dark:text-[#c7d6d0] hover:bg-stone-100 dark:hover:bg-[#18211e]'
                  }`}
                >
                  <BookOpen
                    className={`w-4 h-4 shrink-0 ${
                      activeModule === 'guide'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-400 dark:text-[#7f948c]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>How to Use</span>
                </button>
              </div>
            </nav>

            <div className="p-4 border-t border-stone-200 dark:border-[#24302c] space-y-3 bg-[#fafaf8] dark:bg-[#0e1412]">
              <div className="space-y-1.5">
                <label
                  htmlFor="mobile-language-select"
                  className="text-xs font-medium text-stone-600 dark:text-[#a6bab2] block"
                >
                  {copy.languageLabel}
                </label>
                <LanguagePicker
                  id="mobile-language-select"
                  ariaLabel={copy.languageLabel}
                  testId="mobile-language-picker"
                  value={language}
                  onChange={(code) => setLanguage(code as SupportedLanguage)}
                  groups={UI_REGION_GROUPS}
                  placement="top"
                  align="left"
                  size="sm"
                  popoverWidthClassName="w-64"
                />
              </div>

              <div
                role="group"
                aria-label="Mobile workspace and accessibility preferences"
                className="grid grid-cols-2 gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => setLocalOnlyMode((prev) => !prev)}
                  aria-pressed={localOnlyMode}
                  aria-label={`${copy.localOnlyLabel}: ${localOnlyMode ? 'On' : 'Off'}`}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    localOnlyMode
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                      : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-stone-700 dark:text-[#eef4f1]'
                  }`}
                >
                  <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Offline</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  aria-pressed={darkMode}
                  aria-label={`${copy.darkThemeLabel}: ${darkMode ? 'Dark' : 'Light'}`}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    darkMode
                      ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                      : 'bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  {darkMode ? (
                    <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{darkMode ? 'Obsidian' : 'Light'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLargeTextMode((prev) => !prev)}
                  aria-pressed={largeTextMode}
                  aria-label={`${copy.largeTextLabel}: ${largeTextMode ? 'On' : 'Off'}`}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    largeTextMode
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                      : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-stone-700 dark:text-[#eef4f1]'
                  }`}
                >
                  <TypeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span dir="ltr">Text+</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHighContrastMode((prev) => !prev)}
                  aria-pressed={highContrastMode}
                  aria-label={`High-Contrast Mode: ${highContrastMode ? 'On' : 'Off'}`}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    highContrastMode
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                      : 'bg-white dark:bg-[#131917] border-stone-200 dark:border-[#24302c] text-stone-700 dark:text-[#eef4f1]'
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Contrast</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth / Session Status Banners */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {authError && !isSignInModalOpen && (
          <div
            role="alert"
            className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-lg text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-amber-800 dark:text-amber-200 font-medium hover:underline whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        {authNotice && !isSignInModalOpen && (
          <div
            role="status"
            className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-lg text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2"
          >
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="text-emerald-800 dark:text-emerald-200 font-medium hover:underline whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        {user && user.isAnonymous && (
          <div
            role="status"
            className="mt-4 p-3 bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#24302c] rounded-lg text-xs text-stone-700 dark:text-[#c7d6d0] flex flex-wrap items-center justify-between gap-2"
          >
            <span>
              You are browsing as an Anonymous Guest. Sign in with Google or a verified email to enable Private Cloud Sync and Community Watch publishing.
            </span>
            <button
              type="button"
              onClick={() => openSignInModal('signin')}
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              Change Sign-in Method
            </button>
          </div>
        )}

        {user && !user.isAnonymous && !user.emailVerified && (
          <div
            role="status"
            className="mt-4 p-3 bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#24302c] rounded-lg text-xs text-stone-700 dark:text-[#c7d6d0] flex flex-wrap items-center justify-between gap-2"
          >
            <span>
              Your email address is not verified yet. Verify your inbox link to enable Cloud Sync and Community Watch reporting.
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void resendVerification()}
                className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-60 whitespace-nowrap"
              >
                Resend Verification Email
              </button>
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void refreshSession()}
                className="font-semibold text-stone-700 dark:text-[#eef4f1] hover:underline disabled:opacity-60 whitespace-nowrap"
              >
                Refresh Status
              </button>
              <button
                type="button"
                onClick={() => openSignInModal('signin')}
                className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                Switch Method
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Workspace */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 focus:outline-none"
      >
        <div key={activeModule} className="animate-fade-in">
          {activeModule === 'overview' && (
            <OverviewView
              copy={copy}
              scanHistory={scanHistory}
              communityReports={communityReports}
              totalRedactions={totalRedactions}
              accountLabel={user ? user.displayName || 'Signed-in Member' : 'Local Session'}
              localOnlyMode={localOnlyMode}
              onToggleLocalOnly={() => setLocalOnlyMode((prev) => !prev)}
              onNavigate={navigateTo}
              onQuickCheck={handleQuickCheck}
              onDeleteHistoryItem={(item) => void handleDeleteHistoryItem(item)}
              onClearLocalHistory={handleClearLocalHistory}
            />
          )}

          {activeModule === 'message' && (
            <MessageScannerView
              language={language}
              copy={copy}
              localOnlyMode={localOnlyMode}
              prefillText={messagePrefill}
              onClearPrefill={handleClearMessagePrefill}
              onScanCompleted={(rep, raw) => void handleScanCompleted(rep, raw)}
              onSummaryCopied={() =>
                showToast({ message: 'Safe warning summary copied to clipboard.', tone: 'success' }, 2600)
              }
              onPrefillCommunityReport={handlePrefillCommunityReport}
            />
          )}

          {activeModule === 'url' && (
            <UrlScannerView
              language={language}
              copy={copy}
              localOnlyMode={localOnlyMode}
              prefillUrl={urlPrefill}
              onClearPrefill={handleClearUrlPrefill}
              onScanCompleted={(rep, raw) => void handleScanCompleted(rep, raw)}
              onSummaryCopied={() =>
                showToast({ message: 'Safe warning summary copied to clipboard.', tone: 'success' }, 2600)
              }
              onPrefillCommunityReport={handlePrefillCommunityReport}
            />
          )}

          {activeModule === 'qr' && (
            <QrScannerView
              language={language}
              copy={copy}
              localOnlyMode={localOnlyMode}
              prefillPayload={qrPrefill}
              onClearPrefill={handleClearQrPrefill}
              onScanCompleted={(rep, raw) => void handleScanCompleted(rep, raw)}
              onSummaryCopied={() =>
                showToast({ message: 'Safe warning summary copied to clipboard.', tone: 'success' }, 2600)
              }
              onPrefillCommunityReport={handlePrefillCommunityReport}
            />
          )}

          {activeModule === 'translate' && (
            <TranslatorView
              language={language}
              copy={copy}
              localOnlyMode={localOnlyMode}
              defaultTargetLanguage={defaultTranslationTarget}
              onDefaultTargetLanguageChange={setDefaultTranslationTarget}
              translationHistory={translationHistory}
              onTranslationCompleted={(raw, res) => void handleTranslationCompleted(raw, res)}
              onDeleteTranslationItem={(item) => handleDeleteTranslationItem(item)}
              onClearLocalTranslations={handleClearLocalTranslations}
              onDisableLocalOnly={() => setLocalOnlyMode(false)}
              onSendToMessageScanner={handleSendToMessageScanner}
            />
          )}

          {activeModule === 'community' && (
            <CommunityWatchView
              user={user}
              copy={copy}
              reports={communityReports}
              isLoadingReports={isLoadingReports}
              prefill={reportPrefill}
              onClearPrefill={handleClearReportPrefill}
              onReportSubmitted={(created) =>
                setCommunityReports((prev) => [created, ...prev])
              }
              onReportUpdated={(reportId, patch) =>
                setCommunityReports((prev) =>
                  prev.map((r) => (r.id === reportId ? { ...r, ...patch } : r))
                )
              }
              onInspectIndicator={(rawIndicator) => {
                const detected = detectQuickCheckTarget(rawIndicator);
                handleQuickCheck(detected.channel, detected.normalized);
              }}
              onNotify={(message, tone) => showToast({ message, tone: tone ?? 'success' }, 3200)}
              onSignIn={() => openSignInModal('signin')}
              isAuthenticating={isAuthenticating}
            />
          )}
          {activeModule === 'guide' && (
            <HowToUseView
              localOnlyMode={localOnlyMode}
              darkMode={darkMode}
              largeTextMode={largeTextMode}
              highContrastMode={highContrastMode}
              onToggleLocalOnly={() => setLocalOnlyMode((prev) => !prev)}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              onToggleLargeText={() => setLargeTextMode((prev) => !prev)}
              onToggleHighContrast={() => setHighContrastMode((prev) => !prev)}
              onNavigate={navigateTo}
              onQuickCheck={handleQuickCheck}
              onDownloadOfflineDemo={handleDownloadOfflineDemo}
            />
          )}
        </div>
      </main>

      <footer className="no-print border-t border-stone-200 dark:border-[#24302c] bg-white dark:bg-[#101614] px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500 dark:text-[#8fa59c]">
          <span>CYBERKAVACH — {copy.tagline}</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{copy.privacyBadgeText}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <button
              type="button"
              onClick={() => navigateTo('guide')}
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              How to Use
            </button>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <button
              type="button"
              data-testid="download-offline-demo-btn"
              onClick={handleDownloadOfflineDemo}
              className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Download Portable Offline Demo (.html)
            </button>
          </div>
        </div>
      </footer>

      <div className="no-print">
        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </div>
      <SignInModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CyberkavachApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
