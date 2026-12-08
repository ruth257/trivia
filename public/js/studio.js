// The TV studio around the game: LED wall, audience, broadcast clock, confetti.
// Everything here is decoration (aria-hidden) and animates only transform/opacity.
const SVG_NS = "http://www.w3.org/2000/svg";

const CODE_SNIPPETS = [
  "const x = 42;", "if (ok) {", "return true;", "}", "let i = 0;", "i++;", "arr.forEach(fn);",
  "await fetch(url);", "JSON.parse(s)", "try {", "} catch (e) {", "console.log(xp);",
  "=> {", "null", "undefined", "typeof x", "[...team]", "new Promise()", "process.argv",
  "<div>", "</div>", "onclick", "git commit", "npm start", "===", "&&", "||", "[]", "{}",
];

const isPhone = () => window.matchMedia("(max-width: 800px)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Slow columns of code scrolling up the LED wall.
function buildCodeRain(container) {
  const columns = isPhone() ? 6 : 14;
  for (let c = 0; c < columns; c++) {
    const col = document.createElement("div");
    col.className = "code-col";
    col.style.setProperty("--x", `${(c + 0.5) * (100 / columns)}%`);
    col.style.setProperty("--speed", `${28 + Math.random() * 24}s`);
    col.style.setProperty("--delay", `${-Math.random() * 40}s`);
    const lines = [];
    for (let i = 0; i < 40; i++) lines.push(CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]);
    col.textContent = lines.join("\n");
    container.append(col);
  }
}

// Two rows of audience silhouettes (heads and shoulders).
function buildAudience(svg) {
  const rows = [
    { cls: "row-back", y: 128, scale: 0.75, count: isPhone() ? 9 : 20 },
    { cls: "row-front", y: 158, scale: 1, count: isPhone() ? 7 : 15 },
  ];
  for (const row of rows) {
    const group = document.createElementNS(SVG_NS, "g");
    group.setAttribute("class", row.cls);
    const gap = 1200 / row.count;
    for (let i = 0; i < row.count; i++) {
      const x = gap * (i + 0.5) + (Math.random() - 0.5) * gap * 0.4;
      const s = row.scale * (0.9 + Math.random() * 0.2);
      const person = document.createElementNS(SVG_NS, "g");
      person.setAttribute("transform", `translate(${x.toFixed(1)} ${row.y}) scale(${s.toFixed(2)})`);
      const shoulders = document.createElementNS(SVG_NS, "ellipse");
      shoulders.setAttribute("rx", "36");
      shoulders.setAttribute("ry", "26");
      const head = document.createElementNS(SVG_NS, "circle");
      head.setAttribute("cy", "-40");
      head.setAttribute("r", "17");
      person.append(shoulders, head);
      group.append(person);
    }
    svg.append(group);
  }
}

// "21:47:05" next to ON AIR, updated every second.
function startClock(el) {
  if (!el) return;
  const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const tick = () => (el.textContent = format.format(new Date()));
  tick();
  setInterval(tick, 1000);
}

export function buildStudio() {
  buildCodeRain(document.querySelector("[data-code-rain]"));
  buildAudience(document.querySelector("[data-audience]"));
  startClock(document.querySelector("[data-clock]"));
}

export function setViewers(count) {
  const el = document.querySelector("[data-viewers]");
  el.textContent = `📺 ${count.toLocaleString("en-US")} games today`;
  el.hidden = false;
}

// Curly-brace confetti for the win.
export function confetti() {
  if (reducedMotion()) return;
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");
  const pieces = isPhone() ? 28 : 60;
  for (let i = 0; i < pieces; i++) {
    const piece = document.createElement("span");
    piece.textContent = ["{", "}", "{ }", "</>", "✓"][i % 5];
    piece.style.setProperty("--x", `${Math.random() * 100}vw`);
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 30}vw`);
    piece.style.setProperty("--spin", `${(Math.random() - 0.5) * 720}deg`);
    piece.style.setProperty("--fall", `${2.5 + Math.random() * 2.5}s`);
    piece.style.setProperty("--delay", `${Math.random() * 1.2}s`);
    layer.append(piece);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 6500);
}
