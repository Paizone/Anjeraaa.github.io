// The computer window: Python Lab + Build board in two tabs.
import { h } from "../ui.js";
import { mountLab } from "./python-lab.js";
import { mountBoard } from "./build-board.js";

export function mountCode(body, win, api, opts = {}) {
  body.classList.add("flush");
  const tabs = h("div", { class: "tabs", role: "tablist" });
  const pane = h("div", { style: { flex: "1", minHeight: "0", overflow: "hidden" } });
  body.append(h("div", { style: { display: "flex", flexDirection: "column", height: "100%" } }, tabs, pane));

  let tab = null, lab = null;
  const defs = [["lab", "🐍 Python Lab"], ["build", "🛠 Build board"]];
  function show(t, o = {}) {
    tab = t;
    pane.replaceChildren();
    const holder = h("div", { style: { height: "100%", overflow: "auto" } });
    pane.append(holder);
    if (t === "lab") lab = mountLab(holder, api, o); else { lab = null; mountBoard(holder, api); }
    tabs.replaceChildren(...defs.map(([id, label]) => h("button", { class: "tab" + (id === tab ? " on" : ""), role: "tab", type: "button", onclick: () => show(id) }, label)));
  }
  show(opts.tab || "lab", opts);
  return {
    update(o = {}) {
      if (o.tab && o.tab !== tab) show(o.tab, o);
      else if (o.challengeId && lab) lab.open(o.challengeId);
    },
  };
}
