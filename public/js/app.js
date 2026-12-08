// UI: screens, timer, lock-in, the reveal, and the connection to Firebase.
import {
  LADDER, RUNGS, TOTAL_QUESTIONS, QUESTION_TIME,
  pickQuestions, createGame, currentQuestion, currentXP, safeXP,
  submitAnswer, timeOut, walkAway, isSafePoint, useDeleteTwo, useSeniorDev,
  israelDate, seededRandom,
} from "./game.js";
import { randomCrashError } from "./crash.js";
import { line, MAX_SVG } from "./host.js";
import { buildStudio, setViewers, confetti } from "./studio.js";

const LETTERS = ["A", "B", "C", "D"];
const REVEAL_PAUSE = 1500; // ms of suspense before the answer is revealed
const AFTER_REVEAL = 1400; // ms to look at the result before moving on
const POLL_MIN_ANSWERS = 5; // below this, "Poll the Class" isn't used up

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const formatXP = (xp) => xp.toLocaleString("en-US");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let allQuestions = [];
let game = null;
let mode = "classic"; // "classic" | "daily"
let dailyDate = null;
let selected = null; // answer index waiting for "Lock it in?"
let timerId = null;
let timeLeft = QUESTION_TIME;
let busy = false; // true during the reveal, so clicks are ignored

// Firebase state. fb stays null if Firebase can't load; the game then plays offline.
let fb = null;
let user = null;
let profile = null;
let afterNickname = null; // what to do once the player has chosen a nickname

// ---------- helpers ----------

function showScreen(name) {
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
  window.scrollTo(0, 0);
}

// Writes text that may contain `inline code` (between backticks) safely, without innerHTML.
function renderInline(el, text) {
  el.replaceChildren();
  text.split("`").forEach((part, i) => {
    if (i % 2 === 1) {
      const code = document.createElement("code");
      code.textContent = part;
      el.append(code);
    } else {
      el.append(part);
    }
  });
}

function hostSay(kind, mood, vars) {
  const text = line(kind, vars);
  $$("[data-host-line]").forEach((el) => renderInline(el, text));
  $$("[data-host-face]").forEach((el) => (el.dataset.mood = mood));
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage can be blocked (private mode, embedded previews)
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore: nothing important depends on it
  }
}

const nickname = () => profile?.nickname ?? "Contestant";

// Studio mood: lights, audience and camera react to these body classes.
const MOODS = ["lock-in", "suspense", "low-time", "crashed", "celebrate"];
function setMood(...moods) {
  document.body.classList.remove(...MOODS);
  document.body.classList.add(...moods);
}

// ---------- ladder ----------

function renderLadder() {
  const list = $("[data-ladder]");
  list.replaceChildren();
  for (let i = TOTAL_QUESTIONS - 1; i >= 0; i--) {
    const li = document.createElement("li");
    const qNum = i + 1;
    if (isSafePoint(qNum)) li.classList.add("safe");
    if (qNum === TOTAL_QUESTIONS) li.classList.add("grand");
    if (qNum <= game.answered) li.classList.add("done");
    if (qNum === game.answered + 1 && !game.over) li.classList.add("current");

    const name = document.createElement("bdi");
    name.className = "rung-name";
    name.textContent = (isSafePoint(qNum) ? "💾 " : "") + RUNGS[i];
    const xp = document.createElement("bdi");
    xp.className = "rung-xp";
    xp.textContent = formatXP(LADDER[i]);
    li.append(name, xp);
    list.append(li);
  }
}

// ---------- question ----------

function renderQuestion() {
  const q = currentQuestion(game);
  selected = null;
  $("[data-lock-bar]").hidden = true;

  $("[data-qnum]").textContent = game.answered + 1;
  $("[data-rung]").textContent = RUNGS[game.answered];
  $("[data-xp-now]").textContent = formatXP(currentXP(game.answered));
  $("[data-mode-badge]").hidden = mode !== "daily";

  renderInline($("[data-question-text]"), q.text);
  const codeEl = $("[data-question-code]");
  codeEl.hidden = !q.code;
  codeEl.textContent = q.code ?? "";

  const answersEl = $("[data-answers]");
  answersEl.replaceChildren();
  q.answers.forEach((answer, i) => {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.dataset.index = i;
    const letter = document.createElement("span");
    letter.className = "answer-letter";
    letter.textContent = LETTERS[i];
    const label = document.createElement(q.codeAnswers ? "code" : "span");
    label.className = "answer-label";
    label.textContent = answer;
    btn.append(letter, label);
    btn.addEventListener("click", () => selectAnswer(i));
    answersEl.append(btn);
  });

  $$("[data-lifeline]").forEach((btn) => {
    const name = btn.dataset.lifeline;
    btn.disabled = game.lifelines[name] || (name === "poll" && !fb);
  });
  $("[data-walk]").disabled = false;

  renderLadder();
  $("[data-lt-name]").textContent = nickname();
  $("[data-lt-rung]").textContent = RUNGS[game.answered];
  $("[data-lt-xp]").textContent = `${formatXP(currentXP(game.answered))} XP`;

  const qNum = game.answered + 1;
  const main = $(".game-main");
  main.classList.remove("hard");
  if (qNum >= 11) {
    void main.offsetWidth; // restart the camera push-in animation
    main.classList.add("hard");
  }
  setMood();
  if (game.answered === 0) hostSay("intro", "smug");
  else if (qNum === 11) hostSay("hard", "nervous");
  else if (game.answered % 4 === 0) hostSay("previously", "smug", { N: game.answered });
  else hostSay("question", "smug");
  startTimer();
}

function selectAnswer(i) {
  if (busy || game.hidden.includes(i)) return;
  selected = i;
  $$(".answer").forEach((btn) => btn.classList.toggle("selected", Number(btn.dataset.index) === i));
  $("[data-lock-bar]").hidden = false;
  setMood("lock-in");
  hostSay("lockIn", "smug");
}

async function lockIn() {
  if (selected === null || busy) return;
  busy = true;
  stopTimer();
  $("[data-lock-bar]").hidden = true;
  setControlsDisabled(true);
  setMood("lock-in", "suspense");
  await wait(REVEAL_PAUSE);
  setMood();

  const q = currentQuestion(game);
  const chosen = selected;
  const isCorrect = submitAnswer(game, chosen);
  $$(".answer").forEach((btn) => {
    const i = Number(btn.dataset.index);
    if (i === q.correct) btn.classList.add("correct");
    else if (i === chosen) btn.classList.add("wrong");
  });

  // Feed "Poll the Class". Not awaited: the show must go on.
  fb?.recordAnswer(q.id, q.order[chosen]).catch((err) => console.warn("Poll not saved:", err.message));

  if (isCorrect) {
    const saved = isSafePoint(game.answered) && !game.over;
    hostSay(saved ? "safe" : "correct", "impressed");
    await wait(AFTER_REVEAL);
    busy = false;
    if (game.over) showWin();
    else renderQuestion();
  } else {
    hostSay("crash", "deadpan");
    await wait(AFTER_REVEAL);
    busy = false;
    showCrash(q);
  }
}

function setControlsDisabled(disabled) {
  $$(".answer, [data-lifeline], [data-walk]").forEach((btn) => (btn.disabled = disabled));
}

// ---------- timer ----------

function startTimer() {
  stopTimer();
  timeLeft = QUESTION_TIME;
  updateTimer();
  timerId = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft === 5) hostSay("lowTime", "nervous");
    if (timeLeft <= 0) {
      stopTimer();
      const q = currentQuestion(game);
      timeOut(game);
      showCrash(q);
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  document.body.classList.remove("low-time");
}

function updateTimer() {
  const timer = $("[data-timer]");
  timer.style.setProperty("--p", timeLeft / QUESTION_TIME);
  timer.classList.toggle("low", timeLeft <= 5);
  document.body.classList.toggle("low-time", timerId !== null && timeLeft <= 5);
  $("[data-timer-text]").textContent = timeLeft;
}

// ---------- lifelines ----------

async function onLifeline(name) {
  if (busy || game.lifelines[name]) return;
  const button = $(`[data-lifeline="${name}"]`);

  if (name === "deleteTwo") {
    for (const i of useDeleteTwo(game)) {
      const btn = $(`.answer[data-index="${i}"]`);
      btn.classList.add("deleted");
      btn.disabled = true;
      if (selected === i) {
        selected = null;
        $("[data-lock-bar]").hidden = true;
      }
    }
  } else if (name === "seniorDev") {
    const tip = useSeniorDev(game);
    hostSay("seniorDev", "smug", { X: LETTERS[tip] });
  } else if (name === "poll") {
    if (!fb) return;
    button.disabled = true;
    const q = currentQuestion(game);
    let counts;
    try {
      counts = await fb.getPoll(q.id);
    } catch (err) {
      console.warn("Poll unavailable:", err.message);
      hostSay("pollEmpty", "deadpan");
      button.disabled = false;
      return;
    }
    if (currentQuestion(game) !== q || game.over) return; // the game moved on meanwhile
    const total = counts.reduce((sum, n) => sum + n, 0);
    if (total < POLL_MIN_ANSWERS) {
      hostSay("pollEmpty", "deadpan"); // not used up
      button.disabled = false;
      return;
    }
    game.lifelines.poll = true;
    showPoll(q, counts, total);
    hostSay("poll", "smug", { N: total });
  }
  button.disabled = true;
}

// Adds a bar with the class's percentage to each answer tile.
function showPoll(q, counts, total) {
  $$(".answer").forEach((btn) => {
    const shown = Number(btn.dataset.index);
    const percent = Math.round((counts[q.order[shown]] / total) * 100);
    const bar = document.createElement("span");
    bar.className = "poll-bar";
    bar.style.setProperty("--w", `${percent}%`);
    const label = document.createElement("span");
    label.className = "poll-percent";
    label.textContent = `${percent}%`;
    btn.append(bar, label);
  });
}

// ---------- end of game ----------

// Saves the result to Firestore and shows the outcome on the end screen.
async function saveResult(errorMsg = "") {
  const statusEls = $$("[data-save-status]");
  const setStatus = (text) => statusEls.forEach((el) => (el.textContent = text));
  if (!fb || !profile) {
    setStatus("משחק לא מקוון: הניקוד לא נשמר בטבלה.");
    return;
  }
  setStatus("שומר את הניקוד…");
  try {
    await fb.recordGame(user.uid, profile.nickname, {
      mode,
      date: dailyDate,
      xp: game.xp,
      reachedQ: game.answered,
      outcome: game.outcome,
      errorMsg,
      xpLost: game.xpLost,
    });
    profile.bestXP = Math.max(profile.bestXP ?? 0, game.xp);
    fb.gamesToday().then(setViewers).catch(() => {});
    setStatus(game.xpLost > 0 ? "נשמר. גם בהיכל הבושה. 💀" : "הניקוד נשמר בטבלת המובילים ✓");
  } catch (err) {
    console.error("Saving the result failed:", err);
    setStatus("לא הצלחנו לשמור את הניקוד. ננסה בפעם הבאה.");
  }
}

function showCrash(q) {
  const error =
    game.outcome === "timeout"
      ? "Uncaught (in promise) TimeoutError: answer() did not resolve within 30000ms"
      : randomCrashError();
  $("[data-crash-error]").textContent = error;
  $("[data-crash-line]").textContent = line(game.outcome === "timeout" ? "timeout" : "crash");
  $("[data-crash-xp]").textContent = formatXP(game.xp);
  const commit = safeXP(game.answered) > 0 ? RUNGS[game.answered >= 10 ? 9 : 4] : "initial commit";
  $("[data-git-reset]").textContent = `$ git reset --hard\nHEAD is now at "${commit}"`;

  renderInline($("[data-debug-question]"), q.text);
  $("[data-debug-answer]").textContent = q.answers[q.correct];
  renderInline($("[data-debug-explanation]"), q.explanation);
  $(".debug").open = false;
  // A crash near the top hurts more.
  $("#screen-crash .host-face").dataset.mood = game.xpLost >= 16000 || game.outcome === "timeout" ? "devastated" : "deadpan";
  showScreen("crash");
  setMood("crashed");
  setTimeout(() => document.body.classList.remove("crashed"), 1200);
  saveResult(error.split("\n")[0]);
}

function showWalk() {
  stopTimer();
  walkAway(game);
  $("[data-walk-xp]").textContent = formatXP(game.xp);
  $("[data-walk-line]").textContent = line("walk");
  showScreen("walk");
  saveResult();
}

async function showWin() {
  $("[data-letter-name]").textContent = `${nickname()}!`;
  $("[data-win-line]").textContent = line("win");
  $("[data-letter]").hidden = true;
  const log = $("[data-build-log]");
  log.textContent = "";
  showScreen("win");
  saveResult();
  for (const step of ["✓ Build succeeded", "✓ All tests passed", "🚀 Deployed to production"]) {
    await wait(700);
    log.textContent += step + "\n";
  }
  await wait(500);
  $("[data-letter]").hidden = false;
  setMood("celebrate");
  confetti();
}

// ---------- nickname ----------

// Runs `action` once the player has a nickname (asking for one first if needed).
function withNickname(action) {
  if (!fb || profile) {
    action();
    return;
  }
  openNickname(action);
}

function openNickname(action = goHome) {
  afterNickname = action;
  const input = $("#nickname-input");
  input.value = profile?.nickname ?? "";
  $("[data-nickname-error]").textContent = "";
  showScreen("nickname");
  input.focus();
}

async function submitNickname(event) {
  event.preventDefault();
  const input = $("#nickname-input");
  const errorEl = $("[data-nickname-error]");
  const value = input.value.trim().replace(/\s+/g, " ");
  if (value.length < 2 || value.length > 16) {
    errorEl.textContent = "הכינוי צריך להיות באורך 2 עד 16 תווים.";
    return;
  }
  const submit = $("[data-nickname-form] [type=submit]");
  submit.disabled = true;
  try {
    await fb.saveNickname(user.uid, value, !profile);
    profile = profile ? { ...profile, nickname: value } : { nickname: value, bestXP: 0, gamesPlayed: 0 };
    updatePlayerLine();
    const action = afterNickname;
    afterNickname = null;
    action();
  } catch (err) {
    console.error("Saving the nickname failed:", err);
    errorEl.textContent = "לא הצלחנו לשמור את הכינוי. נסו שוב.";
  } finally {
    submit.disabled = false;
  }
}

function updatePlayerLine() {
  $("[data-player-line]").hidden = !profile;
  $("[data-player-name]").textContent = profile?.nickname ?? "";
}

// ---------- leaderboards ----------

async function openBoard(tab = "all") {
  showScreen("board");
  $$(".tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === tab);
    t.setAttribute("aria-selected", t.dataset.tab === tab);
  });
  const list = $("[data-board]");
  const caption = $("[data-board-caption]");
  const captions = {
    all: "הניקוד הגבוה ביותר של כל מתמודד, מאז ומעולם.",
    today: `האתגר היומי של ${israelDate()}: אותן 15 שאלות לכולם, ניסיון אחד בלבד.`,
    shame: "הקריסות הכואבות ביותר: כמה XP הלך לאיבוד ברגע אחד.",
  };
  caption.textContent = captions[tab];
  list.replaceChildren(boardMessage("טוען…"));
  if (!fb) {
    list.replaceChildren(boardMessage("אין חיבור לאולפן. הטבלאות לא זמינות כרגע."));
    return;
  }
  try {
    const rows =
      tab === "all" ? await fb.topAllTime()
      : tab === "today" ? await fb.todayBoard(israelDate())
      : await fb.hallOfShame();
    if (!$(`.tab[data-tab="${tab}"]`).classList.contains("active")) return; // user switched tabs
    list.replaceChildren(...(rows.length ? rows.map((row) => boardRow(tab, row)) : [boardMessage("עדיין אין כאן אף אחד. זה הרגע שלך!")]));
  } catch (err) {
    console.error("Loading the leaderboard failed:", err);
    list.replaceChildren(boardMessage("לא הצלחנו לטעון את הטבלה."));
  }
}

function boardMessage(text) {
  const li = document.createElement("li");
  li.className = "board-empty";
  li.textContent = text;
  return li;
}

function boardRow(tab, row) {
  const li = document.createElement("li");
  if (row.uid === user?.uid || (tab === "all" && row.nickname === profile?.nickname)) li.classList.add("me");

  const name = document.createElement("bdi");
  name.className = "board-name";
  name.textContent = row.nickname;

  const detail = document.createElement("span");
  detail.className = "board-detail";
  const value = document.createElement("bdi");
  value.className = "board-value";
  value.dir = "ltr";

  if (tab === "shame") {
    detail.textContent = `קרס/ה בשאלה ${row.reachedQ + 1}: `;
    const rung = document.createElement("bdi");
    rung.textContent = RUNGS[row.reachedQ];
    detail.append(rung);
    if (row.errorMsg) {
      const err = document.createElement("code");
      err.className = "board-error";
      err.textContent = row.errorMsg;
      detail.append(err);
    }
    value.textContent = `-${formatXP(row.xpLost)} XP`;
  } else {
    const xp = tab === "all" ? row.bestXP : row.xp;
    if (tab === "today") {
      detail.textContent = row.outcome === "win" ? "🎓 ניצח/ה!" : `הגיע/ה לשאלה ${Math.min(row.reachedQ + 1, TOTAL_QUESTIONS)}`;
    }
    value.textContent = `${formatXP(xp)} XP`;
  }

  li.append(name, detail, value);
  return li;
}

// ---------- start ----------

function startGame(newMode = "classic") {
  mode = newMode;
  if (mode === "daily") {
    dailyDate = israelDate();
    storageSet(`daily-started-${dailyDate}`, "1");
    game = createGame(pickQuestions(allQuestions, seededRandom(`daily-${dailyDate}`)));
  } else {
    dailyDate = null;
    game = createGame(pickQuestions(allQuestions));
  }
  busy = false;
  setMood();
  $$("[data-save-status]").forEach((el) => (el.textContent = ""));
  showScreen("game");
  renderQuestion();
}

async function startDaily() {
  const notice = $("[data-welcome-notice]");
  notice.hidden = true;
  const date = israelDate();
  let played = storageGet(`daily-started-${date}`) === "1";
  if (!played && fb) {
    try {
      played = await fb.hasPlayedDaily(user.uid, date);
    } catch (err) {
      console.warn("Couldn't check the daily attempt:", err.message);
    }
  }
  if (played) {
    notice.textContent = "כבר השתתפת באתגר של היום. נתראה מחר בשידור!";
    notice.hidden = false;
    return;
  }
  startGame("daily");
}

function goHome() {
  stopTimer();
  setMood();
  hostSay("intro", "smug");
  $("[data-welcome-notice]").hidden = true;
  showScreen("welcome");
}

async function connectFirebase() {
  const status = $("[data-connection]");
  try {
    fb = await import("./firebase.js");
    user = await fb.ensureSignedIn();
    profile = await fb.getProfile(user.uid);
    updatePlayerLine();
    $("#btn-daily").disabled = false;
    $("#btn-board").disabled = false;
    status.textContent = "";
    fb.gamesToday().then(setViewers).catch((err) => console.warn("Viewer count unavailable:", err.message));
  } catch (err) {
    console.warn("Firebase unavailable, playing offline:", err);
    fb = null;
    status.textContent = "אין חיבור לאולפן: אפשר לשחק, אבל הניקוד לא יישמר.";
  }
}

async function init() {
  const response = await fetch("data/questions.json");
  allQuestions = await response.json();

  $("#btn-play").addEventListener("click", () => withNickname(() => startGame("classic")));
  $("#btn-daily").addEventListener("click", () => withNickname(startDaily));
  $("#btn-board").addEventListener("click", () => openBoard("all"));
  $("[data-change-nickname]").addEventListener("click", () => openNickname(goHome));
  $("[data-nickname-form]").addEventListener("submit", submitNickname);
  $("[data-lock-yes]").addEventListener("click", lockIn);
  $("[data-lock-no]").addEventListener("click", () => {
    selected = null;
    $$(".answer").forEach((btn) => btn.classList.remove("selected"));
    $("[data-lock-bar]").hidden = true;
    setMood();
  });
  $$("[data-lifeline]").forEach((btn) =>
    btn.addEventListener("click", () => onLifeline(btn.dataset.lifeline)));
  $("[data-walk]").addEventListener("click", () => !busy && showWalk());
  $$("[data-play-again]").forEach((btn) => btn.addEventListener("click", () => startGame("classic")));
  $$("[data-open-board]").forEach((btn) =>
    btn.addEventListener("click", () => openBoard(mode === "daily" ? "today" : game?.xpLost > 0 ? "shame" : "all")));
  $$("[data-home]").forEach((btn) => btn.addEventListener("click", goHome));
  $$(".tab").forEach((tab) => tab.addEventListener("click", () => openBoard(tab.dataset.tab)));

  $$(".host-face").forEach((el) => (el.innerHTML = MAX_SVG)); // trusted static drawing
  buildStudio();
  hostSay("intro", "smug");

  // Test hook: with ?debug, tests can read the game state.
  if (new URLSearchParams(location.search).has("debug")) {
    window.__debug = { getGame: () => game };
  }

  await connectFirebase();
}

init();
