// App entry point (scaffold). Screens and game logic arrive in milestone 3.
import { isConfigured } from "./firebase-config.js";

const status = document.getElementById("config-status");
status.textContent = isConfigured
  ? "Firebase מחובר ✓"
  : "Firebase עדיין לא מוגדר: צריך להדביק את firebaseConfig";
