// Firebase: anonymous sign-in, the player's nickname, saving rounds and the leaderboards.
// The only personal data stored is the nickname the player chooses.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  connectAuthEmulator,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  runTransaction,
  serverTimestamp,
  connectFirestoreEmulator,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Local testing only: http://localhost:.../?emulator uses the Firebase emulators, not the live project.
if (location.hostname === "localhost" && new URLSearchParams(location.search).has("emulator")) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

const BOARD_SIZE = 20;

// Resolves with the signed-in user, signing in anonymously the first time.
// Firebase remembers the anonymous user in this browser, so the player keeps the same uid.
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

export async function getProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

export async function saveNickname(uid, nickname, isNew) {
  const ref = doc(db, "users", uid);
  if (isNew) {
    await setDoc(ref, { nickname, bestScore: 0, gamesPlayed: 0, createdAt: serverTimestamp() });
  } else {
    await updateDoc(ref, { nickname });
  }
}

// Saves a finished round in one transaction: the round itself, and the player's best score and game count.
// round: { letter, score, words: { animal, plant, object, country, city }, date }
export async function saveRound(uid, nickname, round) {
  const userRef = doc(db, "users", uid);
  const scoreRef = doc(collection(db, "scores"));
  await runTransaction(db, async (tx) => {
    const { bestScore = 0, gamesPlayed = 0 } = (await tx.get(userRef)).data();
    tx.update(userRef, { bestScore: Math.max(bestScore, round.score), gamesPlayed: gamesPlayed + 1 });
    tx.set(scoreRef, {
      uid,
      nickname,
      letter: round.letter,
      score: round.score,
      words: round.words,
      date: round.date,
      createdAt: serverTimestamp(),
    });
  });
}

const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// Today's best rounds. Sorted in the browser, so no composite index is needed.
export async function todayBoard(date) {
  const q = query(collection(db, "scores"), where("date", "==", date));
  return rows(await getDocs(q))
    .sort((a, b) => b.score - a.score)
    .slice(0, BOARD_SIZE);
}

// Each player's best score ever.
export async function allTimeBoard() {
  const q = query(collection(db, "users"), where("bestScore", ">", 0), orderBy("bestScore", "desc"), limit(BOARD_SIZE));
  return rows(await getDocs(q));
}
