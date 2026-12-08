// Firebase web config: paste the values from
// Firebase console → Project settings → Your apps → Web app.
// This config is public by design; firestore.rules is what protects the data.
export const firebaseConfig = {
  apiKey: "PASTE_ME",
  authDomain: "PASTE_ME",
  projectId: "PASTE_ME",
  storageBucket: "PASTE_ME",
  messagingSenderId: "PASTE_ME",
  appId: "PASTE_ME",
};

export const isConfigured = !Object.values(firebaseConfig).includes("PASTE_ME");
