import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, getFirestore } from 'firebase/firestore';
import { formatLocalDate } from './dateUtils';

const KOSH_APP_NAME = 'kosh-finance-briefing';

const KOSH_FIREBASE_CONFIG = {
  projectId: 'moneymatetracked',
  appId: '1:93299055461:web:cea031385dc2363ad89f8c',
  storageBucket: 'moneymatetracked.firebasestorage.app',
  apiKey: 'AIzaSyB6R4hvMzVFbPVBn2wh6RwglMSFYdtpbBU',
  authDomain: 'moneymatetracked.firebaseapp.com',
  messagingSenderId: '93299055461',
};

export function getKoshFinanceFirebase() {
  const existing = getApps().find((a) => a.name === KOSH_APP_NAME);
  const koshApp = existing || initializeApp(KOSH_FIREBASE_CONFIG, KOSH_APP_NAME);
  return {
    app: koshApp,
    auth: getAuth(koshApp),
    db: getFirestore(koshApp),
    provider: new GoogleAuthProvider(),
  };
}

export function subscribeKoshAuth(onUser) {
  const { auth } = getKoshFinanceFirebase();
  return onAuthStateChanged(auth, (user) => onUser(user || null));
}

export async function connectKoshFinance() {
  const { auth, provider } = getKoshFinanceFirebase();
  try {
    const result = await signInWithPopup(auth, provider);
    return result?.user || null;
  } catch (err) {
    const code = err?.code || '';
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        'Google popup needs smart-reminder-85c20.web.app added to Kosh Authorized Domains — use Email & Password below instead.'
      );
    }
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      throw new Error('Popup blocked in this browser/app — use Kosh Email & Password below.');
    }
    throw err;
  }
}

export async function connectKoshWithEmail(email, password) {
  const cleanEmail = String(email || '').trim();
  if (!cleanEmail || !password) {
    throw new Error('Enter your Kosh email and password.');
  }
  const { auth } = getKoshFinanceFirebase();
  const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
  return result?.user || null;
}

export async function disconnectKoshFinance() {
  const { auth } = getKoshFinanceFirebase();
  await signOut(auth);
}

/**
 * Fetches yesterday's EXPENSE transactions from Kosh (`moneymatetracked`)
 * for the signed-in Kosh user across all currency workspaces.
 */
export async function fetchYesterdayExpenditure(yesterdayKey) {
  const { auth, db } = getKoshFinanceFirebase();
  const user = auth.currentUser;
  if (!user) return { connected: false, currencies: [] };

  const monthKey = String(yesterdayKey || '').slice(0, 7);
  if (!monthKey) return { connected: true, currencies: [] };

  const metaSnap = await getDocs(collection(db, 'users', user.uid, 'kosh_meta'));
  const currencies = [];

  for (const metaDoc of metaSnap.docs) {
    const data = metaDoc.data() || {};
    const code = String(data.code || metaDoc.id);
    const symbol = String(data.symbol || (code === 'INR' ? '₹' : '$'));

    const monthRef = doc(db, 'users', user.uid, 'kosh_meta', code, 'months', monthKey);
    const monthSnap = await getDoc(monthRef);
    if (!monthSnap.exists()) continue;

    let txns = [];
    try {
      const parsed = JSON.parse(String(monthSnap.data()?.payload || '{}'));
      txns = Array.isArray(parsed.txns) ? parsed.txns : [];
    } catch {
      txns = [];
    }

    const yesterdayExpenses = txns.filter((t) => {
      if (!t || t.type !== 'EXPENSE') return false;
      const ts = Number(t.timestamp);
      if (!Number.isFinite(ts)) return false;
      return formatLocalDate(new Date(ts)) === yesterdayKey;
    });

    if (yesterdayExpenses.length === 0) continue;

    let totalExpense = 0;
    const byCategory = new Map();
    for (const t of yesterdayExpenses) {
      const amt = Number(t.amount) || 0;
      totalExpense += amt;
      const cat = String(t.category || 'Other').trim() || 'Other';
      byCategory.set(cat, (byCategory.get(cat) || 0) + amt);
    }

    const topCategories = Array.from(byCategory.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([category, amount]) => ({ category, amount }));

    currencies.push({
      code,
      symbol,
      indianGrouping: Boolean(data.indianGrouping),
      totalExpense,
      count: yesterdayExpenses.length,
      topCategories,
    });
  }

  return { connected: true, currencies };
}
