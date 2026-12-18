// Runs your Python in the background (a "Web Worker") using Pyodide.
// Because it is in the background, an endless loop can't freeze the page:
// if your code runs too long, the page simply stops this worker.

let pyodide = null;
let loading = null;

function ensure(base) {
  if (pyodide) return Promise.resolve(pyodide);
  if (!loading) {
    loading = (async () => {
      const mod = await import(base + "pyodide.mjs");
      pyodide = await mod.loadPyodide({ indexURL: base });
      return pyodide;
    })();
    loading.catch(() => { loading = null; });
  }
  return loading;
}

self.onmessage = async (e) => {
  const m = e.data;
  if (m.type !== "run") return;
  const { id, code, check, base } = m;

  try {
    self.postMessage({ type: "status", id, text: "loading" });
    await ensure(base);
  } catch (err) {
    self.postMessage({ type: "result", id, ok: false, loadError: true, error: String((err && err.message) || err), stdout: "" });
    return;
  }
  self.postMessage({ type: "status", id, text: "running" });

  const out = [];
  pyodide.setStdout({ batched: (s) => out.push(s) });
  pyodide.setStderr({ batched: (s) => out.push(s) });
  try { pyodide.setStdin({ stdin: () => undefined }); } catch (err) { /* older versions */ }

  const g = pyodide.globals.get("dict")();
  g.set("__name__", "__main__");
  const result = { type: "result", id, ok: true, stdout: "", error: null, passed: null, message: "" };

  try {
    await pyodide.runPythonAsync(code, { globals: g });
  } catch (err) {
    result.ok = false;
    result.error = String((err && err.message) || err);
  }
  result.stdout = out.join("\n");

  if (result.ok && check) {
    g.set("__output__", result.stdout + (out.length ? "\n" : ""));
    g.set("__source__", code);
    try {
      await pyodide.runPythonAsync(check, { globals: g });
      result.passed = true;
    } catch (err) {
      result.passed = false;
      result.message = String((err && err.message) || err);
    }
  }
  g.destroy();
  self.postMessage(result);
};
