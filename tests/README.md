# Tests

Run from the repo root. Needs Node 20+ and Java (for the Firebase emulators).

```bash
npm i -D firebase-tools@14 @firebase/rules-unit-testing@4 firebase@11.10.0 playwright
```

**Security rules** (36 checks: allowed game flows and blocked cheats):

```bash
npx firebase emulators:exec --only firestore --project demo-fullstucktionaire "node tests/rules.test.mjs"
```

**End-to-end** (the real game in Chromium against the auth + Firestore emulators). Serve `public/` on port 8123 first
(`python3 -m http.server 8123 -d public`), then:

```bash
npx firebase emulators:exec --only firestore,auth --project fullstucktionaire "node tests/e2e-firebase.js"
```

The game uses the emulators only on `localhost` with `?emulator` in the URL. The e2e script's `SDK` and
`SHOTS` paths point at a local copy of the Firebase SDK and a screenshot folder: adjust them for your machine.
