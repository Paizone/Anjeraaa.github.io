// All your data lives here, in YOUR browser (localStorage). Nothing is sent anywhere.
// Every other file goes through these functions, so later we can swap this one file
// for a real login + cloud save without rewriting the rest.

const KEY = "theRoom:v1";

function seedBoard() {
  return {
    cards: [
      { id: "b1", col: "ideas", title: "Number guessing game", note: "Functions only: check_guess(secret, guess) returns 'higher', 'lower' or 'correct'." },
      { id: "b2", col: "ideas", title: "Habit tracker", note: "A list of dictionaries. Add a habit, tick it off, count the streak." },
      { id: "b3", col: "ideas", title: "Flashcard quizzer", note: "Store questions in a dictionary and ask them with a loop." },
      { id: "b4", col: "ideas", title: "Text adventure", note: "Use if / elif / else to move between rooms." },
    ],
  };
}

function defaults() {
  return {
    version: 1,
    created: Date.now(),
    days: {},                 // "2026-12-18": { active: true, rest: false, log: [...] }
    plan: {},                 // "2026-12-18": { energy, learnDone, quizDone, buildDone }
    lab: { done: {}, drafts: {}, hints: {}, current: null },
    cards: {},                // card id -> { box, due }
    customCards: [],
    board: seedBoard(),
    schedule: {},             // "2026-12-18": [ { id, text, type, done } ]
    notes: [],
    timer: { sessions: {} },  // "2026-12-18": number of focus sessions
    settings: { passHash: null, sound: false },
  };
}

function merge(base, saved) {
  const out = Object.assign({}, base, saved);
  for (const k of ["lab", "timer", "settings"]) out[k] = Object.assign({}, base[k], (saved && saved[k]) || {});
  return out;
}

let memoryOnly = false;
let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return merge(defaults(), JSON.parse(raw));
  } catch (e) {
    console.warn("Could not read saved data:", e);
    memoryOnly = true;
  }
  return defaults();
}

export function db() { return state; }
export function isMemoryOnly() { return memoryOnly; }

let timer = null;
export function save() {
  clearTimeout(timer);
  timer = setTimeout(flush, 250);
}
export function flush() {
  clearTimeout(timer);
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { memoryOnly = true; console.warn("Could not save:", e); }
}
window.addEventListener("beforeunload", flush);

export function todayStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function uid(prefix = "id") {
  return prefix + "_" + Math.random().toString(36).slice(2, 9);
}

/* ---- Backup ---- */
export function exportText() { return JSON.stringify(state, null, 2); }

export function importText(text) {
  const obj = JSON.parse(text);
  if (!obj || typeof obj !== "object" || obj.version !== 1) throw new Error("This doesn't look like a Room backup file.");
  state = merge(defaults(), obj);
  flush();
}

export function resetAll() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  state = defaults();
  flush();
}
