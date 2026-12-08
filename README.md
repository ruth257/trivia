# Who Wants to Be a Fullstucktionaire? 🎤

A late-night, live-broadcast quiz show about our fullstack course. Climb 15 rungs of a developer's career,
from `console.log("Hello World")` to the grand prize: an (unofficial!) acceptance letter to next semester's
**Advanced Fullstack**. Answer wrong and your stack crashes with a random JS error, and your crash goes on the
**Hall of Shame** forever.

Your host: **Max Prompt**. *"Lock it in?"*

## Features
- 15-question ladder with 💾 **Saved to Git** checkpoints at Q5 and Q10
- Lifelines: **Delete Two**, **Ask the Senior Dev**, **Poll the Class** (real answers from other players)
- **Daily Challenge**: the same 15 questions for everyone, one attempt per day
- Leaderboards: All-time · Today · Hall of Shame
- **Study Hall**: the course restructured into short W3Schools-style lessons; every crash links to one
- Works on desktop and mobile

## Tech
- Plain HTML, CSS and JavaScript (`public/`)
- Firebase Authentication (anonymous, nickname only), Cloud Firestore, Firebase Hosting
- Security rules: `firestore.rules`

## Repo layout
| Path | What |
|---|---|
| `PRD.md` | Product requirements (approved plan) |
| `CLAUDE.md` | Standing instructions for the coding agent |
| `docs/course-map.md` | The course, restructured into 10 tracks |
| `public/` | The game |
| `firebase.json`, `firestore.rules`, `firestore.indexes.json` | Firebase configuration |

## Live game
_Link coming after deployment._

## Privacy
The only thing stored about a player is the nickname they choose. No email, no real name, no tracking.

## Credits
Built for the Fullstack course at Bar-Ilan University with Claude Code.
