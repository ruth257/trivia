# Tests

Run from the repo root.

**Game logic and word list** (no setup needed, Node 20+):

```bash
node tests/game.test.mjs
```

**Security rules** (needs Java for the Firestore emulator):

```bash
npm i -D firebase-tools@14 @firebase/rules-unit-testing@4 firebase@11.10.0 playwright
```

```bash
npx firebase emulators:exec --only firestore --project demo-eretz-ir "node tests/rules.test.mjs"
```

**End-to-end** (the real game in Chromium against the auth + Firestore emulators). Serve `public/` on port 8123 first
(`python3 -m http.server 8123 -d public`), then:

```bash
FIREBASE_SDK=node_modules/firebase SHOTS=/tmp npx firebase emulators:exec --only firestore,auth --project fullstucktionaire "node tests/e2e.mjs"
```

The game uses the emulators only on `localhost` with `?emulator` in the URL.
