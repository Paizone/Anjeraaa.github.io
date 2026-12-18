// The Room: starts everything and connects the objects to the apps.
import { db, save, todayStr } from "./storage.js";
import { h, toast, confetti, sha256 } from "./ui.js";
import * as plan from "./plan.js";
import { openWindow, getWindow } from "./windows.js";
import { buildScene } from "./scene.js";
import { timer, fmt, mountTimer } from "./apps/timer.js";
import { mountCode } from "./apps/code.js";
import { mountStudy } from "./apps/study.js";
import { mountSchedule } from "./apps/schedule.js";
import { mountNotes } from "./apps/notes.js";
import { mountPlant } from "./apps/plant.js";
import { mountSettings } from "./apps/settings.js";
import { mountPinboard, mountDrawer, mountRadio, mountTelescope } from "./apps/stubs.js";

/* What each clickable object is, and which window it opens. */
const APPS = {
  code:      { title: "Computer: Python Lab + Build board", icon: "💻", width: 960, height: 640, mount: mountCode },
  study:     { title: "Bookshelf: study", icon: "📚", width: 760, height: 560, mount: mountStudy },
  notes:     { title: "Notebook", icon: "📓", width: 820, height: 560, mount: mountNotes },
  schedule:  { title: "Wall calendar", icon: "🗓️", width: 1000, height: 520, mount: mountSchedule },
  timer:     { title: "Focus timer", icon: "☕", width: 460, height: 460, mount: mountTimer },
  plant:     { title: "Plant", icon: "🪴", width: 520, height: 640, mount: mountPlant },
  settings:  { title: "Settings", icon: "⚙️", width: 620, height: 560, mount: mountSettings },
  pinboard:  { title: "Pin board", icon: "📌", width: 520, height: 420, mount: mountPinboard },
  drawer:    { title: "Filing drawer", icon: "🗄️", width: 520, height: 420, mount: mountDrawer },
  radio:     { title: "Radio", icon: "📻", width: 460, height: 360, mount: mountRadio },
  telescope: { title: "Telescope", icon: "🔭", width: 620, height: 520, mount: mountTelescope },
};
const OBJECTS = {
  computer:  { label: "Computer", hint: "Python Lab + Build board", app: "code" },
  bookshelf: { label: "Bookshelf", hint: "Daily quiz, cards and quests", app: "study" },
  notebook:  { label: "Notebook", hint: "Notes and templates", app: "notes" },
  calendar:  { label: "Wall calendar", hint: "Weekly plan", app: "schedule" },
  mug:       { label: "Mug", hint: "Focus timer", app: "timer" },
  plant:     { label: "Plant", hint: "Your streak", app: "plant" },
  pinboard:  { label: "Pin board", hint: "Coming soon", app: "pinboard" },
  drawer:    { label: "Filing drawer", hint: "Coming soon", app: "drawer" },
  radio:     { label: "Radio", hint: "Coming soon", app: "radio" },
  telescope: { label: "Telescope", hint: "Your skill stars", app: "telescope" },
  character: { label: "Your character", hint: "Say hi", app: null },
};

let scene = null;
let charEl = null;

/* ---------- apps ---------- */
function openApp(id, opts = {}) {
  const def = APPS[id];
  if (!def) return;
  const existing = getWindow(id);
  if (existing) {
    existing.focus();
    if (existing.inst && existing.inst.update) existing.inst.update(opts);
    return existing;
  }
  return openWindow({
    id, title: def.title, icon: def.icon, width: def.width, height: def.height,
    mount: (body, win) => def.mount(body, win, api, opts),
  });
}

/* ---------- character ---------- */
let bubbleTimer = null;
function say(message, ms = 5200) {
  const b = document.getElementById("bubble");
  const r = charEl.getBoundingClientRect();
  b.textContent = message;
  b.hidden = false;
  b.style.left = Math.min(window.innerWidth - 140, Math.max(140, r.left + r.width / 2)) + "px";
  b.style.top = r.top + r.height * 0.22 + "px";
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => (b.hidden = true), ms);
}
function hop() {
  charEl.classList.remove("hop"); void charEl.getBoundingClientRect(); charEl.classList.add("hop");
}
function celebrate(message) {
  const r = charEl.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height * 0.35);
  hop();
  say(message, 4200);
}
function moodLine() {
  const p = plan.todayPlan(), s = plan.stats(), next = plan.nextChallenge();
  const lines = ["Water break? 💧", "Stretch your shoulders for a moment.", "Tiny steps count. Really.", "Typing the code yourself is how it sticks.", "You don't have to do it all today."];
  if (p.energy === "low") lines.unshift("Low-energy day? One small quiz is plenty. I'm glad you're here.");
  if (s.streak >= 3) lines.unshift(`${s.streak} days in a row! The plant is very happy 🌱`);
  if (next && p.energy !== "low") lines.unshift(`Want to try "${next.title}"? The computer is ready.`);
  if (p.learnDone && p.quizDone) lines.unshift("Everything planned is done. Time to relax! ✨");
  return lines[Math.floor(Math.random() * lines.length)];
}

const api = { openApp, toast, celebrate, say, plan };

/* ---------- HUD ---------- */
function renderHud() {
  const s = plan.stats();
  const rest = !!(db().days[todayStr()] || {}).rest;
  const tools = h("div", { class: "tools" });
  if (timer.state.running) tools.append(h("button", { class: "chip on", type: "button", onclick: () => openApp("timer"), "aria-label": "Open timer" }, `☕ ${fmt(timer.state.remaining)}`));
  tools.append(
    h("button", { class: "chip", type: "button", onclick: () => openApp("plant"), title: "Your streak" }, `🔥 ${s.streak}-day streak`),
    h("button", { class: "chip" + (rest ? " on" : ""), type: "button", onclick: () => { const on = plan.toggleRest(); toast(on ? "Rest day on 🌿 Your streak is safe." : "Rest day off."); } }, rest ? "🌿 Resting today" : "🌿 Rest day"),
    h("button", { class: "chip", type: "button", onclick: () => openApp("settings"), "aria-label": "Settings" }, "⚙️ Settings"));
  document.getElementById("hud").replaceChildren(
    h("div", { class: "brand" }, h("a", { href: "../" }, "← Portfolio"), h("h1", null, "The Room")), tools);
}

/* ---------- Today card ---------- */
let todayMin = false;
const ENERGY = { low: "🪫 low", medium: "🔋 medium", high: "⚡ high" };
function renderToday() {
  const el = document.getElementById("today");
  const p = plan.todayPlan();
  const rest = !!(db().days[todayStr()] || {}).rest;
  el.classList.toggle("min", todayMin);
  const head = h("h2", null, "Today", h("button", { type: "button", "aria-label": todayMin ? "Expand" : "Minimise", onclick: () => { todayMin = !todayMin; renderToday(); } }, todayMin ? "▢" : "–"));
  if (rest && !plan.planItems().some((i) => i.done)) {
    return el.replaceChildren(head, h("p", { class: "empty" }, "🌿 Resting today. Nothing to do. Your streak is safe."), h("div", { class: "energy-row" }, h("button", { type: "button", onclick: () => plan.toggleRest() }, "Not resting after all")));
  }
  if (!p.energy) {
    return el.replaceChildren(head, h("p", { class: "empty" }, "Pick your energy and I'll make a plan that fits."), h("button", { class: "btn small primary", type: "button", onclick: askEnergy }, "How's my energy?"));
  }
  const items = plan.planItems();
  const next = plan.nextChallenge();
  const go = (it) => it.app === "lab" ? openApp("code", { tab: "lab", challengeId: next && next.id })
    : it.app === "build" ? openApp("code", { tab: "build" }) : openApp("study", { tab: "quiz" });
  el.replaceChildren(head,
    h("ul", null, ...items.map((it) => h("li", { class: it.done ? "done" : "" },
      it.manual ? h("button", { class: "box", type: "button", "aria-label": "Toggle done", onclick: () => plan.toggleBuildDone() }, it.done ? "✓" : "")
                : h("span", { class: "box", "aria-hidden": "true" }, it.done ? "✓" : ""),
      h("span", { class: "t" }, it.text),
      it.done ? null : h("button", { class: "go", type: "button", onclick: () => go(it) }, "Go")))),
    h("div", { class: "energy-row" }, `Energy: ${ENERGY[p.energy]}`, h("button", { type: "button", onclick: askEnergy }, "change")),
    ...(p.energy === "low" ? [h("p", { class: "muted", style: { margin: "6px 0 0" } }, "5-minute mode: that's all for today. 💜")] : []));
}

function askEnergy() {
  const close = () => m.remove();
  const pick = (lvl) => { plan.setEnergy(lvl); close(); say(lvl === "low" ? "Thanks for telling me. We'll keep it tiny today." : lvl === "high" ? "Love that energy! Let's build something." : "Nice. A steady day it is."); hop(); };
  const m = h("div", { class: "modal", role: "dialog", "aria-label": "Energy check-in" },
    h("div", { class: "dialog" },
      h("h2", null, "How's your energy today?"),
      h("p", { class: "muted", style: { margin: 0 } }, "There's no wrong answer. Your plan changes to fit."),
      h("div", { class: "energy-btns" },
        h("button", { class: "btn", type: "button", onclick: () => pick("low") }, "🪫 Low", h("small", null, "5-minute mode: one tiny quiz")),
        h("button", { class: "btn", type: "button", onclick: () => pick("medium") }, "🔋 Medium", h("small", null, "One challenge + a short quiz")),
        h("button", { class: "btn", type: "button", onclick: () => pick("high") }, "⚡ High", h("small", null, "Challenge, 25 minutes of building, and a quiz")),
        h("button", { class: "btn", type: "button", onclick: () => { close(); const on = (db().days[todayStr()] || {}).rest; if (!on) plan.toggleRest(); toast("Rest day on 🌿"); } }, "🌿 I'm resting today", h("small", null, "Your streak stays safe"))),
      h("button", { class: "btn small", type: "button", onclick: close, style: { justifySelf: "start" } }, "Decide later")));
  document.body.append(m);
  m.querySelector("button").focus();
}

/* ---------- scene wiring ---------- */
function wireScene() {
  const label = document.getElementById("label");
  const showLabel = (id) => { const o = OBJECTS[id]; label.innerHTML = ""; label.append(h("b", null, o.label), o.hint); label.classList.add("show"); };
  document.querySelectorAll(".obj").forEach((el) => {
    const id = el.dataset.id;
    const activate = () => {
      if (id === "character") { hop(); say(moodLine()); return; }
      openApp(OBJECTS[id].app);
    };
    el.addEventListener("click", activate);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
    el.addEventListener("pointerenter", () => showLabel(id));
    el.addEventListener("focus", () => showLabel(id));
    el.addEventListener("pointerleave", () => label.classList.remove("show"));
    el.addEventListener("blur", () => label.classList.remove("show"));
  });
  charEl = document.querySelector(".obj.char");
}

/* ---------- lock screen ---------- */
function needsUnlock() {
  let ok = false;
  try { ok = sessionStorage.getItem("roomUnlocked") === "1"; } catch (e) {}
  return !!db().settings.passHash && !ok;
}
function showLock() {
  return new Promise((resolve) => {
    const lock = document.getElementById("lock");
    const input = h("input", { type: "password", placeholder: "Passcode", "aria-label": "Passcode", autocomplete: "off" });
    const msg = h("p", { class: "muted", style: { margin: 0 } }, "Enter your passcode.");
    const tryIt = async () => {
      if ((await sha256(input.value)) === db().settings.passHash) {
        try { sessionStorage.setItem("roomUnlocked", "1"); } catch (e) {}
        lock.hidden = true; resolve();
      } else { msg.textContent = "That's not it. Try again."; input.select(); }
    };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") tryIt(); });
    lock.replaceChildren(h("div", { class: "dialog" }, h("h2", null, "🔒 The Room"), msg, input,
      h("div", { class: "row" }, h("button", { class: "btn primary", type: "button", onclick: tryIt }, "Open"), h("a", { href: "../", class: "btn", style: { textDecoration: "none" } }, "← Back to portfolio"))));
    lock.hidden = false; input.focus();
  });
}

/* ---------- start ---------- */
async function boot() {
  if (needsUnlock()) await showLock();

  const s = plan.stats();
  scene = buildScene(document.getElementById("scene"), { photoUrl: "../images/photo.png", plantStageNow: plan.plantStage(s.activeDays) });
  wireScene();
  renderHud();
  renderToday();

  plan.onChange(() => {
    renderHud(); renderToday();
    scene.setPlantStage(plan.plantStage(plan.stats().activeDays));
  });
  timer.subscribe(renderHud);
  timer.setDoneHandler((wasWork) => celebrate(wasWork ? "Focus session done! Take 5. ☕" : "Break's over. Ready when you are."));

  const first = Object.keys(db().days).length === 0 && !db().plan[todayStr()];
  if (!plan.todayPlan().energy && !(db().days[todayStr()] || {}).rest) {
    setTimeout(() => { askEnergy(); }, first ? 500 : 300);
  }
  if (first) setTimeout(() => say("Welcome to your room! Click the computer to start writing Python. 💻", 7000), 1200);
}
boot();
