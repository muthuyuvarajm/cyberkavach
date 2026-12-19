import fs from 'node:fs';
import path from 'node:path';
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-cyberkavach-rules-test';
const EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';

let testEnv: RulesTestEnvironment | null = null;
let emulatorAvailable = false;

before(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    emulatorAvailable = false;
    return;
  }
  const [host, portStr] = EMULATOR_HOST.split(':');
  const port = Number(portStr || 8080);
  const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { host, port, rules },
  });
  emulatorAvailable = true;
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

function skipIfNoEmulator(t: test.TestContext): boolean {
  if (!emulatorAvailable || !testEnv) {
    if (process.env.REQUIRE_FIRESTORE_EMULATOR === 'true') {
      assert.fail('FIRESTORE_EMULATOR_HOST must be active when REQUIRE_FIRESTORE_EMULATOR=true');
    }
    t.skip('FIRESTORE_EMULATOR_HOST is not set; run via `npm run test:rules`.');
    return true;
  }
  return false;
}

test('User profile, scan history, and translation history enforce strict owner isolation and deletion', async (t) => {
  if (skipIfNoEmulator(t) || !testEnv) return;

  const alice = testEnv.authenticatedContext('alice_uid', {
    email: 'alice@example.com',
    email_verified: true,
  });
  const bob = testEnv.authenticatedContext('bob_uid', {
    email: 'bob@example.com',
    email_verified: true,
  });
  const unverified = testEnv.authenticatedContext('unv_uid', {
    email: 'unv@example.com',
    email_verified: false,
  });

  const aliceDb = alice.firestore();
  const bobDb = bob.firestore();
  const unvDb = unverified.firestore();

  // Owner creates private profile, scan record, and translation record
  await assertSucceeds(
    setDoc(doc(aliceDb, 'users', 'alice_uid'), {
      uid: 'alice_uid',
      displayName: 'Alice',
      email: 'alice@example.com',
      preferredLanguage: 'en',
      largeTextMode: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  await assertSucceeds(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'scans', 'scan_1'), {
      userId: 'alice_uid',
      scanType: 'url',
      previewSnippet: 'http://fake-bank.xyz',
      riskScore: 88,
      riskLevel: 'Critical',
      scamType: 'Phishing URL',
      language: 'en',
      createdAt: serverTimestamp(),
    })
  );

  await assertSucceeds(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'translations', 'trn_1'), {
      userId: 'alice_uid',
      detectedLanguage: 'Hindi',
      targetLanguage: 'en',
      sourceSnippet: 'आपका खाता बंद हो जाएगा',
      translatedSnippet: 'Your bank account will be closed',
      safetyToneNote: 'Urgency scam cue detected',
      createdAt: serverTimestamp(),
    })
  );

  // Unverified user rejected on both scans and translations
  await assertFails(
    setDoc(doc(unvDb, 'users', 'unv_uid', 'scans', 'scan_u1'), {
      userId: 'unv_uid',
      scanType: 'url',
      previewSnippet: 'http://test.xyz',
      riskScore: 50,
      riskLevel: 'Medium',
      scamType: 'Suspicious URL',
      language: 'en',
      createdAt: serverTimestamp(),
    })
  );
  await assertFails(
    setDoc(doc(unvDb, 'users', 'unv_uid', 'translations', 'trn_u1'), {
      userId: 'unv_uid',
      detectedLanguage: 'Hindi',
      targetLanguage: 'en',
      sourceSnippet: 'Test',
      translatedSnippet: 'Test',
      safetyToneNote: '',
      createdAt: serverTimestamp(),
    })
  );

  // Cross-user reads, writes, and deletes denied
  await assertFails(getDoc(doc(bobDb, 'users', 'alice_uid')));
  await assertFails(getDocs(collection(bobDb, 'users')));
  await assertFails(getDoc(doc(bobDb, 'users', 'alice_uid', 'scans', 'scan_1')));
  await assertFails(deleteDoc(doc(bobDb, 'users', 'alice_uid', 'scans', 'scan_1')));
  await assertFails(getDoc(doc(bobDb, 'users', 'alice_uid', 'translations', 'trn_1')));
  await assertFails(deleteDoc(doc(bobDb, 'users', 'alice_uid', 'translations', 'trn_1')));

  // Owner can read & delete their own scan & translation history
  await assertSucceeds(getDoc(doc(aliceDb, 'users', 'alice_uid', 'scans', 'scan_1')));
  await assertSucceeds(deleteDoc(doc(aliceDb, 'users', 'alice_uid', 'scans', 'scan_1')));
  await assertSucceeds(getDoc(doc(aliceDb, 'users', 'alice_uid', 'translations', 'trn_1')));
  await assertSucceeds(deleteDoc(doc(aliceDb, 'users', 'alice_uid', 'translations', 'trn_1')));

  // Batched bulk delete (>100 docs) succeeds for owner and stays blocked for others
  const seedBatch = writeBatch(aliceDb);
  for (let i = 0; i < 120; i += 1) {
    seedBatch.set(doc(aliceDb, 'users', 'alice_uid', 'scans', `bulk_${i}`), {
      userId: 'alice_uid',
      scanType: 'message',
      previewSnippet: `Synthetic check ${i}`,
      riskScore: 10,
      riskLevel: 'Safe',
      scamType: 'Low Observed Risk',
      language: 'en',
      createdAt: serverTimestamp(),
    });
  }
  await assertSucceeds(seedBatch.commit());

  const delBatch = writeBatch(aliceDb);
  for (let i = 0; i < 120; i += 1) {
    delBatch.delete(doc(aliceDb, 'users', 'alice_uid', 'scans', `bulk_${i}`));
  }
  await assertSucceeds(delBatch.commit());
});

test('scamReports restrict pending/dismissed visibility, enforce RBAC admin moderation, and prevent vote stuffing', async (t) => {
  if (skipIfNoEmulator(t) || !testEnv) return;

  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'admins', 'admin_uid'), { role: 'admin' });
    await setDoc(doc(db, 'scamReports', 'rpt_pending_alice'), {
      title: 'Pending Bank Phish',
      category: 'Phishing URL',
      indicator: 'http://pending-bank.xyz',
      description: 'Suspicious KYC link shared over SMS.',
      riskLevel: 'High',
      status: 'pending_review',
      visibility: 'public',
      reporterId: 'alice_uid',
      reporterAlias: 'Verified Member',
      confirmCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'scamReports', 'rpt_verified_scam'), {
      title: 'Verified UPI Refund Scam',
      category: 'QR / UPI Fraud',
      indicator: 'upi://pay?pa=refund@okaxis&am=4999',
      description: 'Fake cashback QR demanding UPI PIN.',
      riskLevel: 'Critical',
      status: 'verified_threat',
      visibility: 'public',
      reporterId: 'alice_uid',
      reporterAlias: 'Verified Member',
      confirmCount: 3,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'scamReports', 'rpt_dismissed_scam'), {
      title: 'Dismissed Entry',
      category: 'Scam SMS / Email',
      indicator: 'dismissed-sample',
      description: 'False positive archived by moderator.',
      riskLevel: 'Low',
      status: 'dismissed',
      visibility: 'public',
      reporterId: 'alice_uid',
      reporterAlias: 'Verified Member',
      confirmCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  const anonDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv
    .authenticatedContext('alice_uid', { email: 'alice@example.com', email_verified: true })
    .firestore();
  const bobDb = testEnv
    .authenticatedContext('bob_uid', { email: 'bob@example.com', email_verified: true })
    .firestore();
  const adminDb = testEnv
    .authenticatedContext('admin_uid', { email: 'mod@cyberkavach.in', email_verified: true })
    .firestore();

  // Public/unauthenticated can only query verified_threat with visibility == public
  await assertSucceeds(
    getDocs(
      query(
        collection(anonDb, 'scamReports'),
        where('status', '==', 'verified_threat'),
        where('visibility', '==', 'public')
      )
    )
  );
  await assertFails(getDoc(doc(anonDb, 'scamReports', 'rpt_pending_alice')));
  await assertFails(getDoc(doc(anonDb, 'scamReports', 'rpt_dismissed_scam')));

  // Bob cannot read Alice's pending report or dismissed report; Alice can read & query her own pending report but not dismissed
  await assertFails(getDoc(doc(bobDb, 'scamReports', 'rpt_pending_alice')));
  await assertFails(getDoc(doc(bobDb, 'scamReports', 'rpt_dismissed_scam')));
  await assertSucceeds(getDoc(doc(aliceDb, 'scamReports', 'rpt_pending_alice')));
  await assertSucceeds(
    getDocs(
      query(
        collection(aliceDb, 'scamReports'),
        where('reporterId', '==', 'alice_uid'),
        where('status', '==', 'pending_review')
      )
    )
  );
  await assertFails(
    getDocs(
      query(
        collection(bobDb, 'scamReports'),
        where('reporterId', '==', 'alice_uid'),
        where('status', '==', 'pending_review')
      )
    )
  );
  await assertFails(getDoc(doc(aliceDb, 'scamReports', 'rpt_dismissed_scam')));

  // Standard user cannot self-verify on create or inject shadow fields
  await assertFails(
    setDoc(doc(bobDb, 'scamReports', 'rpt_spoof'), {
      title: 'Self verified phish',
      category: 'Phishing URL',
      indicator: 'http://spoof.xyz',
      description: 'Attempting to bypass review queue.',
      riskLevel: 'Critical',
      status: 'verified_threat',
      visibility: 'public',
      reporterId: 'bob_uid',
      reporterAlias: 'Verified Member',
      confirmCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // Non-admin cannot moderate or escalate into /admins
  await assertFails(
    updateDoc(doc(bobDb, 'scamReports', 'rpt_pending_alice'), {
      status: 'verified_threat',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(setDoc(doc(bobDb, 'admins', 'bob_uid'), { role: 'admin' }));

  // Registered admin can inspect pending/dismissed & verify report
  await assertSucceeds(getDoc(doc(adminDb, 'scamReports', 'rpt_pending_alice')));
  await assertSucceeds(getDoc(doc(adminDb, 'scamReports', 'rpt_dismissed_scam')));
  await assertSucceeds(
    updateDoc(doc(adminDb, 'scamReports', 'rpt_pending_alice'), {
      status: 'verified_threat',
      updatedAt: serverTimestamp(),
    })
  );

  // Manipulated confirmation (+1 without confirmations/{uid} or +10 jump) fails
  await assertFails(
    updateDoc(doc(bobDb, 'scamReports', 'rpt_verified_scam'), {
      confirmCount: increment(1),
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(bobDb, 'scamReports', 'rpt_verified_scam'), {
      confirmCount: 50,
      updatedAt: serverTimestamp(),
    })
  );

  // Atomic confirmation on verified_threat succeeds once, duplicate fails
  const batch1 = writeBatch(bobDb);
  batch1.set(doc(bobDb, 'scamReports', 'rpt_verified_scam', 'confirmations', 'bob_uid'), {
    userId: 'bob_uid',
    reportId: 'rpt_verified_scam',
    createdAt: serverTimestamp(),
  });
  batch1.update(doc(bobDb, 'scamReports', 'rpt_verified_scam'), {
    confirmCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  await assertSucceeds(batch1.commit());

  const dupBatch = writeBatch(bobDb);
  dupBatch.set(doc(bobDb, 'scamReports', 'rpt_verified_scam', 'confirmations', 'bob_uid'), {
    userId: 'bob_uid',
    reportId: 'rpt_verified_scam',
    createdAt: serverTimestamp(),
  });
  dupBatch.update(doc(bobDb, 'scamReports', 'rpt_verified_scam'), {
    confirmCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  await assertFails(dupBatch.commit());
});
