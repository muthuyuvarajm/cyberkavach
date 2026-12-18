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
import { getAuthSessionSummary } from '../utils/authHelpers';

interface AccountMenuProps {
  user: User | null;
  isAdmin?: boolean;
  authReady: boolean;
  isAuthenticating: boolean;
  localOnlyMode: boolean;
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
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-[#96abc6] whitespace-nowrap shrink-0"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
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
        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
        className="inline-flex items-center gap-2 ps-1.5 pe-2.5 py-1 rounded-lg border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#111b2b] hover:bg-slate-50 dark:hover:bg-[#162236] transition-colors whitespace-nowrap shrink-0"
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
            className="w-6 h-6 rounded-full bg-[#0F294A] dark:bg-[#38BDF8] text-white dark:text-[#071526] text-[11px] font-bold inline-flex items-center justify-center shrink-0"
          >
            {session.initials}
          </span>
        )}
        <span className="hidden sm:inline text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] max-w-[140px] truncate">
          {localizedDisplayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 dark:text-[#96abc6] transition-transform ${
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
          className="absolute end-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] shadow-xl overflow-hidden z-50"
        >
          <div className="p-4 border-b border-slate-200 dark:border-[#24344d] space-y-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb] truncate">
                {localizedDisplayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#96abc6] truncate">
                {localizedEmail}
              </p>
            </div>

            <div className="pt-1 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-[#c7d6e8]">
                {session.isVerified ? (
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="font-medium">{localizedRoleLabel}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-[#96abc6]">
                {localOnlyMode || !session.isVerified ? (
                  <CloudOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Cloud
                    className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{localizedSyncLabel}</span>
              </div>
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/40 disabled:opacity-50 rounded-lg transition-colors text-start"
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#162236] disabled:opacity-50 rounded-lg transition-colors text-start"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-[#96abc6] shrink-0" aria-hidden="true" />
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
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#162236] disabled:opacity-50 rounded-lg transition-colors text-start"
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-500 dark:text-[#96abc6] shrink-0" aria-hidden="true" />
              {bundle.changeSignInMethodBtn}
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={isAuthenticating}
              onClick={() => {
                setMenuOpen(false);
                onSwitchGoogleAccount();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#0F294A] dark:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#162236] disabled:opacity-50 rounded-lg transition-colors text-start"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-[#96abc6] shrink-0" aria-hidden="true" />
              {bundle.switchGoogleAccountBtn}
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={isAuthenticating}
              onClick={() => {
                setMenuOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/35 disabled:opacity-50 rounded-lg transition-colors text-start"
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
