// The page: screens, nickname, the 60-second round, results and leaderboards.
import {
  CATEGORIES,
  ROUND_SECONDS,
  MAX_WORD_LENGTH,
  buildIndex,
  drawLetter,
  scoreRound,
  exampleWord,
  israelDate,
} from "./game.js";

const $ = (id) => document.getElementById(id);

const STATUS_TEXT = {
  listed: "✓ ברשימה",
  unlisted: "? לא ברשימה שלנו",
  wrong: "✗ אות לא נכונה",
  empty: "— ריק",
};

let words = null; // public/data/words.json
let index = null; // buildIndex(words)
let fb = null; // the firebase.js module, or null when offline
let user = null;
let profile = null;
let nickname = "";

let letter = "";
let secondsLeft = 0;
let timerId = null;
let roundOver = true;
let ready = null; // resolves once the word list is loaded and Firebase has connected (or failed)

// ---------- small helpers ----------

function showScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
  document.body.dataset.screen = name;
  window.scrollTo(0, 0);
}

// localStorage can be blocked (private mode, sandboxes): the game works without it.
function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function categoryIcon(icon) {
  const span = document.createElement("span");
  span.className = "cat-icon";
  span.setAttribute("aria-hidden", "true");
  span.textContent = icon;
  return span;
}

// ---------- nickname & start ----------

async function onStart(event) {
  event.preventDefault();
  const name = $("nickname").value.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 16) {
    $("nickname-error").textContent = "הכינוי צריך להיות באורך 2 עד 16 תווים.";
    $("nickname").focus();
    return;
  }
  $("nickname-error").textContent = "";
  await ready;
  nickname = name;
  storageSet("nickname", name);

  if (fb && user) {
    try {
      if (!profile) {
        await fb.saveNickname(user.uid, name, true);
        profile = { nickname: name, bestScore: 0, gamesPlayed: 0 };
      } else if (profile.nickname !== name) {
        await fb.saveNickname(user.uid, name, false);
        profile.nickname = name;
      }
    } catch (err) {
      console.error(err);
    }
  }
  startRound();
}

// ---------- the round ----------

function buildAnswerFields() {
  const form = $("answers-form");
  form.replaceChildren();
  CATEGORIES.forEach(({ key, label, icon }, i) => {
    const row = document.createElement("div");
    row.className = `field cat-${key}`;
    const lab = document.createElement("label");
    lab.htmlFor = `answer-${key}`;
    lab.append(categoryIcon(icon), label);
    const input = document.createElement("input");
    input.id = `answer-${key}`;
    input.name = key;
    input.maxLength = MAX_WORD_LENGTH;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.enterKeyHint = i < CATEGORIES.length - 1 ? "next" : "done";
    // Enter moves to the next field; on the last field it finishes the round.
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && i < CATEGORIES.length - 1) {
        e.preventDefault();
        $(`answer-${CATEGORIES[i + 1].key}`).focus();
      }
    });
    row.append(lab, input);
    form.append(row);
  });
  const done = document.createElement("button");
  done.type = "submit";
  done.className = "btn btn-primary";
  done.textContent = "✔ סיימתי";
  form.append(done);
}

function startRound() {
  letter = drawLetter(words);
  $("letter").textContent = letter;
  buildAnswerFields();
  secondsLeft = ROUND_SECONDS;
  showTime();
  roundOver = false;
  showScreen("game");
  $(`answer-${CATEGORIES[0].key}`).focus();
  clearInterval(timerId);
  timerId = setInterval(tick, 1000);
}

function showTime() {
  $("timer").textContent = secondsLeft;
  $("timer").classList.toggle("low", secondsLeft <= 10);
}

function tick() {
  secondsLeft--;
  showTime();
  if (secondsLeft <= 0) finishRound();
}

function finishRound(event) {
  if (event) event.preventDefault();
  if (roundOver) return;
  roundOver = true;
  clearInterval(timerId);

  const answers = {};
  CATEGORIES.forEach(({ key }) => {
    answers[key] = $(`answer-${key}`).value;
  });
  const { results, total } = scoreRound(answers, letter, index);
  showResults(results, total);
  saveResult(results, total);
}

// ---------- results ----------

function showResults(results, total) {
  $("result-letter").textContent = letter;
  $("result-total").textContent = total;
  const body = $("results-body");
  body.replaceChildren();
  for (const r of results) {
    const tr = document.createElement("tr");
    tr.className = `${r.status} cat-${r.key}`;
    const cat = document.createElement("th");
    cat.scope = "row";
    cat.append(categoryIcon(r.icon), r.label);
    const word = document.createElement("td");
    const bdi = document.createElement("bdi");
    bdi.textContent = r.word || "—";
    word.append(bdi);
    const status = document.createElement("td");
    status.className = "result-status";
    status.textContent = STATUS_TEXT[r.status];
    if (r.status === "wrong" || r.status === "empty") {
      const hint = document.createElement("small");
      hint.textContent = `למשל: ${exampleWord(words, letter, r.key)}`;
      status.append(hint);
    }
    const points = document.createElement("td");
    points.className = "points";
    points.textContent = r.points;
    tr.append(cat, word, status, points);
    body.append(tr);
  }
  showScreen("results");
  $("btn-again").focus();
}

async function saveResult(results, total) {
  const status = $("save-status");
  if (!fb || !user || !profile) {
    status.textContent = "משחק לא מקוון: הניקוד לא נשמר.";
    return;
  }
  status.textContent = "שומר…";
  const played = {};
  results.forEach((r) => {
    played[r.key] = r.word;
  });
  try {
    await fb.saveRound(user.uid, nickname, { letter, score: total, words: played, date: israelDate() });
    profile.bestScore = Math.max(profile.bestScore ?? 0, total);
    status.textContent = "✔ נשמר בטבלת המובילים";
  } catch (err) {
    console.error(err);
    status.textContent = "⚠ לא הצלחנו לשמור את הניקוד.";
  }
}

// ---------- leaderboards ----------

function boardRow(rank, name, score, isMe, detail) {
  const li = document.createElement("li");
  if (isMe) li.classList.add("me");
  const r = document.createElement("span");
  r.className = "rank";
  r.textContent = rank;
  const n = document.createElement("bdi");
  n.className = "name";
  n.textContent = name;
  const s = document.createElement("span");
  s.className = "score";
  s.textContent = score;
  li.append(r, n, s);
  if (detail) {
    const d = document.createElement("small");
    d.className = "detail";
    d.textContent = detail;
    li.append(d);
  }
  return li;
}

async function openBoard(tab = "today") {
  showScreen("board");
  document.querySelectorAll(".tab").forEach((t) => {
    const active = t.dataset.tab === tab;
    t.classList.toggle("active", active);
    t.setAttribute("aria-selected", active);
  });
  const list = $("board");
  const message = (text) => {
    const li = document.createElement("li");
    li.className = "board-empty";
    li.textContent = text;
    list.replaceChildren(li);
  };
  if (!fb) {
    message("אין חיבור לשרת, אז אין טבלה כרגע.");
    return;
  }
  message("טוען…");
  try {
    if (tab === "today") {
      const rows = await fb.todayBoard(israelDate());
      list.replaceChildren(
        ...rows.map((row, i) => {
          const played = CATEGORIES.map(({ key }) => row.words?.[key] || "—").join(" · ");
          return boardRow(i + 1, row.nickname, row.score, row.uid === user?.uid, `${row.letter}: ${played}`);
        }),
      );
      if (rows.length === 0) message("עוד אף אחד לא שיחק היום. זה הרגע שלך!");
    } else {
      const rows = await fb.allTimeBoard();
      list.replaceChildren(...rows.map((row, i) => boardRow(i + 1, row.nickname, row.bestScore, row.id === user?.uid)));
      if (rows.length === 0) message("הטבלה עוד ריקה.");
    }
  } catch (err) {
    console.error(err);
    message("לא הצלחנו לטעון את הטבלה.");
  }
}

// ---------- start-up ----------

async function connectFirebase() {
  try {
    fb = await import("./firebase.js");
    user = await fb.ensureSignedIn();
    profile = await fb.getProfile(user.uid);
    if (profile?.nickname) $("nickname").value = profile.nickname;
    $("connection").textContent = "";
  } catch (err) {
    console.error(err);
    fb = null;
    $("connection").textContent = "אין חיבור לשרת: אפשר לשחק, אבל הניקוד לא יישמר.";
  }
}

async function init() {
  $("nickname").value = storageGet("nickname") ?? "";
  $("nickname-form").addEventListener("submit", onStart);
  $("answers-form").addEventListener("submit", finishRound);
  $("btn-again").addEventListener("click", startRound);
  $("btn-board").addEventListener("click", () => openBoard("today"));
  $("btn-results-board").addEventListener("click", () => openBoard("today"));
  $("btn-board-home").addEventListener("click", () => showScreen("home"));
  $("btn-board-play").addEventListener("click", () => {
    showScreen("home");
    $("nickname").focus();
  });
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => openBoard(t.dataset.tab)));

  ready = (async () => {
    words = await (await fetch("data/words.json")).json();
    index = buildIndex(words);
    await connectFirebase();
  })();
}

init();
