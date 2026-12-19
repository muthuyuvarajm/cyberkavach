import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFirebaseAuthError,
  getAuthProviderLabel,
  getAuthSessionSummary,
  getLinkedProviderIds,
  getUserInitials,
  hasAuthProvider,
  shouldFallbackFromAnonymousLink,
  validateDisplayName,
  validateEmailAddress,
  validatePassword,
} from './authHelpers';

test('formatFirebaseAuthError maps Google, Email/Password, and Anonymous error codes accurately', () => {
  assert.match(
    formatFirebaseAuthError({ code: 'auth/popup-blocked' }, 'google'),
    /blocked/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/popup-closed-by-user' }, 'google'),
    /closed/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/unauthorized-domain' }, 'google'),
    /Authorized Domains/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/invalid-credential' }, 'password'),
    /Incorrect email or password/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/email-already-in-use' }, 'password'),
    /already exists/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/operation-not-allowed' }, 'password'),
    /Email\/Password/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/operation-not-allowed' }, 'anonymous'),
    /Anonymous/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/account-exists-with-different-credential' }, 'google'),
    /different sign-in method/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/expired-action-code' }, 'password'),
    /expired/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/operation-not-supported-in-this-environment' }, 'google'),
    /embedded browser/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/web-storage-unsupported' }, 'google'),
    /storage/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/user-token-expired' }, 'password'),
    /session has expired/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/credential-already-in-use' }, 'google'),
    /already linked to another account/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/provider-already-linked' }, 'google'),
    /already connected/i
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/email-change-needs-verification' }, 'password'),
    /Verify your new email/i
  );
  assert.match(
    formatFirebaseAuthError(new Error('unexpected failure'), 'password'),
    /email sign-in/i
  );
});

test('getLinkedProviderIds and shouldFallbackFromAnonymousLink handle provider linking cleanly', () => {
  assert.deepEqual(getLinkedProviderIds([], true), ['anonymous']);
  assert.deepEqual(
    getLinkedProviderIds([{ providerId: 'google.com' }, { providerId: 'password' }, { providerId: 'GOOGLE.COM' }], false),
    ['google.com', 'password']
  );
  assert.equal(shouldFallbackFromAnonymousLink({ code: 'auth/credential-already-in-use' }, 'google'), true);
  assert.equal(shouldFallbackFromAnonymousLink({ code: 'auth/email-already-in-use' }, 'google'), true);
  assert.equal(shouldFallbackFromAnonymousLink({ code: 'auth/email-already-in-use' }, 'password'), false);
  assert.equal(shouldFallbackFromAnonymousLink({ code: 'auth/provider-already-linked' }, 'password'), true);
  assert.equal(shouldFallbackFromAnonymousLink({ code: 'auth/popup-closed-by-user' }, 'google'), false);
});

test('email, password, and display name validators enforce sign-in and sign-up rules', () => {
  assert.ok(validateEmailAddress(''));
  assert.ok(validateEmailAddress('not-an-email'));
  assert.equal(validateEmailAddress('member@cyberkavach.in'), null);

  assert.ok(validatePassword('', false));
  assert.equal(validatePassword('pass', false), null);
  assert.ok(validatePassword('short1', true));
  assert.ok(validatePassword('onlyletters', true));
  assert.equal(validatePassword('Shield2026', true), null);

  assert.ok(validateDisplayName(''));
  assert.ok(validateDisplayName('A'));
  assert.equal(validateDisplayName('Priya Sharma'), null);
});

test('getAuthProviderLabel, hasAuthProvider, and getUserInitials handle Google, Email, and Anonymous accounts', () => {
  assert.equal(hasAuthProvider([{ providerId: 'google.com' }], 'google.com'), true);
  assert.equal(hasAuthProvider([{ providerId: 'password' }], 'google.com'), false);
  assert.equal(hasAuthProvider(null, 'google.com'), false);
  assert.equal(getAuthProviderLabel([{ providerId: 'google.com' }], false), 'Google');
  assert.equal(getAuthProviderLabel([{ providerId: 'password' }], false), 'Email & Password');
  assert.equal(getAuthProviderLabel([], true), 'Anonymous Guest');

  assert.equal(getUserInitials('Priya Sharma', 'priya@example.com'), 'PS');
  assert.equal(getUserInitials('Yuvaraj', 'yuva@example.com'), 'YU');
  assert.equal(getUserInitials('', 'meera@example.com'), 'ME');
  assert.equal(getUserInitials(null, null, true), 'AG');
});

test('getAuthSessionSummary accurately classifies guest, anonymous, verified email/google, admin, and local-only states', () => {
  const guest = getAuthSessionSummary(null, false);
  assert.equal(guest.isSignedIn, false);
  assert.equal(guest.isAnonymous, false);
  assert.equal(guest.isVerified, false);

  const anon = getAuthSessionSummary({ uid: 'anon1', isAnonymous: true }, false);
  assert.equal(anon.isSignedIn, true);
  assert.equal(anon.isAnonymous, true);
  assert.equal(anon.isVerified, false);
  assert.equal(anon.providerLabel, 'Anonymous Guest');
  assert.match(anon.syncLabel, /Cloud Sync/i);

  const member = getAuthSessionSummary(
    {
      uid: 'u1',
      displayName: 'Ananya Rao',
      email: 'ananya@example.com',
      emailVerified: true,
      providerData: [{ providerId: 'password' }],
    },
    false
  );
  assert.equal(member.isSignedIn, true);
  assert.equal(member.isVerified, true);
  assert.equal(member.isAdmin, false);
  assert.equal(member.providerLabel, 'Email & Password');
  assert.match(member.roleLabel, /Verified Email & Password Account/i);

  const localOnlyMember = getAuthSessionSummary(
    {
      uid: 'u1',
      displayName: 'Ananya Rao',
      email: 'ananya@example.com',
      emailVerified: true,
      providerData: [{ providerId: 'google.com' }],
    },
    true
  );
  assert.match(localOnlyMember.syncLabel, /paused/i);

  const admin = getAuthSessionSummary(
    {
      uid: 'a1',
      displayName: 'Moderator',
      email: 'moderator@cyberkavach.in',
      emailVerified: true,
      providerData: [{ providerId: 'google.com' }],
    },
    false,
    true
  );
  assert.equal(admin.isAdmin, true);
  assert.match(admin.roleLabel, /Admin/i);

  const unverifiedAdmin = getAuthSessionSummary(
    {
      uid: 'a2',
      displayName: 'Spoofed',
      email: 'spoof@example.com',
      emailVerified: false,
      providerData: [{ providerId: 'password' }],
    },
    false,
    true
  );
  assert.equal(unverifiedAdmin.isAdmin, false);
  assert.equal(unverifiedAdmin.isVerified, false);

  const anonAdmin = getAuthSessionSummary(
    {
      uid: 'a3',
      isAnonymous: true,
      emailVerified: true,
    },
    false,
    true
  );
  assert.equal(anonAdmin.isAdmin, false);
});
