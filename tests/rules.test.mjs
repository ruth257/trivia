// Tests firestore.rules in the local emulator: allowed game flows and blocked cheats.
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import fs from "fs";

const TS = () => firebase.firestore.FieldValue.serverTimestamp();
const INC = (n) => firebase.firestore.FieldValue.increment(n);

const env = await initializeTestEnvironment({
  projectId: "demo-fullstucktionaire",
  firestore: { rules: fs.readFileSync("new URL("../firestore.rules", import.meta.url)", "utf8"), host: "127.0.0.1", port: 8080 },
});

let passed = 0, failed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log("  ✓", name); }
  catch (e) { failed++; console.log("  ✗", name, "\n     ", e.message.split("\n")[0]); }
}

const alice = env.authenticatedContext("alice").firestore();
const bob = env.authenticatedContext("bob").firestore();
const anon = env.unauthenticatedContext().firestore();

const score = (over = {}) => ({ uid: "alice", nickname: "Alice", mode: "classic", xp: 1000, reachedQ: 7,
  outcome: "crash", errorMsg: "ReferenceError: knowledge is not defined", xpLost: 3000, createdAt: TS(), ...over });
const daily = (over = {}) => ({ uid: "alice", nickname: "Alice", date: "2026-12-08", xp: 300, reachedQ: 3,
  outcome: "walk", createdAt: TS(), ...over });

console.log("users");
await test("signed-out visitor cannot read", () => assertFails(anon.doc("users/alice").get()));
await test("player creates own profile", () => assertSucceeds(alice.doc("users/alice").set({ nickname: "Alice", createdAt: TS(), bestXP: 0, gamesPlayed: 0 })));
await test("cannot create someone else's profile", () => assertFails(alice.doc("users/bob").set({ nickname: "Bob", createdAt: TS(), bestXP: 0, gamesPlayed: 0 })));
await test("cannot start with fake bestXP", () => assertFails(bob.doc("users/bob").set({ nickname: "Bob", createdAt: TS(), bestXP: 1000000, gamesPlayed: 0 })));
await test("cannot add personal data (email)", () => assertFails(bob.doc("users/bob").set({ nickname: "Bob", createdAt: TS(), bestXP: 0, gamesPlayed: 0, email: "b@x.com" })));
await test("nickname of 1 char rejected", () => assertFails(bob.doc("users/bob").set({ nickname: "B", createdAt: TS(), bestXP: 0, gamesPlayed: 0 })));
await test("nickname of 17 chars rejected", () => assertFails(bob.doc("users/bob").set({ nickname: "B".repeat(17), createdAt: TS(), bestXP: 0, gamesPlayed: 0 })));
await test("player changes own nickname", () => assertSucceeds(alice.doc("users/alice").update({ nickname: "Alice2" })));
await test("bestXP must be a ladder value", () => assertFails(alice.doc("users/alice").update({ bestXP: 999999, gamesPlayed: 1 })));
await test("gamesPlayed cannot jump", () => assertFails(alice.doc("users/alice").update({ bestXP: 1000, gamesPlayed: 50 })));
await test("cannot edit another player", () => assertFails(bob.doc("users/alice").update({ nickname: "hacked" })));
await test("anyone signed in reads profiles", () => assertSucceeds(bob.doc("users/alice").get()));

console.log("scores + daily (the game's real transaction)");
await test("game result saved in one transaction", () => assertSucceeds(alice.runTransaction(async (tx) => {
  const u = await tx.get(alice.doc("users/alice"));
  await tx.get(alice.doc("daily/2026-12-08_alice"));
  tx.update(alice.doc("users/alice"), { bestXP: Math.max(u.data().bestXP, 300), gamesPlayed: u.data().gamesPlayed + 1 });
  tx.set(alice.collection("scores").doc(), score({ mode: "daily", xp: 300, reachedQ: 3, outcome: "walk", errorMsg: "", xpLost: 0 }));
  tx.set(alice.doc("daily/2026-12-08_alice"), daily());
})));
await test("bestXP cannot go down", () => assertFails(alice.doc("users/alice").update({ bestXP: 100 })));
await test("second daily attempt rejected", () => assertFails(alice.doc("daily/2026-12-08_alice").set(daily({ xp: 1000000 }))));
await test("daily doc id must match date + uid", () => assertFails(alice.doc("daily/2026-12-09_bob").set(daily({ date: "2026-12-09" }))));
await test("cannot post a daily for someone else", () => assertFails(bob.doc("daily/2026-12-08_alice").set(daily())));
await test("crash score saved", () => assertSucceeds(alice.collection("scores").add(score())));
await test("fake XP (not on ladder) rejected", () => assertFails(alice.collection("scores").add(score({ xp: 777 }))));
await test("score for another uid rejected", () => assertFails(bob.collection("scores").add(score())));
await test("unknown outcome rejected", () => assertFails(alice.collection("scores").add(score({ outcome: "hacked" }))));
await test("reachedQ above 15 rejected", () => assertFails(alice.collection("scores").add(score({ reachedQ: 16 }))));
await test("client-chosen timestamp rejected", () => assertFails(alice.collection("scores").add(score({ createdAt: new Date() }))));
await test("extra fields rejected", () => assertFails(alice.collection("scores").add(score({ realName: "Alice Cohen" }))));
await test("scores cannot be deleted (Hall of Shame is forever)", async () => {
  const ref = await alice.collection("scores").add(score());
  await assertFails(ref.delete());
});
await test("Hall of Shame query works", () => assertSucceeds(bob.collection("scores").where("xpLost", ">", 0).orderBy("xpLost", "desc").limit(20).get()));
await test("Today query works", () => assertSucceeds(bob.collection("daily").where("date", "==", "2026-12-08").get()));
await test("All-time query works", () => assertSucceeds(bob.collection("users").where("bestXP", ">", 0).orderBy("bestXP", "desc").limit(20).get()));

console.log("questionStats (Poll the Class)");
await test("first answer creates counter", () => assertSucceeds(alice.doc("questionStats/q001").set({ a: INC(1) }, { merge: true })));
await test("next answer increments another counter", () => assertSucceeds(bob.doc("questionStats/q001").set({ c: INC(1) }, { merge: true })));
await test("same counter again", () => assertSucceeds(bob.doc("questionStats/q001").set({ a: INC(1) }, { merge: true })));
await test("cannot add 100 at once", () => assertFails(alice.doc("questionStats/q001").set({ a: INC(100) }, { merge: true })));
await test("cannot change two counters", () => assertFails(alice.doc("questionStats/q001").set({ a: INC(1), b: INC(1) }, { merge: true })));
await test("cannot reset counters", () => assertFails(alice.doc("questionStats/q001").set({ a: 0 }, { merge: true })));
await test("unknown key rejected", () => assertFails(alice.doc("questionStats/q002").set({ z: INC(1) }, { merge: true })));
await test("counter values are right", async () => {
  const d = (await bob.doc("questionStats/q001").get()).data();
  if (d.a !== 2 || d.c !== 1) throw new Error(JSON.stringify(d));
});

console.log(`\n${passed} passed, ${failed} failed`);
await env.cleanup();
process.exit(failed ? 1 : 0);
