import { initializeApp } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Paste your actual config object from Firebase below
const firebaseConfig = {
  apiKey: "AIzaSyAK89PRihAFmmJZ8jYpjGGDWQSduSrnKPU",
  authDomain: "smart-reminder-85c20.firebaseapp.com",
  projectId: "smart-reminder-85c20",
  storageBucket: "smart-reminder-85c20.firebasestorage.app",
  messagingSenderId: "487086920026",
  appId: "1:487086920026:web:458c814dd07b6076a86363",
  measurementId: "G-G6046QH4VQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Enable IndexedDB offline persistence with multi-tab support, falling back cleanly
// if storage is restricted (e.g., private browsing) or Firestore is already initialized.
function initDb() {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    return getFirestore(app);
  }
}

// Export services to use across the app
export const db = initDb();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();