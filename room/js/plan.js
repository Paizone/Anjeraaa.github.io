// Daily plan, energy check-in, streak and plant growth.
import { db, save, todayStr } from "./storage.js";
import { ALL_CHALLENGES } from "./data/python-quests.js";

const listeners = new Set();
export function onChange(fn) { listeners.add(fn); }
export function emit() { listeners.forEach((fn) => fn()); }

/* ---------- Days and streaks ---------- */
function dayOn(date) {
  const r = db().days[todayStr(date)];
  return !!(r && (r.active || r.rest));
}

export function markActive(reason) {
  const d = todayStr();
  const rec = (db().days[d] = db().days[d] || {});
  rec.active = true;
  rec.log = (rec.log || []).concat(reason).slice(-30);
  save(); emit();
}

export function toggleRest() {
  const d = todayStr();
  const rec = (db().days[d] = db().days[d] || {});
  rec.rest = !rec.rest;
  save(); emit();
  return rec.rest;
}

export function stats() {
  const days = db().days;
  const keys = Object.keys(days).sort();
  const activeDays = keys.filter((k) => days[k].active).length;
  const restDays = keys.filter((k) => days[k].rest && !days[k].active).length;

  let streak = 0;
  const d = new Date();
  if (!dayOn(d)) d.setDate(d.getDate() - 1); // today not done yet does not break it
  while (dayOn(d)) { streak++; d.setDate(d.getDate() - 1); }

  let longest = 0, run = 0, prev = null;
  for (const k of keys.filter((k) => days[k].active || days[k].rest)) {
    const t = new Date(k + "T12:00:00");
    if (prev && Math.round((t - prev) / 86400000) === 1) run++; else run = 1;
    longest = Math.max(longest, run);
    prev = t;
  }
  return { activeDays, restDays, streak, longest };
}

export const STAGES = ["Seed", "Sprout", "Little plant", "Growing", "Blooming", "Lush garden"];
export function plantStage(activeDays) {
  if (activeDays >= 30) return 5;
  if (activeDays >= 14) return 4;
  if (activeDays >= 7) return 3;
  if (activeDays >= 3) return 2;
  if (activeDays >= 1) return 1;
  return 0;
}

/* ---------- Energy and today's plan ---------- */
export function todayPlan() {
  const d = todayStr();
  return (db().plan[d] = db().plan[d] || { energy: null, learnDone: false, quizDone: false, buildDone: false });
}

export function setEnergy(level) {
  todayPlan().energy = level;
  save(); emit();
}

export function nextChallenge() {
  const done = db().lab.done;
  return ALL_CHALLENGES.find((c) => !done[c.id]) || null;
}

export function planItems() {
  const p = todayPlan();
  if (!p.energy) return [];
  const quizN = p.energy === "low" ? 2 : p.energy === "medium" ? 3 : 5;
  const next = nextChallenge();
  const items = [];
  if (p.energy !== "low") {
    items.push({
      id: "learn", done: p.learnDone, app: "lab",
      text: next ? `Python Lab: ${next.title}` : "Python Lab: replay any challenge you like",
    });
  }
  if (p.energy === "high") {
    items.push({ id: "build", done: p.buildDone, app: "build", manual: true, text: "Build: work 25 minutes on one Build card" });
  }
  items.push({ id: "quiz", done: p.quizDone, app: "quiz", n: quizN, text: `Quick quiz: ${quizN} cards` });
  return items;
}

export function quizCountToday() {
  const e = todayPlan().energy;
  return e === "low" ? 2 : e === "high" ? 5 : e === "medium" ? 3 : 5;
}

export function markLearnDone() { todayPlan().learnDone = true; markActive("learn"); }
export function markQuizDone() { todayPlan().quizDone = true; markActive("quiz"); }
export function toggleBuildDone() {
  const p = todayPlan();
  p.buildDone = !p.buildDone;
  if (p.buildDone) markActive("build"); else { save(); emit(); }
}
