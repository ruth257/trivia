# CLAUDE.md: standing instructions for this repo

## Project
"ארץ עיר", a simple solo web version of the Israeli word game (חי · צומח · דומם · ארץ · עיר), built for a
fullstack course assignment. The spec is `PRD.md`. Read it before any feature work. Keep the game simple:
when in doubt, leave a feature out.

## Stack rules
- Plain HTML, CSS and JavaScript (ES modules) in `public/`. No frameworks, no bundler, no build step.
- Firebase JS SDK v11 (modular), imported from `https://www.gstatic.com/firebasejs/11.x/...`.
- Firebase: anonymous Auth, Cloud Firestore, Hosting. The web config lives in `public/js/firebase-config.js`.
- Write code the course teaches (`const`/`let`, arrow functions, `async`/`await`, `getElementById`, `classList`),
  so classmates can read it.

## Privacy & security
- Collect **no personal data beyond a nickname**: no email, no real names, no analytics.
- Every Firestore write must be allowed by `firestore.rules`. When a data shape changes, update the
  rules and `firestore.indexes.json` in the same commit.
- Never commit service-account keys or other secrets. (The Firebase web config is public by design and may be committed.)
- Render player input (nicknames, words) with `textContent`, never `innerHTML`.

## Language & layout
- UI text in Hebrew, `<html lang="he" dir="rtl">`. Nicknames go in `<bdi>`.
- Mobile-first: test at 360px wide and on desktop. Touch targets ≥ 44px. Respect `prefers-reduced-motion`.

## Content
- The word list is `public/data/words.json`, keyed by letter, then category (`animal`, `plant`, `object`,
  `country`, `city`). Words are stored normalized (no niqqud, final letters as written in normal spelling).
- The list gives a bonus, not a verdict: a listed word scores 10, an unlisted word with the right letter 5.

## Workflow
- Develop on branch `claude/zealous-turing-afhhph`. Commit small and often, with clear messages.
- Before committing UI changes, serve `public/` (`python3 -m http.server -d public`) and check it at phone and desktop sizes.
