export type SignInMethodId = 'google' | 'password' | 'anonymous';

export interface AuthProviderLike {
  providerId?: string | null;
}

export interface AuthUserLike {
  uid?: string | null;
  displayName?: string | null;
  email?: string | null;
  emailVerified?: boolean | null;
  isAnonymous?: boolean | null;
  photoURL?: string | null;
  providerData?: AuthProviderLike[] | null;
}

export interface AuthSessionSummary {
  isSignedIn: boolean;
  isAnonymous: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  displayName: string;
  email: string;
  initials: string;
  providerLabel: string;
  roleLabel: string;
  syncLabel: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmailAddress(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Enter your email address.';
  }
  if (trimmed.length > 200 || !EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address (for example, name@example.com).';
  }
  return null;
}

export function validatePassword(password: string, isSignUp: boolean): string | null {
  if (!password) {
    return 'Enter your password.';
  }
  if (isSignUp) {
    if (password.length < 8) {
      return 'Use at least 8 characters for your password.';
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return 'Include at least one letter and one number in your password.';
    }
  }
  return null;
}

export function validateDisplayName(displayName: string): string | null {
  const trimmed = displayName.trim();
  if (!trimmed) {
    return 'Enter your full name.';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters.';
  }
  if (trimmed.length > 100) {
    return 'Name must be 100 characters or fewer.';
  }
  return null;
}

export function hasAuthProvider(
  providerData: AuthProviderLike[] | null | undefined,
  providerId: string
): boolean {
  const target = providerId.trim().toLowerCase();
  if (!target) return false;
  return (providerData ?? []).some(
    (p) => (p?.providerId ?? '').trim().toLowerCase() === target
  );
}

export function getLinkedProviderIds(
  providerData?: AuthProviderLike[] | null,
  isAnonymous?: boolean | null
): string[] {
  if (isAnonymous) return ['anonymous'];
  const unique = new Set<string>();
  for (const provider of providerData ?? []) {
    const id = (provider?.providerId ?? '').trim().toLowerCase();
    if (id) unique.add(id);
  }
  return Array.from(unique);
}

export function shouldFallbackFromAnonymousLink(
  error: unknown,
  method: 'google' | 'password'
): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  if (code === 'auth/credential-already-in-use' || code === 'auth/provider-already-linked') {
    return true;
  }
  // For Google upgrades, also fall back to regular popup sign-in if the email already owns a separate account
  if (method === 'google' && code === 'auth/email-already-in-use') {
    return true;
  }
  return false;
}

export function getAuthProviderLabel(
  providerData?: AuthProviderLike[] | null,
  isAnonymous?: boolean | null
): string {
  if (isAnonymous) {
    return 'Anonymous Guest';
  }
  if (hasAuthProvider(providerData, 'google.com')) {
    return 'Google';
  }
  if (hasAuthProvider(providerData, 'password')) {
    return 'Email & Password';
  }
  return 'Firebase Account';
}

export function formatFirebaseAuthError(
  error: unknown,
  method: SignInMethodId = 'google'
): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const message = error instanceof Error ? error.message : String(error ?? '');

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing Google authentication. Try again when ready.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'A sign-in request is already open. Finish or close the existing Google popup first.';
    case 'auth/network-request-failed':
      return 'Unable to reach Firebase Authentication due to a network error. Check your internet connection and retry.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication settings. Add this domain under Authorized Domains in the Firebase Console.';
    case 'auth/operation-not-allowed':
      if (method === 'password') {
        return 'Email/Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication > Sign-in method > Email/Password.';
      }
      if (method === 'anonymous') {
        return 'Anonymous guest sign-in is not enabled yet in Firebase Console. Enable it under Authentication > Sign-in method > Anonymous.';
      }
      return 'Google sign-in is currently disabled for this Firebase project. Enable Google under Authentication > Sign-in method in the Firebase Console.';
    case 'auth/invalid-email':
      return 'That email address format looks invalid. Check the address and try again.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Check your credentials or use Forgot password to reset.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In or sign in with Google.';
    case 'auth/weak-password':
      return 'Choose a stronger password with at least 8 characters, including letters and numbers.';
    case 'auth/missing-password':
      return 'Enter your password to continue.';
    case 'auth/too-many-requests':
      return 'Too many authentication attempts in a short time. Wait a moment and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled by an administrator.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method. Sign in with your original method instead.';
    case 'auth/credential-already-in-use':
      return 'This sign-in method is already linked to another account. Sign in directly with that account instead.';
    case 'auth/provider-already-linked':
      return 'This sign-in provider is already connected to your current account.';
    case 'auth/email-change-needs-verification':
      return 'Verify your new email address using the link sent to your inbox before continuing.';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and sign back in before completing this action.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This verification or reset link has expired or is invalid. Request a new link and try again.';
    case 'auth/missing-email':
      return 'Enter your email address to continue.';
    case 'auth/user-token-expired':
      return 'Your sign-in session has expired. Please sign in again.';
    case 'auth/web-storage-unsupported':
      return 'Your browser has storage disabled or blocked. Allow cookies/storage for sign-in, or continue locally.';
    case 'auth/operation-not-supported-in-this-environment':
      return 'Popup sign-in is restricted in this embedded browser view. Open the app in a full tab or use another sign-in method.';
    case 'auth/invalid-api-key':
      return 'Firebase configuration appears invalid. Verify your Firebase project settings.';
    case 'auth/quota-exceeded':
      return 'Authentication service quota was temporarily exceeded. Please try again later.';
    case 'auth/timeout':
      return 'Authentication timed out. Check your connection and try again.';
    case 'auth/internal-error':
      return 'Firebase Authentication encountered a temporary error. Please try again.';
    case 'auth/admin-restricted-operation':
      return 'This sign-in method is restricted by project policy. Enable it in Firebase Console > Authentication > Sign-in method.';
    default:
      if (message.toLowerCase().includes('popup')) {
        return 'The Google sign-in popup could not complete. Allow popups for this site and try again.';
      }
      if (method === 'password') {
        return 'Unable to complete email sign-in right now. Check your details and try again.';
      }
      if (method === 'anonymous') {
        return 'Unable to start an anonymous guest session right now. You can still use CYBERKAVACH locally.';
      }
      return 'Unable to complete sign-in right now. Please try again.';
  }
}

export function getUserInitials(
  displayName?: string | null,
  email?: string | null,
  isAnonymous?: boolean | null
): string {
  if (isAnonymous) {
    return 'AG';
  }
  const cleanName = (displayName ?? '').trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const cleanEmail = (email ?? '').trim();
  if (cleanEmail) {
    return cleanEmail.slice(0, 2).toUpperCase();
  }
  return 'CK';
}

export function getAuthSessionSummary(
  user: AuthUserLike | null,
  localOnlyMode: boolean,
  isAdminRole = false
): AuthSessionSummary {
  if (!user) {
    return {
      isSignedIn: false,
      isAnonymous: false,
      isVerified: false,
      isAdmin: false,
      displayName: 'Guest Session',
      email: '',
      initials: 'GS',
      providerLabel: 'Local Browser',
      roleLabel: 'Local Browser Session',
      syncLabel: 'Saved only in this browser',
    };
  }

  const isAnonymous = Boolean(user.isAnonymous);
  const providerLabel = getAuthProviderLabel(user.providerData, isAnonymous);

  if (isAnonymous) {
    return {
      isSignedIn: true,
      isAnonymous: true,
      isVerified: false,
      isAdmin: false,
      displayName: 'Anonymous Guest',
      email: 'Guest session (no email linked)',
      initials: 'AG',
      providerLabel,
      roleLabel: 'Anonymous Guest Session',
      syncLabel: 'Sign in with Google or Email for Cloud Sync',
    };
  }

  const isVerified = Boolean(user.emailVerified);
  const email = (user.email ?? '').trim();
  const isAdmin = isVerified && !isAnonymous && Boolean(isAdminRole);
  const displayName = (user.displayName ?? '').trim() || email.split('@')[0] || 'Member';
  const initials = getUserInitials(user.displayName, email, false);

  const roleLabel = isAdmin
    ? 'Verified Admin Moderator'
    : isVerified
      ? `Verified ${providerLabel} Account`
      : 'Unverified Email';

  const syncLabel = localOnlyMode
    ? 'Cloud sync paused (Local-Only Mode)'
    : isVerified
      ? 'Private Cloud Sync Active'
      : 'Verify email to enable Cloud Sync';

  return {
    isSignedIn: true,
    isAnonymous: false,
    isVerified,
    isAdmin,
    displayName,
    email,
    initials,
    providerLabel,
    roleLabel,
    syncLabel,
  };
}
