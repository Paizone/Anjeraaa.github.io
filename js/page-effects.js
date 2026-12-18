// 1) Hero fades out (and lags slightly) as you scroll down
// 2) A dim light follows the cursor
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll fade ---------- */
  var FADE_DISTANCE = 0.7;  // fade completes after scrolling this fraction of the screen height
  var LAG = 30;             // px the hero lags behind while fading (0 = no lag)

  var hero = document.querySelector(".hero");
  var ticking = false;

  function updateHero() {
    ticking = false;
    var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * FADE_DISTANCE)));
    hero.style.opacity = String(1 - p);
    hero.style.transform = reduce ? "" : "translateY(" + (p * LAG).toFixed(1) + "px)";
  }
  if (hero) {
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateHero); }
    }, { passive: true });
    updateHero();
  }

  /* ---------- Cursor light ---------- */
  var glow = document.getElementById("cursor-glow");
  // Skip on touch screens (no cursor)
  if (!glow || window.matchMedia("(pointer: coarse)").matches) return;

  var SMOOTHING = 0.16;     // 1 = instant, smaller = floaty trail
  var size = glow.offsetWidth;
  var tx = window.innerWidth / 2, ty = window.innerHeight / 2; // target
  var x = tx, y = ty;                                           // current
  var moving = false;

  function frame() {
    x += (tx - x) * (reduce ? 1 : SMOOTHING);
    y += (ty - y) * (reduce ? 1 : SMOOTHING);
    glow.style.transform = "translate3d(" + (x - size / 2) + "px," + (y - size / 2) + "px,0)";
    if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) {
      requestAnimationFrame(frame);
    } else {
      moving = false;
    }
  }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    tx = e.clientX; ty = e.clientY;
    glow.classList.add("on");
    if (!moving) { moving = true; requestAnimationFrame(frame); }
  });
  document.addEventListener("mouseleave", function () { glow.classList.remove("on"); });
})();