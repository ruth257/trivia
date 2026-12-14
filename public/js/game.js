// Game rules for ארץ עיר: drawing a letter, checking words and scoring.
// Pure functions only (no DOM, no Firebase), so they are easy to test.

export const CATEGORIES = [
  { key: "animal", label: "חי", icon: "🦁" },
  { key: "plant", label: "צומח", icon: "🌳" },
  { key: "object", label: "דומם", icon: "🪑" },
  { key: "country", label: "ארץ", icon: "🌍" },
  { key: "city", label: "עיר", icon: "🏙️" },
];
export const ROUND_SECONDS = 60;
export const MAX_WORD_LENGTH = 20;
export const POINTS = { listed: 10, unlisted: 5, wrong: 0, empty: 0 };

const FINAL_LETTERS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };

// Hebrew letters only: no niqqud, spaces, quotes or hyphens, and final letters as regular ones.
// "ג'ירְפָה" → "גירפה", "תל-אביב" → "תלאביב"
export function normalize(text) {
  return text
    .replace(/[֑-ׇ]/g, "")
    .replace(/[ךםןףץ]/g, (ch) => FINAL_LETTERS[ch])
    .replace(/[^א-ת]/g, "");
}

// Drops a leading "ה" ("הנמר" → "נמר") when the letter of the round isn't ה.
function withoutThe(word, letter) {
  if (letter !== "ה" && word[0] === "ה" && word[1] === letter) {
    return word.slice(1);
  }
  return word;
}

// A forgiving key for the word list: ignores ו and י after the first letter,
// so full and short spellings match ("עגבנייה" = "עגבניה", "שוויץ" = "שווייץ").
function listKey(word) {
  return word[0] + word.slice(1).replace(/[וי]/g, "");
}

// words.json → { "א": { animal: Set of keys, ... }, ... }
export function buildIndex(words) {
  const index = {};
  for (const [letter, categories] of Object.entries(words)) {
    index[letter] = {};
    for (const { key } of CATEGORIES) {
      const keys = categories[key].map((word) => listKey(withoutThe(normalize(word), letter)));
      index[letter][key] = new Set(keys);
    }
  }
  return index;
}

export function drawLetter(words, rand = Math.random) {
  const letters = Object.keys(words);
  return letters[Math.floor(rand() * letters.length)];
}

// Checks one answer: { word, status: "listed" | "unlisted" | "wrong" | "empty", points }
export function checkAnswer(answer, letter, category, index) {
  const word = answer.trim().slice(0, MAX_WORD_LENGTH);
  const clean = withoutThe(normalize(word), letter);
  let status;
  if (clean === "") {
    status = "empty";
  } else if (clean[0] !== letter) {
    status = "wrong";
  } else if (index[letter][category].has(listKey(clean))) {
    status = "listed";
  } else {
    status = "unlisted";
  }
  return { word, status, points: POINTS[status] };
}

// answers: { animal: "...", plant: "...", ... } → { results: [...], total }
export function scoreRound(answers, letter, index) {
  const results = CATEGORIES.map(({ key, label, icon }) => ({
    key,
    label,
    icon,
    ...checkAnswer(answers[key] ?? "", letter, key, index),
  }));
  const total = results.reduce((sum, r) => sum + r.points, 0);
  return { results, total };
}

// A random word from the list, to show what would have counted.
export function exampleWord(words, letter, category, rand = Math.random) {
  const list = words[letter][category];
  return list[Math.floor(rand() * list.length)];
}

// Today's date in Israel, e.g. "2026-12-14" (the "today" leaderboard).
export function israelDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(now);
}
