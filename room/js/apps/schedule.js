// Wall calendar: a weekly plan with study blocks.
import { h, uid } from "../ui.js";
import { db, save, todayStr } from "../storage.js";
import * as plan from "../plan.js";

const TYPES = { learn: "📖 Learn", build: "🛠 Build", rest: "🌿 Rest" };
const NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function mondayOf(date) {
  const d = new Date(date);
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(12, 0, 0, 0);
  return d;
}

export function mountSchedule(body, win, api) {
  let monday = mondayOf(new Date());
  const wrap = h("div", { style: { display: "grid", gap: "10px", minWidth: "0" } });
  body.append(wrap);

  function render() {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; });
    const label = `${days[0].toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${days[6].toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
    const todayKey = todayStr();

    const head = h("div", { class: "row", style: { justifyContent: "space-between" } },
      h("h3", { style: { margin: 0 } }, "Weekly plan"),
      h("div", { class: "row" },
        h("button", { class: "btn small", type: "button", "aria-label": "Previous week", onclick: () => { monday.setDate(monday.getDate() - 7); render(); } }, "◀"),
        h("b", null, label),
        h("button", { class: "btn small", type: "button", "aria-label": "Next week", onclick: () => { monday.setDate(monday.getDate() + 7); render(); } }, "▶"),
        h("button", { class: "btn small", type: "button", onclick: () => { monday = mondayOf(new Date()); render(); } }, "This week")));

    const cols = days.map((d, i) => {
      const key = todayStr(d);
      const list = (db().schedule[key] = db().schedule[key] || []);
      const input = h("input", { type: "text", placeholder: "Add…", "aria-label": `Add item on ${NAMES[i]}`, style: { width: "100%" } });
      const type = h("select", { "aria-label": "Type" }, ...Object.entries(TYPES).map(([v, t]) => h("option", { value: v }, t)));
      const add = () => {
        const t = input.value.trim(); if (!t) return;
        list.push({ id: uid("s"), text: t, type: type.value, done: false }); save(); render();
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
      return h("div", { class: "day" + (key === todayKey ? " today-col" : "") },
        h("h4", null, NAMES[i], h("small", null, d.toLocaleDateString(undefined, { month: "short", day: "numeric" }))),
        ...list.map((it) =>
          h("div", { class: `item t-${it.type}` + (it.done ? " done" : "") },
            h("input", { type: "checkbox", checked: it.done, "aria-label": `Done: ${it.text}`, onchange: (e) => {
              it.done = e.target.checked; save();
              if (it.done) { plan.markActive("schedule"); api.toast("Ticked off ✔"); }
              render();
            } }),
            h("span", { class: "txt" }, it.text),
            h("button", { class: "del", type: "button", "aria-label": "Delete", onclick: () => { db().schedule[key] = list.filter((x) => x !== it); save(); render(); } }, "✕"))),
        h("div", { style: { display: "grid", gap: "4px", marginTop: "auto" } }, input, type, h("button", { class: "btn small", type: "button", onclick: add }, "+ Add")));
    });

    wrap.replaceChildren(head, h("div", { style: { overflow: "auto" } }, h("div", { class: "week" }, ...cols)),
      h("p", { class: "muted" }, "Tip: plan small. Two or three things a day is plenty, and a 🌿 rest block is part of the plan."));
  }
  render();
}
