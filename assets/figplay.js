/* Plays step figures like a looping GIF.
   A figure.fig-play holds one SVG whose parts carry data-s="k" (shown from step k on) or data-only="k" (shown at step k only).
   The ordered list .fp-steps under it names every step, so the text is readable and translatable without the motion.
   A figure.fig-play.fp-focus instead keeps every part on screen: parts with data-f="k" (or "k m") stay sharp at those steps and the rest dim.
   At rest, and with no JavaScript or in print, the figure shows its last frame with every part visible; play starts from step 1.
   Motion is opt-in per part, and every value is "k:d" or "k:d:m" (run at step k, d ms after the step starts, for m ms).
   The markup holds the final state, so the figure reads the same without JavaScript or with reduced motion.
     data-draw    a line draws from its start to its end in blue and gets its arrowhead when done
     data-reveal  a line is drawn from top to bottom
     data-wipe    a bar is uncovered from left to right at an even speed, so its length reads as time
     data-fade    a label fades in where it stands
     data-zoom    a small mark grows from 94 percent while it fades in
     data-pulse   an icon wobbles a little in place
     data-turn    an icon turns half a circle
     data-swap-on / data-swap-off  one icon fades in while another fades out (the -off part carries opacity="0")
   data-badge="k" shows a number badge only while step k plays, grows into place when the step starts, and every badge shows at rest.
   A figure with the class fp-trail dims the parts of earlier steps while a later step plays. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var STEP_MS = 2600;
  var LAST_MS = 4200;
  var DRAW_MS = 700;
  var FX = ["data-draw", "data-reveal", "data-wipe", "data-fade", "data-zoom", "data-pulse", "data-turn", "data-swap-on", "data-swap-off"];
  // A bar that stands for time moves at an even speed, and labels settle quickly (ChatGPT motion review, 2027-01-01).
  var EASE = { "data-wipe": "linear", "data-fade": "cubic-bezier(0, 0, 0.2, 1)", "data-zoom": "cubic-bezier(0.22, 1, 0.36, 1)" };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reads "k:d" into a step and a delay.
  function when(v) {
    var m = /^(\d+):(\d+)(?::(\d+))?$/.exec(v || "");
    return m ? { k: +m[1], d: +m[2], ms: m[3] ? +m[3] : DRAW_MS } : null;
  }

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
    var badges = svg.querySelectorAll("[data-badge]");
    var fx = [];
    for (var a = 0; a < FX.length; a++) {
      var els = svg.querySelectorAll("[" + FX[a] + "]");
      for (var b = 0; b < els.length; b++) {
        var w = when(els[b].getAttribute(FX[a]));
        if (w) fx.push({ el: els[b], kind: FX[a], k: w.k, d: w.d, ms: w.ms });
      }
    }
    var running = [];
    // Each step lasts long enough for its own motion to finish.
    function stepMs(step) {
      var end = 0;
      for (var i = 0; i < fx.length; i++) if (fx[i].k === step) end = Math.max(end, fx[i].d + fx[i].ms);
      return Math.max(step >= n ? LAST_MS : STEP_MS, end + (step >= n ? 2400 : 1400));
    }
    function stop() {
      for (var i = 0; i < running.length; i++) running[i]();
      running = [];
    }
    // Runs the motion of one step; the final state is the markup itself.
    function run(step) {
      stop();
      if (reduce || !fx.length || !svg.animate) return;
      for (var i = 0; i < fx.length; i++) {
        var f = fx[i];
        if (f.k !== step) continue;
        var el = f.el, o = { duration: f.ms, delay: f.d, easing: EASE[f.kind] || "ease-in-out", fill: "backwards" };
        if (f.kind === "data-draw") {
          var L = el.getTotalLength ? el.getTotalLength() : 0;
          if (!L) continue;
          var ink = getComputedStyle(el).stroke;
          // A neutral grey line draws in blue, and a line that already has a colour draws in its own colour.
          var pen = ink === "rgb(143, 134, 160)" ? "#4f5bd5" : ink;
          var mk = el.getAttribute("marker-end");
          var an = el.animate([
            { strokeDasharray: L + " " + L, strokeDashoffset: L, stroke: pen },
            { strokeDasharray: L + " " + L, strokeDashoffset: 0, stroke: pen, offset: 0.97 },
            { strokeDasharray: L + " " + L, strokeDashoffset: 0, stroke: ink }
          ], o);
          if (mk) {
            el.removeAttribute("marker-end");
            (function (el, mk, an) {
              var put = function () { el.setAttribute("marker-end", mk); };
              an.onfinish = put;
              running.push(function () { an.cancel(); put(); });
            })(el, mk, an);
          } else running.push(an.cancel.bind(an));
          continue;
        }
        var kf = {
          "data-reveal": [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
          "data-wipe": [{ clipPath: "inset(-2px 100% -2px -2px)" }, { clipPath: "inset(-2px -2px -2px -2px)" }],
          "data-fade": [{ opacity: 0 }, { opacity: 1 }],
          "data-zoom": [{ opacity: 0, transform: "scale(0.94)" }, { opacity: 1, transform: "scale(1)" }],
          "data-pulse": [{ transform: "rotate(0deg)" }, { transform: "rotate(-9deg)", offset: 0.25 }, { transform: "rotate(7deg)", offset: 0.55 }, { transform: "rotate(-3deg)", offset: 0.8 }, { transform: "rotate(0deg)" }],
          "data-turn": [{ transform: "rotate(0deg)" }, { transform: "rotate(180deg)" }],
          "data-swap-on": [{ opacity: 0 }, { opacity: 1 }],
          "data-swap-off": [{ opacity: 1 }, { opacity: 0 }]
        }[f.kind];
        if (f.kind === "data-pulse" && el.tagName.toLowerCase() !== "use") {
          // Only icons wobble.
          // A box, line or label marked for a pulse stays still (user request, 2026-12-25).
          var icons = el.querySelectorAll("use");
          for (var ii = 0; ii < icons.length; ii++) {
            var ic = icons[ii], ib = ic.getBBox();
            ic.style.transformBox = "view-box";
            ic.style.transformOrigin = (ib.x + ib.width / 2) + "px " + (ib.y + ib.height / 2) + "px";
            var ia = ic.animate(kf, o);
            running.push(ia.cancel.bind(ia));
          }
          continue;
        }
        if (f.kind === "data-pulse" || f.kind === "data-turn" || f.kind === "data-zoom") {
          // Turn about the icon's own centre in user units, because fill-box is not honoured on <use> and the icon would swing away.
          var bb = el.getBBox();
          el.style.transformBox = "view-box";
          el.style.transformOrigin = (bb.x + bb.width / 2) + "px " + (bb.y + bb.height / 2) + "px";
        }
        var x = el.animate(kf, o);
        running.push(x.cancel.bind(x));
      }
    }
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
      for (var b = 0; b < badges.length; b++) {
        var bon = +badges[b].getAttribute("data-badge") === k;
        badges[b].classList.toggle("fp-badge-on", bon);
        if (bon && !reduce && badges[b].animate) {
          var gb = badges[b].getBBox();
          badges[b].style.transformBox = "view-box";
          badges[b].style.transformOrigin = (gb.x + gb.width / 2) + "px " + (gb.y + gb.height / 2) + "px";
          badges[b].animate([{ transform: "scale(0.94)" }, { transform: "scale(1)" }], { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        }
      }
      if (fig.classList.contains("fp-trail")) {
        for (var t = 0; t < parts.length; t++) {
          var ps = parts[t].getAttribute("data-s");
          parts[t].classList.toggle("fp-past", ps !== null && +ps < k);
        }
      }
      fig.setAttribute("data-step", String(k));
      run(k);
    }

    // The resting picture: the figure is drawn in its last state with nothing dimmed and no step marked, and play starts from step 1 (user request, 2026-12-24).
    function overview() {
      clearTimeout(timer);
      show(n);
      stop();
      for (var t = 0; t < parts.length; t++) parts[t].classList.remove("fp-past");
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
      }, stepMs(k));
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
      // A tip written as sentences shows one sentence per line without a bold heading line (user request, 2026-12-25).
      box.classList.toggle("fig-tip-prose", /[.。]$/.test(lines[0]));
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
