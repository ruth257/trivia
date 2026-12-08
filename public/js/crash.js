// Random fake JS errors for the crash screen.
const CRASH_ERRORS = [
  "Uncaught TypeError: Cannot read properties of undefined (reading 'correctAnswer')\n    at yourBrain (player.js:404)\n    at confidence.overflow (ego.js:1)",
  "Uncaught ReferenceError: knowledge is not defined\n    at answer (player.js:15)",
  "Uncaught RangeError: Maximum call stack size exceeded\n    at overthink (player.js:∞)",
  "Uncaught TypeError: guess is not a function\n    at lockIn (studio.js:42)",
  "Uncaught SyntaxError: Unexpected token 'confidence'",
  "Error: connect ECONNREFUSED brain.local:3000",
  "Uncaught (in promise) Error: your answer was rejected",
  "NaN === NaN // false, and so was your answer",
  "[object Object]",
  "Uncaught TypeError: Assignment to constant variable 'career'",
  "Warning: Each child in a list should have a unique \"key\" prop.\nAlso, your answer was wrong.",
  "Error 500: Internal Contestant Error",
];

export function randomCrashError(rand = Math.random) {
  return CRASH_ERRORS[Math.floor(rand() * CRASH_ERRORS.length)];
}
