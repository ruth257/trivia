// Unit tests for public/js/game.js and checks on public/data/words.json. Run: node tests/game.test.mjs
import fs from "fs";
import { CATEGORIES, normalize, buildIndex, checkAnswer, scoreRound, drawLetter } from "../public/js/game.js";

const words = JSON.parse(fs.readFileSync(new URL("../public/data/words.json", import.meta.url), "utf8"));
const index = buildIndex(words);

let passed = 0, failed = 0;
function test(name, ok) {
  if (ok) { passed++; console.log("  ✓", name); }
  else { failed++; console.log("  ✗", name); }
}
const status = (answer, letter, cat) => checkAnswer(answer, letter, cat, index).status;

console.log("normalize");
test("removes niqqud", normalize("נָמֵר") === "נמר");
test("final letters become regular", normalize("ארץ") === "ארצ");
test("removes spaces, quotes and hyphens", normalize(" תל-אביב ") === "תלאביב" && normalize("ג'ירפה") === "גירפה");

console.log("checkAnswer");
test("listed word scores 10", checkAnswer("נמר", "נ", "animal", index).points === 10);
test("niqqud and spaces still match the list", status("  נָמֵר ", "נ", "animal") === "listed");
test("leading ה is ignored (הנמר)", status("הנמר", "נ", "animal") === "listed");
test("full and short spelling match (עגבניה)", status("עגבניה", "ע", "plant") === "listed");
test("multi-word answer with a hyphen (תל-אביב)", status("תל-אביב", "ת", "city") === "listed");
test("right letter, not in list → 5", checkAnswer("נמנמן", "נ", "animal", index).points === 5);
test("wrong letter → 0", checkAnswer("אריה", "נ", "animal", index).points === 0);
test("empty → 0", status("   ", "נ", "animal") === "empty");
test("a word in the wrong category is not listed", status("נתניה", "נ", "animal") === "unlisted");
test("answers are cut to 20 characters", checkAnswer("נ".repeat(30), "נ", "animal", index).word.length === 20);

console.log("scoreRound");
const round = scoreRound({ animal: "נמר", plant: "נענע", object: "בננה", country: "נמנמניה", city: "" }, "נ", index);
test("total = 10 + 10 + 0 + 5 + 0 = 25", round.total === 25);
test("one result per category, in order", round.results.map((r) => r.key).join() === CATEGORIES.map((c) => c.key).join());
test("every total is a multiple of 5 up to 50", [0, 5, 25, 50].includes(scoreRound({}, "א", index).total));

console.log("drawLetter");
const drawn = new Set(Array.from({ length: 500 }, () => drawLetter(words)));
test("draws only letters in the list", [...drawn].every((l) => l in words));
test("draws every letter eventually", drawn.size === Object.keys(words).length);

console.log("words.json");
const MIN = { animal: 8, plant: 8, object: 8, country: 2, city: 4 };
const problems = [];
for (const [letter, cats] of Object.entries(words)) {
  for (const { key } of CATEGORIES) {
    const list = cats[key];
    if (list.length < MIN[key]) problems.push(`${letter}/${key}: only ${list.length}`);
    for (const w of list) {
      if (status(w, letter, key) !== "listed") problems.push(`${letter}/${key}: "${w}" does not check as listed`);
    }
  }
}
problems.forEach((p) => console.log("     ", p));
test(`every letter has enough words, and every word starts with its letter (${Object.keys(words).length} letters)`, problems.length === 0);
test("no final-form letters are drawn", Object.keys(words).every((l) => !"ךםןףץ".includes(l)));

console.log(failed ? `\n${failed} FAILED, ${passed} passed` : `\nall ${passed} passed`);
process.exit(failed ? 1 : 0);
