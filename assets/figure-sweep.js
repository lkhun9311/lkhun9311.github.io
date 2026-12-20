/* Time-axis figures marked with data-sweep play forward as the reader scrolls.
   The figure markup stays the complete static drawing, so readers without scripts see all of it.
   The script finds the horizontal time axis (a line with an arrow marker) and clips every mark
   that sits right of the axis start and above the axis to a time cursor.
   A figure without such an axis gives the range itself as data-sweep="x0 x1" in SVG units.
   Wide background panels are never clipped.
   Text that starts at the range start, such as a row title, is never hidden.
   Text is not cut in half: a label appears whole once the cursor passes its centre.
   The cursor sits at the axis start when the figure's top edge reaches 85% of the viewport height.
   It reaches the axis end when the top edge rises to 35%.
   Scrolling back up moves the cursor back.
   Readers who ask for reduced motion get the full drawing. */
(function () {
  "use strict";
  var figs = document.querySelectorAll("figure[data-sweep]");
  if (!figs.length) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var NS = "http://www.w3.org/2000/svg";
  var items = [];
  var uid = 0;

  // Convert an element's on-screen box to the SVG's own coordinates.
  function userBox(svg, el) {
    var r = el.getBoundingClientRect();
    var m = svg.getScreenCTM();
    if (!m || (!r.width && !r.height)) return null;
    var inv = m.inverse();
    var p1 = svg.createSVGPoint(), p2 = svg.createSVGPoint();
    p1.x = r.left; p1.y = r.top; p2.x = r.right; p2.y = r.bottom;
    p1 = p1.matrixTransform(inv); p2 = p2.matrixTransform(inv);
    return { x: p1.x, y: p1.y, x2: p2.x, y2: p2.y };
  }

  function setup(fig) {
    var svg = fig.querySelector("svg");
    if (!svg) return;
    var x0, x1, ay, axis = null;
    var given = (fig.getAttribute("data-sweep") || "").trim().split(/\s+/).map(Number);
    if (given.length >= 2 && given.every(isFinite)) {
      var vb = svg.viewBox.baseVal;
      x0 = given[0]; x1 = given[1]; ay = vb && vb.height ? vb.y + vb.height : 10000;
    } else {
      svg.querySelectorAll("line[marker-end]").forEach(function (l) {
        if (!axis && l.getAttribute("y1") === l.getAttribute("y2")) axis = l;
      });
      if (!axis) return;
      x0 = +axis.getAttribute("x1"); x1 = +axis.getAttribute("x2"); ay = +axis.getAttribute("y1");
    }
    var span = x1 - x0;
    var id = "sweep-clip-" + (++uid);
    var clip = document.createElementNS(NS, "clipPath");
    clip.setAttribute("id", id);
    clip.setAttribute("clipPathUnits", "userSpaceOnUse");
    var cr = document.createElementNS(NS, "rect");
    cr.setAttribute("x", 0); cr.setAttribute("y", 0);
    cr.setAttribute("height", ay); cr.setAttribute("width", x0);
    clip.appendChild(cr);
    svg.appendChild(clip);
    var top = ay;
    var texts = [];
    // Only leaf marks are clipped.
    // Marks inside defs, symbols and markers are templates and are left alone.
    svg.querySelectorAll("rect,text,use,path,line,polyline,circle,ellipse,polygon").forEach(function (el) {
      if (el.closest("defs,symbol,marker,clipPath") || el === cr || el === axis) return;
      var b = userBox(svg, el);
      if (!b || b.x < x0 - 1 || b.y2 > ay + 1) return;
      if (el.tagName.toLowerCase() === "text") {
        if (b.x > x0 + span * 0.02) texts.push({ el: el, cx: (b.x + b.x2) / 2 });
        return;
      }
      if (b.x2 - b.x >= span * 0.8) return;
      el.setAttribute("clip-path", "url(#" + id + ")");
      if (b.y < top) top = b.y;
    });
    var cursor = document.createElementNS(NS, "line");
    cursor.setAttribute("y1", top - 4); cursor.setAttribute("y2", ay);
    cursor.setAttribute("stroke", "#a58fe0"); cursor.setAttribute("stroke-width", 1.4);
    cursor.setAttribute("stroke-dasharray", "4 3");
    svg.appendChild(cursor);
    items.push({ fig: fig, cr: cr, cursor: cursor, texts: texts, x0: x0, x1: x1, last: -1 });
  }

  function update() {
    queued = false;
    var vh = window.innerHeight;
    items.forEach(function (it) {
      var t = it.fig.getBoundingClientRect().top;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - t) / (vh * 0.5)));
      if (p === it.last) return;
      it.last = p;
      var x = it.x0 + (it.x1 - it.x0) * p;
      it.cr.setAttribute("width", x);
      it.cursor.setAttribute("x1", x); it.cursor.setAttribute("x2", x);
      it.cursor.style.display = p >= 1 ? "none" : "";
      it.texts.forEach(function (t) { t.el.style.visibility = x >= t.cx ? "" : "hidden"; });
    });
  }
  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }

  figs.forEach(setup);
  if (!items.length) return;
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
})();
