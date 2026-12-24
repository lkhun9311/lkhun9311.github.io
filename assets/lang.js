/* Language selection.
 *
 * Two mechanisms live behind one <select>, and conflating them is the bug this file exists to prevent.
 *
 *   ko / en / ja   pages written by hand. The picker NAVIGATES to them.
 *   no variant     Google's website widget translates the page in place, between ko, en and ja only.
 *
 * The picker used to offer eleven more machine-translated languages.
 * They are commented out in every page's <select>.
 * SUPPORTED below is the one list the widget, the cookie and the stored preference obey.
 *
 * Before this file, the picker only ever did the second thing. Choosing "Japanese" on a hand-written
 * Japanese page asked Google to translate ja→ja, and choosing it on the Korean page produced a machine
 * translation of Korean while a human-written Japanese page sat one URL away, unreachable.
 *
 * This script must run BEFORE translate_a/element.js. The widget reads the googtrans cookie at init and
 * translates immediately; the cookie has to be corrected while there is still time to correct it.
 */

/* The routing decision, kept pure and outside the IIFE so tools/test-lang.js can drive it in node.
 *
 * Two mechanisms, one reader intent. The reader picks a language once; after that every page has to work
 * out for itself whether that intent is served by navigating to a page a person wrote, or by handing the
 * page to Google's widget. Getting this wrong in either direction is what the file exists to prevent:
 *
 *   - Choose Korean on a page with no Korean variant (home, the section indexes, the CV) and only the
 *     widget can serve it. Its cookie is site-wide, so without the rule below every English article opened
 *     afterwards was machine-translated even where a hand-written Korean page sat one URL away.
 *   - Clear that state when routing to the authored page and the intent is lost instead: the next
 *     English-only page comes back in English. Hence the preference is remembered separately from the
 *     cookie, which only ever describes what the widget is doing right now.
 */
var LangRoute = {
  /* What language does the reader want? The stored preference is the durable answer; the googtrans cookie
     is a fallback so that a choice made before the preference existed is still honoured. */
  /* 저장된 선호가 없으면 지금 읽고 있는 페이지의 언어가 곧 선호다. 이미 있으면 그대로 둔다 —
     덮어쓰면 「영어 전용 페이지를 한 번 들렀다」는 이유로 한국어 선호가 날아간다. */
  seedPreference: function (page, storedPref) {
    if (storedPref) return String(storedPref).toLowerCase();
    return page ? String(page).toLowerCase() : null;
  },

  wantedLanguage: function (page, cookie, pref) {
    if (pref) return String(pref).toLowerCase();
    var parts = String(cookie || "").split("/");   // ["", source, target]
    if (parts.length < 3) return null;
    var source = parts[1], target = parts[2];
    if (!target) return null;
    // A cookie whose source is not this page's language was set elsewhere and describes nothing here.
    if (source && source !== page) return null;
    return target;
  },

  /* 이 페이지가 그 언어를 **제자리에서** 감당하는가. `<html data-i18n-full="ko ja">` 는
     「이 페이지의 보이는 글은 전부 i18n 표에 있다」는 선언이고, 그러면 위젯을 부르면 안 된다 —
     사람이 쓴 문장 위에 기계번역이 덧씌워진다. 목록·홈처럼 본문이 카드와 짧은 문구뿐인
     페이지가 여기 해당한다. 본문이 산문인데 번역판이 없는 글은 선언하지 않는다. */
  servesLocally: function (fullAttr, wanted) {
    if (!wanted) return false;
    var langs = String(fullAttr || "").toLowerCase().split(/\s+/);
    return langs.indexOf(String(wanted).toLowerCase()) >= 0;
  },

  /* Where should this load go instead? null means stay — either the reader is already where they want to
     be, or no one has written this page in the language they want and the widget takes over. */
  authoredDestination: function (page, authored, wanted, currentFile) {
    if (!wanted || !authored) return null;
    if (wanted === page) return null;
    if (!Object.prototype.hasOwnProperty.call(authored, wanted)) return null;
    var target = authored[wanted];
    if (!target) return null;
    if (currentFile && target === currentFile) return null;   // already on it
    return target;
  }
};

if (typeof module !== "undefined" && module.exports) module.exports = LangRoute;

(function () {
  "use strict";

  // node loads this file for the pure function above; everything below needs a document.
  if (typeof document === "undefined") return;

  // The source language is whatever the page declares. Hard-coding 'en' — which every page did until the
  // first Korean article shipped — tells Google that Korean text is English and it translates it as such.
  var PAGE = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
  var I18N_FULL = document.documentElement.getAttribute("data-i18n-full") || "";

  // 사람이 쓴 세 언어만 고를 수 있다.
  // 위젯은 손으로 쓴 판이 없는 글을 이 셋 사이에서만 옮긴다.
  var SUPPORTED = ["en", "ko", "ja"];

  var picker = document.getElementById("langPicker");

  // {"en": "post.html", "ko": "post.ko.html", ...} — the hand-written variants of THIS page.
  // Absent on pages that exist in one language only, which is most of the site.
  var authored = {};
  if (picker) {
    try {
      authored = JSON.parse(picker.getAttribute("data-authored") || "{}");
    } catch (e) {
      // A malformed attribute must not take the picker down with it: the widget half still works.
      authored = {};
    }
  }

  /* ---- googtrans cookie -------------------------------------------------------------------------- */
  // Format is /<source>/<target>. It persists across pages, which is the point — and the hazard, because
  // the source it records belongs to the page where the reader made the choice.

  function readCookie() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function clearCookie() {
    var past = "; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/";
    document.cookie = "googtrans=" + past;
    // The widget also writes a domain-scoped copy on some paths. Clearing only the host cookie leaves that
    // one to be read on the next load, which looks exactly like the clear not having worked.
    document.cookie = "googtrans=" + past + "; domain=" + location.hostname;
    document.cookie = "googtrans=" + past + "; domain=." + location.hostname;
  }

  // Returns the active target language, or null when there is no usable translation state.
  function activeTarget() {
    var c = readCookie();
    if (!c) return null;
    var parts = c.split("/");           // ["", source, target]
    if (parts.length < 3) return null;
    var source = parts[1], target = parts[2];
    if (!target) return null;
    // A cookie whose source is not this page's language was set somewhere else. Applying it here would
    // translate from a language the page is not written in.
    if (source && source !== PAGE) { clearCookie(); return null; }
    // 선택기에서 뺀 언어로 남은 쿠키다.
    // 그대로 두면 위젯이 고를 수 없는 언어로 페이지를 번역한다.
    if (SUPPORTED.indexOf(target) < 0) { clearCookie(); return null; }
    return target;
  }

  var active = activeTarget();

  /* ---- the widget -------------------------------------------------------------------------------- */

  window.googleTranslateElementInit = function () {
    /* global google */
    new google.translate.TranslateElement(
      {
        pageLanguage: PAGE,
        includedLanguages: SUPPORTED.join(","),
        autoDisplay: false
      },
      "google_translate_element"
    );
  };

  /* ---- the reader's language, remembered across pages -------------------------------------------- */
  /* The cookie cannot carry this. It records what the widget is doing on one page, and it has to be
     cleared whenever we route to an authored page — so storing the intent there loses it exactly when the
     reader crosses from an article into a page that exists in one language only. */
  var PREF_KEY = "lang.pref";

  function readPref() {
    try { return localStorage.getItem(PREF_KEY); } catch (e) { return null; }  // private mode throws
  }

  /* The language the reader chose in this tab for a page nobody wrote in it (user report, 2026-12-23).
     The widget used to translate in place, so the rail, labels and chips already drawn in the page's language
     stayed in that language under notranslate, although content.js has hand-written titles for it.
     Now the choice is kept here and the page reloads, so i18n.js and content.js draw in the chosen language
     and the widget translates only the prose. sessionStorage keeps a shared /ko/ link opening in Korean. */
  var MT_KEY = "lang.mt";
  function readMt() {
    try { return sessionStorage.getItem(MT_KEY); } catch (e) { return null; }
  }
  function writeMt(lang) {
    try { sessionStorage.setItem(MT_KEY, lang); } catch (e) { /* private mode */ }
  }
  function clearMt() {
    try { sessionStorage.removeItem(MT_KEY); } catch (e) { /* private mode */ }
  }

  function writePref(lang) {
    try {
      if (lang) localStorage.setItem(PREF_KEY, lang);
      else localStorage.removeItem(PREF_KEY);
    } catch (e) { /* the site still works, it just forgets */ }
  }

  /* 손으로 쓴 한국어판을 링크로 열어 읽고 있어도, 선호가 **한 번도 기록된 적이 없으면**
     그 페이지를 떠나는 순간 언어 의도가 사라진다. 실제로 한국어 기사에서 「목록」을 누르면
     목록 페이지(영어)가 영어 그대로 나왔다 — 선호가 비어 있어 위젯을 켤 근거가 없었기 때문이다.

     그래서 선호가 비어 있을 때 **지금 읽고 있는 페이지의 언어**를 선호로 적어 둔다.
     이미 기록이 있으면 건드리지 않는다. 덮어쓰면 「영어 전용 페이지를 한 번 들렀다」는 이유로
     한국어 선호가 날아간다. */
  // 선택기에서 뺀 언어가 선호로 남아 있으면 지운다.
  // 남겨 두면 선택기에 없는 값을 가리켜 빈 칸으로 보인다.
  if (readPref() && SUPPORTED.indexOf(String(readPref()).toLowerCase()) < 0) writePref(null);

  // A page under /ko/ or /ja/ names its language in the address.
  // The address wins over any stored choice, so a shared /ko/ link always opens in Korean.
  // The reader who followed it now wants that language on the next page too.
  var URL_LANG = (document.documentElement.getAttribute("data-lang-url") || "").toLowerCase();
  // A language the reader picked in this tab for machine translation outlives the address, or every /ko/ page
  // they open next would undo the choice (see readMt above).
  var MT = readMt();
  if (MT && MT !== readPref()) { clearMt(); MT = null; }
  if (MT) { /* keep the reader's choice */ }
  else if (URL_LANG && SUPPORTED.indexOf(URL_LANG) >= 0 && URL_LANG !== readPref()) writePref(URL_LANG);
  // A Korean or Japanese article (writing/x.ko.html) names its language in the file name, which counts the same way.
  // Without this, a tag or Back link from a Korean article opened the list in whatever language was stored before (user report, 2026-12-11).
  // English pages do not write it: an English page is also where a reader lands when their language has no version, and that must not erase their choice.
  else if (!URL_LANG && (PAGE === "ko" || PAGE === "ja") && SUPPORTED.indexOf(PAGE) >= 0 && PAGE !== readPref()) writePref(PAGE);

  var seeded = LangRoute.seedPreference(PAGE, readPref());
  if (seeded && seeded !== readPref()) writePref(seeded);

  var wanted = LangRoute.wantedLanguage(PAGE, readCookie(), readPref());

  /* A hand-written page beats a machine translation on load too, not only when the picker changes.
     The cookie goes with it — its source is this page's language, which is about to stop being true —
     but the preference does not, so an English-only page later still gets translated. */
  var currentFile = location.pathname.split("/").pop();
  var destination = LangRoute.authoredDestination(PAGE, authored, wanted, currentFile);
  if (destination) {
    clearCookie();
    // Keep ?tag= and ?kind= and the #anchor, so a filtered link opens filtered in the other language too.
    location.replace(destination + location.search + location.hash);
    return;
  }

  if (!picker) return;

  // Show what the reader is actually looking at: a machine translation if one is active, otherwise the
  // language this page is written in.
  var want = active || PAGE;
  picker.value = want;
  if (picker.value !== want) picker.value = PAGE;  // the option may not exist; fall back

  function applyWidget(lang) {
    var combo = document.querySelector(".goog-te-combo");
    if (!combo) return false;
    combo.value = lang;
    combo.dispatchEvent(new Event("change"));
    return true;
  }

  /* Poll for the widget's own <select>, which element.js injects asynchronously. Bounded, or a widget
     that never loads leaves a timer running for the life of the page. */
  function applyWidgetWhenReady(lang) {
    var tries = 0;
    (function attempt() {
      if (applyWidget(lang) || tries++ > 60) return;
      setTimeout(attempt, 120);
    })();
  }

  /* Nobody wrote this page in the language the reader asked for, so the widget serves it — including on a
     fresh load, which is what makes the preference survive leaving an article. */
  if (wanted && wanted !== PAGE && !Object.prototype.hasOwnProperty.call(authored, wanted) &&
      !LangRoute.servesLocally(I18N_FULL, wanted) && !active) {
    picker.value = wanted;
    applyWidgetWhenReady(wanted);
  }
  // 표가 감당하는 언어면 선택기만 그 언어로 맞춘다. i18n.js 가 이미 문자열을 바꿔 끼웠다.
  if (wanted && LangRoute.servesLocally(I18N_FULL, wanted) && !active) picker.value = wanted;

  picker.addEventListener("change", function () {
    var lang = this.value || PAGE;

    // The choice is the reader's intent for the whole site, not for this page, so it is recorded before
    // anything else happens — including on the branches below that navigate away.
    writePref(lang);
    clearMt();

    // Choosing the language the page is already written in means "show me the original", whether or not a
    // variant map exists. Handing that to the widget would ask Google to translate en→en.
    if (lang === PAGE) {
      clearCookie();
      // i18n.js 가 이번 로드에서 다른 언어 문자열을 바꿔 끼웠다면 그것도 원문으로 되돌려야 한다.
      // 예전에는 위젯 번역만 보고 새로 고쳐서, 한국어로 보던 홈에서 English 를 골라도 한국어가 남았다.
      var swapped = typeof I18N !== "undefined" && I18N.lang && I18N.lang !== PAGE;
      // `active` 는 로드 시점 값이라, 이번 로드에서 위젯이 막 번역한 것은 모른다.
      // 그래서 지금의 쿠키와 위젯이 붙이는 class 도 함께 본다.
      var translatedNow = !!readCookie() || /\btranslated-(ltr|rtl)\b/.test(document.documentElement.className);
      if (active || swapped || translatedNow) location.reload();
      return;
    }

    // A hand-written variant always wins over a machine translation of the same language.
    if (Object.prototype.hasOwnProperty.call(authored, lang)) {
      clearCookie();
      location.href = authored[lang];
      return;
    }

    /* 표가 감당하는 언어. 다시 그려야 문자열이 바뀌므로 새로 고친다 — 위젯은 부르지 않는다. */
    if (LangRoute.servesLocally(I18N_FULL, lang)) {
      clearCookie();
      location.reload();
      return;
    }

    // No hand-written variant: reload so the page draws its own parts in that language, then the widget
    // translates the prose on load.
    writeMt(lang);
    location.reload();
  });

  /* ---- the menu the reader sees -------------------------------------------------------------- */
  // The <select> stays in the page and keeps every rule above.
  // A browser draws its open list in its own colours, so the reader gets this menu instead.
  // Picking from the menu sets the select and fires its change event, which runs the same code.
  var LABELS = { en: "English", ko: "한국어", ja: "日本語" };
  var menu = document.createElement("div");
  menu.className = "lang-menu notranslate";
  menu.setAttribute("translate", "no");
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "lang-menu-btn";
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", picker.getAttribute("aria-label") || "Select language");
  var list = document.createElement("ul");
  list.className = "lang-menu-list";
  list.setAttribute("role", "listbox");
  list.tabIndex = -1;
  var panel = document.createElement("div");
  panel.className = "lang-menu-panel";
  var body = document.createElement("div");
  body.className = "lang-menu-body";
  var inner = document.createElement("div");
  inner.appendChild(list);
  body.appendChild(inner);
  panel.appendChild(btn);
  panel.appendChild(body);
  menu.appendChild(panel);
  // The menu sits next to the logo (user's choice, 2026-11-28); a page without a logo keeps it where the select was.
  var logo = document.querySelector(".topbar-inner .site-name");
  if (logo) logo.parentNode.insertBefore(menu, logo.nextSibling);
  else picker.parentNode.insertBefore(menu, picker);
  picker.classList.add("lang-picker-native");
  picker.tabIndex = -1;
  picker.setAttribute("aria-hidden", "true");

  var items = [];
  var lit = 0;
  var cur = 0;

  // The list keeps one order whatever the page language is: English, Japanese, Korean (user request, 2026-11-28).
  // The current language is the lit row when the menu opens.
  var ORDER = ["en", "ja", "ko"];

  function build() {
    var code0 = picker.value || PAGE;
    var codes = ORDER.filter(function (c) { return SUPPORTED.indexOf(c) >= 0; });
    cur = Math.max(0, codes.indexOf(code0));
    btn.textContent = LABELS[code0] || code0;
    list.innerHTML = "";
    items = codes.map(function (code, i) {
      var li = document.createElement("li");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", i === cur ? "true" : "false");
      li.id = "langOpt-" + code;
      li.textContent = LABELS[code] || code;
      li.addEventListener("mouseenter", function () { light(i); });
      li.addEventListener("click", function () { choose(code); });
      list.appendChild(li);
      return li;
    });
    light(cur);
  }

  // Only the word under the pointer or the keyboard turns pink and glows; nothing else moves.
  function light(i) {
    lit = i;
    items.forEach(function (li, j) { li.classList.toggle("is-lit", j === i); });
    list.setAttribute("aria-activedescendant", items[i].id);
  }

  function open() {
    menu.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    light(cur);
    list.focus();
  }

  function close(refocus) {
    menu.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    if (refocus) btn.focus();
  }

  function choose(code) {
    close(true);
    if (code === picker.value) return;
    picker.value = code;
    build();
    picker.dispatchEvent(new Event("change"));
  }

  btn.addEventListener("click", function () {
    if (menu.classList.contains("is-open")) close(false); else open();
  });
  btn.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); }
  });
  list.addEventListener("mouseleave", function () { light(cur); });
  list.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); light((lit + 1) % items.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); light((lit + items.length - 1) % items.length); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); items[lit].click(); }
    else if (e.key === "Escape" || e.key === "Tab") { close(e.key === "Escape"); }
  });
  document.addEventListener("click", function (e) {
    if (!menu.contains(e.target)) close(false);
  });

  build();
})();

/* A back-to-top button on every page (user request, 2026-12-11).
 * It lives in this file because every page loads lang.js, and it appears only once the reader has scrolled a screen down. */
(function () {
  function init() {
    if (document.querySelector(".to-top")) return;
    var lang = (document.documentElement.getAttribute("lang") || "en").toLowerCase().slice(0, 2);
    var label = { ko: "맨 위로", ja: "トップへ" }[lang] || "Back to top";
    var b = document.createElement("button");
    b.type = "button";
    b.className = "to-top notranslate";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener("click", function () {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    document.body.appendChild(b);
    /* The page's Back link goes back in the browser history when the reader came from this site (user request, 2026-12-11).
     * Otherwise it opens its own target, the section list. */
    var backLink = document.querySelector("main .back-link");
    if (backLink) {
      backLink.addEventListener("click", function (e) {
        var sameSite = false;
        try { sameSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) {}
        if (sameSite && history.length > 1) { e.preventDefault(); history.back(); }
      });
    }
    /* Back stays on screen while reading, with its left edge on the logo's left edge (user request, 2026-12-11).
     * CSS fixes it in place from these two values, which follow the top bar and the logo when the window changes size. */
    function pinBack() {
      var logo = document.querySelector(".site-name");
      var bar = document.querySelector(".topbar");
      if (!backLink || !logo || !bar) return;
      var root = document.documentElement.style;
      root.setProperty("--back-left", Math.round(logo.getBoundingClientRect().left) + "px");
      /* On an article the button sits midway between the top bar and the top of the tag rail, and the rails stick exactly where they start,
       * so neither the button nor the tags move while the page scrolls (user request, 2026-12-11). */
      var barH = bar.offsetHeight;
      var rail = null;
      document.querySelectorAll(".container.reading main > .article-rail, .container.reading main > .article-toc").forEach(function (r) {
        if (!rail && r.getClientRects().length) rail = r;
      });
      var top = barH + 16;
      if (rail && window.innerWidth > 720) {
        var keep = rail.style.position;
        rail.style.position = "static";
        var railTop = rail.getBoundingClientRect().top + window.scrollY;
        rail.style.position = keep;
        /* On a narrow screen the contents sit below the title, so midway to them lands on the title (user report, 2026-12-16).
         * Then the button is centred above the title instead. */
        var anchor = railTop;
        var h1 = document.querySelector(".container.reading main .page-hero h1");
        if (h1) {
          var h1Box = h1.getBoundingClientRect();
          if (railTop > h1Box.bottom + window.scrollY) anchor = h1Box.top + window.scrollY;
        }
        top = barH + Math.max(8, Math.round((anchor - barH - backLink.offsetHeight) / 2));
        root.setProperty("--stick-top", Math.round(railTop) + "px");
      } else {
        root.removeProperty("--stick-top");
      }
      root.setProperty("--back-top", Math.round(top) + "px");
      /* CSS keeps the button hidden until its place is known, so it never shows at a stand-in spot and then slides over. */
      /* Two frames later, so the hidden state is painted first and the fade-in actually plays (user request, 2026-12-11). */
      if (!document.documentElement.classList.contains("back-placed")) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { document.documentElement.classList.add("back-placed"); });
        });
      }
    }
    window.addEventListener("resize", pinBack);
    pinBack();
    /* The button sits in the middle of the empty margin right of the content, when that margin is wide enough (user request, 2026-12-11).
     * A narrow screen keeps the 32px corner set in styles.css. */
    function place() {
      var m = document.querySelector("main");
      var gap = m ? document.documentElement.clientWidth - m.getBoundingClientRect().right : 0;
      b.style.right = gap >= b.offsetWidth + 64 ? Math.round((gap - b.offsetWidth) / 2) + "px" : "";
    }
    window.addEventListener("resize", place);
    place();
    var ticking = false;
    function sync() {
      ticking = false;
      b.classList.toggle("is-shown", window.scrollY > window.innerHeight * 0.8);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(sync); }
    }, { passive: true });
    sync();
  }
  // tools/test-lang.js loads this file in node, where there is no page.
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* An Email link opens a small window with the address, a copy button and a mail-app button (user request, 2026-12-11).
 * A bare mailto link does nothing for a reader who has no mail app set up, which is common with web mail. */
(function () {
  if (typeof document === "undefined") return;
  var L = {
    ko: { title: "Email", copy: "복사", copied: "복사됨", open: "메일 앱으로 열기", close: "닫기" },
    ja: { title: "Email", copy: "コピー", copied: "コピーしました", open: "メールアプリで開く", close: "閉じる" },
    en: { title: "Email", copy: "Copy", copied: "Copied", open: "Open in mail app", close: "Close" }
  };
  var dlg = null;
  function t() {
    var lang = (document.documentElement.getAttribute("lang") || "en").toLowerCase().slice(0, 2);
    return L[lang] || L.en;
  }
  function open(addr) {
    var l = t();
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "mail-dialog notranslate";
      document.body.appendChild(dlg);
      // A click on the backdrop, outside the box, closes it.
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    }
    dlg.innerHTML =
      '<button type="button" class="mail-close" aria-label="' + l.close + '">×</button>' +
      '<p class="mail-title">' + l.title + "</p>" +
      '<p class="mail-addr"></p>' +
      '<div class="mail-actions"><button type="button" class="mail-copy">' + l.copy + "</button>" +
      '<a class="mail-open" href="">' + l.open + "</a></div>";
    dlg.querySelector(".mail-addr").textContent = addr;
    dlg.querySelector(".mail-open").setAttribute("href", "mailto:" + addr);
    dlg.querySelector(".mail-close").addEventListener("click", function () { dlg.close(); });
    var copy = dlg.querySelector(".mail-copy");
    copy.addEventListener("click", function () {
      function done() { copy.textContent = l.copied; copy.classList.add("is-done"); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(done, function () {});
      else {
        var r = document.createRange();
        r.selectNodeContents(dlg.querySelector(".mail-addr"));
        var s = window.getSelection();
        s.removeAllRanges(); s.addRange(r);
        try { if (document.execCommand("copy")) done(); } catch (e) { /* 선택된 채로 두어 손으로 복사할 수 있다 */ }
      }
    });
    if (dlg.showModal) dlg.showModal(); else window.location.href = "mailto:" + addr;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || a.classList.contains("mail-open")) return;
    e.preventDefault();
    open(a.getAttribute("href").slice(7).split("?")[0]);
  });
})();

/* A row that slides sideways on a narrow screen (the menu and the filter chips) can also be dragged with a mouse (user request, 2026-12-11).
   A finger already slides it natively, so only mouse pointers are handled here.
   A drag longer than a few pixels swallows the click that ends it, so dragging does not also pick a chip. */
(function () {
  if (typeof document === "undefined") return;  // tools/test-lang.js loads this file in Node.
  var SEL = ".topbar nav, .facets, .oss-kinds";
  var row = null, startX = 0, startLeft = 0, moved = false;
  document.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    var r = e.target.closest && e.target.closest(SEL);
    if (!r || r.scrollWidth <= r.clientWidth + 1) return;
    row = r; startX = e.clientX; startLeft = r.scrollLeft; moved = false;
  });
  document.addEventListener("pointermove", function (e) {
    if (!row) return;
    var dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 5) return;
    moved = true;
    row.scrollLeft = startLeft - dx;
    row.style.cursor = "grabbing";
    e.preventDefault();
  });
  function end() {
    if (!row) return;
    row.style.cursor = "";
    if (moved) {
      var swallow = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
      document.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(function () { document.removeEventListener("click", swallow, true); }, 0);
    }
    row = null;
  }
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  /* Links and chips are not dragged as images or text while sliding. */
  document.addEventListener("dragstart", function (e) {
    if (e.target.closest && e.target.closest(SEL)) e.preventDefault();
  });
})();

// Links to source code on GitHub open in a new tab so the reader keeps the article (user request, 2026-12-24).
// They are the same links the code link style marks: a file, a tree or a commit.
(function () {
  function mark() {
    var links = document.querySelectorAll('.article-body a[href*="github.com/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (!/github\.com\/[^?#]*\/(?:blob|tree|commit)\//.test(a.getAttribute("href") || "")) continue;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mark);
  else mark();
})();
