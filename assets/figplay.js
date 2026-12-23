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

  function init() {
    var figs = document.querySelectorAll("figure.fig-play");
    for (var i = 0; i < figs.length; i++) setup(figs[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
