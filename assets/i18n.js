/* 세 언어를 사람이 쓴다 — 구글 위젯은 나머지 열한 언어를 맡는다.
 *
 * 왜 이 파일이 있나
 * -----------------
 * 이 사이트의 한국어·일본어는 두 가지 방식으로 만들어진다.
 *
 *   기사   `*.ko.html` · `*.ja.html` 을 손으로 쓴다. `lang.js` 가 그리로 **이동**시킨다.
 *   나머지 홈·섹션 목록·태그 페이지는 한 장뿐이다. 여기 문자열을 **바꿔 끼운다**.
 *
 * 두 번째가 없던 동안 홈과 목록은 **구글 위젯**에 맡겨져 있었고, 그건 두 가지를 못 했다.
 *
 *   1. 카드 제목에 `notranslate` 가 붙어 있다(고유명사가 뭉개지지 않게 하려고). 그래서 한국어
 *      독자에게도 **제목만 영어로 남았다.**
 *   2. 위젯은 없는 것을 만들지 못한다. 용어 노트는 한국어로 쓰여 있는데 파일 이름에 언어가 없어서
 *      **영어 독자에게 한국어가 그대로 나갔다.**
 *
 * 그래서 규칙을 하나로 정한다: **ko·en·ja 는 사람이 쓴 것만 보여 준다.** 페이지 변형이 있으면
 * 그리로 가고, 없으면 이 표로 바꿔 끼운다. 둘 다 없을 때만 위젯이 나선다. 위젯이 도는 언어는
 * 나머지 열한 개다.
 *
 * 마크업 규약
 * -----------
 *   <a data-i18n="nav.about">About</a>          텍스트를 바꾼다
 *   <p data-i18n-html="home.aboutP1">…</p>      HTML 을 바꾼다(강조·줄바꿈이 있는 문장)
 *   <a data-i18n-attr="title:a11y.home">        속성을 바꾼다. "속성:키" 를 세미콜론으로 여러 개
 *   <html data-i18n-full="ko ja">               이 페이지는 그 언어들에서 **위젯이 필요 없다**
 *
 * HTML 에는 **영어 원문을 그대로 남긴다.** 자바스크립트가 죽어도 페이지는 영어로 읽히고,
 * 검색엔진과 링크 미리보기도 영어를 본다. 키가 표에 없으면 원문이 그대로 남는다.
 */
var I18N = (function () {
  "use strict";

  /* 표. 영어는 HTML 안에 이미 있으므로 여기에는 **바꿔 끼울 언어만** 적는다 —
     영어를 여기에도 적으면 같은 문장이 두 군데가 되고, 곧 둘이 달라진다. */
  var DICT = {
    ko: {
      "a11y.email": "이메일",
      "a11y.filterTag": "태그로 거르기",
      "a11y.home": "이광훈 홈",
      "a11y.lang": "언어 선택",
      "a11y.nav": "주 메뉴",
      "home.about1": "현재 재직 중인 회사에서 OpenStack 기반 IaaS 플랫폼의 백엔드를 개발하고 있습니다.",
      "home.about2": "AI Platform을 목표로 개인 프로젝트인 Kubernetes 기반 GPUaaS Control Plane을 개발하며 오픈 소스에도 기여하고 있습니다.",
      "home.about3": "Kubernetes와 Kubernetes SIGs GitHub 조직의 멤버입니다.",
      "home.highlights": "요즘 하는 일",
      "home.hl1": "Kubernetes 기반 GPUaaS Control Plane을 만들고 있습니다.",
      "home.hl2": "GPU 스케줄링과 추론 서빙에 대한 노트를 씁니다.",
      "home.hl3": "AI 인프라 포트폴리오 프로젝트를 준비하고 있습니다.",
      "news.lead": "입사, 프로젝트, 오픈 소스의 굵직한 일입니다.",
      "oss.lead": "다른 사람이 관리하는 오픈소스 프로젝트에 병합된 제 PR입니다.",
      "oss.pageLead": "다른 사람이 관리하는 오픈소스 프로젝트에 남긴 기여입니다. 병합된 제 PR, 다른 사람의 PR과 이슈에서 직접 돌린 테스트, 다른 사람의 PR에 남긴 의견, 제가 보고한 버그로 나눠 둡니다.",
      "oss.testingLead": "다른 사람이 연 PR에서 제가 직접 돌리고 공개한 재현과 테스트입니다. PR과 그 변경은 작성자의 작업입니다.",
      "oss.feedbackLead": "다른 사람이 연 PR에 남긴 코드와 설계 의견입니다. 의견마다 근거가 된 코드를 짚었습니다. PR과 그 변경은 작성자의 작업입니다.",
      "oss.issuesLead": "재현이나 측정을 담아 제가 보고한 버그입니다. 병합된 제 PR로 이어진 이슈는 그 PR 아래에 링크했습니다.",
      "projects.lead": "지금 만들고 있는 것과 회사에서 한 일입니다. 각 항목에 어디까지 확인했는지 적어 둡니다.",
      "writing.lead": "클라우드 백엔드 시스템, GPU 인프라, Kubernetes Control Plane, 관측에 대해 골라 쓴 기술 글입니다."
    },
    ja: {
      "a11y.email": "メール",
      "a11y.filterTag": "タグで絞り込む",
      "a11y.home": "イ・グァンフン ホーム",
      "a11y.lang": "言語を選ぶ",
      "a11y.nav": "メインメニュー",
      "home.about1": "現在は、OpenStack を基盤とする IaaS プラットフォームのバックエンドを開発しています。",
      "home.about2": "AI プラットフォーム開発を目指し、個人プロジェクトとして Kubernetes ベースの GPUaaS コントロールプレーンを開発しながら、オープンソースにも貢献しています。",
      "home.about3": "Kubernetes と Kubernetes SIGs の GitHub Organization のメンバーです。",
      "home.highlights": "いま取り組んでいること",
      "home.hl1": "Kubernetes ネイティブな GPUaaS コントロールプレーンを作っています。",
      "home.hl2": "GPU スケジューリングと推論サービングのノートを書いています。",
      "home.hl3": "AI インフラのポートフォリオを準備しています。",
      "news.lead": "入社、プロジェクト、オープンソースの節目です。",
      "oss.lead": "他の人が管理するオープンソースプロジェクトにマージされた、私の PR です。",
      "oss.pageLead": "他の人が管理するオープンソースプロジェクトへの貢献です。マージされた私の PR、他の人の PR と Issue で実行したテスト、他の人の PR に残した意見、私が報告したバグに分けて載せています。",
      "oss.testingLead": "他の人が開いた PR で、私が実行して公開した再現とテストです。PR とその変更は作成者の仕事です。",
      "oss.feedbackLead": "他の人が開いた PR に残したコードと設計への意見です。意見ごとに根拠となるコードを示しています。PR とその変更は作成者の仕事です。",
      "oss.issuesLead": "再現や測定を添えて私が報告したバグです。マージされた私の PR につながった Issue は、その PR の下にリンクしています。",
      "projects.lead": "いま作っているものと、会社でやった仕事です。それぞれどこまで確かめたかを書いています。",
      "writing.lead": "クラウドバックエンド、GPU インフラ、Kubernetes コントロールプレーン、可観測性について選んで書いた技術記事です。"
    }
  };

  /* 읽는 사람이 원하는 언어. `lang.js` 와 **같은 열쇠**를 본다 — 두 파일이 각자 판단하면
     언어 선택기와 본문이 어긋나는 날이 온다. */
  var PREF_KEY = "lang.pref";

  function storedPref() {
    try { return localStorage.getItem(PREF_KEY); } catch (e) { return null; }
  }

  /* 순수 함수로 빼 둔다(tools/test-i18n.js 가 node 에서 이걸 돌린다).
     페이지가 이미 그 언어로 쓰여 있으면 바꿀 것이 없다 — 표를 덮어씌우면 손으로 쓴 문장이
     표의 문장으로 **덮인다.** */
  /* ⚠️ 「페이지가 이미 그 언어면 건너뛴다」로 쓰면 안 된다. `*.ko.html` 은 **본문만** 한국어였고
     상단 메뉴·바닥글·「Back to Home」은 전부 영어였다. 바꿔 끼울 대상은 페이지의 언어가 아니라
     **읽는 사람의 언어**다. 선호가 없으면 이 페이지의 언어가 곧 그 사람의 언어다. */
  function resolve(pageLang, pref) {
    var want = String(pref || pageLang || "en").toLowerCase();
    return Object.prototype.hasOwnProperty.call(DICT, want) ? want : null;
  }

  function t(key, lang) {
    var table = DICT[lang];
    return table && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : null;
  }

  /* 항목의 한 필드를 언어에 맞게 고른다. `desc_ko` 가 없으면 `desc` 가 남는다 —
     번역이 밀렸다고 카드가 비면 목록이 깨진 것처럼 보인다. */
  function pick(obj, field, lang) {
    if (!obj) return "";
    if (lang) {
      var k = field + "_" + lang;
      if (obj[k]) return obj[k];
    }
    return obj[field] || "";
  }

  function apply(root, lang) {
    if (!lang) return 0;
    var n = 0;
    var scope = root || document;

    var texts = scope.querySelectorAll("[data-i18n]");
    for (var i = 0; i < texts.length; i++) {
      var v = t(texts[i].getAttribute("data-i18n"), lang);
      if (v !== null) { texts[i].textContent = v; n++; }
    }

    var htmls = scope.querySelectorAll("[data-i18n-html]");
    for (var j = 0; j < htmls.length; j++) {
      var h = t(htmls[j].getAttribute("data-i18n-html"), lang);
      if (h !== null) { htmls[j].innerHTML = h; n++; }
    }

    /* 속성은 "aria-label:a11y.nav; title:a11y.nav" 처럼 적는다. 화면에 안 보이는 문자열도
       읽어 주는 사람에게는 본문이다. */
    var attrs = scope.querySelectorAll("[data-i18n-attr]");
    for (var k = 0; k < attrs.length; k++) {
      var spec = attrs[k].getAttribute("data-i18n-attr").split(";");
      for (var m = 0; m < spec.length; m++) {
        var pair = spec[m].split(":");
        if (pair.length !== 2) continue;
        var val = t(pair[1].trim(), lang);
        if (val !== null) { attrs[k].setAttribute(pair[0].trim(), val); n++; }
      }
    }
    return n;
  }

  var api = {
    DICT: DICT,
    resolve: resolve,
    t: t,
    pick: pick,
    apply: apply,
    lang: null      // 이번 로드에서 실제로 바꿔 끼운 언어. content.js 가 카드에 쓴다.
  };

  if (typeof document !== "undefined") {
    var pageLang = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    // A page under /ko/ or /ja/ names its language in the address, and that beats the stored choice.
    var urlLang = document.documentElement.getAttribute("data-lang-url");
    api.lang = resolve(pageLang, urlLang || storedPref());
    /* 표를 먼저 입히고 나서 카드가 그려지도록, 이 파일은 content.js **앞에** 둔다.
       뒤에 두면 카드가 영어로 한 번 그려졌다가 바뀌어 깜빡인다. */
    if (api.lang) apply(document, api.lang);
  }

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  return api;
})();
