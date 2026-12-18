// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Light / dark toggle
var root = document.documentElement;
var toggle = document.getElementById("theme-toggle");

function syncToggle() {
  var isDark = root.getAttribute("data-theme") === "dark";
  toggle.textContent = isDark ? "Light" : "Dark";
  toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

toggle.addEventListener("click", function () {
  var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) {}
  syncToggle();
});

syncToggle();

// Secret door to The Room: triple-click the logo
(function () {
  var logo = document.querySelector(".logo");
  if (!logo) return;
  var clicks = 0, timer = null;
  logo.addEventListener("click", function (e) {
    clicks++;
    clearTimeout(timer);
    timer = setTimeout(function () { clicks = 0; }, 700);
    if (clicks >= 3) {
      e.preventDefault();
      clicks = 0;
      window.location.href = "room/";
    }
  });
})();
