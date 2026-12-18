// Notebook: simple notes with a few templates.
import { h, uid, debounce } from "../ui.js";
import { db, save, todayStr } from "../storage.js";
import * as plan from "../plan.js";

const TEMPLATES = {
  blank: { title: "New note", body: "" },
  daily: { title: "Daily plan", body: "Energy today: \n\nTop 3 things:\n[ ] \n[ ] \n[ ] \n\nOne thing I learned:\n\nOne thing I'm proud of:\n" },
  weekly: { title: "Weekly review", body: "What felt good this week?\n\nWhat drained me?\n\nWhat did I build or finish?\n\nOne small change for next week:\n" },
  project: { title: "Project page", body: "Idea:\n\nWhat it should do:\n\nSteps:\n[ ] \n[ ] \n[ ] \n\nStuck on:\n\nWhat I learned:\n" },
};

export function mountNotes(body, win, api) {
  body.classList.add("flush");
  const notes = db().notes;
  let current = notes[0] ? notes[0].id : null;
  let filter = "";

  const list = h("div", { class: "notes-list" });
  const editor = h("div", { class: "notes-ed" });
  body.append(h("div", { class: "notes", style: { height: "100%" } }, list, editor));

  const touch = debounce(() => { save(); }, 400);

  function newNote(kind) {
    const t = TEMPLATES[kind];
    const n = { id: uid("n"), title: kind === "daily" ? `Daily plan ${todayStr()}` : t.title, body: t.body, updated: Date.now() };
    notes.unshift(n); current = n.id; save(); render();
  }

  function render() {
    const tpl = h("select", { "aria-label": "Template" }, ...Object.entries({ blank: "Blank", daily: "Daily plan", weekly: "Weekly review", project: "Project page" }).map(([v, t]) => h("option", { value: v }, t)));
    const search = h("input", { type: "search", placeholder: "Search…", value: filter, "aria-label": "Search notes" });
    search.addEventListener("input", () => { filter = search.value; renderList(); });
    list.replaceChildren(
      h("div", { class: "row" }, tpl, h("button", { class: "btn small primary", type: "button", onclick: () => newNote(tpl.value) }, "+ New")),
      search, h("div", { id: "nlist", style: { display: "grid", gap: "6px" } }));
    renderList(); renderEditor();
  }

  function renderList() {
    const box = list.querySelector("#nlist");
    const f = filter.toLowerCase();
    const shown = notes.filter((n) => !f || n.title.toLowerCase().includes(f) || n.body.toLowerCase().includes(f));
    box.replaceChildren(...(shown.length ? shown.map((n) =>
      h("button", { class: "n" + (n.id === current ? " on" : ""), type: "button", onclick: () => { current = n.id; renderList(); renderEditor(); } },
        n.title || "Untitled", h("small", null, new Date(n.updated).toLocaleDateString()))) : [h("p", { class: "muted" }, notes.length ? "No matches." : "No notes yet. Make your first one!")]));
  }

  function renderEditor() {
    const n = notes.find((x) => x.id === current);
    if (!n) return editor.replaceChildren(h("p", { class: "muted" }, "Pick a note on the left, or press + New."));
    const title = h("input", { type: "text", value: n.title, "aria-label": "Title", style: { width: "100%", fontWeight: "700" } });
    const text = h("textarea", { "aria-label": "Note", spellcheck: true });
    text.value = n.body;
    const changed = () => { n.title = title.value; n.body = text.value; n.updated = Date.now(); touch(); };
    title.addEventListener("input", changed);
    text.addEventListener("input", changed);
    text.addEventListener("blur", () => { renderList(); plan.markActive("note"); });
    editor.replaceChildren(title, text, h("div", { class: "row", style: { justifyContent: "space-between" } },
      h("span", { class: "muted" }, "Saved automatically in this browser."),
      h("button", { class: "btn small", type: "button", onclick: () => {
        if (!confirm(`Delete "${n.title}"?`)) return;
        const i = notes.indexOf(n); notes.splice(i, 1); current = notes[0] ? notes[0].id : null; save(); render();
      } }, "🗑 Delete")));
  }
  render();
}
