// Pixel-dissolve effect: blocks of the image near the cursor break apart,
// drift away and fade, then slowly fly back and reassemble.
(function () {
  var photo = document.getElementById("photo");
  if (!photo) return;
  var inner = photo.querySelector(".photo-inner");
  var img = inner.querySelector("img");

  // Respect "reduce motion" settings: keep the plain image.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ---- Settings you can tweak ---- */
  var CELL = 8;              // size of each pixel block (CSS px). Bigger = chunkier
  var RADIUS = 90;           // size of the dissolve area around the cursor (CSS px)
  var DISSOLVE_SPEED = 0.22; // how fast blocks break apart (per frame)
  var RECOVER_SPEED = 0.012; // how slowly they come back (smaller = slower)
  var DRIFT = 28;            // how far blocks fly away (CSS px)

  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  var base = document.createElement("canvas"); // the full, untouched picture
  var bctx = base.getContext("2d");

  var W, H, dpr, cell, cols, rows;
  var d, th, vx, vy, solid;   // per-block data
  var mouse = null;
  var running = false;

  function build() {
    W = inner.clientWidth;
    H = inner.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = base.width = Math.round(W * dpr);
    canvas.height = base.height = Math.round(H * dpr);

    // Place the picture exactly like the CSS does (--photo-scale / --photo-x)
    var cs = getComputedStyle(photo);
    var scale = parseFloat(cs.getPropertyValue("--photo-scale")) || 1;
    var xPct = parseFloat(cs.getPropertyValue("--photo-x")) || 0;
    var iw = scale * W;
    var ih = iw * (img.naturalHeight / img.naturalWidth);
    bctx.clearRect(0, 0, base.width, base.height);
    bctx.drawImage(img, (xPct / 100) * W * dpr, (H - ih) * dpr, iw * dpr, ih * dpr);

    cell = Math.max(2, Math.round(CELL * dpr));
    cols = Math.ceil(canvas.width / cell);
    rows = Math.ceil(canvas.height / cell);
    var n = cols * rows;
    d = new Float32Array(n);
    th = new Float32Array(n);
    vx = new Float32Array(n);
    vy = new Float32Array(n);
    solid = new Uint8Array(n);

    var pixels = null;
    try {
      pixels = bctx.getImageData(0, 0, base.width, base.height).data;
    } catch (e) { /* opened as a local file: treat every block as solid */ }

    for (var i = 0; i < n; i++) {
      th[i] = Math.random();
      vx[i] = (Math.random() - 0.5) * 1.8;
      vy[i] = -(0.2 + Math.random() * 1.0); // mostly upward
      solid[i] = 1;
    }
    if (pixels) {
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var found = 0;
          // sample a few points inside the block
          for (var k = 0; k < 5 && !found; k++) {
            var px = Math.min(canvas.width - 1, c * cell + [0.5, 0.15, 0.85, 0.15, 0.85][k] * cell | 0);
            var py = Math.min(canvas.height - 1, r * cell + [0.5, 0.15, 0.15, 0.85, 0.85][k] * cell | 0);
            if (pixels[(py * canvas.width + px) * 4 + 3] > 10) found = 1;
          }
          solid[r * cols + c] = found;
        }
      }
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0);

    var active = [];
    var mx = mouse ? mouse.x * dpr : 0;
    var my = mouse ? mouse.y * dpr : 0;
    var rad = RADIUS * dpr;

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var i = r * cols + c;
        if (!solid[i]) continue;

        var hit = false;
        if (mouse) {
          var dx = c * cell + cell / 2 - mx;
          var dy = r * cell + cell / 2 - my;
          var influence = 1 - Math.sqrt(dx * dx + dy * dy) / rad;
          hit = influence > th[i] * 0.85; // random threshold = ragged, noisy edge
        }
        if (hit) d[i] = Math.min(1, d[i] + DISSOLVE_SPEED);
        else if (d[i] > 0) d[i] = Math.max(0, d[i] - RECOVER_SPEED);

        if (d[i] > 0) active.push(i);
      }
    }

    // pass 1: erase the original blocks
    for (var a = 0; a < active.length; a++) {
      var j = active[a];
      ctx.clearRect((j % cols) * cell, ((j / cols) | 0) * cell, cell, cell);
    }
    // pass 2: draw the flying, fading fragments
    for (a = 0; a < active.length; a++) {
      j = active[a];
      if (d[j] >= 1) continue;
      var x = (j % cols) * cell;
      var y = ((j / cols) | 0) * cell;
      ctx.globalAlpha = 1 - d[j];
      ctx.drawImage(
        base, x, y, cell, cell,
        x + vx[j] * d[j] * DRIFT * dpr,
        y + vy[j] * d[j] * DRIFT * dpr,
        cell, cell
      );
    }
    ctx.globalAlpha = 1;
    return active.length;
  }

  function loop() {
    var count = draw();
    if (mouse || count > 0) {
      requestAnimationFrame(loop);
    } else {
      running = false; // nothing moving: stop using the CPU
    }
  }
  function start() {
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  function setMouse(e) {
    var rect = inner.getBoundingClientRect();
    mouse = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    start();
  }
  photo.addEventListener("pointermove", setMouse);
  photo.addEventListener("pointerdown", setMouse);
  photo.addEventListener("pointerleave", function () { mouse = null; start(); });
  photo.addEventListener("pointercancel", function () { mouse = null; start(); });

  function init() {
    inner.appendChild(canvas);
    photo.classList.add("has-canvas");
    build();
    if (window.ResizeObserver) {
      var t;
      new ResizeObserver(function () {
        clearTimeout(t);
        t = setTimeout(build, 120);
      }).observe(inner);
    }
  }

  if (img.complete && img.naturalWidth) init();
  else img.addEventListener("load", init);
})();