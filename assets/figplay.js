/* Plays step figures like a looping GIF.
   A figure.fig-play holds one SVG whose parts carry data-s="k" (shown from step k on) or data-only="k" (shown at step k only).
   The ordered list .fp-steps under it names every step, so the text is readable and translatable without the motion.
   A figure.fig-play.fp-focus instead keeps every part on screen: parts with data-f="k" (or "k m") stay sharp at those steps and the rest dim.
   At rest, and with no JavaScript or in print, the figure shows its last frame with every part visible; play starts from step 1. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var STEP_MS = 2600;
  var LAST_MS = 4200;

  function setup(fig) {
    var svg = fig.querySelector("svg");
    var items = fig.querySelectorAll(".fp-steps li");
    var n = items.length;
    if (!svg || !n) return;
    var parts = svg.querySelectorAll("[data-s],[data-only]");
    var focus = svg.querySelectorAll("[data-f]");
    var btn = fig.querySelector(".fp-toggle");
    var reset = fig.querySelector(".fp-reset");
    var k = n;
    var timer = null;
    // Nothing plays until the reader presses play (user request, 2026-12-24).
    var playing = false;
    var inView = false;

    function show(step) {
      k = step;
      fig.classList.remove("fp-all");
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var s = p.getAttribute("data-s");
        var only = p.getAttribute("data-only");
        var on = s !== null ? k >= +s : k === +only;
        p.classList.toggle("fp-on", on);
        p.classList.toggle("fp-now", s !== null && k === +s);
      }
      for (var f = 0; f < focus.length; f++) {
        var list = (" " + focus[f].getAttribute("data-f") + " ");
        focus[f].classList.toggle("fp-hot", list.indexOf(" " + k + " ") >= 0);
      }
      for (var j = 0; j < n; j++) items[j].classList.toggle("fp-cur", j === k - 1);
      fig.setAttribute("data-step", String(k));
    }

    // The resting picture: the figure is drawn in its last state with nothing dimmed and no step marked, and play starts from step 1 (user request, 2026-12-24).
    function overview() {
      clearTimeout(timer);
      show(n);
      fig.classList.add("fp-all");
      for (var j = 0; j < n; j++) items[j].classList.remove("fp-cur");
      fig.setAttribute("data-step", "0");
      k = 0;
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing || !inView) return;
      timer = setTimeout(function () {
        show(k >= n ? 1 : k + 1);
        schedule();
      }, k >= n ? LAST_MS : STEP_MS);
    }

    function setPlaying(v) {
      playing = v;
      if (btn) {
        btn.setAttribute("aria-pressed", v ? "true" : "false");
        // The button draws two bars while the steps play and a triangle while they are paused.
        // The written label stays as the accessible name and tooltip.
        var label = v ? btn.getAttribute("data-pause") : btn.getAttribute("data-play");
        btn.setAttribute("aria-label", label);
        btn.title = label;
        btn.classList.add("fp-icon");
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="currentColor">' +
          (v ? '<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>'
             : '<path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l10.6-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z"/>') + '</svg>';
      }
      schedule();
    }

    fig.classList.add("fp-ready");
    overview();
    if (btn) {
      btn.hidden = false;
      btn.addEventListener("click", function () {
        // From the resting picture play begins at step 1.
        if (!playing && k === 0) show(1);
        setPlaying(!playing);
      });
    }
    if (reset) {
      // The button shows a circular arrow; its written label stays as the accessible name and tooltip.
      var label = reset.textContent.trim();
      reset.setAttribute("aria-label", label);
      reset.title = label;
      reset.classList.add("fp-icon");
      // Two arcs on one circle centred in the button, each ending in a filled arrowhead (user choice, 2026-12-24).
      reset.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3.14 10.44A9 9 0 0 1 19.65 7.26"/><path d="M21.09 10.66 22.36 6.27 16.94 8.25z" fill="currentColor" stroke="none"/>' +
        '<path d="M20.86 13.56A9 9 0 0 1 4.35 16.74"/><path d="M2.91 13.34 1.64 17.73 7.06 15.75z" fill="currentColor" stroke="none"/>' + '</svg>';
      reset.hidden = false;
      reset.addEventListener("click", function () {
        // Restart returns to the resting picture and waits for play (user request, 2026-12-24).
        overview();
        setPlaying(false);
      });
    }
    for (var j = 0; j < n; j++) {
      (function (idx) {
        items[idx].addEventListener("click", function () {
          show(idx + 1);
          setPlaying(false);
        });
      })(j);
    }
    setPlaying(playing);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        schedule();
      }, { threshold: 0.3 }).observe(fig);
    } else {
      inView = true;
      schedule();
    }
  }

  /* Charts: any SVG part with data-tip shows its values in a small box under the pointer. */
  function tips() {
    var marks = document.querySelectorAll("figure svg [data-tip]");
    if (!marks.length) return;
    var box = document.createElement("div");
    box.className = "fig-tip";
    box.setAttribute("role", "status");
    box.hidden = true;
    document.body.appendChild(box);
    function place(e) {
      var x = e.clientX + 14, y = e.clientY + 14;
      var w = box.offsetWidth, h = box.offsetHeight;
      if (x + w > window.innerWidth - 8) x = e.clientX - w - 14;
      if (y + h > window.innerHeight - 8) y = e.clientY - h - 14;
      box.style.left = x + "px";
      box.style.top = y + "px";
    }
    function enter(e) {
      box.textContent = "";
      var lines = this.getAttribute("data-tip").split("\n");
      for (var i = 0; i < lines.length; i++) {
        var d = document.createElement("div");
        d.textContent = lines[i];
        box.appendChild(d);
      }
      box.hidden = false;
      this.classList.add("tip-hot");
      place(e);
    }
    function leave() {
      box.hidden = true;
      this.classList.remove("tip-hot");
    }
    for (var i = 0; i < marks.length; i++) {
      marks[i].addEventListener("pointerenter", enter);
      marks[i].addEventListener("pointermove", place);
      marks[i].addEventListener("pointerleave", leave);
    }
  }

  function init() {
    var figs = document.querySelectorAll("figure.fig-play");
    for (var i = 0; i < figs.length; i++) setup(figs[i]);
    tips();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
