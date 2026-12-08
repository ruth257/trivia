// UI: screens, timer, lock-in and the reveal.
import {
  LADDER, RUNGS, TOTAL_QUESTIONS, QUESTION_TIME,
  pickQuestions, createGame, currentQuestion, currentXP, safeXP,
  submitAnswer, timeOut, walkAway, isSafePoint, useDeleteTwo, useSeniorDev,
} from "./game.js";
import { randomCrashError } from "./crash.js";
import { line, face } from "./host.js";

const LETTERS = ["A", "B", "C", "D"];
const REVEAL_PAUSE = 1500; // ms of suspense before the answer is revealed
const AFTER_REVEAL = 1400; // ms to look at the result before moving on

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const formatXP = (xp) => xp.toLocaleString("en-US");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let allQuestions = [];
let game = null;
let selected = null; // answer index waiting for "Lock it in?"
let timerId = null;
let timeLeft = QUESTION_TIME;
let busy = false; // true during the reveal, so clicks are ignored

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
  $$("[data-host-face]").forEach((el) => (el.textContent = face(mood)));
}

// ---------- ladder ----------

function renderLadder() {
  const list = $("[data-ladder]");
  list.replaceChildren();
  for (let i = TOTAL_QUESTIONS - 1; i >= 0; i--) {
    const li = document.createElement("li");
    const qNum = i + 1;
    li.dataset.q = qNum;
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
  const qNum = game.answered + 1;
  selected = null;
  $("[data-lock-bar]").hidden = true;

  $("[data-qnum]").textContent = qNum;
  $("[data-rung]").textContent = RUNGS[game.answered];
  $("[data-xp-now]").textContent = formatXP(currentXP(game.answered));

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
    if (btn.dataset.lifeline !== "poll") btn.disabled = game.lifelines[btn.dataset.lifeline];
  });
  $("[data-walk]").disabled = false;

  renderLadder();
  hostSay(game.answered === 0 ? "intro" : "question", "smug");
  startTimer();
}

function selectAnswer(i) {
  if (busy || game.hidden.includes(i)) return;
  selected = i;
  $$(".answer").forEach((btn) => btn.classList.toggle("selected", Number(btn.dataset.index) === i));
  $("[data-lock-bar]").hidden = false;
  hostSay("lockIn", "smug");
}

async function lockIn() {
  if (selected === null || busy) return;
  busy = true;
  stopTimer();
  $("[data-lock-bar]").hidden = true;
  setControlsDisabled(true);
  document.body.classList.add("suspense");
  await wait(REVEAL_PAUSE);
  document.body.classList.remove("suspense");

  const q = currentQuestion(game);
  const chosen = selected;
  const isCorrect = submitAnswer(game, chosen);
  $$(".answer").forEach((btn) => {
    const i = Number(btn.dataset.index);
    if (i === q.correct) btn.classList.add("correct");
    else if (i === chosen) btn.classList.add("wrong");
  });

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
}

function updateTimer() {
  const timer = $("[data-timer]");
  timer.style.setProperty("--p", timeLeft / QUESTION_TIME);
  timer.classList.toggle("low", timeLeft <= 5);
  $("[data-timer-text]").textContent = timeLeft;
}

// ---------- lifelines ----------

function onLifeline(name) {
  if (busy || game.lifelines[name]) return;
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
  }
  $(`[data-lifeline="${name}"]`).disabled = true;
}

// ---------- end screens ----------

function showCrash(q) {
  $("[data-crash-error]").textContent =
    game.outcome === "timeout"
      ? "Uncaught (in promise) TimeoutError: answer() did not resolve within 30000ms"
      : randomCrashError();
  $("[data-crash-line]").textContent = line(game.outcome === "timeout" ? "timeout" : "crash");
  $("[data-crash-xp]").textContent = formatXP(game.xp);
  const commit = safeXP(game.answered) > 0 ? `HEAD is now at "${RUNGS[game.answered >= 10 ? 9 : 4]}"` : "HEAD is now at \"initial commit\"";
  $("[data-git-reset]").textContent = `$ git reset --hard\n${commit}`;

  renderInline($("[data-debug-question]"), q.text);
  $("[data-debug-answer]").textContent = q.answers[q.correct];
  renderInline($("[data-debug-explanation]"), q.explanation);
  $(".debug").open = false;
  showScreen("crash");
  document.body.classList.add("crashed");
  setTimeout(() => document.body.classList.remove("crashed"), 800);
}

function showWalk() {
  stopTimer();
  walkAway(game);
  $("[data-walk-xp]").textContent = formatXP(game.xp);
  $("[data-walk-line]").textContent = line("walk");
  showScreen("walk");
}

async function showWin() {
  let nickname = "Contestant";
  try {
    nickname = localStorage.getItem("nickname") || nickname;
  } catch {
    // Storage can be blocked (private mode, embedded previews); the default name is fine.
  }
  $("[data-letter-name]").textContent = `${nickname}!`;
  $("[data-win-line]").textContent = line("win");
  $("[data-letter]").hidden = true;
  const log = $("[data-build-log]");
  log.textContent = "";
  showScreen("win");
  for (const step of ["✓ Build succeeded", "✓ All tests passed", "🚀 Deployed to production"]) {
    await wait(700);
    log.textContent += step + "\n";
  }
  await wait(500);
  $("[data-letter]").hidden = false;
}

// ---------- start ----------

function startGame() {
  game = createGame(pickQuestions(allQuestions));
  busy = false;
  showScreen("game");
  renderQuestion();
}

function goHome() {
  stopTimer();
  hostSay("intro", "smug");
  showScreen("welcome");
}

async function init() {
  const response = await fetch("data/questions.json");
  allQuestions = await response.json();

  $("#btn-play").addEventListener("click", startGame);
  $("[data-lock-yes]").addEventListener("click", lockIn);
  $("[data-lock-no]").addEventListener("click", () => {
    selected = null;
    $$(".answer").forEach((btn) => btn.classList.remove("selected"));
    $("[data-lock-bar]").hidden = true;
  });
  $$("[data-lifeline]").forEach((btn) =>
    btn.addEventListener("click", () => onLifeline(btn.dataset.lifeline)));
  $("[data-walk]").addEventListener("click", () => !busy && showWalk());
  $$("[data-play-again]").forEach((btn) => btn.addEventListener("click", startGame));
  $$("[data-home]").forEach((btn) => btn.addEventListener("click", goHome));

  hostSay("intro", "smug");

  // Test hook: with ?debug, tests can read the game state.
  if (new URLSearchParams(location.search).has("debug")) {
    window.__debug = { getGame: () => game };
  }

  // Firebase is loaded separately, so the game still works if it fails to load.
  import("./firebase.js")
    .then(({ ensureSignedIn }) => ensureSignedIn())
    .then((user) => console.log("Firebase: signed in anonymously", user.uid))
    .catch((err) => console.warn("Firebase unavailable, playing offline:", err.message));
}

init();
