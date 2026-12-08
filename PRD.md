# PRD — "Who Wants to Be a Fullstucktionaire?"

## Context
Course assignment (Fullstack, Dr. Louis Shekhtman): build a simple game with Claude Code on the web, GitHub for versions,
Firebase for users and data, and publish it. Requirements: an opening screen with instructions, nickname login
through **Firebase anonymous auth**, gameplay and scoring, results in **Cloud Firestore** with a shared
leaderboard, desktop and mobile support, basic **security rules**, no personal data beyond a nickname, and
deployment to **Firebase Hosting**. Required repo files: `README.md`, `PRD.md`, `CLAUDE.md`, `public/`,
`firebase.json`, `firestore.rules`. Stage B asks for this plan to be made in Plan Mode and approved.

Second goal, set by the user: the course material (weeks 1–8) is disorganized. The game should also
**restructure and simplify the course**, W3Schools-style. The first step is already on GitHub:
`docs/course-map.md` (10 tracks, ~65 concepts, each linked back to its lecture).

Approved in Plan Mode (stage B). The build follows the milestones below.

---

## PRD

### 1. Concept
A late-night, high-tension quiz show on the course material. The player climbs a 15-rung career ladder
to the grand prize, a (joke) **acceptance letter to next semester's Advanced Fullstack**. A wrong
answer "crashes" the player with a random JS error, and the crash is recorded forever in the **Hall of Shame**.
Every question links to a short lesson, so the game also teaches.

### 2. Characters & atmosphere
- **Host: Max Prompt**, an original character (not based on any real person or real show host). Silver hair,
  sharp suit. Calm and warm, then suddenly dramatic. Catchphrase: *"Lock it in?"* He is the star of the show.
  - MVP: an SVG portrait with 6 expressions (smug, nervous, impressed, deadpan, devastated, ecstatic), simple CSS
    animations (lean-in, sweat, slow blink), takeover moments (intro, crash, win), and 60+ randomized lines.
  - Stretch: talking animation, sound and voice, full-body animation.
- **Look**: a dark stage in deep navy and electric teal with spotlight gradients. This is an original visual identity:
  no logo, colors, music or assets from any existing TV show.
- **Sound** (stretch): heartbeat under 5 seconds, drumroll before the reveal, crash glitch. Muted by default.

### 2a. The story: why should anyone care?
The material is dry, so the *frame* has to carry it. The game is a **live TV broadcast**, not a quiz app.
- **The premise:** it's the night before Advanced Fullstack seats are assigned. Only a few remain. Tonight,
  live on air, contestants earn them one rung at a time. Each rung is a moment from a real developer's career.
- **The broadcast is live:** an `● ON AIR` light and a running broadcast clock in the corner, a viewer counter
  (the number of players today, read from Firestore), and the camera "cutting" between Max's close-up and the board on transitions.
  Between rungs there's a short **"previously on…"** line from Max that reminds you how far you've come.
- **Every question is a scene, not a definition.** We don't ask "What does `forEach` do?". We ask:
  *"It's 2am. Production is down. The on-call channel is on fire. Your teammate pasted this code: …
  What gets printed?"* Questions put you in realistic situations: a code review, a failing deploy, a job
  interview, a bug report from a furious client, a Stack Overflow answer that's *almost* right.
- **Meta questions:** some questions show **real code from this game** ("This is the function that saved your
  score 3 minutes ago. What happens if `nickname` is undefined?"). The material stops being abstract,
  because you're looking at the thing you're playing.
- **The stakes rise with the ladder:** early rungs are an intern's first day (forms, CSS); the middle is shipping
  features (DOM, arrays, objects); the top is production at 2am (errors, Node, async). The course order
  becomes a career arc.

### 2b. A realistic studio (visual background)
Not a flat gradient: a believable TV set, built in layered CSS and SVG (no photos, no copied assets).
- **Depth layers:** a dark back wall with an LED video screen showing a slowly animated code rain; mid-ground
  audience silhouettes (they sway, lean forward under 5 seconds, groan on a crash); a glossy reflective stage floor.
- **Real lighting:** moving spotlight cones (CSS conic gradients) that sweep while you think, narrow onto you
  at lock-in, cut to red on a crash, and burst gold on a win. Subtle haze or film grain, and a vignette.
- **Camera feel:** a slight "dolly zoom" toward the board on hard questions, a shake on crash, and a broadcast-style lower
  third with your nickname, rung and XP.
- **Performance:** all effects are GPU-friendly CSS. `prefers-reduced-motion` turns off movement, and phones get a
  lighter version (fewer layers, no haze).

### 3. Screens
| # | Screen | Contents |
|---|---|---|
| 1 | Welcome | Max's intro, show title, short rules, Play / Daily Challenge / Leaderboard / Study Hall |
| 2 | Nickname | Nickname field (2–16 characters) → anonymous sign-in. Shown on the first visit only |
| 3 | Game | Question, 4 answer tiles, 30-second countdown ring, ladder, 3 lifelines, Walk Away, Max in the corner |
| 4 | Lock-in | Max: *"Lock it in?"* → confirm or cancel, then a dramatic 1.5-second pause and the reveal |
| 5 | Crash | Glitch effect, a random fake JS error, *"…deprecated."*, XP kept, **📖 Debug this** button |
| 6 | Walk away | The XP you banked and Max's verdict |
| 7 | Victory | `✓ Build succeeded` → `🚀 Deployed` → acceptance letter (downloadable image is a stretch goal) |
| 8 | Leaderboard | Tabs: **All-time** · **Today's Daily** · **Hall of Shame** |
| 9 | Study Hall | W3Schools-style lesson pages by track and concept |

### 4. Game rules
- **15 questions**. Difficulty rises with course order: Q1–4 cover Tracks 1–3, Q5–9 Tracks 3–6,
  Q10–12 Tracks 5–8, and Q13–15 Tracks 7–10.
- **Ladder (XP):** 100 · 200 · 300 · 500 · **1,000 💾** · 2,000 · 4,000 · 8,000 · 16,000 · **32,000 💾** · 64,000 · 125,000 ·
  250,000 · 500,000 · **1,000,000 🎓**. Rungs have career names (Hello World → Stack Overflow Copy-Paster → Junior Dev →
  … → Fixed Prod on a Friday → 10x Engineer → Advanced Fullstack Acceptance).
- **💾 Saved to Git** at Q5 and Q10. These are safe points: the rung flashes `git commit -m "junior dev"`. A crash
  plays a `git reset --hard` animation that rolls back to the last commit.
- **Wrong answer or timeout** = crash. You keep the XP from your last commit. `xpLost` = the XP you had minus the XP you kept.
- **Walk Away** at any time: you keep your current XP.
- **Lifelines** (each can be used once per game):
  - **Delete Two**: two wrong answers get `rm -rf`'d off the board.
  - **Ask the Senior Dev**: a grumpy NPC hint, which is right about 80% of the time.
  - **Poll the Class**: a bar chart of how real players answered this question (from Firestore). If fewer than
    5 answers exist: "The class hasn't seen this one yet", and the lifeline is not used up.
- **Two modes:**
  - **Classic**: a random draw for each difficulty band.
  - **Daily Challenge**: the same 15 questions for everyone (seeded by the date in Israel time), **one attempt per day**.

### 5. Course content: questions & Study Hall
- `public/data/questions.json`: ~100 questions written from the course material. Each question has
  `id, track, concept (e.g. "4.5"), band (1–15), text, code?, answers[4], correct, hint, explanation`.
- `public/data/lessons.json`: one lesson for each concept in `docs/course-map.md`, with *prerequisites, explanation
  (3–5 sentences), minimal example, common mistake*. Every lesson uses the same template.
- `learn.html?c=4.5` renders a single lesson, and `learn.html` shows the map index. The crash screen's
  **Debug this** button opens the lesson for the question you missed.
- **Question style rules:** at least 70% are scenario or code-reading questions (see 2a), at most 30% are plain
  definitions. Every scenario fits in 3 lines on a phone. Wrong answers are *plausible* mistakes students really make, not jokes.
- Some questions use real JS errors ("What does `TypeError: x is not a function` mean?"), which ties them to Track 7.
- You review the questions and lessons before release, so they match the lecturer's terminology.

### 6. Language
- Mixed: **Hebrew text, English code**. `<html lang="he" dir="rtl">`. All code and error messages use
  `<code dir="ltr">`/`<pre dir="ltr">`, and inline English goes in `<bdi>`.
- **Reading test** (acceptance criterion): every screen is checked on desktop and mobile for punctuation jumps,
  reversed code or broken mixed lines. Any component that fails switches to English only, and if many fail,
  the whole game switches to English.

### 7. Firebase design
- **Auth**: anonymous only. The nickname is stored in Firestore, and no other personal data is collected.
- **Firestore collections:**
  - `users/{uid}`: `nickname, createdAt, bestXP, gamesPlayed`
  - `scores/{autoId}`: `uid, nickname, mode, xp, reachedQ, outcome (win|walk|crash|timeout), errorMsg, xpLost, createdAt`
  - `daily/{YYYY-MM-DD}_{uid}`: one document per player per day (the document ID enforces one attempt)
  - `questionStats/{qid}`: `a, b, c, d` counters for Poll the Class
- **Queries:** All-time = `users` by `bestXP` desc, limit 20. Today = `daily` filtered by `date`, sorted by `xp` desc.
  Hall of Shame = `scores` filtered by `outcome in [crash, timeout]`, sorted by `xpLost` desc. Composite indexes go in
  `firestore.indexes.json`.
- **Security rules** (`firestore.rules`):
  - Everything requires sign-in. Anyone signed in can read the leaderboards.
  - `users/{uid}`: only the owner can write. Nickname must be a string of 2–16 characters. `bestXP` must be a valid ladder value.
  - `scores`: create only, never update or delete. `uid == request.auth.uid`, `xp` must be a ladder value,
    `reachedQ` must be 0–15, and the fields are whitelisted.
  - `daily`: create only, with an ID of `{date}_{uid}`, so a second attempt is rejected.
  - `questionStats`: update only when exactly one counter increases by exactly 1.
  - Known limit (to document honestly): scoring runs in the browser, so a determined user could fake a result
    that is still valid. That's acceptable for a course project; the fix (Cloud Functions) is a stretch goal.

### 8. Technical
- **Plain HTML, CSS and JS** (ES modules), matching the course. No framework and no build step. Firebase JS SDK v11
  (modular) is loaded from the gstatic CDN.
- **Responsive, mobile-first** from 360px: answer tiles in 1 column on phones and 2×2 on desktop. On phones the ladder
  collapses into a top progress bar. Touch targets are at least 44px.
- The Firebase web config is committed in `public/js/firebase-config.js`. It's public by design; the
  rules are what protect the data.

### 9. Scope
**MVP (meets every assignment requirement):** screens 1–8, Classic + Daily, all 3 lifelines,
Saved to Git, crash errors, 3 leaderboards, Max with 6 expressions and a bank of lines, ~100 questions, Study Hall lessons
for every concept that has a question, security rules, Hosting.
**Stretch:** sound, talking or animated Max, acceptance-letter image download, rules unit tests, score
validation with Cloud Functions, the full lesson set for all 10 tracks.

---

## Build plan (after approval)

### Repo layout
```
README.md  PRD.md  CLAUDE.md  firebase.json  firestore.rules  firestore.indexes.json  .firebaserc
docs/course-map.md                     (exists)
.github/workflows/deploy.yml           (Hosting deploy on push)
public/index.html                      single page with all game screens
public/learn.html                      Study Hall
public/css/style.css
public/js/firebase-config.js           pasted from the Firebase console
public/js/firebase.js                  init, anonymous auth, Firestore helpers
public/js/app.js                       screen router, app state
public/js/game.js                      ladder, timer, lifelines, outcomes
public/js/host.js                      Max: expressions + line bank
public/js/crash.js                     random JS error messages
public/js/leaderboard.js               3 boards
public/js/learn.js                     lesson renderer
public/img/max-*.svg                   host expressions
public/data/questions.json  public/data/lessons.json
```

### Milestones (one commit or more each, pushed to `claude/zealous-turing-afhhph`)
1. **Scaffold:** `PRD.md`, `CLAUDE.md` (stack rules, language rules, "no personal data", commit habits), `README.md`,
   Firebase config files, and an empty `public/` shell.
2. **Firebase setup (you, in the console, ~10 min):** create the project, enable Anonymous auth, create Firestore in production
   mode (europe-west region), register a Web app, and paste its config. I give step-by-step instructions.
3. **Core game:** the screens, ladder, timer, lock-in, crash, walk away, victory, with 15 placeholder questions.
4. **Firebase wiring:** nickname + auth, saving scores and daily results, the 3 leaderboards, Poll the Class, rules + indexes.
5. **Max Prompt & the studio:** the layered studio set (LED wall, audience, spotlights, floor), ON AIR and lower third,
   SVG expressions, animations, lines, crash and victory sequences, and the lighter variants for mobile and reduced motion.
6. **Content:** ~100 questions and the lessons, the Study Hall, Debug this. You review the content.
7. **Polish:** mobile layout, reading test for the mixed languages, accessibility (keyboard play, focus, contrast).
8. **Deploy:** a GitHub Action (`FirebaseExtended/action-hosting-deploy`) using a service-account secret you add
   once in GitHub, so everything stays in the cloud. Rules and indexes are deployed the same way, or pasted into the console.
   Then the Padlet post: name, description, live link, repo link with view access for the lecturer.

### Verification
- Serve `public/` locally in the container (`python3 -m http.server`), then run Playwright smoke tests at
  360×740 (phone) and 1280×800 (desktop): play a full game, crash, walk away, win (with a test hook), check that
  the screenshots and console are free of errors.
- Rules: manual checks against the live project (a second attempt at the daily is rejected, a fake `xp` value is rejected,
  editing another user's doc is rejected). Emulator rule tests are a stretch goal.
- Content: validate `questions.json` with a script (4 answers, valid `correct`, concept exists in the course map,
  every band covered by at least 5 questions).
- After deploying: open the Hosting URL on a real phone and play one game.
