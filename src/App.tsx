import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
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
  detectPreferredDarkMode,
  detectPreferredHighContrast,
  getDocumentDirection,
  safeReadBooleanStorage,
  safeStorageGet,
  safeStorageSet,
} from './utils/browserCompat';
import {
  isSupportedTranslationLanguage,
  isSupportedUiLanguage,
  type TranslationLanguageCode,
} from './utils/translationHelpers';
import {
  optimisticallyRemoveById,
  restoreRemovedItem,
} from './utils/optimisticHelpers';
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
      return {
        ...DEFAULT_PREFERENCES,
        darkMode: detectPreferredDarkMode(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      preferredLanguage:
        typeof parsed.preferredLanguage === 'string' &&
        isSupportedUiLanguage(parsed.preferredLanguage)
          ? parsed.preferredLanguage
          : DEFAULT_PREFERENCES.preferredLanguage,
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
    sessionRevision,
    authReady,
    isAuthenticating,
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
  const [communityReports, setCommunityReports] = useState<CommunityScamReport[]>(
    SEEDED_COMMUNITY_REPORTS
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

  const copy = UI_TRANSLATIONS[preferences.preferredLanguage] ?? UI_TRANSLATIONS.en;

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
    root.lang = preferences.preferredLanguage;
    root.dir = getDocumentDirection(preferences.preferredLanguage);
    safeStorageSet(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences, highContrastMode]);

  useEffect(() => {
    safeStorageSet(HIGH_CONTRAST_STORAGE_KEY, highContrastMode ? 'true' : 'false');
  }, [highContrastMode]);

  // Initial Firestore connectivity & public Community Watch reports load
  useEffect(() => {
    let active = true;
    const loadReports = async () => {
      setIsLoadingReports(true);
      try {
        const online = await testFirestoreConnection();
        if (!online || !active) {
          return;
        }
        const live = await fetchCommunityScamReports();
        if (!active) return;
        const liveIds = new Set(live.map((r) => r.id));
        const merged = [
          ...live,
          ...SEEDED_COMMUNITY_REPORTS.filter((seed) => !liveIds.has(seed.id)),
        ];
        setCommunityReports(merged);
      } catch {
        // Keep seeded advisories gracefully when Firestore is unavailable
      } finally {
        if (active) setIsLoadingReports(false);
      }
    };
    void loadReports();
    return () => {
      active = false;
    };
  }, []);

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
          // Preserve explicit Local-Only choice during GitHub Pages static build unless synced
          localOnlyMode:
            typeof cloudPrefs.localOnlyMode === 'boolean'
              ? cloudPrefs.localOnlyMode
              : prev.localOnlyMode,
        }));
        const localScans = loadLocalScanHistory();
        const cloudScanIds = new Set(cloudScans.map((s) => s.id));
        setScanHistory([
          ...cloudScans,
          ...localScans.filter((s) => !cloudScanIds.has(s.id)),
        ]);

        const localTrn = loadLocalTranslationHistory();
        const cloudTrnIds = new Set(cloudTranslations.map((t) => t.id));
        setTranslationHistory([
          ...cloudTranslations,
          ...localTrn.filter((t) => !cloudTrnIds.has(t.id)),
        ]);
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

  const handleScanCompleted = useCallback(
    (report: AnalysisReport, rawInput: string) => {
      if (report.redaction.redactionCount > 0) {
        setTotalRedactions((prev) => prev + report.redaction.redactionCount);
      }

      const snippet = (report.redaction.redactedText || rawInput).trim().slice(0, 220);

      if (user && user.emailVerified && !preferences.localOnlyMode) {
        void saveCloudScanRecord(user.uid, report, rawInput)
          .then((saved) => {
            setScanHistory((prev) => [saved, ...prev.filter((x) => x.id !== saved.id)].slice(0, 25));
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
            setScanHistory((prev) => [localItem, ...prev].slice(0, 25));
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
      setScanHistory((prev) => [localItem, ...prev.filter((x) => x.id !== localItem.id)].slice(0, 25));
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
      showToast(`Removed "${removedItem.scamType}" from history.`, 'info', {
        label: 'Undo',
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
            showToast('Could not delete cloud record. Item restored.', 'error');
          });
        }, 400);
      }
    },
    [scanHistory, user, showToast]
  );

  const handleClearLocalHistory = useCallback(() => {
    clearLocalScanHistory();
    setScanHistory((prev) => prev.filter((item) => item.source !== 'local'));
    showToast('Cleared local browser scan history.', 'info');
  }, [showToast]);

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
              [saved, ...prev.filter((x) => x.id !== saved.id)].slice(0, 25)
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
            setTranslationHistory((prev) => [localItem, ...prev].slice(0, 25));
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
        [localItem, ...prev.filter((x) => x.id !== localItem.id)].slice(0, 25)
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
      showToast('Removed translation from history.', 'info', {
        label: 'Undo',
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
            showToast('Could not remove cloud translation. Restored.', 'error');
          });
        }, 400);
      }
    },
    [translationHistory, user, showToast]
  );

  const handleClearLocalTranslations = useCallback(() => {
    clearLocalTranslationHistory();
    setTranslationHistory((prev) => prev.filter((item) => item.source !== 'local'));
    showToast('Cleared local translation history.', 'info');
  }, [showToast]);

  const handleDownloadOfflineDemo = useCallback(() => {
    try {
      const { filename } = downloadPortableOfflineDemo();
      showToast(`Downloaded ${filename} for offline use.`, 'success');
    } catch {
      showToast('Unable to generate offline demo file in this browser.', 'error');
    }
  }, [showToast]);

  const accountLabel = useMemo(() => {
    if (!user) return 'Guest (Local Browser)';
    if (user.isAnonymous) return 'Anonymous Guest';
    return user.displayName || user.email || 'Signed-in User';
  }, [user]);

  const navItems: Array<{
    id: ActiveModule;
    label: string;
    Icon: React.ElementType;
  }> = [
    { id: 'overview', label: copy.navOverview, Icon: LayoutDashboard },
    { id: 'message', label: copy.navMessage, Icon: MessageSquareWarning },
    { id: 'url', label: copy.navUrl, Icon: Globe },
    { id: 'qr', label: copy.navQr, Icon: QrCode },
    { id: 'translate', label: copy.navTranslate, Icon: Languages },
    { id: 'community', label: copy.navCommunity, Icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f5f3] dark:bg-[#0b0f0e] text-[#111815] dark:text-[#eef4f1] transition-colors">
      {/* Top Workspace Header */}
      <header className="no-print sticky top-0 z-40 bg-white/95 dark:bg-[#131917]/95 backdrop-blur border-b border-stone-200 dark:border-[#24302c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Utility Row */}
          <div className="min-h-16 py-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="flex items-center gap-2 sm:gap-2.5 text-start shrink-0 rounded-lg focus:outline-none"
            >
              <CyberkavachLogo size={26} />
              <div>
                <div className="font-display text-sm sm:text-lg font-bold tracking-tight text-[#111815] dark:text-[#eef4f1] leading-none">
                  CYBERKAVACH
                </div>
                <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hidden sm:block mt-0.5">
                  {copy.tagline}
                </div>
              </div>
            </button>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <div className="w-[104px] sm:w-44 min-w-0">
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
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  updatePreferences((prev) => ({ ...prev, darkMode: !prev.darkMode }))
                }
                aria-pressed={preferences.darkMode}
                aria-label={copy.darkThemeLabel}
                title={preferences.darkMode ? 'Switch to Light theme' : 'Switch to Obsidian Dark theme'}
                data-testid="theme-toggle-btn"
                className="p-2 rounded-lg border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#1b2421] text-stone-700 dark:text-[#eef4f1] hover:bg-stone-50 dark:hover:bg-[#232f2b] transition-colors shrink-0"
              >
                {preferences.darkMode ? (
                  <Sun className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-stone-700" aria-hidden="true" />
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
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] text-stone-700 dark:text-[#c7d6d0] hover:bg-stone-50 dark:hover:bg-[#232f2b]'
                }`}
              >
                <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Text+</span>
              </button>

              <button
                type="button"
                onClick={() => setHighContrastMode((prev) => !prev)}
                aria-pressed={highContrastMode}
                title="High Contrast Mode"
                data-testid="contrast-toggle-btn"
                className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  highContrastMode
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] text-stone-700 dark:text-[#c7d6d0] hover:bg-stone-50 dark:hover:bg-[#232f2b]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Contrast</span>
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
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1b2421] border-stone-300 dark:border-[#2a3833] text-stone-700 dark:text-[#c7d6d0] hover:bg-stone-50 dark:hover:bg-[#232f2b]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Local-Only</span>
              </button>

              <AccountMenu
                user={user}
                authReady={authReady}
                isAuthenticating={isAuthenticating}
                localOnlyMode={preferences.localOnlyMode}
                copy={copy}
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
            aria-label="Primary security modules"
            className="flex items-center justify-between gap-2 pb-2.5 overflow-x-auto no-scrollbar"
          >
            <div className="flex items-center gap-1">
              {navItems.map(({ id, label, Icon }) => {
                const active = activeModule === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`nav-tab-${id}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleNavigate(id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-emerald-700 dark:bg-emerald-400 text-white dark:text-[#061a14] font-semibold'
                        : 'text-stone-600 dark:text-[#a6bab2] hover:text-[#111815] dark:hover:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#1b2421]'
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
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeModule === 'guide'
                  ? 'bg-emerald-700 dark:bg-emerald-400 text-white dark:text-[#061a14] font-semibold'
                  : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>How to Use</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        {/* Email verification or auth status banner */}
        {authNotice && (
          <div
            role="status"
            className="no-print p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-950 dark:text-emerald-100"
          >
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="font-semibold text-emerald-800 dark:text-emerald-300 hover:underline whitespace-nowrap"
            >
              Dismiss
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
                Verify your email address to enable Private Cloud Sync and Community Watch reporting.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void resendVerification()}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1b2421] border border-amber-300 dark:border-amber-700/70 font-semibold hover:bg-amber-100/60 transition-colors whitespace-nowrap"
              >
                Resend Email
              </button>
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={() => void refreshSession()}
                className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-colors whitespace-nowrap"
              >
                Refresh Status
              </button>
            </div>
          </div>
        )}

        {activeModule === 'overview' && (
          <OverviewView
            copy={copy}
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

        {activeModule === 'message' && (
          <MessageScannerView
            language={preferences.preferredLanguage}
            copy={copy}
            localOnlyMode={preferences.localOnlyMode}
            prefillText={quickMessagePrefill}
            onClearPrefill={() => setQuickMessagePrefill(null)}
            onScanCompleted={handleScanCompleted}
            onSummaryCopied={() =>
              showToast('Safe threat summary copied to clipboard.', 'success')
            }
            onPrefillCommunityReport={(prefill) => {
              setCommunityPrefill(prefill);
              handleNavigate('community');
            }}
          />
        )}

        {activeModule === 'url' && (
          <UrlScannerView
            language={preferences.preferredLanguage}
            copy={copy}
            localOnlyMode={preferences.localOnlyMode}
            prefillUrl={quickUrlPrefill}
            onClearPrefill={() => setQuickUrlPrefill(null)}
            onScanCompleted={handleScanCompleted}
            onSummaryCopied={() =>
              showToast('Safe link report summary copied to clipboard.', 'success')
            }
            onPrefillCommunityReport={(prefill) => {
              setCommunityPrefill(prefill);
              handleNavigate('community');
            }}
          />
        )}

        {activeModule === 'qr' && (
          <QrScannerView
            language={preferences.preferredLanguage}
            copy={copy}
            localOnlyMode={preferences.localOnlyMode}
            prefillPayload={quickQrPrefill}
            onClearPrefill={() => setQuickQrPrefill(null)}
            onScanCompleted={handleScanCompleted}
            onSummaryCopied={() =>
              showToast('Safe QR inspection summary copied to clipboard.', 'success')
            }
            onPrefillCommunityReport={(prefill) => {
              setCommunityPrefill(prefill);
              handleNavigate('community');
            }}
          />
        )}

        {activeModule === 'translate' && (
          <TranslatorView
            language={preferences.preferredLanguage}
            copy={copy}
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
            copy={copy}
            reports={communityReports}
            isLoadingReports={isLoadingReports}
            prefill={communityPrefill}
            onClearPrefill={() => setCommunityPrefill(null)}
            onReportSubmitted={(created) =>
              setCommunityReports((prev) => [created, ...prev])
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
            onSignIn={() => openSignInModal('signin')}
            isAuthenticating={isAuthenticating}
          />
        )}

        {activeModule === 'guide' && (
          <HowToUseView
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

      {/* Workspace Footer */}
      <footer className="no-print border-t border-stone-200 dark:border-[#24302c] bg-white dark:bg-[#131917] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-500 dark:text-[#96aaa2]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#111815] dark:text-[#eef4f1] font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>CYBERKAVACH · Privacy-First Fraud Prevention</span>
            </div>
            <p>
              Risk scores provide guidance, not a guarantee. Report cyber fraud in India at{' '}
              <strong className="text-stone-700 dark:text-[#c7d6d0]">cybercrime.gov.in</strong> or dial{' '}
              <strong className="text-stone-700 dark:text-[#c7d6d0]">1930</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111815] dark:text-[#eef4f1] bg-[#f4f5f3] dark:bg-[#1b2421] border border-stone-300 dark:border-[#2a3833] hover:bg-stone-200/70 dark:hover:bg-[#232f2b] rounded-lg transition-colors whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              How to Use
            </button>
            <button
              type="button"
              data-testid="footer-download-offline-demo-btn"
              onClick={handleDownloadOfflineDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download Portable Offline Demo (.html)
            </button>
          </div>
        </div>
      </footer>

      <SignInModal />
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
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
