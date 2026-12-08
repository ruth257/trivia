// App entry point (scaffold). Screens and game logic arrive in milestone 3.
import { ensureSignedIn } from "./firebase.js";

const status = document.getElementById("config-status");
status.textContent = "מתחבר ל-Firebase…";

try {
  const user = await ensureSignedIn();
  status.textContent = "Firebase מחובר ✓";
  console.log("Signed in anonymously as", user.uid);
} catch (err) {
  status.textContent = "החיבור ל-Firebase נכשל";
  console.error(err);
}
