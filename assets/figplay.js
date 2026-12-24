/* Plays step figures like a looping GIF.
   A figure.fig-play holds one SVG whose parts carry data-s="k" (shown from step k on) or data-only="k" (shown at step k only).
   The ordered list .fp-steps under it names every step, so the text is readable and translatable without the motion.
   Reduced motion, no JavaScript and print all show the last frame with every part visible. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STEP_MS = 2600;
  var LAST_MS = 4200;

  function setup(fig) {
    var svg = fig.querySelector("svg");
    var items = fig.querySelectorAll(".fp-steps li");
    var n = items.length;
    if (!svg || !n) return;
    var parts = svg.querySelectorAll("[data-s],[data-only]");
    var btn = fig.querySelector(".fp-toggle");
    var reset = fig.querySelector(".fp-reset");
    var k = n;
    var timer = null;
    var playing = !reduce;
    var inView = false;

    function show(step) {
      k = step;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var s = p.getAttribute("data-s");
        var only = p.getAttribute("data-only");
        var on = s !== null ? k >= +s : k === +only;
        p.classList.toggle("fp-on", on);
        p.classList.toggle("fp-now", s !== null && k === +s);
      }
      for (var j = 0; j < n; j++) items[j].classList.toggle("fp-cur", j === k - 1);
      fig.setAttribute("data-step", String(k));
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
        btn.textContent = v ? btn.getAttribute("data-pause") : btn.getAttribute("data-play");
      }
      schedule();
    }

    fig.classList.add("fp-ready");
    show(reduce ? n : 1);
    if (btn) {
      btn.hidden = false;
      btn.addEventListener("click", function () { setPlaying(!playing); });
    }
    if (reset) {
      // The button shows a circular arrow; its written label stays as the accessible name and tooltip.
      var label = reset.textContent.trim();
      reset.setAttribute("aria-label", label);
      reset.title = label;
      reset.classList.add("fp-icon");
      reset.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">' +
        '<path d="M13 8a5 5 0 1 1-1.46-3.54" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M13.6 1.8v3.6H10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      reset.hidden = false;
      reset.addEventListener("click", function () {
        show(1);
        setPlaying(true);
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
