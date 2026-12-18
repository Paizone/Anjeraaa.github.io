// Settings: backup, passcode, sounds.
import { h, download, sha256 } from "../ui.js";
import { db, save, exportText, importText, resetAll, todayStr, isMemoryOnly } from "../storage.js";

export function mountSettings(body, win, api) {
  const s = db().settings;
  const wrap = h("div", { style: { display: "grid", gap: "14px", maxWidth: "560px" } });
  body.append(wrap);

  function render() {
    const file = h("input", { type: "file", accept: "application/json,.json", hidden: true });
    file.addEventListener("change", async () => {
      const f = file.files[0]; if (!f) return;
      try {
        if (!confirm("Replace everything in this browser with the backup?")) return;
        importText(await f.text()); api.toast("Backup restored ✅"); setTimeout(() => location.reload(), 700);
      } catch (e) { api.toast("That file couldn't be read: " + e.message); }
    });
    const pass = h("input", { type: "password", placeholder: "New passcode", "aria-label": "New passcode", autocomplete: "off" });

    wrap.replaceChildren(
      h("h3", null, "Settings"),
      isMemoryOnly() ? h("div", { class: "tip" }, "⚠ This browser isn't letting the Room save (private window?). Your data will be lost when you close the tab. Use Export often.") : null,
      h("div", { class: "card", style: { display: "grid", gap: "8px" } },
        h("b", null, "💾 Backup"),
        h("p", { class: "muted", style: { margin: 0 } }, "Your data only lives in this browser. Export a backup file now and then (or before clearing browser data)."),
        h("div", { class: "row" },
          h("button", { class: "btn", type: "button", onclick: () => { download(`the-room-backup-${todayStr()}.json`, exportText()); api.toast("Backup downloaded"); } }, "⬇ Export"),
          h("button", { class: "btn", type: "button", onclick: () => file.click() }, "⬆ Import"), file)),
      h("div", { class: "card", style: { display: "grid", gap: "8px" } },
        h("b", null, "🔒 Passcode screen"),
        h("p", { class: "muted", style: { margin: 0 } }, "This hides the room behind a passcode on this device. It is a friendly lock, not real security: anyone who knows how to look inside the browser can get past it. Never keep secrets here."),
        s.passHash
          ? h("div", null, h("button", { class: "btn", type: "button", onclick: () => { s.passHash = null; save(); api.toast("Passcode removed"); render(); } }, "Remove passcode"))
          : h("div", { class: "row" }, pass, h("button", { class: "btn", type: "button", onclick: async () => {
              if (pass.value.length < 4) return api.toast("Use at least 4 characters.");
              s.passHash = await sha256(pass.value); save(); api.toast("Passcode set 🔒"); render();
            } }, "Set"))),
      h("div", { class: "card" },
        h("label", { class: "row" }, h("input", { type: "checkbox", checked: s.sound, onchange: (e) => { s.sound = e.target.checked; save(); } }), "🔔 Play a soft beep when a focus session ends")),
      h("div", { class: "card", style: { display: "grid", gap: "8px" } },
        h("b", null, "🗑 Start over"),
        h("div", null, h("button", { class: "btn", type: "button", onclick: () => {
          if (confirm("Delete ALL your Room data in this browser? This cannot be undone.") && confirm("Really delete everything?")) { resetAll(); location.reload(); }
        } }, "Delete everything")))
    );
  }
  render();
}
