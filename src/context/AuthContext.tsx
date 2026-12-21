import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  linkGoogleProviderToCurrentUser,
  logOutUser,
  refreshCurrentUserSession,
  resendCurrentUserVerification,
  resetUserPassword,
  signInAsAnonymousGuest,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../lib/firebase';
import { formatFirebaseAuthError, type SignInMethodId } from '../utils/authHelpers';
import { checkAdminRole, clearAdminRoleCache } from '../services/cyberkavachService';

export type SignInDialogMode = 'signin' | 'signup' | 'reset';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  sessionRevision: number;
  authReady: boolean;
  isAuthenticating: boolean;
  activeMethod: SignInMethodId | null;
  authError: string | null;
  authNotice: string | null;
  isSignInModalOpen: boolean;
  signInDialogMode: SignInDialogMode;
  clearAuthError: () => void;
  clearAuthNotice: () => void;
  openSignInModal: (mode?: SignInDialogMode) => void;
  closeSignInModal: () => void;
  setSignInDialogMode: (mode: SignInDialogMode) => void;
  signIn: () => Promise<boolean>;
  linkGoogle: () => Promise<boolean>;
  signInEmail: (email: string, password: string) => Promise<boolean>;
  signUpEmail: (displayName: string, email: string, password: string) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  signInGuest: () => Promise<boolean>;
  resendVerification: () => Promise<boolean>;
  refreshSession: () => Promise<boolean>;
  switchAccount: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [sessionRevision, setSessionRevision] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [activeMethod, setActiveMethod] = useState<SignInMethodId | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [signInDialogMode, setSignInDialogMode] = useState<SignInDialogMode>('signin');
  const authBusyRef = useRef(false);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser || nextUser.isAnonymous || !nextUser.emailVerified) {
        setIsAdmin(false);
        return;
      }
      void checkAdminRole(nextUser)
        .then((adminFlag) => {
          if (active) setIsAdmin(adminFlag);
        })
        .catch(() => {
          if (active) setIsAdmin(false);
        });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  const openSignInModal = useCallback((mode: SignInDialogMode = 'signin') => {
    setAuthError(null);
    setAuthNotice(null);
    setSignInDialogMode(mode);
    setIsSignInModalOpen(true);
  }, []);

  const closeSignInModal = useCallback(() => {
    setIsSignInModalOpen(false);
  }, []);

  const runGoogleSignIn = useCallback(async (): Promise<boolean> => {
    if (authBusyRef.current) return false;
    authBusyRef.current = true;
    setAuthError(null);
    setAuthNotice(null);
    setIsAuthenticating(true);
    setActiveMethod('google');
    try {
      const { credential, linkedFromGuest } = await signInWithGoogle();
      if (linkedFromGuest && credential.user) {
        setUser(credential.user);
        setSessionRevision((prev) => prev + 1);
        setAuthNotice(
          'Guest session upgraded with Google. Private Cloud Sync and Community Watch reporting are now enabled.'
        );
      }
      setIsSignInModalOpen(false);
      return true;
    } catch (err: unknown) {
      setAuthError(formatFirebaseAuthError(err, 'google'));
      return false;
    } finally {
      authBusyRef.current = false;
      setIsAuthenticating(false);
      setActiveMethod(null);
    }
  }, []);

  const runLinkGoogle = useCallback(async (): Promise<boolean> => {
    if (authBusyRef.current) return false;
    authBusyRef.current = true;
    setAuthError(null);
    setAuthNotice(null);
    setIsAuthenticating(true);
    setActiveMethod('google');
    try {
      const credential = await linkGoogleProviderToCurrentUser();
      setUser(credential.user);
      setSessionRevision((prev) => prev + 1);
      if (credential.user.emailVerified && !credential.user.isAnonymous) {
        clearAdminRoleCache(credential.user.uid);
        const adminFlag = await checkAdminRole(credential.user).catch(() => false);
        setIsAdmin(adminFlag);
      }
      setIsSignInModalOpen(false);
      setAuthNotice('Google account linked as an additional sign-in method for this account.');
      return true;
    } catch (err: unknown) {
      setAuthError(formatFirebaseAuthError(err, 'google'));
      return false;
    } finally {
      authBusyRef.current = false;
      setIsAuthenticating(false);
      setActiveMethod(null);
    }
  }, []);

  const runEmailSignIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      if (authBusyRef.current) return false;
      authBusyRef.current = true;
      setAuthError(null);
      setAuthNotice(null);
      setIsAuthenticating(true);
      setActiveMethod('password');
      try {
        await signInWithEmail(email, password);
        setIsSignInModalOpen(false);
        return true;
      } catch (err: unknown) {
        setAuthError(formatFirebaseAuthError(err, 'password'));
        return false;
      } finally {
        authBusyRef.current = false;
        setIsAuthenticating(false);
        setActiveMethod(null);
      }
    },
    []
  );

  const runEmailSignUp = useCallback(
    async (displayName: string, email: string, password: string): Promise<boolean> => {
      if (authBusyRef.current) return false;
      authBusyRef.current = true;
      setAuthError(null);
      setAuthNotice(null);
      setIsAuthenticating(true);
      setActiveMethod('password');
      try {
        const { linkedFromGuest } = await signUpWithEmail(displayName, email, password);
        if (auth.currentUser) {
          setUser(auth.currentUser);
          setSessionRevision((prev) => prev + 1);
        }
        setIsSignInModalOpen(false);
        setAuthNotice(
          linkedFromGuest
            ? 'Guest session upgraded to an email account. Check your inbox to verify your email address and unlock Cloud Sync.'
            : 'Account created. Check your inbox to verify your email address and unlock Cloud Sync and Community Watch reporting.'
        );
        return true;
      } catch (err: unknown) {
        setAuthError(formatFirebaseAuthError(err, 'password'));
        return false;
      } finally {
        authBusyRef.current = false;
        setIsAuthenticating(false);
        setActiveMethod(null);
      }
    },
    []
  );

  const runPasswordReset = useCallback(
    async (email: string): Promise<boolean> => {
      if (authBusyRef.current) return false;
      authBusyRef.current = true;
      setAuthError(null);
      setAuthNotice(null);
      setIsAuthenticating(true);
      setActiveMethod('password');
      try {
        await resetUserPassword(email);
        setAuthNotice(
          `Password reset link sent to ${email.trim()}. Check your inbox or spam folder to set a new password.`
        );
        return true;
      } catch (err: unknown) {
        setAuthError(formatFirebaseAuthError(err, 'password'));
        return false;
      } finally {
        authBusyRef.current = false;
        setIsAuthenticating(false);
        setActiveMethod(null);
      }
    },
    []
  );

  const runGuestSignIn = useCallback(async (): Promise<boolean> => {
    if (authBusyRef.current) return false;
    authBusyRef.current = true;
    setAuthError(null);
    setAuthNotice(null);
    setIsAuthenticating(true);
    setActiveMethod('anonymous');
    try {
      await signInAsAnonymousGuest();
      setIsSignInModalOpen(false);
      setAuthNotice(
        'Signed in as an Anonymous Guest. Sign in with Google or a verified email anytime to enable Cloud Sync.'
      );
      return true;
    } catch (err: unknown) {
      setAuthError(formatFirebaseAuthError(err, 'anonymous'));
      return false;
    } finally {
      authBusyRef.current = false;
      setIsAuthenticating(false);
      setActiveMethod(null);
    }
  }, []);

  const runResendVerification = useCallback(async (): Promise<boolean> => {
    if (authBusyRef.current) return false;
    authBusyRef.current = true;
    setAuthError(null);
    setAuthNotice(null);
    setIsAuthenticating(true);
    setActiveMethod('password');
    try {
      await resendCurrentUserVerification();
      setAuthNotice(
        'Verification email sent. Open the link in your inbox, then click "Refresh Status".'
      );
      return true;
    } catch (err: unknown) {
      setAuthError(formatFirebaseAuthError(err, 'password'));
      return false;
    } finally {
      authBusyRef.current = false;
      setIsAuthenticating(false);
      setActiveMethod(null);
    }
  }, []);

  const runRefreshSession = useCallback(async (): Promise<boolean> => {
    if (authBusyRef.current) return false;
    authBusyRef.current = true;
    setAuthError(null);
    setIsAuthenticating(true);
    try {
      const refreshed = await refreshCurrentUserSession();
      if (refreshed) {
        // Keep the genuine Firebase User instance intact and bump revision to re-render
        setUser(refreshed);
        setSessionRevision((prev) => prev + 1);
        if (refreshed.emailVerified && !refreshed.isAnonymous) {
          clearAdminRoleCache(refreshed.uid);
          const adminFlag = await checkAdminRole(refreshed).catch(() => false);
          setIsAdmin(adminFlag);
          setAuthNotice('Email verified. Private Cloud Sync and Community Watch reporting are now enabled.');
          return true;
        }
        setIsAdmin(false);
        setAuthNotice('Email is still unverified. Click the verification link in your inbox, then refresh again.');
      }
      return false;
    } catch (err: unknown) {
      setAuthError(formatFirebaseAuthError(err, 'password'));
      return false;
    } finally {
      authBusyRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  const handleSignOut = useCallback(async (): Promise<void> => {
    if (authBusyRef.current) return;
    authBusyRef.current = true;
    setAuthError(null);
    setAuthNotice(null);
    setIsAuthenticating(true);
    try {
      await logOutUser();
      clearAdminRoleCache();
      setIsAdmin(false);
    } catch (err: unknown) {
      setAuthError(formatFirebaseAuthError(err, 'google'));
    } finally {
      authBusyRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        sessionRevision,
        authReady,
        isAuthenticating,
        activeMethod,
        authError,
        authNotice,
        isSignInModalOpen,
        signInDialogMode,
        clearAuthError,
        clearAuthNotice,
        openSignInModal,
        closeSignInModal,
        setSignInDialogMode,
        signIn: runGoogleSignIn,
        linkGoogle: runLinkGoogle,
        signInEmail: runEmailSignIn,
        signUpEmail: runEmailSignUp,
        sendPasswordReset: runPasswordReset,
        signInGuest: runGuestSignIn,
        resendVerification: runResendVerification,
        refreshSession: runRefreshSession,
        switchAccount: runGoogleSignIn,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext);
}
