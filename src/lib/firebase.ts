import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  inMemoryPersistence,
  linkWithCredential,
  linkWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  getDocs,
  getFirestore,
  limit,
  query,
  where,
} from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';
import { shouldFallbackFromAnonymousLink } from '../utils/authHelpers';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Keep signed-in session across reloads, with graceful fallback inside restricted iframes
let persistencePromise: Promise<void> | null = null;

async function ensureAuthPersistence(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!persistencePromise) {
    persistencePromise = (async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch {
        try {
          await setPersistence(auth, browserSessionPersistence);
        } catch {
          try {
            await setPersistence(auth, inMemoryPersistence);
          } catch {
            // Proceed with SDK default persistence if browser blocks all storage APIs
          }
        }
      }
    })();
  }
  await persistencePromise;
}

if (typeof window !== 'undefined') {
  void ensureAuthPersistence();
}

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({
  prompt: 'select_account',
});

export const signInWithGoogle = async () => {
  await ensureAuthPersistence();
  const current = auth.currentUser;
  if (current?.isAnonymous) {
    try {
      const linked = await linkWithPopup(current, googleAuthProvider);
      try {
        await reload(linked.user);
      } catch {
        // Proceed with linked session even if immediate reload is delayed
      }
      try {
        await linked.user.getIdToken(true);
      } catch {
        // Proceed with upgraded session even if immediate token refresh is delayed
      }
      return { credential: linked, linkedFromGuest: true };
    } catch (err: unknown) {
      if (!shouldFallbackFromAnonymousLink(err, 'google')) {
        throw err;
      }
    }
  }
  const credential = await signInWithPopup(auth, googleAuthProvider);
  return { credential, linkedFromGuest: false };
};

export const linkGoogleProviderToCurrentUser = async () => {
  await ensureAuthPersistence();
  if (!auth.currentUser) {
    throw new Error('No active account found.');
  }
  const credential = await linkWithPopup(auth.currentUser, googleAuthProvider);
  try {
    await reload(credential.user);
  } catch {
    // Keep linked session even if immediate reload is delayed
  }
  try {
    await credential.user.getIdToken(true);
  } catch {
    // Keep linked session even if token refresh waits for next request
  }
  return credential;
};

export const signInWithEmail = async (email: string, password: string) => {
  await ensureAuthPersistence();
  return signInWithEmailAndPassword(auth, email.trim(), password);
};

export const signUpWithEmail = async (
  displayName: string,
  email: string,
  password: string
) => {
  await ensureAuthPersistence();
  const trimmedEmail = email.trim();
  const current = auth.currentUser;
  let credential;
  let linkedFromGuest = false;

  if (current?.isAnonymous) {
    try {
      credential = await linkWithCredential(
        current,
        EmailAuthProvider.credential(trimmedEmail, password)
      );
      linkedFromGuest = true;
    } catch (err: unknown) {
      if (!shouldFallbackFromAnonymousLink(err, 'password')) {
        throw err;
      }
      credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
    }
  } else {
    credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
  }

  const cleanName = displayName.trim();
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName });
    try {
      await reload(credential.user);
    } catch {
      // Display name still persists server-side even if immediate reload fails
    }
  }
  if (linkedFromGuest) {
    try {
      await credential.user.getIdToken(true);
    } catch {
      // Proceed even if immediate token refresh is delayed
    }
  }
  try {
    await sendEmailVerification(credential.user);
  } catch {
    // User can resend verification email from the top banner if initial send is throttled
  }
  return { credential, linkedFromGuest };
};

export const resetUserPassword = (email: string) =>
  sendPasswordResetEmail(auth, email.trim());

export const resendCurrentUserVerification = async () => {
  if (!auth.currentUser) {
    throw new Error('No active account found.');
  }
  await sendEmailVerification(auth.currentUser);
};

export const refreshCurrentUserSession = async () => {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  // Refresh the cached JWT so Firestore rules and backend APIs immediately see updated claims (e.g. email_verified)
  try {
    await auth.currentUser.getIdToken(true);
  } catch {
    // Keep reloaded profile state even if network blocks immediate token refresh
  }
  return auth.currentUser;
};

export const signInAsAnonymousGuest = async () => {
  await ensureAuthPersistence();
  return signInAnonymously(auth);
};

export const logOutUser = () => signOut(auth);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const q = query(
      collection(db, 'scamReports'),
      where('status', '==', 'verified_threat'),
      where('visibility', '==', 'public'),
      limit(1)
    );
    await getDocs(q);
    return true;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.warn('Firestore connectivity check skipped (offline or unavailable):', msg);
    return false;
  }
}

