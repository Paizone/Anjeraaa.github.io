// Mug: focus timer (25 minutes of work, 5 minutes of rest). Keeps running if you close the window.
import { h } from "../ui.js";
import { db, save, todayStr } from "../storage.js";
import * as plan from "../plan.js";

const LENGTH = { work: 25 * 60, break: 5 * 60 };
const T = { mode: "work", remaining: LENGTH.work, running: false, endAt: 0, id: null };
const subs = new Set();
let onDone = () => {};

export const timer = {
  get state() { return T; },
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  setDoneHandler(fn) { onDone = fn; },
  start() { if (T.running) return; T.running = true; T.endAt = Date.now() + T.remaining * 1000; T.id = setInterval(tick, 250); emit(); },
  pause() { if (!T.running) return; tick(); T.running = false; clearInterval(T.id); emit(); },
  reset(mode = T.mode) { T.running = false; clearInterval(T.id); T.mode = mode; T.remaining = LENGTH[mode]; emit(); },
};
const emit = () => subs.forEach((f) => f());

function beep() {
  if (!db().settings.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.25); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.25 + 0.22);
      o.start(ctx.currentTime + i * 0.25); o.stop(ctx.currentTime + i * 0.25 + 0.25);
    });
  } catch (e) { /* sound is optional */ }
}

function tick() {
  T.remaining = Math.max(0, Math.round((T.endAt - Date.now()) / 1000));
  if (T.remaining <= 0) {
    clearInterval(T.id); T.running = false;
    const wasWork = T.mode === "work";
    if (wasWork) {
      const d = todayStr();
      db().timer.sessions[d] = (db().timer.sessions[d] || 0) + 1; save();
      plan.markActive("focus");
    }
    T.mode = wasWork ? "break" : "work";
    T.remaining = LENGTH[T.mode];
    beep();
    onDone(wasWork);
  }
  emit();
}

export const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function mountTimer(body, win, api) {
  const face = h("div", { class: "timer-face", "aria-live": "off" });
  const modeEl = h("div", { class: "muted", style: { textAlign: "center" } });
  const startBtn = h("button", { class: "btn primary", type: "button" });
  const count = h("p", { class: "muted", style: { textAlign: "center" } });

  startBtn.addEventListener("click", () => (T.running ? timer.pause() : timer.start()));
  const refresh = () => {
    face.textContent = fmt(T.remaining);
    modeEl.textContent = T.mode === "work" ? "🧠 Focus time" : "🌿 Rest time: stretch, sip some water";
    startBtn.textContent = T.running ? "⏸ Pause" : "▶ Start";
    const n = db().timer.sessions[todayStr()] || 0;
    count.textContent = `Focus sessions today: ${n}`;
  };
  const off = subs.add(refresh) && (() => subs.delete(refresh));
  win.inst = {};
  const obs = new MutationObserver(() => { if (!body.isConnected) { off(); obs.disconnect(); } });
  obs.observe(document.body, { childList: true });

  body.append(h("div", { style: { maxWidth: "380px", margin: "0 auto", display: "grid", gap: "10px" } },
    h("h3", { style: { textAlign: "center" } }, "Focus timer"),
    modeEl, face,
    h("div", { class: "row", style: { justifyContent: "center" } },
      startBtn,
      h("button", { class: "btn", type: "button", onclick: () => timer.reset() }, "↺ Reset"),
      h("button", { class: "btn", type: "button", onclick: () => timer.reset(T.mode === "work" ? "break" : "work") }, T.mode === "work" ? "Switch to rest" : "Switch to focus")),
    count,
    h("p", { class: "muted", style: { textAlign: "center" } }, "25 minutes of work, then 5 minutes of rest. Tiny breaks keep you from burning out.")));
  refresh();
}
