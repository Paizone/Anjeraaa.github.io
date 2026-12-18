// Build board: ideas -> building -> done.
import { h, uid, copyText } from "../ui.js";
import { db, save } from "../storage.js";
import * as plan from "../plan.js";

const COLS = [
  { id: "ideas", title: "💡 Ideas" },
  { id: "building", title: "🛠 Building" },
  { id: "done", title: "🏁 Done" },
];

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function mountBoard(root, api) {
  const board = db().board;
  const wrap = h("div", { class: "kanban" });
  root.append(wrap);

  function move(card, dir) {
    const i = COLS.findIndex((c) => c.id === card.col);
    const j = Math.max(0, Math.min(COLS.length - 1, i + dir));
    if (j === i) return;
    card.col = COLS[j].id;
    save();
    if (card.col === "done") { plan.markActive("build-done"); api.celebrate(`Built: ${card.title} 🏁`); }
    render();
  }

  function cardEl(card) {
    const i = COLS.findIndex((c) => c.id === card.col);
    return h("div", { class: "kcard" },
      h("b", null, card.title),
      card.note ? h("p", null, card.note) : null,
      h("div", { class: "acts" },
        i > 0 ? h("button", { class: "btn small", type: "button", "aria-label": "Move left", onclick: () => move(card, -1) }, "◀") : null,
        i < COLS.length - 1 ? h("button", { class: "btn small", type: "button", "aria-label": "Move right", onclick: () => move(card, 1) }, "▶") : null,
        h("button", { class: "btn small", type: "button", onclick: () => {
          const t = prompt("Title", card.title); if (t === null) return;
          const n = prompt("Notes", card.note || ""); card.title = t.trim() || card.title; card.note = n === null ? card.note : n; save(); render();
        } }, "✎"),
        card.col === "done" ? h("button", { class: "btn small", type: "button", onclick: async () => {
          const html = `<article class="card">\n  <h3>${esc(card.title)}</h3>\n  <p>${esc(card.note || "")}</p>\n  <p><a href="https://github.com/yourusername/REPO" target="_blank" rel="noopener">Code</a></p>\n</article>`;
          api.toast((await copyText(html)) ? "Copied! Paste it into the Projects section of your portfolio." : "Couldn't copy.");
        } }, "📋 Portfolio card") : null,
        h("button", { class: "btn small", type: "button", "aria-label": "Delete", onclick: () => { if (confirm(`Delete "${card.title}"?`)) { board.cards = board.cards.filter((c) => c !== card); save(); render(); } } }, "✕"))
    );
  }

  function render() {
    wrap.replaceChildren(
      ...COLS.map((col) => {
        const cards = board.cards.filter((c) => c.col === col.id);
        const input = h("input", { type: "text", placeholder: "New card…", "aria-label": `New card in ${col.title}` });
        const add = () => {
          const t = input.value.trim(); if (!t) return;
          board.cards.push({ id: uid("b"), col: col.id, title: t, note: "" }); save(); render();
        };
        input.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
        return h("div", { class: "col" }, h("h4", null, col.title, h("span", { class: "muted" }, cards.length)),
          ...cards.map(cardEl),
          h("div", { class: "row" }, input, h("button", { class: "btn small", type: "button", onclick: add }, "+")));
      })
    );
  }
  render();
}
