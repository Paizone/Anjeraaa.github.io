// Python Lab: learn a tiny idea, then WRITE the code yourself.
import { h, debounce, confetti } from "../ui.js";
import { db, save } from "../storage.js";
import { QUESTS, ALL_CHALLENGES } from "../data/python-quests.js";
import { runPython } from "../python.js";
import * as plan from "../plan.js";

const TIPS = {
  SyntaxError: "Python couldn't read a line. Look for a missing quote, bracket or colon (:).",
  IndentationError: "The spaces at the start of a line are off. Lines inside an if, for or def must be pushed right by 4 spaces.",
  TabError: "Tabs and spaces are mixed. Use 4 spaces for each level.",
  NameError: "Python doesn't know that name. Check the spelling, or make sure you created it before using it.",
  TypeError: "Two things don't fit together (like text + a number), or a function got the wrong number of inputs.",
  ZeroDivisionError: "You divided by zero. Python can't do that.",
  IndexError: "You asked for a list position that doesn't exist.",
  KeyError: "That key isn't in the dictionary.",
  AttributeError: "That thing doesn't have that tool. Check the spelling after the dot.",
  ValueError: "The value is the right type but not an OK value for this.",
  EOFError: "input() doesn't work in the Lab. Use a variable instead.",
};

function explain(raw) {
  const lines = String(raw).trim().split("\n");
  const last = lines[lines.length - 1] || "";
  const nums = [...String(raw).matchAll(/File "<exec>", line (\d+)/g)].map((m) => m[1]);
  const kind = last.split(":")[0].trim();
  return { last, line: nums.length ? nums[nums.length - 1] : null, tip: TIPS[kind] || "" };
}

export function mountLab(root, api, opts = {}) {
  const lab = db().lab;
  let cur =
    ALL_CHALLENGES.find((c) => c.id === opts.challengeId) ||
    ALL_CHALLENGES.find((c) => c.id === lab.current) ||
    plan.nextChallenge() ||
    ALL_CHALLENGES[0];

  const side = h("nav", { class: "lab-side", "aria-label": "Challenges" });
  const main = h("div", { class: "lab-main" });
  root.append(h("div", { class: "lab" }, side, main));

  function renderSide() {
    side.replaceChildren();
    for (const q of QUESTS) {
      const doneN = q.challenges.filter((c) => lab.done[c.id]).length;
      side.append(h("h4", null, `${q.icon} ${q.title} `, h("span", { class: "muted" }, `${doneN}/${q.challenges.length}`)));
      for (const c of q.challenges) {
        side.append(
          h("button", { class: "ch" + (c.id === cur.id ? " on" : ""), type: "button", onclick: () => open(c.id) },
            h("span", { class: "tick" }, lab.done[c.id] ? "✅" : "▫️"), c.title)
        );
      }
    }
  }

  function open(id) {
    cur = ALL_CHALLENGES.find((c) => c.id === id) || cur;
    lab.current = cur.id;
    save();
    renderSide();
    renderMain();
    main.scrollTop = 0;
  }

  function renderMain() {
    const c = cur;
    const hintsShown = lab.hints[c.id] || 0;
    let failedChecks = 0;

    const exampleBox = h("pre", { class: "code-block" }, c.example);
    const hideBtn = h("button", { class: "btn small", type: "button", onclick: () => {
      const on = exampleBox.classList.toggle("hidden-ex");
      hideBtn.textContent = on ? "👁 Show it again" : "🙈 Hide it (type from memory)";
    } }, "🙈 Hide it (type from memory)");
    const output = h("pre", { class: "out", "aria-live": "polite" }, "Press ▶ Run to see what your code does.");
    const hintBox = h("div", { class: "tip", hidden: true });
    const solutionBox = h("div", { hidden: true });

    const editor = h("textarea", { class: "editor", spellcheck: false, autocapitalize: "off", autocomplete: "off", "aria-label": "Python code editor", rows: 9 });
    editor.value = lab.drafts[c.id] != null ? lab.drafts[c.id] : c.starter;
    const saveDraft = debounce(() => { lab.drafts[c.id] = editor.value; save(); }, 400);
    editor.addEventListener("input", saveDraft);
    editor.addEventListener("keydown", (e) => {
      const { selectionStart: s, selectionEnd: en, value: v } = editor;
      if (e.key === "Tab") {
        e.preventDefault();
        editor.setRangeText("    ", s, en, "end");
        saveDraft();
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); doCheck();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const lineStart = v.lastIndexOf("\n", s - 1) + 1;
        const line = v.slice(lineStart, s);
        let indent = (line.match(/^ */) || [""])[0];
        if (line.trimEnd().endsWith(":")) indent += "    ";
        editor.setRangeText("\n" + indent, s, en, "end");
        saveDraft();
      }
    });

    function show(parts) { output.replaceChildren(...parts); }
    const span = (cls, text) => h("span", { class: cls }, text);

    function showResult(r, checking) {
      const parts = [];
      if (r.loadError) {
        parts.push(span("err", "Couldn't load Python. Are you online? The first run needs to download it (about 10 MB). Try again in a moment.\n"));
        if (r.error) parts.push(span("info", "(" + String(r.error).slice(0, 160) + ")"));
        return show(parts);
      }
      if (r.timeout) {
        return show([span("err", "⏱ Your code ran for too long, so I stopped it.\n"), span("info", "Maybe an endless loop? Check that something inside your while loop changes, so it can finish.")]);
      }
      if (r.stdout) parts.push(document.createTextNode(r.stdout + "\n"));
      else if (r.ok) parts.push(span("info", "(your code didn't print anything)\n"));
      if (!r.ok) {
        const e = explain(r.error);
        parts.push(span("err", `\n⚠ ${e.last}${e.line ? `  (line ${e.line})` : ""}\n`));
        if (e.tip) parts.push(span("info", e.tip));
        failedChecks++;
      } else if (checking) {
        if (r.passed) parts.push(span("ok", "\n✅ Passed! You wrote that yourself."));
        else {
          const msg = String(r.message).trim().split("\n").pop().replace(/^AssertionError:\s*/, "");
          parts.push(span("err", `\n❌ Not yet: ${msg}`));
          failedChecks++;
        }
      }
      show(parts);
    }

    const status = (s) => { if (s === "loading") show([span("info", "Waking up Python… the first time takes a few seconds ☕")]); if (s === "running") show([span("info", "Running…")]); };
    const buttons = [];
    const busy = (b) => buttons.forEach((x) => (x.disabled = b));

    async function doRun() {
      busy(true); show([span("info", "Starting…")]);
      const r = await runPython({ code: editor.value, onStatus: status });
      showResult(r, false); busy(false);
    }
    async function doCheck() {
      busy(true); show([span("info", "Checking…")]);
      const r = await runPython({ code: editor.value, check: c.check, onStatus: status });
      showResult(r, true); busy(false);
      if (r.ok && r.passed) complete();
    }
    async function runExample() {
      show([span("info", "Running the example…")]);
      const r = await runPython({ code: c.example, onStatus: status });
      showResult(r, false);
    }

    function complete() {
      const first = !lab.done[c.id];
      if (first) {
        lab.done[c.id] = true;
        save();
        plan.markLearnDone();
        api.celebrate(`Challenge done: ${c.title}! ⭐`);
        renderSide();
      }
      const next = ALL_CHALLENGES.find((x) => !lab.done[x.id]);
      const row = h("div", { class: "row", style: { marginTop: "6px" } },
        next ? h("button", { class: "btn good", type: "button", onclick: () => open(next.id) }, `Next: ${next.title} ▶`) : h("span", null, "🏆 You finished every challenge! Add your own in js/data/python-quests.js"));
      output.append(h("div", null, row));
    }

    function showHint() {
      const n = Math.min(3, (lab.hints[c.id] || 0) + 1);
      lab.hints[c.id] = n; save();
      renderHints();
    }
    function renderHints() {
      const n = lab.hints[c.id] || 0;
      hintBox.hidden = n === 0;
      hintBox.replaceChildren(...c.hints.slice(0, n).map((t, i) => h("div", null, `💡 Hint ${i + 1}: ${t}`)));
      hintBtn.textContent = n >= 3 ? "💡 No more hints" : `💡 Hint (${n}/3)`;
      hintBtn.disabled = n >= 3;
    }
    function peek() {
      const n = lab.hints[c.id] || 0;
      if (n < 2 && failedChecks < 1 && !confirm("Try one more hint first? Writing it yourself is what makes it stick.\n\nShow the solution anyway?")) return;
      solutionBox.hidden = false;
      solutionBox.replaceChildren(
        h("p", { class: "muted" }, "Solution. Read it, close it, then type it again from memory:"),
        h("pre", { class: "code-block" }, c.solution),
        h("button", { class: "btn small", type: "button", onclick: () => (solutionBox.hidden = true) }, "Hide solution")
      );
    }
    function reset() {
      if (editor.value !== c.starter && !confirm("Go back to the starting code? Your current code will be lost.")) return;
      editor.value = c.starter; lab.drafts[c.id] = c.starter; save();
    }

    const runBtn = h("button", { class: "btn", type: "button", onclick: doRun }, "▶ Run");
    const checkBtn = h("button", { class: "btn primary", type: "button", onclick: doCheck }, "✔ Check my answer");
    const hintBtn = h("button", { class: "btn", type: "button", onclick: showHint }, "💡 Hint");
    const solBtn = h("button", { class: "btn", type: "button", onclick: peek }, "👀 Solution");
    const resetBtn = h("button", { class: "btn", type: "button", onclick: reset }, "↺ Reset");
    buttons.push(runBtn, checkBtn);

    main.replaceChildren(
      h("h3", null, c.title, h("span", { class: "kind " + c.kind }, c.kind === "fix" ? "fix the bug" : c.kind === "build" ? "blank-page build" : "write it"), lab.done[c.id] ? " ✅" : ""),
      h("div", { class: "learn" },
        h("p", null, "📖 ", c.learn),
        exampleBox,
        h("div", { class: "row", style: { marginTop: "8px" } },
          h("button", { class: "btn small", type: "button", onclick: runExample }, "▶ Run example"), hideBtn)),
      h("div", { class: "goal" }, "🎯 ", h("b", null, "Your goal: "), c.goal),
      editor,
      h("div", { class: "row" }, runBtn, checkBtn, hintBtn, solBtn, resetBtn),
      hintBox, output, solutionBox,
      h("p", { class: "muted" }, "Tip: Tab adds 4 spaces. Ctrl+Enter checks your answer.")
    );
    renderHints();
  }

  renderSide();
  renderMain();
  return { update() {}, open };
}
