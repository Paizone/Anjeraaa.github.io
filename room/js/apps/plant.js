// Plant: your streak. It grows with every active day and never shrinks or dies.
import { h } from "../ui.js";
import { db, todayStr } from "../storage.js";
import * as plan from "../plan.js";
import { plantArt } from "../scene.js";

export function mountPlant(body, win, api) {
  const wrap = h("div", { style: { display: "grid", gap: "12px", maxWidth: "460px", margin: "0 auto" } });
  body.append(wrap);

  function render() {
    const s = plan.stats();
    const stage = plan.plantStage(s.activeDays);
    const thresholds = [1, 3, 7, 14, 30];
    const nextAt = thresholds.find((t) => t > s.activeDays);
    const days = db().days;
    const dots = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = todayStr(d), r = days[k] || {};
      dots.push(h("i", { class: (r.active ? "a" : r.rest ? "r" : "") + (i === 0 ? " t" : ""), title: k + (r.active ? " (active)" : r.rest ? " (rest)" : "") }));
    }
    const svg = `<svg viewBox="-110 -170 220 190" width="100%" style="max-height:230px"><ellipse cx="0" cy="8" rx="55" ry="10" fill="rgba(0,0,0,.18)"/><path d="M-34,-30 L34,-30 L26,8 L-26,8 Z" fill="#d98350" stroke="#1a1030" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="0" cy="-30" rx="34" ry="8" fill="#4b2f20" stroke="#1a1030" stroke-width="1.6"/><g transform="translate(0 -30) scale(1.5)">${plantArt(stage)}</g></svg>`;
    const art = h("div", { html: svg, style: { textAlign: "center" } });
    wrap.replaceChildren(
      h("h3", { style: { textAlign: "center" } }, `${plan.STAGES[stage]} 🌱`), art,
      h("p", { style: { textAlign: "center", margin: 0 } }, nextAt ? `Next growth in ${nextAt - s.activeDays} more active day${nextAt - s.activeDays === 1 ? "" : "s"}.` : "Fully grown! Keep it blooming 🌸"),
      h("div", { class: "card", style: { display: "grid", gap: "4px" } },
        h("div", null, `🔥 Current streak: `, h("b", null, `${s.streak} day${s.streak === 1 ? "" : "s"}`)),
        h("div", null, `🏅 Longest streak: `, h("b", null, `${s.longest}`)),
        h("div", null, `🌿 Active days: `, h("b", null, `${s.activeDays}`), `   💤 Rest days: `, h("b", null, `${s.restDays}`))),
      h("div", null, h("div", { class: "muted", style: { marginBottom: "6px" } }, "Last 28 days (green = active, blue = rest)"), h("div", { class: "dots" }, ...dots)),
      h("div", { class: "row", style: { justifyContent: "center" } },
        h("button", { class: "btn", type: "button", onclick: () => { const on = plan.toggleRest(); api.toast(on ? "Rest day on. Your streak is safe 🌿" : "Rest day off."); render(); } }, days[todayStr()] && days[todayStr()].rest ? "Undo rest day" : "🌿 Today is a rest day")),
      h("p", { class: "muted", style: { textAlign: "center" } }, "Resting counts. Your plant never shrinks, and it never dies if you skip a day."));
  }
  render();
  plan.onChange(() => { if (body.isConnected) render(); });
}
