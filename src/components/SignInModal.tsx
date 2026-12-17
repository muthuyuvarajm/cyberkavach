import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  UserCheck,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth, type SignInDialogMode } from '../context/AuthContext';
import {
  validateDisplayName,
  validateEmailAddress,
  validatePassword,
} from '../utils/authHelpers';
import {
  ENGLISH_EXTENDED_UI_BUNDLE,
  localizeServiceMessage,
  type ExtendedUiBundle,
} from '../data/uiBundle';
import { getUiText } from '../data/en';
import { CyberkavachLogo } from './CyberkavachLogo';

interface SignInModalProps {
  bundle?: ExtendedUiBundle;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  bundle = ENGLISH_EXTENDED_UI_BUNDLE,
}) => {
  const {
    isSignInModalOpen,
    signInDialogMode,
    setSignInDialogMode,
    closeSignInModal,
    isAuthenticating,
    activeMethod,
    authError,
    authNotice,
    clearAuthError,
    clearAuthNotice,
    signIn,
    signInEmail,
    signUpEmail,
    sendPasswordReset,
    signInGuest,
  } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isAuthenticatingRef = useRef(isAuthenticating);

  useEffect(() => {
    isAuthenticatingRef.current = isAuthenticating;
  }, [isAuthenticating]);

  useEffect(() => {
    if (!isSignInModalOpen) {
      setDisplayName('');
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setLocalError(null);
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setLocalError(null);

    const focusTimer = window.setTimeout(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const primaryTarget =
        dialog.querySelector<HTMLElement>('[data-testid="signin-method-google"]:not([disabled])') ||
        dialog.querySelector<HTMLElement>(
          'input:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
      primaryTarget?.focus();
    }, 15);

    return () => {
      window.clearTimeout(focusTimer);
    };
  }, [isSignInModalOpen]);

  useEffect(() => {
    if (!isSignInModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isAuthenticatingRef.current) {
        event.preventDefault();
        closeSignInModal();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSignInModalOpen, closeSignInModal]);

  if (!isSignInModalOpen) return null;

  const switchMode = (nextMode: SignInDialogMode) => {
    setSignInDialogMode(nextMode);
    setLocalError(null);
    clearAuthError();
    clearAuthNotice();
  };

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    clearAuthError();
    clearAuthNotice();

    if (signInDialogMode === 'reset') {
      const emailErr = validateEmailAddress(email);
      if (emailErr) {
        setLocalError(emailErr);
        return;
      }
      await sendPasswordReset(email);
      return;
    }

    if (signInDialogMode === 'signup') {
      const nameErr = validateDisplayName(displayName);
      if (nameErr) {
        setLocalError(nameErr);
        return;
      }
    }

    const emailErr = validateEmailAddress(email);
    if (emailErr) {
      setLocalError(emailErr);
      return;
    }

    const passErr = validatePassword(password, signInDialogMode === 'signup');
    if (passErr) {
      setLocalError(passErr);
      return;
    }

    if (signInDialogMode === 'signup') {
      await signUpEmail(displayName, email, password);
    } else {
      await signInEmail(email, password);
    }
  };

  const combinedError = localError || authError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="presentation"
    >
      <div
        className="fixed inset-0 bg-[#09111e]/65 backdrop-blur-[2px]"
        onClick={() => {
          if (!isAuthenticating) closeSignInModal();
        }}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-modal-title"
        data-testid="signin-modal"
        className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-[#1e2d45] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
              <CyberkavachLogo size={20} />
              <span>{bundle.authModalHeaderTag}</span>
            </div>
            <h2
              id="signin-modal-title"
              className="text-lg font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight"
            >
              {bundle.authModalTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#96abc6]">
              {bundle.authModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            disabled={isAuthenticating}
            onClick={closeSignInModal}
            aria-label={bundle.closeModalAriaLabel}
            className="p-1.5 rounded-lg text-slate-400 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb] hover:bg-slate-100 dark:hover:bg-[#162236] transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Method 1: Google Sign-In */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={isAuthenticating}
              onClick={() => void signIn()}
              data-testid="signin-method-google"
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] disabled:opacity-60 transition-colors"
            >
              {isAuthenticating && activeMethod === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.48-1.74 4.35-5.27 4.35-3.17 0-5.76-2.63-5.76-5.88s2.59-5.88 5.76-5.88c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.14 14.69 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.17s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.27z"
                  />
                </svg>
              )}
              <span>
                {isAuthenticating && activeMethod === 'google'
                  ? bundle.authGoogleConnecting
                  : bundle.authGoogleBtn}
              </span>
            </button>
            <p className="text-[11px] text-center text-slate-500 dark:text-[#96abc6]">
              {bundle.authGoogleHint}
            </p>
          </div>

          {/* Divider */}
          <div className="relative flex items-center" aria-hidden="true">
            <div className="flex-grow border-t border-slate-200 dark:border-[#24344d]" />
            <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-[#7f99b8]">
              {bundle.authOrEmailDivider}
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-[#24344d]" />
          </div>

          {/* Method 2: Email & Password Tabs */}
          <div
            role="tablist"
            aria-label={getUiText(bundle, 'authModeTablistAriaLabel')}
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-[#0b1320] rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={signInDialogMode === 'signin'}
              onClick={() => switchMode('signin')}
              data-testid="auth-tab-signin"
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                signInDialogMode === 'signin'
                  ? 'bg-white dark:bg-[#162236] text-[#0F294A] dark:text-[#38BDF8] shadow-xs'
                  : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
              }`}
            >
              {bundle.authTabSignIn}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={signInDialogMode === 'signup'}
              onClick={() => switchMode('signup')}
              data-testid="auth-tab-signup"
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                signInDialogMode === 'signup'
                  ? 'bg-white dark:bg-[#162236] text-[#0F294A] dark:text-[#38BDF8] shadow-xs'
                  : 'text-slate-600 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb]'
              }`}
            >
              {bundle.authTabCreate}
            </button>
          </div>

          {/* Inline Error or Success Notice */}
          {combinedError && (
            <div
              role="alert"
              data-testid="signin-modal-error"
              className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-xs text-red-800 dark:text-red-200 leading-relaxed"
            >
              {localizeServiceMessage(combinedError, bundle)}
            </div>
          )}

          {authNotice && (
            <div
              role="status"
              data-testid="signin-modal-notice"
              className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/70 text-xs text-[#0F294A] dark:text-blue-200 leading-relaxed"
            >
              {localizeServiceMessage(authNotice, bundle)}
            </div>
          )}

          {/* Email / Password / Reset Form */}
          <form onSubmit={(e) => void handleFormSubmit(e)} noValidate className="space-y-3.5">
            {signInDialogMode === 'signup' && (
              <div className="space-y-1">
                <label
                  htmlFor="auth-display-name"
                  className="block text-xs font-medium text-slate-700 dark:text-[#c7d6e8]"
                >
                  {bundle.authFullNameLabel}
                </label>
                <div className="relative">
                  <UserRound
                    className="w-4 h-4 text-slate-400 dark:text-[#7f99b8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-display-name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={getUiText(bundle, 'authFullNamePlaceholder')}
                    className="w-full rounded-lg border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] ps-9 pe-3 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f99b8] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 dark:focus:ring-[#38BDF8]/25"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-700 dark:text-[#c7d6e8]"
              >
                {bundle.authEmailLabel}
              </label>
              <div dir="ltr" className="relative">
                <Mail
                  className="w-4 h-4 text-slate-400 dark:text-[#7f99b8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] ps-9 pe-3 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f99b8] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 dark:focus:ring-[#38BDF8]/25"
                />
              </div>
            </div>

            {signInDialogMode !== 'reset' && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-slate-700 dark:text-[#c7d6e8]"
                  >
                    {bundle.authPasswordLabel}
                  </label>
                  {signInDialogMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      data-testid="auth-forgot-password-btn"
                      className="text-[11px] font-medium text-orange-600 dark:text-orange-400 hover:underline"
                    >
                      {bundle.authForgotPasswordBtn}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-slate-400 dark:text-[#7f99b8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      signInDialogMode === 'signup' ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      signInDialogMode === 'signup'
                        ? bundle.authNewPasswordPlaceholder
                        : bundle.authPasswordPlaceholder
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] ps-9 pe-10 py-2 text-sm text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f99b8] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 dark:focus:ring-[#38BDF8]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? getUiText(bundle, 'hidePasswordAriaLabel')
                        : getUiText(bundle, 'showPasswordAriaLabel')
                    }
                    className="p-1.5 text-slate-400 dark:text-[#96abc6] hover:text-[#0F294A] dark:hover:text-[#eef4fb] absolute end-1.5 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthenticating}
              data-testid="signin-email-submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0F294A] dark:text-[#eef4fb] bg-slate-100 dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-200/80 dark:hover:bg-[#1d2d47] disabled:opacity-60 transition-colors"
            >
              {isAuthenticating && activeMethod === 'password' && (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              )}
              <span>
                {signInDialogMode === 'reset'
                  ? bundle.authSubmitResetBtn
                  : signInDialogMode === 'signup'
                    ? bundle.authSubmitSignUpBtn
                    : bundle.authSubmitSignInBtn}
              </span>
            </button>

            {signInDialogMode === 'reset' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full text-center text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline pt-1"
              >
                {bundle.authBackToSignInBtn}
              </button>
            )}
          </form>

          {/* Method 3: Anonymous Guest Sign-In */}
          <div className="pt-3 border-t border-slate-100 dark:border-[#1e2d45] space-y-2">
            <button
              type="button"
              disabled={isAuthenticating}
              onClick={() => void signInGuest()}
              data-testid="signin-method-guest"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#c7d6e8] bg-white dark:bg-[#0b1320] border border-slate-200 dark:border-[#24344d] hover:bg-slate-50 dark:hover:bg-[#162236] disabled:opacity-60 transition-colors"
            >
              {isAuthenticating && activeMethod === 'anonymous' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <UserCheck className="w-3.5 h-3.5 text-slate-500 dark:text-[#96abc6] shrink-0" aria-hidden="true" />
              )}
              <span>{bundle.authContinueGuestBtn}</span>
            </button>
            <p className="text-[11px] text-center text-slate-500 dark:text-[#96abc6]">
              {bundle.authGuestHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
