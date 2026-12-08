// Game rules: ladder, safe points, outcomes and lifelines.
// Pure logic with no DOM, so it can be tested in Node.

export const LADDER = [
  100, 200, 300, 500, 1000,
  2000, 4000, 8000, 16000, 32000,
  64000, 125000, 250000, 500000, 1000000,
];

export const RUNGS = [
  'console.log("Hello World")',
  "Fixed a CSS Bug",
  "Stack Overflow Copy-Paster",
  "First Pull Request",
  "Junior Dev",
  "Survived a Code Review",
  "Shipped a Feature",
  "Survived a Merge Conflict",
  "On-Call Hero",
  "Senior Dev",
  "Tech Lead",
  "Mentored an Intern",
  "Fixed Prod on a Friday",
  "10x Engineer",
  "Advanced Fullstack Acceptance",
];

export const TOTAL_QUESTIONS = LADDER.length;
export const SAFE_POINTS = [5, 10]; // question numbers that are "Saved to Git"
export const QUESTION_TIME = 30; // seconds
export const SENIOR_DEV_ACCURACY = 0.8;

// XP you hold after answering `answered` questions correctly.
export const currentXP = (answered) => (answered === 0 ? 0 : LADDER[answered - 1]);

// XP you keep after a crash: the last "git commit".
export function safeXP(answered) {
  let safe = 0;
  for (const point of SAFE_POINTS) {
    if (answered >= point) safe = LADDER[point - 1];
  }
  return safe;
}

// Today's date in Israel as "YYYY-MM-DD": the Daily Challenge changes at midnight Israel time.
export function israelDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(now);
}

// A repeatable random generator: the same seed (e.g. today's date) gives everyone
// the same Daily Challenge questions, in the same order.
export function seededRandom(seed) {
  let h = 1779033703;
  for (const ch of seed) {
    h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function shuffle(items, rand = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Picks one question per difficulty band (1–15) and shuffles its answers.
export function pickQuestions(allQuestions, rand = Math.random) {
  const picked = [];
  for (let band = 1; band <= TOTAL_QUESTIONS; band++) {
    const candidates = allQuestions.filter((q) => q.band === band);
    if (candidates.length === 0) throw new Error(`No questions for band ${band}`);
    const q = candidates[Math.floor(rand() * candidates.length)];
    const order = shuffle([0, 1, 2, 3], rand);
    picked.push({
      ...q,
      answers: order.map((i) => q.answers[i]),
      correct: order.indexOf(q.correct),
      order, // order[shownIndex] = original index, used by "Poll the Class"
    });
  }
  return picked;
}

export function createGame(questions) {
  return {
    questions,
    answered: 0,
    lifelines: { deleteTwo: false, seniorDev: false, poll: false },
    hidden: [], // answer indexes removed by "Delete Two" on the current question
    over: false,
    outcome: null, // "win" | "walk" | "crash" | "timeout"
    xp: 0,
    xpLost: 0,
  };
}

export const currentQuestion = (game) => game.questions[game.answered];

function finish(game, outcome) {
  const held = currentXP(game.answered);
  game.over = true;
  game.outcome = outcome;
  game.xp = outcome === "crash" || outcome === "timeout" ? safeXP(game.answered) : held;
  game.xpLost = held - game.xp;
}

// Returns true when the answer is correct.
export function submitAnswer(game, choice) {
  if (game.over) return false;
  const isCorrect = choice === currentQuestion(game).correct;
  if (isCorrect) {
    game.answered++;
    game.hidden = [];
    if (game.answered === TOTAL_QUESTIONS) finish(game, "win");
  } else {
    finish(game, "crash");
  }
  return isCorrect;
}

export const timeOut = (game) => finish(game, "timeout");
export const walkAway = (game) => finish(game, "walk");

export const isSafePoint = (questionNumber) => SAFE_POINTS.includes(questionNumber);

// Lifeline: removes two wrong answers. Returns their indexes.
export function useDeleteTwo(game, rand = Math.random) {
  if (game.lifelines.deleteTwo || game.over) return [];
  game.lifelines.deleteTwo = true;
  const q = currentQuestion(game);
  const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct);
  game.hidden = shuffle(wrong, rand).slice(0, 2);
  return game.hidden;
}

// Lifeline: the Senior Dev suggests an answer, and is right 80% of the time.
export function useSeniorDev(game, rand = Math.random) {
  if (game.lifelines.seniorDev || game.over) return null;
  game.lifelines.seniorDev = true;
  const q = currentQuestion(game);
  if (rand() < SENIOR_DEV_ACCURACY) return q.correct;
  const wrong = [0, 1, 2, 3].filter((i) => i !== q.correct && !game.hidden.includes(i));
  return wrong[Math.floor(rand() * wrong.length)];
}
