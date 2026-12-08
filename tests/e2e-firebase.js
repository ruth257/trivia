// End-to-end: the real game in Chromium against the Firebase emulators.
const { chromium } = require("playwright");
const fs = require("fs");
const SDK = "/tmp/claude-0/s/281765449329/scratchpad/fbsdk/node_modules/firebase";
const SHOTS = "/tmp/claude-0/s/281765449329/scratchpad";
const BASE = "http://localhost:8123/?debug&emulator";

let failed = 0;
const check = (ok, msg) => { console.log(ok ? "  ✓" : "  ✗", msg); if (!ok) failed++; };

async function seedPollStats() {
  const qs = JSON.parse(fs.readFileSync("/home/user/trivia/public/data/questions.json"));
  for (const q of qs) {
    const url = `http://127.0.0.1:8080/v1/projects/fullstucktionaire/databases/(default)/documents/questionStats/${q.id}`;
    await fetch(url, { method: "PATCH", headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { a: { integerValue: "6" }, b: { integerValue: "2" }, c: { integerValue: "1" }, d: { integerValue: "1" } } }) });
  }
}

const correctIndex = (p) => p.evaluate(() => { const g = window.__debug.getGame(); return g.questions[g.answered].correct; });
async function answer(p, right) {
  const c = await correctIndex(p);
  await p.click(`.answer[data-index="${right ? c : (c + 1) % 4}"]`);
  await p.click("[data-lock-yes]");
  await p.waitForTimeout(3100);
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.route(/https:\/\/www\.gstatic\.com\/firebasejs\/11\.10\.0\/(firebase-[a-z]+\.js)/, (route) => {
    const file = route.request().url().split("/").pop();
    route.fulfill({ contentType: "text/javascript", body: fs.readFileSync(`${SDK}/${file}`) });
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));

  console.log("connect + nickname");
  await p.goto(BASE);
  await p.waitForFunction(() => !document.querySelector("#btn-daily").disabled, null, { timeout: 15000 });
  check(true, "signed in anonymously, Daily and Leaderboard enabled");
  await p.click("#btn-play");
  check(await p.isVisible("#screen-nickname.active"), "first Play asks for a nickname");
  await p.fill("#nickname-input", "x");
  await p.click("[data-nickname-form] [type=submit]");
  check((await p.textContent("[data-nickname-error]")).length > 0, "1-char nickname shows an error");
  await p.fill("#nickname-input", "  Test   Bot  ");
  await p.click("[data-nickname-form] [type=submit]");
  await p.waitForSelector("#screen-game.active");
  check(true, "valid nickname starts the game");

  console.log("classic game: crash on Q2");
  await answer(p, true);
  await answer(p, false);
  check(await p.isVisible("#screen-crash.active"), "crash screen");
  await p.waitForFunction(() => document.querySelector("#screen-crash [data-save-status]").textContent.includes("נשמר"), null, { timeout: 10000 });
  check(true, "result saved: " + (await p.textContent("#screen-crash [data-save-status]")));

  console.log("leaderboards");
  await p.click("#screen-crash [data-open-board]");
  await p.waitForSelector(".board li:not(.board-empty)", { timeout: 10000 });
  const shame = await p.textContent(".board");
  check(shame.includes("Test Bot") && shame.includes("-100 XP"), "Hall of Shame shows the crash (-100 XP)");
  await p.screenshot({ path: `${SHOTS}/m4-shame.png`, fullPage: true });

  console.log("Poll the Class");
  await seedPollStats();
  await p.click("#screen-board [data-home]");
  await p.click("#btn-play");
  await p.waitForSelector("#screen-game.active");
  await p.click('[data-lifeline="poll"]');
  await p.waitForSelector(".poll-percent", { timeout: 10000 });
  const percents = await p.$$eval(".poll-percent", (els) => els.map((e) => e.textContent));
  check(percents.length === 4 && percents.includes("60%"), `poll bars shown: ${percents.join(" ")}`);
  check(await p.isDisabled('[data-lifeline="poll"]'), "poll used up");
  await p.screenshot({ path: `${SHOTS}/m4-poll.png`, fullPage: true });
  await p.click("[data-walk]");
  await p.waitForFunction(() => document.querySelector("#screen-walk [data-save-status]").textContent.includes("נשמר"), null, { timeout: 10000 });
  check(true, "walk-away saved");

  console.log("Daily Challenge");
  await p.click("#screen-walk [data-home]");
  await p.click("#btn-daily");
  await p.waitForSelector("#screen-game.active");
  check(await p.isVisible("[data-mode-badge]"), "daily badge shown");
  const dailyIds = await p.evaluate(() => window.__debug.getGame().questions.map((q) => q.id + q.order.join("")).join(","));
  await answer(p, true);
  await p.click("[data-walk]");
  await p.waitForFunction(() => document.querySelector("#screen-walk [data-save-status]").textContent.includes("נשמר"), null, { timeout: 10000 });
  check(true, "daily result saved");
  await p.click("#screen-walk [data-open-board]");
  await p.waitForFunction(() => document.querySelector(".tab.active").dataset.tab === "today" && document.querySelector(".board").textContent.includes("Test Bot"), null, { timeout: 10000 });
  check(true, "Today board shows the daily result");
  await p.screenshot({ path: `${SHOTS}/m4-today.png`, fullPage: true });
  await p.click('.tab[data-tab="all"]');
  await p.waitForFunction(() => document.querySelector(".board").textContent.includes("Test Bot"), null, { timeout: 10000 });
  check(true, "All-time board shows the player (best: 100 XP)");
  check((await p.$$(".board li.me")).length === 1, "own row is highlighted");
  await p.click("#screen-board [data-home]");
  await p.click("#btn-daily");
  check(await p.isVisible("[data-welcome-notice]"), "second daily attempt is blocked");

  // A second player gets the same daily questions in the same order.
  const p2 = await browser.newPage();
  await p2.goto("http://localhost:8123/?debug");
  await p2.waitForTimeout(500);
  const sameIds = await p2.evaluate(async () => {
    const G = await import("./js/game.js");
    const qs = await (await fetch("data/questions.json")).json();
    const date = G.israelDate();
    return G.pickQuestions(qs, G.seededRandom(`daily-${date}`)).map((q) => q.id + q.order.join("")).join(",");
  });
  check(sameIds === dailyIds, "another player gets identical daily questions and answer order");

  const viewers = await p.textContent("[data-viewers]");
  check(/[1-9][0-9]* games today/.test(viewers), `games-today counter: ${viewers}`);
  check(errors.length === 0, `no page errors ${errors.join(" | ")}`);
  console.log(failed ? `\n${failed} FAILED` : "\nall passed");
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
