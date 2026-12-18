// Talks to py-worker.js. runPython() gives back a promise with the result.
import { PYODIDE_BASE } from "./config.js";

const RUN_LIMIT = 8000;      // ms your code may run (after Python is loaded)
const LOAD_LIMIT = 120000;   // ms allowed for the first-time download

let worker = null;
let seq = 0;
const pending = new Map();

function failAll(result) {
  pending.forEach((p) => { clearTimeout(p.timer); p.resolve(result); });
  pending.clear();
}

function spawn() {
  worker = new Worker(new URL("./py-worker.js", import.meta.url), { type: "module" });
  worker.onmessage = (e) => {
    const m = e.data;
    const p = pending.get(m.id);
    if (!p) return;
    if (m.type === "status") {
      if (m.text === "loading" && p.onStatus) p.onStatus("loading");
      if (m.text === "running") {
        clearTimeout(p.timer);
        if (p.onStatus) p.onStatus("running");
        p.timer = setTimeout(() => kill(m.id, { ok: false, timeout: true, stdout: "", error: "timeout" }), RUN_LIMIT);
      }
      return;
    }
    clearTimeout(p.timer);
    pending.delete(m.id);
    p.resolve(m);
  };
  worker.onerror = (e) => {
    worker = null;
    failAll({ ok: false, loadError: true, stdout: "", error: e.message || "The Python helper crashed." });
  };
}

function kill(id, result) {
  const p = pending.get(id);
  if (!p) return;
  pending.delete(id);
  p.resolve(result);
  // stop the worker (it might be stuck in an endless loop); a new one starts next time
  if (worker) { worker.terminate(); worker = null; }
}

export function runPython({ code, check = null, onStatus = null }) {
  return new Promise((resolve) => {
    if (!worker) spawn();
    const id = ++seq;
    const entry = { resolve, onStatus, timer: null };
    entry.timer = setTimeout(() => kill(id, { ok: false, loadError: true, stdout: "", error: "Python took too long to load." }), LOAD_LIMIT);
    pending.set(id, entry);
    worker.postMessage({ type: "run", id, code, check, base: PYODIDE_BASE });
  });
}
