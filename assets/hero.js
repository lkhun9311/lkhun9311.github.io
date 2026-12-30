/* The profile ring on the home page is as tall as the text beside it (user request 2026-12-30).
   The text height changes with the screen width, so it is measured again whenever the text box resizes.
   Under 901px the ring sits above the text and keeps the sizes set in styles.css. */
(function () {
  var ring = document.querySelector(".about .story-ring");
  var intro = document.querySelector(".about .intro");
  var column = document.querySelector(".about .profile-column");
  if (!ring || !intro || !column || !window.ResizeObserver) return;
  var wide = window.matchMedia("(min-width: 901px)");
  function fit() {
    if (!wide.matches) {
      ring.style.width = ring.style.height = column.style.width = "";
      return;
    }
    var h = Math.round(intro.getBoundingClientRect().height);
    ring.style.width = ring.style.height = h + "px";
    column.style.width = h + "px";
  }
  new ResizeObserver(fit).observe(intro);
  if (wide.addEventListener) wide.addEventListener("change", fit);
  fit();
})();
