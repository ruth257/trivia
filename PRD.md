# PRD: ארץ עיר (חי · צומח · דומם · ארץ · עיר)

A simple solo web version of the classic Israeli word game, built for the Fullstack course assignment
(Bar-Ilan, Dr. Louis Shekhtman) with Claude Code, GitHub and Firebase.

**Assignment requirements covered:** an opening screen with instructions, nickname login through Firebase anonymous
auth, gameplay and scoring, results in Firestore with a shared leaderboard, mobile and desktop support, basic security
rules, no personal data beyond a nickname, versions in GitHub, and deployment to Firebase Hosting.

> History: the project started as a quiz show ("Who Wants to Be a Fullstucktionaire?"). It was too complicated for
> the assignment, so we started over with this simpler game. The old version is in the Git history.

### 1. Concept
**ארץ עיר**: a random Hebrew letter is drawn. You have **60 seconds** to write one word starting with that
letter in each of 5 categories: **חי · צומח · דומם · ארץ · עיר**. Then you see your score, and it goes to the
shared leaderboard. One round takes about a minute and a half.

### 2. Screens (one page, three screens plus a board)
| # | Screen | Contents |
|---|---|---|
| 1 | Opening | Title, 3-line rules, nickname field (first visit only; 2–16 characters), "התחל משחק", "טבלת המובילים" |
| 2 | Game | The big letter, a countdown, 5 labeled fields, and a "סיימתי" button to finish early |
| 3 | Results | A row per category: your word, ✓/✗ and points, plus an example correct word where you missed. Total score, "משחק נוסף", "טבלת המובילים" |
| 4 | Leaderboard | Two tabs: **היום** (today's best rounds) and **כל הזמנים** (each player's best score), with your own row highlighted |

### 3. Rules and scoring
- **The letter:** drawn at random from the letters that have enough words in the list: at least 8 animals, plants
  and objects, 2 countries and 4 cities. That's 19 letters (not ה, ו, ז). Final letter forms (ך ם ן ף ץ) are not drawn.
- **Checking an answer:** the answer is normalized: trim spaces, remove niqqud and punctuation, and treat a final
  letter as its regular form. A word with the wrong first letter, or an empty field, scores 0. **The word list gives
  a bonus; it is not the judge.** A list can never hold every real animal, plant or object, so a real word is never
  marked wrong.
- **Points for each category:**
  - **10**: the word starts with the right letter and **is in the word list** for that category ("✓ verified").
  - **5**: the word starts with the right letter but **isn't in the list** ("? not in our list").
  - **0**: wrong letter or empty.
  - The maximum is 50 per round.
- **Honesty:** the leaderboard shows the 5 words of each round next to its score, so classmates can see if someone
  typed nonsense.
- **No connection (offline):** the game plays and scores the same way, but nothing is saved.

### 4. Content: the word list
- `public/data/words.json`: `{ "א": { "animal": [...], "plant": [...], "object": [...], "country": [...], "city": [...] }, ... }`.
- **Countries:** every country in Hebrew, including common spelling variants (for example ארה"ב / ארצות הברית).
- **Cities:** Israeli cities and towns, plus well-known world cities.
- **Animals, plants and objects:** common words a student would write, about 10–35 per category **for each letter**.
- Total: about 1,600 words (about 23 KB), loaded once. It grows as missing words are reported.
- I write the lists, and a validation script checks them (unique entries, the first letter matches, already
  normalized). **You skim them once** and tell me what's missing or wrong. A missing word isn't a disaster: it still scores 5.

### 5. Language and layout
- Hebrew only, `<html lang="he" dir="rtl">`. There's no code on screen, so there are no mixed-direction problems.
  Nicknames are shown in `<bdi>`.
- Mobile-first from 360px wide, also tested on desktop. Touch targets are at least 44px. The fields fit on one
  phone screen with the keyboard open. Respect `prefers-reduced-motion`.
- The look is simple and clean: one color theme and a big letter "tile". No studio, host or animation layers.

### 6. Firebase design
- **Auth:** anonymous. The nickname is stored in Firestore. No other personal data is collected.
- **Collections:**
  - `users/{uid}`: `nickname, bestScore, gamesPlayed, createdAt`
  - `scores/{autoId}`: `uid, nickname, letter, score, date (YYYY-MM-DD, Israel time), createdAt`
  - `scores` also stores `words`: a map of the 5 categories to the words played (each at most 20 characters), shown
    on the board.
- **Writes:** at the end of a round, one transaction saves the score and updates the user's
  `bestScore`/`gamesPlayed`.
- **Queries:**
  - Today: `scores` where `date == today`, sorted by score in the browser (top 20).
  - All-time: `users` with `bestScore > 0`, ordered by `bestScore` desc, limit 20.
  - Neither query needs a composite index, so `firestore.indexes.json` stays empty.
- **Security rules** (`firestore.rules`):
  - Everything requires sign-in. Signed-in users can read the boards.
  - `users/{uid}`: only the owner can write.
    - On create, `bestScore` and `gamesPlayed` must be 0.
    - The nickname must be a 2–16 character string.
    - `bestScore` can't go down, and must be a multiple of 5 between 0 and 50.
    - `gamesPlayed` can only go up by 1.
    - No deletes.
  - `scores`: create only.
    - The fields are whitelisted, and `uid == auth.uid`.
    - `score` must be a multiple of 5 between 0 and 50.
    - `letter` must be one Hebrew letter, and `date` a 10-character string.
    - `createdAt == request.time`.
    - `words` is a map with only the 5 category keys, and each value is a string of at most 20 characters.
  - **Known limit (documented honestly):** scoring runs in the browser, so a determined player could submit a fake
    score that still passes the rules (at most 50). That's acceptable for a course project.

### 7. Technical
- Plain HTML, CSS and JS ES modules in `public/`. No framework and no build step.
- Firebase JS SDK v11 from gstatic.
- The code style matches the course (`const`/`let`, arrow functions, `async`/`await`, `getElementById`, `classList`).
- **Files:**
  ```
  public/index.html     all screens
  public/css/style.css
  public/js/app.js      screens, timer, form, results and board rendering
  public/js/game.js     letter draw, normalize(), checkAnswer(), score() (pure functions, easy to test)
  public/js/firebase.js auth, saveRound() transaction, boards (rewritten from the existing file)
  public/js/firebase-config.js   (kept)
  public/data/words.json
  ```

### 8. Scope
- **MVP:** everything above.
- **Stretch:** a "this word should count" report button, a daily letter that's the same for everyone, sound.

## Milestones
Each milestone is one or more commits, pushed to `claude/zealous-turing-afhhph`.

1. **Reset:**
   - write the new `PRD.md`
   - update `CLAUDE.md` (Hebrew only, no code-reading content rules)
   - update `README.md`
   - remove the old game files
2. **Offline game:**
   - the screens, timer, word checking and scoring, with `words.json` (all letters)
   - a validation script for the word lists
   - unit tests for `normalize`/`checkAnswer`/`score`
3. **Firebase:**
   - nickname and anonymous auth
   - the `saveRound` transaction
   - the two leaderboards
   - the new `firestore.rules`
   - rules tests on the emulator
   - you paste the new rules into the console, or the deploy in step 5 publishes them
4. **Polish:**
   - a phone (360px) and desktop pass
   - keyboard play (Enter moves to the next field), focus and contrast
   - you review the word lists
5. **Deploy:**
   - a GitHub Action to Firebase Hosting (and rules), using a service-account secret you add in GitHub
   - the live link in the README
   - the Padlet post: name, description, game link, repo link with view access for the lecturer

## Verification
- **Unit tests (Node)** for normalization and scoring:
  - final letters
  - niqqud
  - a leading ה
  - spaces
  - the 10/5/0 scoring
- **Word-list validation:** every word starts with its letter, there are no duplicates, and every drawable letter
  has at least 8 words per category.
- **Rules tests on the Firestore emulator:**
  - a valid round is accepted
  - a score of 55 or 7 is rejected
  - a score in another player's uid is rejected
  - `bestScore` going down is rejected
  - a `words` map with an extra key or a 30-character word is rejected
  - a signed-out read is rejected
- **Playwright at 360×740 and 1280×800 against the emulators:**
  - nickname, a full round, the results screen, the score showing on both boards
  - a listed word scores 10, an unlisted word with the right letter 5, and a wrong letter 0
  - the played words show on the board
  - no console errors
  - screenshots checked
- **After deploy:** open the Hosting URL on a phone and play one round.
