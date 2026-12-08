// Firebase setup: app, anonymous auth, Firestore.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Resolves with the signed-in user, signing in anonymously the first time.
// Firebase remembers the anonymous user in the browser, so the same player keeps the same uid.
export function ensureSignedIn() {
  return new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, async (user) => {
      stop();
      try {
        resolve(user ?? (await signInAnonymously(auth)).user);
      } catch (err) {
        reject(err);
      }
    });
  });
}
