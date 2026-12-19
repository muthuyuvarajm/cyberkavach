import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ChevronDown,
  Cloud,
  CloudOff,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { UiCopy } from '../data/translations';
import type { ExtendedUiBundle } from '../data/uiBundle';
import { getUiText } from '../data/en';
import { getAuthSessionSummary, hasAuthProvider } from '../utils/authHelpers';

interface AccountMenuProps {
  user: User | null;
  isAdmin?: boolean;
  authReady: boolean;
  isAuthenticating: boolean;
  localOnlyMode: boolean;
  savedScanCount?: number;
  savedTranslationCount?: number;
  copy: UiCopy;
  bundle: ExtendedUiBundle;
  onOpenSignIn: () => void;
  onSwitchGoogleAccount: () => void;
  onResendVerification: () => void;
  onRefreshSession: () => void;
  onSignOut: () => void;
}

export const AccountMenu: React.FC<AccountMenuProps> = ({
  user,
  isAdmin = false,
  authReady,
  isAuthenticating,
  localOnlyMode,
  savedScanCount = 0,
  savedTranslationCount = 0,
  copy,
  bundle,
  onOpenSignIn,
  onSwitchGoogleAccount,
  onResendVerification,
  onRefreshSession,
  onSignOut,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const session = getAuthSessionSummary(user, localOnlyMode, isAdmin);

  const localizedDisplayName = !user
    ? bundle.guestSessionLabel
    : session.isAnonymous
      ? bundle.anonymousGuestLabel
      : session.displayName;
  const localizedEmail = session.isAnonymous ? bundle.noEmailLinkedLabel : session.email;
  const localizedRoleLabel = !user
    ? bundle.localBrowserSessionRole
    : session.isAnonymous
      ? bundle.anonymousGuestRole
      : session.isAdmin
        ? bundle.verifiedAdminRole
        : session.isVerified
          ? `${bundle.verifiedAccountLabel} (${session.providerLabel})`
          : bundle.unverifiedEmailRole;
  const localizedSyncLabel = !user
    ? bundle.savedLocalOnlySync
    : session.isAnonymous
      ? bundle.signInForCloudSync
      : localOnlyMode
        ? bundle.cloudSyncPausedLabel
        : session.isVerified
          ? bundle.cloudSyncActiveLabel
          : bundle.verifyEmailForSyncLabel;

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        window.setTimeout(() => triggerRef.current?.focus(), 10);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (!authReady) {
    return (
      <div
        aria-live="polite"
        data-testid="auth-loading-state"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-[#94A3B8] whitespace-nowrap shrink-0"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
        <span className="hidden sm:inline">{bundle.checkingSessionLabel}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        disabled={isAuthenticating}
        onClick={onOpenSignIn}
        data-testid="header-signin-btn"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white dark:text-[#042F2E] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        {isAuthenticating ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span>{isAuthenticating ? bundle.signingInBtn : bundle.signInBtnShort}</span>
      </button>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={getUiText(bundle, 'accountMenuAriaLabel', { name: localizedDisplayName })}
        data-testid="account-menu-trigger"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 ps-1.5 pe-2.5 py-1 min-h-[38px] rounded-lg border border-slate-300 dark:border-[#2D3F59] bg-white dark:bg-[#101827] hover:bg-slate-50 dark:hover:bg-[#162235] transition-colors whitespace-nowrap shrink-0"
      >
        {user.photoURL && !avatarFailed ? (
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setAvatarFailed(true)}
            className="w-6 h-6 rounded-full object-cover shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-full bg-[#0F172A] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E] text-[11px] font-bold inline-flex items-center justify-center shrink-0"
          >
            {session.initials}
          </span>
        )}
        <span className="hidden sm:inline text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] max-w-[140px] truncate">
          {localizedDisplayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 dark:text-[#94A3B8] transition-transform ${
            menuOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          aria-label={getUiText(bundle, 'accountOptionsAriaLabel')}
          data-testid="account-menu-dropdown"
          className="absolute end-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#2D3F59] shadow-xl overflow-hidden z-50"
        >
          <div className="p-4 border-b border-slate-200 dark:border-[#1E293B] space-y-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                {localizedDisplayName}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-[#94A3B8] truncate">
                {localizedEmail}
              </p>
            </div>

            <div className="pt-1 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-[#CBD5E1]">
                {session.isVerified ? (
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="font-medium">{localizedRoleLabel}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-[#94A3B8]">
                {localOnlyMode || !session.isVerified ? (
                  <CloudOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Cloud
                    className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{localizedSyncLabel}</span>
              </div>
              {session.isVerified && !localOnlyMode && (
                <div
                  data-testid="account-cloud-counts"
                  className="ps-5 flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]"
                >
                  <span>
                    {savedScanCount} {bundle.checksRunLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {savedTranslationCount} {copy.navTranslate}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="p-1.5 space-y-0.5">
            {!session.isAnonymous && !session.isVerified && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  disabled={isAuthenticating}
                  onClick={() => {
                    setMenuOpen(false);
                    onResendVerification();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:bg-teal-50 dark:hover:bg-[#162235] disabled:opacity-50 rounded-lg transition-colors text-start"
                >
                  <MailCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {bundle.resendVerificationBtn}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={isAuthenticating}
                  onClick={() => {
                    setMenuOpen(false);
                    onRefreshSession();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#162235] disabled:opacity-50 rounded-lg transition-colors text-start"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-[#94A3B8] shrink-0" aria-hidden="true" />
                  {bundle.refreshVerificationBtn}
                </button>
              </>
            )}

            <button
              type="button"
              role="menuitem"
              disabled={isAuthenticating}
              onClick={() => {
                setMenuOpen(false);
                onOpenSignIn();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#162235] disabled:opacity-50 rounded-lg transition-colors text-start"
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-500 dark:text-[#94A3B8] shrink-0" aria-hidden="true" />
              {bundle.changeSignInMethodBtn}
            </button>

            {hasAuthProvider(user.providerData, 'google.com') && (
              <button
                type="button"
                role="menuitem"
                disabled={isAuthenticating}
                onClick={() => {
                  setMenuOpen(false);
                  onSwitchGoogleAccount();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#162235] disabled:opacity-50 rounded-lg transition-colors text-start"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-[#94A3B8] shrink-0" aria-hidden="true" />
                {bundle.switchGoogleAccountBtn}
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              disabled={isAuthenticating}
              onClick={() => {
                setMenuOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#DC2626] dark:text-[#EF4444] hover:bg-red-50 dark:hover:bg-[#EF4444]/15 disabled:opacity-50 rounded-lg transition-colors text-start"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {copy.signOutBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
