# ארץ עיר 🔤

The classic Israeli word game, solo, in the browser. A random Hebrew letter is drawn, and you have **60 seconds**
to write a word starting with it in each category: **חי · צומח · דומם · ארץ · עיר**.

## Scoring
- **10**: the word starts with the letter and is in our word list
- **5**: the word starts with the letter but isn't in the list (we can't know every word, so it still counts)
- **0**: wrong letter or empty

Your score goes to the shared leaderboard (today and all-time), together with the words you played.

## Tech
- Plain HTML, CSS and JavaScript (`public/`)
- Firebase Authentication (anonymous, nickname only), Cloud Firestore, Firebase Hosting
- Security rules: `firestore.rules`

## Repo layout
| Path | What |
|---|---|
| `PRD.md` | Product requirements (approved plan) |
| `CLAUDE.md` | Standing instructions for the coding agent |
| `public/` | The game |
| `public/data/words.json` | The word list |
| `firebase.json`, `firestore.rules`, `firestore.indexes.json` | Firebase configuration |
| `tests/` | Security rules tests (Firestore emulator) |

## Run locally
```bash
python3 -m http.server -d public
```
Then open http://localhost:8000.

## Live game
👉 **https://erez-ir.web.app**

Every push to the main branch redeploys the game automatically (`.github/workflows/deploy.yml`).

## Privacy
The only thing stored about a player is the nickname they choose. No email, no real name, no tracking.

## Credits
Built for the Fullstack course at Bar-Ilan University with Claude Code. The project started as a quiz show; that
version is in the Git history.
