// End-to-end: the real game in Chromium against the Firebase emulators (auth + Firestore).
// Serve public/ on port 8123 first. FIREBASE_SDK must point at node_modules/firebase (the CDN is replaced by local files),
// SHOTS at a folder for screenshots.
import playwright from "playwright";
import fs from "fs";

const SDK = process.env.FIREBASE_SDK ?? "node_modules/firebase";
const SHOTS = process.env.SHOTS ?? ".";
const URL = "http://localhost:8123/?emulator";

let failed = 0;
const check = (ok, msg) => { console.log(ok ? "  ✓" : "  ✗", msg); if (!ok) failed++; };

async function newPlayer(browser, viewport) {
  const page = await browser.newPage({ viewport });
  await page.route(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/(firebase-[a-z]+\.js)/, (route) => {
    const file = route.request().url().split("/").pop();
    route.fulfill({ contentType: "text/javascript", body: fs.readFileSync(`${SDK}/${file}`) });
  });
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => document.getElementById("connection").textContent === "", null, { timeout: 15000 });
  return page;
}

// Plays one round: a listed word, an unlisted word with the right letter, a wrong letter, and two empty fields.
async function playRound(page, name) {
  await page.fill("#nickname", name);
  await page.click("#nickname-form [type=submit]");
  await page.waitForSelector("#screen-game.active");
  const letter = await page.textContent("#letter");
  const listed = await page.evaluate(async (l) => (await (await fetch("data/words.json")).json())[l].animal[0], letter);
  await page.fill("#answer-animal", listed);
  await page.keyboard.press("Enter");
  check(await page.evaluate(() => document.activeElement.id === "answer-plant"), "Enter moves to the next field");
  await page.keyboard.type(`${letter}זזזז`);
  await page.fill("#answer-object", letter === "א" ? "בית" : "אבן");
  return letter;
}

const browser = await playwright.chromium.launch();
for (const [label, viewport] of [["phone", { width: 360, height: 740 }], ["desktop", { width: 1280, height: 800 }]]) {
  console.log(label);
  const page = await newPlayer(browser, viewport);
  await page.click("#nickname-form [type=submit]");
  check((await page.textContent("#nickname-error")).length > 0, "empty nickname shows an error");

  const name = label === "phone" ? "Dana" : "Omer";
  const letter = await playRound(page, name);
  check(/^[א-ת]$/.test(letter), `a letter was drawn: ${letter}`);
  check(Number(await page.textContent("#timer")) > 50, "the timer runs from 60");
  await page.screenshot({ path: `${SHOTS}/game-${label}.png` });
  await page.click("#answers-form [type=submit]");
  await page.waitForSelector("#screen-results.active");

  const statuses = await page.$$eval("#results-body tr", (rows) => rows.map((r) => r.classList[0]).join(","));
  check(statuses === "listed,unlisted,wrong,empty,empty", `statuses: ${statuses}`);
  check((await page.textContent("#result-total")) === "15", "total is 10 + 5 = 15");
  check((await page.$$("#results-body small")).length === 3, "missed categories show an example word");
  await page.waitForFunction(() => document.getElementById("save-status").textContent.includes("נשמר"), null, { timeout: 10000 });
  check(true, "round saved to Firestore");
  await page.screenshot({ path: `${SHOTS}/results-${label}.png`, fullPage: true });

  await page.click("#btn-results-board");
  await page.waitForFunction((n) => document.getElementById("board").textContent.includes(n), name, { timeout: 10000 });
  check((await page.$$("#board li.me")).length === 1, "today board shows the round, own row highlighted");
  check((await page.textContent("#board .me .detail")).includes(letter), "the board shows the letter and words played");
  await page.screenshot({ path: `${SHOTS}/board-${label}.png`, fullPage: true });
  await page.click('.tab[data-tab="all"]');
  await page.waitForFunction((n) => document.getElementById("board").textContent.includes(n), name, { timeout: 10000 });
  check(true, "all-time board shows the player");
  check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "no sideways scrolling");
  check(page.errors.length === 0, `no page errors ${page.errors.join(" | ")}`);
}

console.log("timeout");
const page = await newPlayer(browser, { width: 360, height: 740 });
await page.clock.install();
await page.fill("#nickname", "Slow Poke");
await page.click("#nickname-form [type=submit]");
await page.waitForSelector("#screen-game.active");
await page.clock.runFor(61000);
await page.waitForSelector("#screen-results.active");
check(true, "the round ends by itself after 60 seconds");

await browser.close();
console.log(failed ? `\n${failed} FAILED` : "\nall passed");
process.exit(failed ? 1 : 0);
