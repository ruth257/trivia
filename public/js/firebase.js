// Firebase: anonymous auth, player profiles, scores, leaderboards and "Poll the Class".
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
  increment,
  getCountFromServer,
  Timestamp,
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
const POLL_KEYS = ["a", "b", "c", "d"]; // counters per ORIGINAL answer index

// ---------- auth & profile ----------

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
    await setDoc(ref, { nickname, createdAt: serverTimestamp(), bestXP: 0, gamesPlayed: 0 });
  } else {
    await updateDoc(ref, { nickname });
  }
}

// ---------- results ----------

// Saves a finished game in one transaction: the score, the player's best XP,
// and (in daily mode) the player's single daily attempt.
export async function recordGame(uid, nickname, result) {
  const userRef = doc(db, "users", uid);
  const scoreRef = doc(collection(db, "scores"));
  const dailyRef = result.mode === "daily" ? doc(db, "daily", `${result.date}_${uid}`) : null;

  await runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);
    const dailySnap = dailyRef ? await tx.get(dailyRef) : null;
    const { bestXP = 0, gamesPlayed = 0 } = userSnap.data();

    tx.update(userRef, { bestXP: Math.max(bestXP, result.xp), gamesPlayed: gamesPlayed + 1 });
    tx.set(scoreRef, {
      uid,
      nickname,
      mode: result.mode,
      xp: result.xp,
      reachedQ: result.reachedQ,
      outcome: result.outcome,
      errorMsg: result.errorMsg.slice(0, 200),
      xpLost: result.xpLost,
      createdAt: serverTimestamp(),
    });
    if (dailyRef && !dailySnap.exists()) {
      tx.set(dailyRef, {
        uid,
        nickname,
        date: result.date,
        xp: result.xp,
        reachedQ: result.reachedQ,
        outcome: result.outcome,
        createdAt: serverTimestamp(),
      });
    }
  });
}

export async function hasPlayedDaily(uid, date) {
  const snap = await getDoc(doc(db, "daily", `${date}_${uid}`));
  return snap.exists();
}

// ---------- leaderboards ----------

const rows = (snap) => snap.docs.map((d) => d.data());

export async function topAllTime() {
  const q = query(collection(db, "users"), where("bestXP", ">", 0), orderBy("bestXP", "desc"), limit(BOARD_SIZE));
  return rows(await getDocs(q));
}

// Sorted in the browser, so no composite index is needed.
export async function todayBoard(date) {
  const q = query(collection(db, "daily"), where("date", "==", date));
  return rows(await getDocs(q))
    .sort((x, y) => y.xp - x.xp || y.reachedQ - x.reachedQ)
    .slice(0, BOARD_SIZE);
}

// Only crashes lose XP, so sorting by xpLost finds the most painful crashes.
export async function hallOfShame() {
  const q = query(collection(db, "scores"), where("xpLost", ">", 0), orderBy("xpLost", "desc"), limit(BOARD_SIZE));
  return rows(await getDocs(q));
}

// Games played since midnight (local time): the "viewers" counter next to ON AIR.
export async function gamesToday() {
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const q = query(collection(db, "scores"), where("createdAt", ">=", Timestamp.fromDate(midnight)));
  return (await getCountFromServer(q)).data().count;
}

// ---------- Poll the Class ----------

export async function recordAnswer(questionId, originalIndex) {
  const ref = doc(db, "questionStats", questionId);
  await setDoc(ref, { [POLL_KEYS[originalIndex]]: increment(1) }, { merge: true });
}

// Returns answer counts indexed by ORIGINAL answer index, e.g. [12, 3, 0, 5].
export async function getPoll(questionId) {
  const snap = await getDoc(doc(db, "questionStats", questionId));
  const data = snap.exists() ? snap.data() : {};
  return POLL_KEYS.map((key) => data[key] ?? 0);
}
