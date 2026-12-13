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
import { getAuthSessionSummary } from '../utils/authHelpers';

interface AccountMenuProps {
  user: User | null;
  authReady: boolean;
  isAuthenticating: boolean;
  localOnlyMode: boolean;
  copy: UiCopy;
  onOpenSignIn: () => void;
  onSwitchGoogleAccount: () => void;
  onResendVerification: () => void;
  onRefreshSession: () => void;
  onSignOut: () => void;
}

export const AccountMenu: React.FC<AccountMenuProps> = ({
  user,
  authReady,
  isAuthenticating,
  localOnlyMode,
  copy,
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

  const session = getAuthSessionSummary(user, localOnlyMode);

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
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-500 dark:text-[#96aaa2] whitespace-nowrap shrink-0"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        <span className="hidden sm:inline">Checking session…</span>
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
        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-[#061a14] bg-emerald-700 dark:bg-emerald-400 hover:bg-emerald-800 dark:hover:bg-emerald-300 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        {isAuthenticating ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span>{isAuthenticating ? 'Signing in…' : 'Sign in'}</span>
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
        aria-label={`Account menu for ${session.displayName}`}
        data-testid="account-menu-trigger"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 ps-1.5 pe-2.5 py-1 rounded-lg border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#131917] hover:bg-stone-50 dark:hover:bg-[#1b2421] transition-colors whitespace-nowrap shrink-0"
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
            className="w-6 h-6 rounded-full bg-emerald-700 dark:bg-emerald-400 text-white dark:text-[#061a14] text-[11px] font-bold inline-flex items-center justify-center shrink-0"
          >
            {session.initials}
          </span>
        )}
        <span className="hidden sm:inline text-xs font-medium text-[#111815] dark:text-[#eef4f1] max-w-[140px] truncate">
          {session.displayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-500 dark:text-[#96aaa2] transition-transform ${
            menuOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          aria-label="Account options"
          data-testid="account-menu-dropdown"
          className="absolute end-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#24302c] shadow-xl overflow-hidden z-50"
        >
          <div className="p-4 border-b border-stone-200 dark:border-[#24302c] space-y-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#111815] dark:text-[#eef4f1] truncate">
                {session.displayName}
              </p>
              <p className="text-xs text-stone-500 dark:text-[#96aaa2] truncate">
                {session.email}
              </p>
            </div>

            <div className="pt-1 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-stone-700 dark:text-[#c7d6d0]">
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
                <span className="font-medium">{session.roleLabel}</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-[#96aaa2]">
                {localOnlyMode || !session.isVerified ? (
                  <CloudOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Cloud
                    className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{session.syncLabel}</span>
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 disabled:opacity-50 rounded-lg transition-colors text-start"
                >
                  <MailCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={isAuthenticating}
                  onClick={() => {
                    setMenuOpen(false);
                    onRefreshSession();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#1b2421] disabled:opacity-50 rounded-lg transition-colors text-start"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-stone-500 dark:text-[#96aaa2] shrink-0" aria-hidden="true" />
                  Refresh Verification Status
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
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#1b2421] disabled:opacity-50 rounded-lg transition-colors text-start"
            >
              <KeyRound className="w-3.5 h-3.5 text-stone-500 dark:text-[#96aaa2] shrink-0" aria-hidden="true" />
              Change Sign-in Method
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={isAuthenticating}
              onClick={() => {
                setMenuOpen(false);
                onSwitchGoogleAccount();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#1b2421] disabled:opacity-50 rounded-lg transition-colors text-start"
            >
              <RefreshCw className="w-3.5 h-3.5 text-stone-500 dark:text-[#96aaa2] shrink-0" aria-hidden="true" />
              Switch Google Account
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
