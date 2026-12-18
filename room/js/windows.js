// Draggable retro windows.
import { h } from "./ui.js";

let zTop = 100;
const open = new Map();
const isMobile = () => window.innerWidth <= 720;

export function openWindow({ id, title, icon = "", width = 720, height = 520, mount, onClose }) {
  if (open.has(id)) { const w = open.get(id); w.focus(); return w; }

  const body = h("div", { class: "win-body" });
  const titleEl = h("span", { class: "win-title" }, `${icon} ${title}`.trim());
  const closeBtn = h("button", { class: "win-x", type: "button", "aria-label": "Close window", onclick: () => api.close() }, "✕");
  const bar = h("div", { class: "win-bar" }, titleEl, closeBtn);
  const el = h("section", { class: "win", role: "dialog", "aria-label": title, tabindex: "-1" }, bar, body);

  const w = Math.min(width, window.innerWidth - 16);
  const hgt = Math.min(height, window.innerHeight - 16);
  const n = open.size;
  el.style.width = w + "px";
  el.style.height = hgt + "px";
  el.style.left = Math.max(8, (window.innerWidth - w) / 2 + n * 26 - 40) + "px";
  el.style.top = Math.max(8, (window.innerHeight - hgt) / 2 + n * 26 - 20) + "px";
  el.style.zIndex = ++zTop;
  document.body.append(el);

  // dragging
  bar.addEventListener("pointerdown", (e) => {
    if (e.target === closeBtn || isMobile()) return;
    const sx = e.clientX, sy = e.clientY;
    const ox = el.offsetLeft, oy = el.offsetTop;
    bar.setPointerCapture(e.pointerId);
    const move = (ev) => {
      el.style.left = Math.min(window.innerWidth - 80, Math.max(-el.offsetWidth + 120, ox + ev.clientX - sx)) + "px";
      el.style.top = Math.min(window.innerHeight - 40, Math.max(0, oy + ev.clientY - sy)) + "px";
    };
    const up = () => { bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
  });
  el.addEventListener("pointerdown", () => api.focus());

  const api = {
    el, body,
    setTitle(t) { titleEl.textContent = `${icon} ${t}`.trim(); },
    focus() { el.style.zIndex = ++zTop; },
    close() {
      if (onClose) onClose();
      el.remove();
      open.delete(id);
    },
  };
  open.set(id, api);
  api.inst = mount(body, api) || {};
  el.focus({ preventScroll: true });
  return api;
}

export function closeTopWindow() {
  let top = null;
  for (const w of open.values()) if (!top || +w.el.style.zIndex > +top.el.style.zIndex) top = w;
  if (top) { top.close(); return true; }
  return false;
}
export function getWindow(id) { return open.get(id) || null; }
export function anyOpen() { return open.size > 0; }

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const tag = (document.activeElement && document.activeElement.tagName) || "";
  if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
  closeTopWindow();
});
