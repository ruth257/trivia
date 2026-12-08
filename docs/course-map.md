# Fullstack Course Map

The course material (weeks 1–8) restructured into a clear, W3Schools-style path:
each track goes from basics to advanced, and each concept builds on the one before it.

This map is the single source of truth for the trivia game's question categories:
every question is tagged with a **track** and a **concept** from this file.

> **Where it was taught** points back to the original lectures (L) and practice
> sessions (P) so you can find the source material.

---

## Track 1 · 🧱 HTML & CSS

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 1.1 | Forms & `<input>` | A form collects user input; `<input>` is the basic field | L1 |
| 1.2 | Input types | `text`, `number`, `date`, `color`, `password`, `email` | L1 |
| 1.3 | Choice controls | `radio` (pick one), `checkbox` (pick many), `select` (dropdown) | L1 |
| 1.4 | `textarea` & buttons | Multi-line text; `<button>` triggers actions | L1 |
| 1.5 | Adding CSS | `<style>` element vs. inline `style=""` attribute | L2 |
| 1.6 | CSS classes | `class="..."` reuses one style on many elements | L2 |
| 1.7 | Text styling | `color`, `font-family`, `text-decoration` | L2 |

## Track 2 · 🔤 JavaScript Basics

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 2.1 | Where JS lives | `<script>` in the page vs. external `<script src="file.js">`; placement in `<head>`/`<body>` | L1, L3 |
| 2.2 | Syntax & identifiers | Naming rules, case sensitivity, statements | L1 |
| 2.3 | The 6 built-in types | number, string, boolean, undefined, null, object; checking with `typeof` | L1, L2 |
| 2.4 | Variables | `var` vs. `let` vs. `const`: declaring and initializing | L2 |
| 2.5 | Numbers | One number type for integers and decimals | L1 |
| 2.6 | Type conversion | `parseInt()`, `parseFloat()`, `toString()`, `toFixed()` | L1, L2 |
| 2.7 | Strings | Single, double and backtick quotes; template literals `${}`; string methods | L2 |
| 2.8 | Booleans | `true`/`false`, truthy and falsy values, boolean operators | L2 |
| 2.9 | Operators | Arithmetic, comparison (`==` vs. `===`), logical, precedence | L2, L3 |

## Track 3 · 🔀 Control Flow

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 3.1 | `if` / `else` | Run code only when a condition is true | L3 |
| 3.2 | `else if` chains | Choose between many conditions | L3 |
| 3.3 | Ternary `?:` | Short inline if/else that returns a value | L3 |
| 3.4 | `switch` | Compare one value against many `case`s; `break` and `default` | L3 |
| 3.5 | `while` & `do…while` | Repeat while a condition holds; `do…while` runs at least once | L3, L4 |
| 3.6 | `for` loop | Counter-based repetition | L3, L4 |
| 3.7 | `break` & `continue` | Exit a loop, or skip to its next iteration | L3, L4 |
| 3.8 | Nested loops | A loop inside a loop | L3, L4 |

## Track 4 · 🧩 Functions

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 4.1 | Declaring & calling | `function name(params) { … }` | L1, L3 |
| 4.2 | `return` | Return a value; an early `return` stops the function | L3 |
| 4.3 | Default parameters | `function f(a, b = 5)` | L3 |
| 4.4 | Scope | Global vs. function vs. block scope; `let` vs. `var` | L3 |
| 4.5 | By value vs. by reference | Primitives are copied; arrays and objects are shared | L3, L4 |
| 4.6 | Function expressions | `const f = function() { … }`; anonymous functions | L3, L4 |
| 4.7 | Arrow functions | `const f = (x) => x * 2`; implicit return; `this` behavior | L5, L7 |

## Track 5 · 📦 Arrays & Objects

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 5.1 | Creating arrays | `[]`, indexes, `length` | L4 |
| 5.2 | Looping over arrays | `for`, `forEach` | L4 |
| 5.3 | Copy vs. reference | Assigning an array gives a second name for the same array, not a copy | L4 |
| 5.4 | Array methods | `push`, `pop`, `split`, `slice`, `splice` and more | L4 |
| 5.5 | Objects | `{ key: value }`, dot and bracket access | L4 |
| 5.6 | Methods & `this` | Functions inside objects; what `this` points to | L4, L5 |
| 5.7 | `toString()` | Every object has it; implicit calls; overriding it | L4, L5 |
| 5.8 | Arrays of objects | Combining both structures | L4, L5 |
| 5.9 | `Date` | Creating dates and extracting parts of them | L5 |
| 5.10 | Classes | `class`, `constructor`, creating many objects with the same shape | L5 |

## Track 6 · 🖱 DOM & Events

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 6.1 | Output | `alert()`, `document.write()`, `console.log()` | L1 |
| 6.2 | `window` & `this` | The global object in the browser | L1 |
| 6.3 | Selecting elements | `document.getElementById()` | L1 |
| 6.4 | `innerText` vs. `innerHTML` | Plain text vs. parsed HTML; reading and writing | L1, L2, L3 |
| 6.5 | Element properties | `value`, `style`, and computed `id`s | L1, L2 |
| 6.6 | Classes from JS | `className` and `classList` | L2 |
| 6.7 | Events | `onclick` and friends: code that runs when something happens | L1 |

## Track 7 · 🐛 Errors & Debugging

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 7.1 | Reading an error | Error type, message, file and line number | L2, L3 |
| 7.2 | Common errors | `ReferenceError`, `TypeError`, `SyntaxError` | L2, L3 |
| 7.3 | `try` / `catch` | Catch an error instead of crashing | L5 |

## Track 8 · 💾 Browser Storage

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 8.1 | JSON | The text format; `JSON.stringify()` and `JSON.parse()` | L6 |
| 8.2 | `localStorage` | `setItem`, `getItem`; it stores strings only | L6 |
| 8.3 | Client-side encryption | One-way (hashing) vs. two-way; why it's not real security | L6 |

## Track 9 · 🖥 Node.js

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 9.1 | JS outside the browser | Running files with `node file.js` in the terminal | L7 |
| 9.2 | `process` | `cwd()`, `version`, `platform`, `argv`, `exit` | L7, L8 |
| 9.3 | Input & output streams | `stdin`, `stdout`, `stderr`; `setEncoding('utf8')` | L7 |
| 9.4 | Modules | `require()` | L7 |
| 9.5 | File system | `fs.readFileSync` vs. `fs.readFile` | L8 |
| 9.6 | Streams & `pipe` | Moving data in chunks | L7 |

## Track 10 · ⏳ Async

| # | Concept | What you should know | Where it was taught |
|---|---|---|---|
| 10.1 | Sync vs. async | Blocking vs. non-blocking code; order of output | L8 |
| 10.2 | Callbacks | A function that runs later, when something happens | L7, L8 |
| 10.3 | Promise states | pending, fulfilled, rejected | L8 |
| 10.4 | `then` / `catch` / `finally` | Chaining async steps | L8 |
| 10.5 | `async` / `await` | Writing async code that reads like sync code | L8 |

---

## Not yet covered

The syllabus promises **Express** and **client–server connection**. These aren't
in weeks 1–8 yet, so the game includes no questions on them for now.
