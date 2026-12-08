# CLAUDE.md: standing instructions for this repo

## Project
"Who Wants to Be a Fullstucktionaire?", a quiz-show trivia game on the course material, built for a
fullstack course assignment. The spec is `PRD.md`, and the topic structure is `docs/course-map.md`. Read both before any feature work.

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

## Language & layout
- UI text in Hebrew, `<html lang="he" dir="rtl">`. All code, error messages and JS terms are wrapped in
  `<code>`/`<pre>` (forced LTR) or `<bdi>`.
- If a mixed Hebrew/English line doesn't read cleanly on mobile, switch that component to English.
- Mobile-first: test at 360px wide and on desktop. Touch targets ≥ 44px. Respect `prefers-reduced-motion`.

## Content
- Every question in `public/data/questions.json` has a `concept` id that exists in `docs/course-map.md`.
- At least 70% of questions are scenarios or code-reading, not definitions. Wrong answers are plausible mistakes.
- Max Prompt is an original character. Don't use the name, likeness, logo, music or assets of any real show or person.

## Workflow
- Develop on branch `claude/zealous-turing-afhhph`. Commit small and often, with clear messages.
- Before committing UI changes, serve `public/` (`python3 -m http.server -d public`) and check it at phone and desktop sizes.
