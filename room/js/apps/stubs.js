// Doors for later (Phase 3 and 4). Each one explains what is coming.
import { h } from "../ui.js";
import { db } from "../storage.js";
import { QUESTS, ALL_CHALLENGES } from "../data/python-quests.js";

function soon(body, title, emoji, phase, lines) {
  body.append(h("div", { style: { maxWidth: "460px", margin: "0 auto", display: "grid", gap: "10px", textAlign: "center" } },
    h("div", { style: { fontSize: "54px" } }, emoji), h("h3", null, title),
    h("span", { class: "chip", style: { justifySelf: "center" } }, `Coming in ${phase}`),
    h("ul", { style: { textAlign: "left", lineHeight: 1.7 } }, ...lines.map((l) => h("li", null, l)))));
}

export const mountPinboard = (b) => soon(b, "Inspiration board", "📌", "Phase 3", ["A Pinterest-style wall of pins: images, links and snippets", "One board per topic (design, Python, ideas…)", "Drag pins around and tag them"]);
export const mountDrawer = (b) => soon(b, "Filing drawer", "🗄️", "Phase 3", ["An archive of notes and resources sorted by tabbed categories", "Notion-style pages with blocks, and table / board / calendar views", "Your daily plan and review templates, filed by date"]);
export const mountRadio = (b) => soon(b, "Radio", "📻", "Phase 4", ["Lofi and ambient sounds while you study", "Rain, cafe and keyboard sounds with a volume knob"]);

// The telescope already works as a preview: every challenge you pass lights one star.
export function mountTelescope(body) {
  const done = db().lab.done;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const W = 520, H = 300;
  const stars = ALL_CHALLENGES.map((c, i) => ({ c, x: 30 + (i % 6) * 80 + rnd() * 34, y: 30 + Math.floor(i / 6) * 90 + rnd() * 40 }));
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Your skill stars"><rect width="${W}" height="${H}" rx="10" fill="#0e0a24"/>`;
  QUESTS.forEach((q) => {
    const pts = stars.filter((s) => s.c.questId === q.id);
    for (let i = 1; i < pts.length; i++) {
      const lit = done[pts[i].c.id] && done[pts[i - 1].c.id];
      svg += `<line x1="${pts[i - 1].x}" y1="${pts[i - 1].y}" x2="${pts[i].x}" y2="${pts[i].y}" stroke="${lit ? "#ffd27a" : "#3a2f66"}" stroke-width="1.5"/>`;
    }
  });
  stars.forEach((s) => {
    const on = !!done[s.c.id];
    svg += `<circle cx="${s.x}" cy="${s.y}" r="${on ? 6 : 3}" fill="${on ? "#ffd27a" : "#5b4d94"}"/>${on ? `<circle cx="${s.x}" cy="${s.y}" r="11" fill="none" stroke="#ffd27a" opacity=".35"/>` : ""}<title>${s.c.title}</title>`;
  });
  svg += "</svg>";
  const n = Object.keys(done).length;
  body.append(h("div", { style: { display: "grid", gap: "10px" } },
    h("h3", null, "🔭 Skill stars"),
    h("div", { html: svg }),
    h("p", null, `${n} of ${ALL_CHALLENGES.length} stars lit. Every Python challenge you pass lights one up.`),
    h("p", { class: "muted" }, "Phase 4 will turn this into a full constellation map for everything you learn.")));
}
