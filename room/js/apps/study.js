// Bookshelf: daily quiz, flashcards (spaced repetition), quest progress, add/import cards.
import { h, shuffle, uid, copyText, confetti } from "../ui.js";
import { db, save, todayStr } from "../storage.js";
import { CARDS } from "../data/cards.js";
import { QUESTS } from "../data/python-quests.js";
import * as plan from "../plan.js";

const INTERVALS = [0, 1, 2, 4, 8, 16]; // days until a card comes back, by box number

export const allCards = () => CARDS.concat(db().customCards);

function addDays(n) {
  const d = new Date(); d.setDate(d.getDate() + n);
  return todayStr(d);
}

function pickCards(n, extra) {
  const t = todayStr();
  const rec = (c) => db().cards[c.id];
  let pool = allCards().filter((c) => !rec(c) || rec(c).due <= t);
  if (extra || pool.length < n) {
    const rest = shuffle(allCards().filter((c) => !pool.includes(c)));
    pool = pool.concat(rest);
  }
  const seen = pool.filter(rec).sort((a, b) => rec(a).due.localeCompare(rec(b).due));
  const fresh = shuffle(pool.filter((c) => !rec(c)));
  return seen.concat(fresh).slice(0, n);
}

function grade(card, right) {
  const r = (db().cards[card.id] = db().cards[card.id] || { box: 0, due: todayStr() });
  r.box = right ? Math.min(5, r.box + 1) : 1;
  r.due = addDays(INTERVALS[r.box]);
  save();
}

export function mountStudy(body, win, api, opts = {}) {
  body.classList.add("flush");
  const tabs = h("div", { class: "tabs", role: "tablist" });
  const pane = h("div", { class: "pane" });
  body.append(h("div", { style: { display: "flex", flexDirection: "column", height: "100%" } }, tabs, h("div", { style: { flex: "1", minHeight: "0" } }, pane)));

  let tab = null;
  const defs = [["quiz", "🎯 Daily quiz"], ["quests", "🗺 Quests"], ["cards", "🗂 Cards"]];

  function show(t) {
    tab = t;
    tabs.replaceChildren(...defs.map(([id, label]) => h("button", { class: "tab" + (id === t ? " on" : ""), role: "tab", type: "button", onclick: () => show(id) }, label)));
    pane.replaceChildren();
    if (t === "quiz") quiz(); else if (t === "quests") quests(); else cardsTab();
  }

  /* ---------------- quiz ---------------- */
  function quiz() {
    const n = plan.quizCountToday();
    const doneToday = plan.todayPlan().quizDone;
    const due = allCards().filter((c) => !db().cards[c.id] || db().cards[c.id].due <= todayStr()).length;
    pane.append(
      h("div", { class: "quiz-card" },
        h("h3", null, "Daily quiz"),
        h("p", null, doneToday ? "✅ You already did today's quiz. Nice! You can still do an extra round." : `Today's round is ${n} cards. It only takes a few minutes.`),
        h("p", { class: "muted" }, `${due} card${due === 1 ? "" : "s"} due today · ${allCards().length} cards in total. Cards you miss come back sooner.`),
        h("div", { class: "row" },
          h("button", { class: "btn primary", type: "button", onclick: () => round(n, false) }, `▶ Start (${n} cards)`),
          h("button", { class: "btn", type: "button", onclick: () => round(5, true) }, "Extra round (5 cards)")))
    );
  }

  function round(n, extra) {
    const cards = pickCards(n, extra);
    let i = 0, right = 0;
    const counted = !extra;

    function finish() {
      pane.replaceChildren(
        h("div", { class: "quiz-card" },
          h("h3", null, "Round finished! 🎉"),
          h("p", null, `You got ${right} of ${cards.length}.`),
          h("p", { class: "muted" }, right === cards.length ? "Perfect round!" : "The ones you missed will come back soon. That's how they stick."),
          h("div", { class: "row" }, h("button", { class: "btn primary", type: "button", onclick: () => show("quiz") }, "Back")))
      );
      if (counted && !plan.todayPlan().quizDone) { plan.markQuizDone(); api.celebrate("Daily quiz done! 🎯"); }
      else plan.markActive("quiz-extra");
    }

    function next(card, ok) {
      grade(card, ok); if (ok) right++; i++;
      i >= cards.length ? finish() : ask();
    }

    function ask() {
      const c = cards[i];
      const head = h("p", { class: "muted" }, `Card ${i + 1} of ${cards.length}`);
      const code = c.code ? h("pre", { class: "code-block" }, c.code) : null;
      if (c.type === "mc") {
        const box = h("div", { class: "opts" });
        const fb = h("div", { class: "tip", hidden: true });
        shuffle(c.options).forEach((o) => {
          const b = h("button", { class: "opt", type: "button" }, o);
          b.addEventListener("click", () => {
            const ok = o === c.answer;
            box.querySelectorAll("button").forEach((x) => { x.disabled = true; if (x.textContent === c.answer) x.classList.add("right"); });
            if (!ok) b.classList.add("wrong");
            fb.hidden = false;
            fb.replaceChildren(h("b", null, ok ? "✅ Yes! " : "Not quite. "), c.why || "", h("div", { class: "row", style: { marginTop: "8px" } }, h("button", { class: "btn primary small", type: "button", onclick: () => next(c, ok) }, i + 1 >= cards.length ? "Finish" : "Next ▶")));
          });
          box.append(b);
        });
        pane.replaceChildren(h("div", { class: "quiz-card" }, head, h("h3", null, c.q), code, box, fb));
      } else {
        const ans = h("div", { class: "tip", hidden: true }, c.a);
        const row = h("div", { class: "row" });
        const show1 = h("button", { class: "btn primary", type: "button", onclick: () => {
          ans.hidden = false; show1.remove();
          row.append(h("button", { class: "btn good", type: "button", onclick: () => next(c, true) }, "I knew it ✓"), h("button", { class: "btn", type: "button", onclick: () => next(c, false) }, "Not yet"));
        } }, "Show answer");
        row.append(show1);
        pane.replaceChildren(h("div", { class: "quiz-card" }, head, h("h3", null, c.q), h("p", { class: "muted" }, "Say the answer in your head first."), ans, row));
      }
    }
    ask();
  }

  /* ---------------- quests ---------------- */
  function quests() {
    const done = db().lab.done;
    pane.append(h("div", { style: { display: "grid", gap: "10px", maxWidth: "600px" } },
      h("h3", null, "Python quests"),
      h("p", { class: "muted" }, "Each quest has 3 small challenges where you write the code yourself."),
      ...QUESTS.map((q) => {
        const n = q.challenges.filter((c) => done[c.id]).length;
        const first = q.challenges.find((c) => !done[c.id]) || q.challenges[0];
        return h("div", { class: "card" },
          h("div", { class: "row", style: { justifyContent: "space-between" } }, h("b", null, `${q.icon} ${q.title}`), h("span", { class: "muted" }, `${n}/${q.challenges.length}`)),
          h("p", { class: "muted", style: { margin: "4px 0 8px" } }, q.blurb),
          h("div", { class: "bar" }, h("i", { style: { width: (n / q.challenges.length) * 100 + "%" } })),
          h("div", { class: "row", style: { marginTop: "8px" } }, h("button", { class: "btn small", type: "button", onclick: () => api.openApp("code", { tab: "lab", challengeId: first.id }) }, n === q.challenges.length ? "Replay" : n ? "Continue ▶" : "Start ▶")));
      })));
  }

  /* ---------------- cards ---------------- */
  function cardsTab() {
    const counts = [0, 0, 0, 0, 0, 0];
    allCards().forEach((c) => { counts[(db().cards[c.id] || { box: 0 }).box]++; });
    const total = allCards().length || 1;
    const names = ["New", "Box 1", "Box 2", "Box 3", "Box 4", "Box 5"];

    const q = h("input", { type: "text", placeholder: "Question", "aria-label": "Question" });
    const a = h("input", { type: "text", placeholder: "Answer", "aria-label": "Answer" });
    const importBox = h("textarea", { rows: 6, placeholder: '{"cards":[{"type":"flip","q":"…","a":"…"}]}', "aria-label": "Quiz pack JSON" });

    const prompt = `Make me 10 quiz cards about <TOPIC> for a beginner. Reply with ONLY JSON in this format:
{"cards":[
 {"type":"mc","q":"What does this print?","code":"print(1 + 1)","options":["1","2","11","error"],"answer":"2","why":"short explanation"},
 {"type":"flip","q":"What is a list?","a":"short answer"}
]}
Rules: "answer" must be exactly one of the "options". Mix mc and flip cards.`;

    pane.append(h("div", { style: { display: "grid", gap: "14px", maxWidth: "620px" } },
      h("h3", null, "Your cards"),
      h("div", { class: "card", style: { display: "grid", gap: "6px" } },
        ...counts.map((n, i) => h("div", { class: "stat-row" }, h("span", null, names[i]), h("div", { class: "bar" }, h("i", { style: { width: (n / total) * 100 + "%" } })), h("span", null, n)))),
      h("div", { class: "card", style: { display: "grid", gap: "8px" } },
        h("b", null, "Add a flashcard"), q, a,
        h("div", null, h("button", { class: "btn small", type: "button", onclick: () => {
          if (!q.value.trim() || !a.value.trim()) return api.toast("Write both a question and an answer.");
          db().customCards.push({ id: uid("c"), type: "flip", q: q.value.trim(), a: a.value.trim() }); save(); api.toast("Card added ✨"); show("cards");
        } }, "Add card"))),
      h("div", { class: "card", style: { display: "grid", gap: "8px" } },
        h("b", null, "Import a quiz pack"),
        h("p", { class: "muted", style: { margin: 0 } }, "Ask Claude in a chat to make cards on any topic, then paste its JSON here."),
        h("div", null, h("button", { class: "btn small", type: "button", onclick: async () => api.toast((await copyText(prompt)) ? "Prompt copied. Paste it into a Claude chat." : "Couldn't copy.") }, "📋 Copy the prompt for Claude")),
        importBox,
        h("div", null, h("button", { class: "btn small primary", type: "button", onclick: () => importPack(importBox.value) }, "Import cards")))
    ));
  }

  function importPack(text) {
    let list;
    try {
      const obj = JSON.parse(text.trim().replace(/^```(?:json)?|```$/g, ""));
      list = Array.isArray(obj) ? obj : obj.cards;
      if (!Array.isArray(list)) throw new Error("no cards list");
    } catch (e) { return api.toast("That isn't valid JSON yet. Paste the whole reply."); }
    let added = 0;
    for (const c of list) {
      if (c && c.type === "mc" && c.q && Array.isArray(c.options) && c.options.length >= 2 && c.options.includes(c.answer)) {
        db().customCards.push({ id: uid("c"), type: "mc", q: String(c.q), code: c.code ? String(c.code) : "", options: c.options.map(String), answer: String(c.answer), why: c.why ? String(c.why) : "" }); added++;
      } else if (c && c.type === "flip" && c.q && c.a) {
        db().customCards.push({ id: uid("c"), type: "flip", q: String(c.q), a: String(c.a) }); added++;
      }
    }
    save();
    api.toast(added ? `Imported ${added} card${added === 1 ? "" : "s"} 🎉` : "No valid cards found in that text.");
    if (added) show("cards");
  }

  show(opts.tab || "quiz");
  return { update(o = {}) { if (o.tab) show(o.tab); } };
}
