// Long-form article behaviour. Kept out of the page bodies so the two articles cannot drift apart.
(function () {
  "use strict";

  // A table only needs a scroll affordance when it actually overflows, and stops needing it once the reader
  // has reached the right edge — a fade still showing there claims content that is not present.
  //
  // Neither state can be decided when the page is written. The width depends on the viewport, on the webfont
  // that lands after first layout, and on Google Translate rewriting every cell into a language with
  // different word lengths.
  function measure(box) {
    var vp = box.querySelector(".table-scroll-viewport");
    if (!vp) return;

    // One pixel of slack absorbs sub-pixel rounding, which reports a table that fits exactly as overflowing
    // on fractional device pixel ratios.
    var over = vp.scrollWidth > vp.clientWidth + 1;
    box.classList.toggle("is-overflowing", over);
    box.classList.toggle("at-end", over && vp.scrollLeft + vp.clientWidth >= vp.scrollWidth - 1);

    // The fade is a child of the outer box, which is taller than the viewport by the height of the hint, so
    // it needs the viewport's height rather than the box's.
    box.style.setProperty("--scroll-viewport-height", vp.clientHeight + "px");
  }

  function measureAll() {
    var boxes = document.querySelectorAll(".article-body .table-scroll");
    for (var i = 0; i < boxes.length; i++) measure(boxes[i]);
  }

  var pending = null;
  function schedule() {
    if (pending !== null) return;
    pending = window.requestAnimationFrame(function () {
      pending = null;
      measureAll();
    });
  }

  var boxes = document.querySelectorAll(".article-body .table-scroll");
  for (var i = 0; i < boxes.length; i++) {
    var vp = boxes[i].querySelector(".table-scroll-viewport");
    if (vp) vp.addEventListener("scroll", schedule, { passive: true });
  }

  measureAll();
  window.addEventListener("resize", schedule);

  // Webfonts land after first layout and change every column width, so the first measurement is provisional.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureAll);
  }

  /* ---- code windows ------------------------------------------------------------------------------ */
  /* Every <pre> becomes a terminal-looking window with the language named in its title bar. Done here
     rather than in the markup so that the twenty-four article pages cannot drift apart, and so that a page
     written before this existed gets it too.

     The language comes from data-lang when the author set one. Detection is only a fallback: a wrong guess
     colours the wrong tokens and the reader has no way to tell it guessed. */
  /* 경고·결정 문단을 카드로.
     「⚠️ …」로 시작하는 문단은 본문의 흐름이 아니라 **읽는 사람이 조건을 알고 있어야 하는
     대목**이다. 다른 문단과 모양이 같으면 그냥 지나치기 쉬워서, Confluence 의 패널처럼 왼쪽에
     색 띠를 둔 카드로 뗀다. 표시는 글 안에 이미 이모지로 있으므로 클래스만 붙인다. */
  var NOTE_KINDS = [
    { mark: "⚠️", cls: "warn" },
    { mark: "🔒", cls: "lock" }
  ];

  function decorateNotes() {
    var ps = document.querySelectorAll(".article-body p");
    for (var i = 0; i < ps.length; i++) {
      var text = (ps[i].textContent || "").trim();
      for (var k = 0; k < NOTE_KINDS.length; k++) {
        if (text.indexOf(NOTE_KINDS[k].mark) === 0) {
          ps[i].classList.add("note-card", NOTE_KINDS[k].cls);
          break;
        }
      }
    }
  }

  function decorateCode() {
    if (typeof CodeHighlight === "undefined") return;   // the script failed to load; plain <pre> still reads

    var pageLang = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    var pres = document.querySelectorAll(".article-body pre");

    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      if (pre.parentNode && pre.parentNode.className.indexOf("code-window") !== -1) continue;

      var code = pre.querySelector("code") || pre;
      var lang = pre.getAttribute("data-lang") || code.getAttribute("data-lang") ||
                 CodeHighlight.detect(code.textContent);

      var win = document.createElement("div");
      win.className = "code-window";

      var bar = document.createElement("div");
      bar.className = "code-bar";
      // The dots are decoration and say nothing; the label is the content, and must survive translation
      // because "Shell" is a name, not a word.
      bar.innerHTML = '<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
                      '<span class="code-lang notranslate" translate="no">' +
                      CodeHighlight.escape(CodeHighlight.label(lang, pageLang)) + "</span>";

      pre.parentNode.insertBefore(win, pre);
      win.appendChild(bar);
      win.appendChild(pre);

      code.innerHTML = CodeHighlight.render(lang, code.textContent);
    }
  }

  /* ---- contents rail ------------------------------------------------------------------------------ */
  /* Marks the section the reader is in. The rail is a list of links until this runs, which is why the
     highlight is added here and not baked into the markup: without JS the contents still work. */
  function initToc() {
    /* ⚠️ 예전에는 `.article-body .article-toc` 로 찾았다. 목차를 <article> 밖 레일로 옮기면서
       이 선택자가 아무것도 못 찾게 됐고, **현재 절 형광펜이 조용히 죽었다** — 오류도 없고
       목차는 그대로 보이니 눈에 띄지 않는다. 위치에 기대지 않고 클래스로 찾는다. */
    var toc = document.querySelector(".article-toc");
    if (!toc) return;

    var links = toc.querySelectorAll('a[href^="#"]');
    var map = [];
    for (var i = 0; i < links.length; i++) {
      var raw = links[i].getAttribute("href").slice(1);
      var id = raw;
      try { id = decodeURIComponent(raw); } catch (e) { /* already decoded, or malformed */ }
      var el = document.getElementById(id) || document.getElementById(raw);
      if (el) map.push({ link: links[i], el: el });
    }
    if (!map.length) return;
    // 단계 목차는 스크립트가 돌 때만 접는다.
    if (toc.querySelector(".toc-tree")) toc.classList.add("toc-js");

    var current = null;
    // 목차를 누르면 부드러운 스크롤이 지나가는 단계마다 목록을 열고 닫는다.
    // 그래서 누른 항목을 바로 표시하고, 스크롤이 멈출 때까지 위치 계산을 멈춘다.
    var heldUntil = 0;
    var holdTimer = null;
    function release() { heldUntil = 0; update(); }
    function holdFor(ms) {
      heldUntil = Date.now() + ms;
      if (holdTimer) clearTimeout(holdTimer);
      holdTimer = setTimeout(release, ms);
    }
    function update() {
      if (heldUntil && Date.now() < heldUntil) return;
      // 마지막 절들은 기준선까지 올라오지 못한다.
      // 쪽 끝에서 현재 절 제목이 화면에 보이면 그대로 둔다.
      var bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (bottom && current) {
        var r = current.el.getBoundingClientRect();
        if (r.top >= 0 && r.top < window.innerHeight) return;
      }
      // The offset is the sticky bar plus a little, so a heading counts as reached when it arrives under
      // the bar rather than when it touches the top of the window.
      var line = 150;
      var found = map[0];
      for (var i = 0; i < map.length; i++) {
        if (map[i].el.getBoundingClientRect().top <= line) found = map[i];
      }
      show(found);
    }
    function show(found) {
      if (found === current) return;
      if (current) current.link.classList.remove("is-current");
      found.link.classList.add("is-current");
      current = found;
      // 단계 목차에서는 세부 절을 읽는 동안 그 절이 속한 단계 링크도 표시한다.
      var parents = toc.querySelectorAll(".toc-tree > li > a.is-parent");
      for (var j = 0; j < parents.length; j++) parents[j].classList.remove("is-parent");
      var top = found.link.closest ? found.link.closest(".toc-tree > li") : null;
      var opened = toc.querySelectorAll(".toc-tree > li.is-open");
      for (var k = 0; k < opened.length; k++) opened[k].classList.remove("is-open");
      var exp = toc.querySelectorAll(".toc-tree > li > a[aria-expanded]");
      for (var x = 0; x < exp.length; x++) exp[x].setAttribute("aria-expanded", "false");
      if (top) {
        top.classList.add("is-open");
        var ta = top.querySelector(":scope > a[aria-expanded]");
        if (ta) ta.setAttribute("aria-expanded", "true");
        var head = top.querySelector("a");
        if (head && head !== found.link) head.classList.add("is-parent");
      }
    }

    for (var c = 0; c < map.length; c++) {
      if (isBranch(map[c].link)) continue;
      map[c].link.addEventListener("click", (function (entry) {
        return function () { show(entry); holdFor(1200); };
      })(map[c]));
    }

    /* A top item that has sub-items opens and closes them instead of scrolling, and only a sub-item moves the page (user request, 2026-12-10).
       A top item without sub-items still scrolls to its section. */
    function isBranch(a) {
      var li = a.parentNode;
      return !!(li && li.parentNode && li.parentNode.classList && li.parentNode.classList.contains("toc-tree") && li.querySelector(":scope > ul"));
    }
    var heads = toc.querySelectorAll(".toc-tree > li > a");
    for (var h = 0; h < heads.length; h++) {
      if (!isBranch(heads[h])) continue;
      heads[h].setAttribute("aria-expanded", heads[h].parentNode.classList.contains("is-open") ? "true" : "false");
      heads[h].addEventListener("click", function (e) {
        e.preventDefault();
        var li = this.parentNode;
        var open = !li.classList.contains("is-open");
        var all = toc.querySelectorAll(".toc-tree > li.is-open");
        for (var o = 0; o < all.length; o++) {
          all[o].classList.remove("is-open");
          all[o].querySelector(":scope > a").setAttribute("aria-expanded", "false");
        }
        if (open) li.classList.add("is-open");
        this.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    var ticking = false;
    function onScroll() {
      // 누른 뒤 스크롤이 이어지는 동안에는 멈춤을 조금씩 늘린다.
      if (heldUntil) holdFor(250);
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; update(); });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  // From 1120px up the tags and related writing sit under the contents in one right-hand rail (user decisions, 2026-12-09).
  // Below that the aside is hidden, so it goes back where it was when the screen narrows.
  // The aside is moved rather than copied because content.js fills it after load.
  function initRail() {
    var toc = document.querySelector(".container.reading main > .article-toc");
    var aside = document.querySelector(".container.reading main > .article-aside");
    var body = document.querySelector(".container.reading main > .article-body");
    if (!toc || !aside || !body || !window.matchMedia) return;
    // 1120~1599px puts contents, tags and related writing in one right-hand rail.
    // From 1600px the empty left column takes the tags and related writing (user decision, 2026-12-09).
    // Below 1120px the related writing follows the article, because the tags already sit above the title.
    var wide = window.matchMedia("(min-width: 1120px)");
    var xwide = window.matchMedia("(min-width: 1600px)");
    var rail = document.createElement("div");
    rail.className = "article-rail";
    var left = document.createElement("div");
    left.className = "article-rail article-rail-left";
    var tocHome = document.createComment("article-toc");
    toc.parentNode.insertBefore(tocHome, toc);
    var asideHome = document.createComment("article-aside");
    aside.parentNode.insertBefore(asideHome, aside);
    function place() {
      if (rail.parentNode) rail.parentNode.removeChild(rail);
      if (left.parentNode) left.parentNode.removeChild(left);
      tocHome.parentNode.insertBefore(toc, tocHome.nextSibling);
      asideHome.parentNode.insertBefore(aside, asideHome.nextSibling);
      if (xwide.matches) {
        tocHome.parentNode.insertBefore(rail, tocHome.nextSibling);
        rail.appendChild(toc);
        asideHome.parentNode.insertBefore(left, asideHome.nextSibling);
        left.appendChild(aside);
      } else if (wide.matches) {
        tocHome.parentNode.insertBefore(rail, tocHome.nextSibling);
        rail.appendChild(toc);
        rail.appendChild(aside);
      } else {
        body.parentNode.insertBefore(aside, body.nextSibling);
      }
    }
    [wide, xwide].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener("change", place);
      else mq.addListener(place);
    });
    place();
  }

  decorateCode();
  decorateNotes();
  initRail();
  initToc();

  // Google Translate replaces the text of every cell in place, which can turn a table that fit into one that
  // does not. It gives no callback, so the change has to be observed. The handler is the same rAF-coalesced
  // one used for resize, so a translation pass that rewrites hundreds of nodes still measures once.
  var body = document.querySelector(".article-body");
  if (body && window.MutationObserver) {
    new MutationObserver(schedule).observe(body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }
  // A panel opens and closes on a click anywhere inside it, not only on its heading.
  // Links, buttons, form fields and text selection keep their own behaviour.
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var panel = t.closest("details.summary-panel, details.cf-panel");
    if (!panel || t.closest("summary")) return;
    if (t.closest("a, button, input, select, textarea, label")) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && !sel.isCollapsed && panel.contains(sel.anchorNode)) return;
    panel.open = !panel.open;
  });
  // Older figures mark AS-IS and TO-BE with a lamp square and a label beside it.
  // The current style puts the label inside a red or green box, so redraw the old marks on load.
  var SVGNS = "http://www.w3.org/2000/svg";
  Array.prototype.forEach.call(
    document.querySelectorAll('svg rect[width="26"][height="26"]'),
    function (r) {
      var fill = (r.getAttribute("fill") || "").toLowerCase();
      if (fill !== "#e0313f" && fill !== "#1fbf5b") return;
      var c1 = r.nextElementSibling, c2 = c1 && c1.nextElementSibling, t = c2 && c2.nextElementSibling;
      if (!c1 || !c2 || !t || c1.tagName !== "circle" || c2.tagName !== "circle" || t.tagName !== "text") return;
      var label = t.textContent.trim();
      if (label !== "AS-IS" && label !== "TO-BE") return;
      var x = parseFloat(r.getAttribute("x")), y = parseFloat(r.getAttribute("y"));
      r.setAttribute("width", "58");
      var nt = document.createElementNS(SVGNS, "text");
      nt.setAttribute("x", String(x + 29));
      nt.setAttribute("y", String(y + 17.5));
      nt.setAttribute("font-size", "12.5");
      nt.setAttribute("font-weight", "700");
      nt.setAttribute("fill", "#ffffff");
      nt.setAttribute("text-anchor", "middle");
      nt.setAttribute("letter-spacing", "0.3");
      nt.textContent = label;
      c1.remove();
      c2.remove();
      t.replaceWith(nt);
    }
  );
})();
