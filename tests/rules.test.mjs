// Tests firestore.rules in the local emulator: allowed game flows and blocked cheats.
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import fs from "fs";

const TS = () => firebase.firestore.FieldValue.serverTimestamp();

const env = await initializeTestEnvironment({
  projectId: "demo-eretz-ir",
  firestore: { rules: fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 },
});

let passed = 0, failed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log("  ✓", name); }
  catch (e) { failed++; console.log("  ✗", name, "\n     ", e.message.split("\n")[0]); }
}

const alice = env.authenticatedContext("alice").firestore();
const bob = env.authenticatedContext("bob").firestore();
const anon = env.unauthenticatedContext().firestore();

const profile = (over = {}) => ({ nickname: "Alice", bestScore: 0, gamesPlayed: 0, createdAt: TS(), ...over });
const words = (over = {}) => ({ animal: "נמר", plant: "נענע", object: "נר", country: "נפאל", city: "", ...over });
const round = (over = {}) => ({ uid: "alice", nickname: "Alice", letter: "נ", score: 40, words: words(),
  date: "2026-12-14", createdAt: TS(), ...over });

console.log("users");
await test("signed-out visitor cannot read", () => assertFails(anon.doc("users/alice").get()));
await test("player creates own profile", () => assertSucceeds(alice.doc("users/alice").set(profile())));
await test("cannot create someone else's profile", () => assertFails(alice.doc("users/bob").set(profile({ nickname: "Bob" }))));
await test("cannot start with a fake best score", () => assertFails(bob.doc("users/bob").set(profile({ nickname: "Bob", bestScore: 50 }))));
await test("cannot add personal data (email)", () => assertFails(bob.doc("users/bob").set(profile({ nickname: "Bob", email: "b@x.com" }))));
await test("nickname of 1 char rejected", () => assertFails(bob.doc("users/bob").set(profile({ nickname: "B" }))));
await test("nickname of 17 chars rejected", () => assertFails(bob.doc("users/bob").set(profile({ nickname: "B".repeat(17) }))));
await test("player changes own nickname", () => assertSucceeds(alice.doc("users/alice").update({ nickname: "Alice2" })));
await test("best score must be a multiple of 5", () => assertFails(alice.doc("users/alice").update({ bestScore: 42, gamesPlayed: 1 })));
await test("best score cannot exceed 50", () => assertFails(alice.doc("users/alice").update({ bestScore: 55, gamesPlayed: 1 })));
await test("gamesPlayed cannot jump", () => assertFails(alice.doc("users/alice").update({ bestScore: 40, gamesPlayed: 9 })));
await test("record a round: best 40, games 1", () => assertSucceeds(alice.doc("users/alice").update({ bestScore: 40, gamesPlayed: 1 })));
await test("best score cannot go down", () => assertFails(alice.doc("users/alice").update({ bestScore: 10, gamesPlayed: 2 })));
await test("cannot edit someone else's profile", async () => {
  await env.withSecurityRulesDisabled((ctx) => ctx.firestore().doc("users/bob").set({ nickname: "Bob", bestScore: 0, gamesPlayed: 0 }));
  await assertFails(alice.doc("users/bob").update({ nickname: "Hacked" }));
});
await test("cannot delete a profile", () => assertFails(alice.doc("users/alice").delete()));

console.log("scores");
await test("save a valid round", () => assertSucceeds(alice.collection("scores").add(round())));
await test("a round with all fields empty (score 0)", () => assertSucceeds(alice.collection("scores").add(round({ score: 0, words: words({ animal: "", plant: "", object: "", country: "" }) }))));
await test("score 55 rejected", () => assertFails(alice.collection("scores").add(round({ score: 55 }))));
await test("score 7 rejected", () => assertFails(alice.collection("scores").add(round({ score: 7 }))));
await test("score as a string rejected", () => assertFails(alice.collection("scores").add(round({ score: "40" }))));
await test("round in someone else's name rejected", () => assertFails(alice.collection("scores").add(round({ uid: "bob" }))));
await test("letter must be a Hebrew letter", () => assertFails(alice.collection("scores").add(round({ letter: "N" }))));
await test("words with an extra key rejected", () => assertFails(alice.collection("scores").add(round({ words: words({ food: "נקניק" }) }))));
await test("words missing a category rejected", () => assertFails(alice.collection("scores").add(round({ words: { animal: "נמר" } }))));
await test("a 30-character word rejected", () => assertFails(alice.collection("scores").add(round({ words: words({ city: "נ".repeat(30) }) }))));
await test("bad date rejected", () => assertFails(alice.collection("scores").add(round({ date: "today" }))));
await test("extra field rejected", () => assertFails(alice.collection("scores").add(round({ cheat: true }))));
await test("fake createdAt rejected", () => assertFails(alice.collection("scores").add(round({ createdAt: new Date(2020, 0, 1) }))));
await test("signed in players read the board", () => assertSucceeds(bob.collection("scores").where("date", "==", "2026-12-14").get()));
await test("signed-out visitor cannot read the board", () => assertFails(anon.collection("scores").get()));
await test("rounds cannot be edited", async () => {
  await env.withSecurityRulesDisabled((ctx) => ctx.firestore().doc("scores/old").set({ uid: "alice", score: 10 }));
  await assertFails(alice.doc("scores/old").update({ score: 50 }));
  await assertFails(alice.doc("scores/old").delete());
});

console.log("other collections");
await test("unknown collections are closed", () => assertFails(alice.collection("secrets").add({ x: 1 })));

console.log(failed ? `\n${failed} FAILED, ${passed} passed` : `\nall ${passed} passed`);
await env.cleanup();
process.exit(failed ? 1 : 0);
