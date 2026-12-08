// Study Hall: learn.html shows every track; learn.html?c=4.5 shows one lesson.
import { buildStudio } from "./studio.js";
import { renderInline } from "./text.js";

const $ = (sel) => document.querySelector(sel);

function lessonLink(lesson) {
  const a = document.createElement("a");
  a.href = `learn.html?c=${lesson.id}`;
  const num = document.createElement("bdi");
  num.className = "lesson-num";
  num.textContent = lesson.id;
  const title = document.createElement("span");
  renderInline(title, lesson.title);
  a.append(num, " ", title);
  return a;
}

function showIndex(data) {
  const box = $("[data-tracks]");
  for (const [track, name] of Object.entries(data.tracks)) {
    const card = document.createElement("section");
    card.className = "track-card";
    const h = document.createElement("h2");
    h.textContent = `${track}. ${name}`;
    h.dir = "auto";
    const list = document.createElement("ul");
    data.lessons
      .filter((l) => l.track === Number(track))
      .forEach((l) => {
        const li = document.createElement("li");
        li.append(lessonLink(l));
        list.append(li);
      });
    card.append(h, list);
    box.append(card);
  }
  $("[data-index]").hidden = false;
}

function showLesson(data, lesson) {
  const all = data.lessons;
  const i = all.indexOf(lesson);
  document.title = `${lesson.id} · Study Hall`;
  $("[data-crumb]").textContent = `${lesson.track}. ${data.tracks[lesson.track]} · ${lesson.id}`;
  renderInline($("[data-title]"), lesson.title);
  renderInline($("[data-explain]"), lesson.explain);
  $("[data-example]").textContent = lesson.example;
  renderInline($("[data-mistake]"), lesson.mistake);

  if (lesson.prereq.length > 0) {
    const p = $("[data-prereq]");
    p.append("כדאי להכיר קודם: ");
    lesson.prereq.forEach((id, n) => {
      const pre = all.find((l) => l.id === id);
      if (n > 0) p.append(" · ");
      p.append(lessonLink(pre));
    });
    p.hidden = false;
  }

  const pager = [["[data-prev]", all[i - 1], "→ "], ["[data-next]", all[i + 1], " ←"]];
  for (const [sel, other, arrow] of pager) {
    if (!other) continue;
    const a = $(sel);
    a.href = `learn.html?c=${other.id}`;
    const title = document.createElement("span");
    renderInline(title, other.title);
    if (sel === "[data-prev]") a.append(arrow, title);
    else a.append(title, arrow);
    a.hidden = false;
  }
  $("[data-index-link]").hidden = false;
  $("[data-lesson]").hidden = false;
}

async function init() {
  buildStudio();
  const data = await (await fetch("data/lessons.json")).json();
  const id = new URLSearchParams(location.search).get("c");
  if (id === null) {
    showIndex(data);
    return;
  }
  const lesson = data.lessons.find((l) => l.id === id);
  if (lesson) {
    showLesson(data, lesson);
  } else {
    $("[data-error]").hidden = false;
    $("[data-index-link]").hidden = false;
  }
}

init();
