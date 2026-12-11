/* ============================================================
   Single source of truth for News, Projects, Writing & Notes.

   ► Add an entry to the relevant section below and it shows up on
     the Home page (capped at 5) and on that section's own index
     page (full list), kept in sync automatically.

   ► Tags are derived from each item's `tags` array (sorted by name).
     Adding a #keyword to an item auto-adds its filter button.

   Sorting: newest first (by `date`); ties broken by name (A→Z).
   ============================================================ */
(function () {
  "use strict";

  var BASE = window.CONTENT_BASE || ""; // "" on home, "../" on subpages

  /* Pages whose Korean and Japanese versions moved from `x.ko.html` to `ko/.../x.html`.
     tools/move-to-lang-folder.py adds to this list as it moves them. */
  var LANG_FOLDER = ["notes/apdex", "notes/arm", "notes/bin-lock", "notes/cache-stampede", "notes/connection-pool", "writing/self-heal-is-not-a-fixed-number"];

  // The address of `path` (no extension, from the site root) in `lang`.
  function langPage(path, lang) {
    if (lang !== "ko" && lang !== "ja") return path + ".html";
    if (LANG_FOLDER.indexOf(path) >= 0) return lang + "/" + path + ".html";
    return path + "." + lang + ".html";
  }

  /* 카드의 언어. `i18n.js` 가 먼저 실려서 이번 로드의 언어를 정해 둔다(없으면 영어).
     ⚠️ 카드 제목에는 `notranslate` 가 붙어 있다 — 고유명사가 뭉개지지 말라고 붙인 것인데,
     그 탓에 **한국어 독자에게 제목만 영어로 남아 있었다.** 위젯으로는 고칠 수 없고
     항목마다 `title_ko`·`desc_ja` 를 두어야 고쳐진다. */
  var LANG = (window.I18N && window.I18N.lang) || null;

  function tr(key, fallback) {
    var v = window.I18N ? window.I18N.t(key, LANG) : null;
    return v === null || v === undefined ? fallback : v;
  }

  /* 항목의 필드를 언어에 맞게 고른다. 번역이 없으면 영어가 남는다 — 카드가 비는 것보다 낫다. */
  function f(it, field) {
    return window.I18N ? window.I18N.pick(it, field, LANG) : (it[field] || "");
  }

  /* Chip words stay in English in every language (user request, 2026-11-28).
     Each word starts with a capital letter, as in "Company Work" (user request, 2026-12-07).
     Only the text around them is translated. */

  /* 날짜는 항목에 적지 않고 **만든다.** `dateLabel` 을 언어마다 손으로 적으면 20개가 넘고
     그중 하나만 안 고쳐진 날이 반드시 온다. `date` 는 이미 `2026-09` 또는 `2026-09-05` 형식이다. */
  var MONTH_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* monthOnly: Writing and Notes cards show year and month only, so a day-dated item reads like the rest. */
  function dateLabel(it, monthOnly, noYear) {
    var parts = String(it.date || "").split("-");
    var y = +parts[0], m = +parts[1], d = parts.length > 2 && !monthOnly ? +parts[2] : 0;
    /* Under a year heading the year is not repeated in each date (user decision, 2026-12-11). */
    if (noYear && y && m && d) {
      var m2 = (m < 10 ? "0" : "") + m, d2 = (d < 10 ? "0" : "") + d;
      if (LANG === "ko") return m2 + "월 " + d2 + "일";
      if (LANG === "ja") return m2 + "月 " + d2 + "日";
      return MONTH_EN[m - 1] + " " + d;
    }
    if (monthOnly && y && m && LANG !== "ko" && LANG !== "ja") return MONTH_EN[m - 1] + " " + y;
    if (!y || !m) return it.dateLabel || "";
    /* Korean and Japanese dates pad the month and day to two digits, as in 02월 03일.
       Japanese dates keep a space after each unit like Korean, as in 2026年 02月 03日 (user decision, 2026-12-10). */
    var mm = (m < 10 ? "0" : "") + m, dd = (d < 10 ? "0" : "") + d;
    if (LANG === "ko") return d ? y + "년 " + mm + "월 " + dd + "일" : y + "년 " + mm + "월";
    if (LANG === "ja") return d ? y + "年 " + mm + "月 " + dd + "日" : y + "年 " + mm + "月";
    return it.dateLabel || (MONTH_EN[m - 1] + (d ? " " + d + "," : "") + " " + y);
  }

  /* 용어 노트의 절 목록. **손으로 고치지 않는다** —
     `python3 tools/build-notes-nav.py` 가 파일에서 구워 넣고,
     `--check` 가 어긋남을 잡는다. */
  var NOTES_NAV = {
    "admission-control": {ko:{t:"Admission Control",s:[["자리","개요",0],["세기","거절 0건이라는 Report를 믿지 않습니다",0],["약속","무엇을 지키는 장치인지 먼저 적습니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Admission Control",s:[["자리","Overview",0],["세기","A report of zero rejections is not evidence",0],["약속","Write down what it protects, before turning it on",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Admission Control",s:[["자리","概要",0],["세기","拒否 0 件というレポートは証拠になりません",0],["약속","何を守る仕掛けなのかを先に書きます",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "apdex": {ko:{t:"Apdex",s:[["계산","개요",0],["읽는법","무엇을 말해 주나요?",0],["함정","T를 안 적으면 비교가 안 됩니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Apdex",s:[["계산","Overview",0],["읽는법","What it tells you",0],["함정","Without T there is nothing to compare",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Apdex",s:[["계산","概要",0],["읽는법","何を教えてくれるのか",0],["함정","T を書かなければ比べられません",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "arm": {ko:{t:"Arm",s:[["어원","개요",0],["단일변수","한 변수만 바꿉니다",0],["패치","코드 비교는 패치로 관리합니다",0]]}, en:{t:"Arm",s:[["어원","Overview",0],["단일변수","Change one variable",0],["패치","Keep a code difference in a patch",0]]}, ja:{t:"Arm",s:[["어원","概要",0],["단일변수","変数は一つだけ変える",0],["패치","コードの差はパッチで管理する",0]]}},
    "bin-lock": {ko:{t:"Bin Lock",s:[["무엇","개요",0],["시간","잠긴 자리에서 기다리면 병렬이 줄서기가 됩니다",0],["고치기","안전한 것과 빠른 것은 다릅니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Bin Lock",s:[["무엇","Overview",0],["시간","Wait inside the lock and parallel becomes a queue",0],["고치기","Safe and fast are different claims",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Bin Lock",s:[["무엇","概要",0],["시간","ロックの中で待てば並列が行列になります",0],["고치기","安全なことと速いことは別です",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "cache-stampede": {ko:{t:"Cache Stampede",s:[["무엇","개요",0],["없음","「없음」도 값입니다",0],["막기","막는 자리는 Lock이 아니라 자료구조입니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Cache Stampede",s:[["무엇","Overview",0],["없음","“Nothing” is also a value",0],["막기","The fix belongs to the data structure, not to a lock",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Cache Stampede",s:[["무엇","概要",0],["없음","「無い」も値です",0],["막기","止める場所はロックではなくデータ構造です",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "connection-pool": {ko:{t:"Connection Pool",s:[["왜","개요",0],["상한","블로킹 JDBC에서는 이것이 동시성 상한입니다",0],["불변식","불변식 하나",0]]}, en:{t:"Connection Pool",s:[["왜","Overview",0],["상한","On blocking JDBC this is the concurrency limit",0],["불변식","One invariant",0]]}, ja:{t:"Connection Pool",s:[["왜","概要",0],["상한","ブロッキング JDBC ではこれが同時実行の上限",0],["불변식","不変条件が一つ",0]]}},
    "connection-pooler": {ko:{t:"Connection Pooler",s:[["왜","개요",0],["구별","Connection Pool과 다른 것입니다",0],["한계","무엇을 못 고치나",0]]}, en:{t:"Connection Pooler",s:[["왜","Overview",0],["구별","It is not the same as a connection pool",0],["한계","What it cannot fix",0]]}, ja:{t:"Connection Pooler",s:[["왜","概要",0],["구별","Connection Pool とは別のもの",0],["한계","何を直せないか",0]]}},
    "fail-closed": {ko:{t:"Fail-closed",s:[["방향","개요",0],["대가","대가",0],["조용함","조용한 Fail-open이 제일 위험합니다",0]]}, en:{t:"Fail-closed",s:[["방향","Overview",0],["대가","What it costs",0],["조용함","A silent fail-open is the worst case",0]]}, ja:{t:"Fail-closed",s:[["방향","概要",0],["대가","代償",0],["조용함","静かな Fail-open が一番危ない",0]]}},
    "fencing": {ko:{t:"Fencing",s:[["왜","개요",0],["어떻게","어떻게 끄나요?",0],["없으면","경로가 없으면 복구도 없습니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Fencing",s:[["왜","Overview",0],["어떻게","How it is done",0],["없으면","No path means no recovery",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Fencing",s:[["왜","概要",0],["어떻게","どうやって切るか",0],["없으면","経路が無ければ復旧も無い",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "grace-period": {ko:{t:"Grace Period",s:[["무엇","개요",0],["누가","값을 적는 쪽은 회수당하는 쪽입니다",0],["상한","상한을 두는 것이 가장 약하고 가장 정직한 수리입니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Grace Period",s:[["무엇","Overview",0],["누가","The side being reclaimed writes the value",0],["상한","A cap is the weakest and the most honest repair",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Grace Period",s:[["무엇","概要",0],["누가","値を書くのは回収される側です",0],["상한","上限を置くのが最も弱く、最も正直な修理です",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "load-test-harness": {ko:{t:"Harness",s:[["뜻","개요",0],["조건","무엇이 Harness를 Harness로 만드나",0],["흐름","어떻게 도나: 실행 한 번의 흐름",0],["오해","흔한 오해",0]]}, en:{t:"Harness",s:[["뜻","Overview",0],["조건","What makes a harness a harness",0],["흐름","How one run goes",0],["오해","Common misreadings",0]]}, ja:{t:"Harness",s:[["뜻","概要",0],["조건","何が Harness を Harness にするのか",0],["흐름","どう回るか — 実行一回の流れ",0],["오해","よくある誤解",0]]}},
    "mutation-testing": {ko:{t:"Mutation Testing",s:[["왜","개요",0],["방법","어떻게 하나",0],["경로","경로마다 따로 걸어야 합니다",0]]}, en:{t:"Mutation Testing",s:[["왜","Overview",0],["방법","How to do it",0],["경로","Do it one path at a time",0]]}, ja:{t:"Mutation Testing",s:[["왜","概要",0],["방법","どうやるか",0],["경로","経路ごとに別々にかける",0]]}},
    "percentile": {ko:{t:"Percentile",s:[["percentile","개요",1],["percentile-average","왜 평균을 안 쓰나",1],["percentile-calc","계산 방식이 두 가지입니다",1],["percentile-where","어디를 봐야 하나",1]]}, en:{t:"Percentile",s:[["percentile","Overview",1],["percentile-average","Why not the average",1],["percentile-calc","There are two ways to compute it",1],["percentile-where","Which one to read",1]]}, ja:{t:"Percentile",s:[["percentile","概要",1],["percentile-average","なぜ平均を使わないのか",1],["percentile-calc","計算方式が二つある",1],["percentile-where","どれを見るか",1]]}},
    "quorum": {ko:{t:"Quorum",s:[["증언","개요",0],["고립","고립된 쪽이 혼자 판단하면 두 쪽이 같은 Volume을 잡습니다",0],["두-질문","「장애인가」와 「지금 복구해도 되는가」는 다른 질문입니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Quorum",s:[["증언","Overview",0],["고립","An isolated side deciding alone puts two sides on one volume",0],["두-질문","“Is it failed” and “is it safe to recover now” are different questions",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Quorum",s:[["증언","概要",0],["고립","孤立した側が一人で判断すると二つがボリュームを掴みます",0],["두-질문","「障害か」と「今復旧してよいか」は別の問いです",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "soft-delete": {ko:{t:"Soft Delete",s:[["무엇","개요",0],["표시","표시 값이 행마다 다를 수 있습니다",0],["지우기","지우는 자리는 본 Table이 아닙니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Soft Delete",s:[["무엇","Overview",0],["표시","The marker is not always zero and one",0],["지우기","The main table is not where you delete",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Soft Delete",s:[["무엇","概要",0],["표시","マークの値は行ごとに違うことがあります",0],["지우기","消す場所は本テーブルではありません",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "sse": {ko:{t:"SSE",s:[["무엇","개요",0],["첫값","연결이 열린 것과 값이 온 것은 다릅니다",0],["느린소비자","느린 한 명이 전부를 막습니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"SSE",s:[["무엇","Overview",0],["첫값","An open connection is not an arrived value",0],["느린소비자","One slow consumer blocks the rest",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"SSE",s:[["무엇","概要",0],["첫값","接続が開いたことと値が来たことは違います",0],["느린소비자","遅い一人が全体を塞ぎます",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "stub": {ko:{t:"Stub",s:[["왜","개요",0],["신원","Stub이 그 값으로 답하는지 신원으로 확인합니다",0],["한계","Stub이 상한인지 앱이 상한인지 갈라 둡니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Stub",s:[["왜","Overview",0],["신원","Check by identity that the stub answers with that value",0],["한계","Separate a ceiling in the stub from a ceiling in the app",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Stub",s:[["왜","概要",0],["신원","その値で答えているかを素性で確かめます",0],["한계","上限が Stub 側か アプリ側かを分けます",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "swap": {ko:{t:"Swap",s:[["무엇","개요",0],["점유","꽉 찬 것은 정황이지 원인이 아닙니다",0],["끄기","끄는 명령은 되돌릴 준비를 하고 씁니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Swap",s:[["무엇","Overview",0],["점유","Full is circumstance, not cause",0],["끄기","Turning it off needs an undo written first",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Swap",s:[["무엇","概要",0],["점유","埋まっているのは状況で、原因ではありません",0],["끄기","切る命令は戻す手順を先に書きます",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "timeout": {ko:{t:"Timeout",s:[["두-종류","개요",0],["설정값","설정값은 측정값이 아닙니다",0],["상한","상한에 걸린 값은 지연이 아닙니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"Timeout",s:[["두-종류","Overview",0],["설정값","A configured value is not a measured one",0],["상한","A value pinned to the ceiling is not a latency",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"Timeout",s:[["두-종류","概要",0],["설정값","設定値は測定値ではありません",0],["상한","上限に貼り付いた値は遅延ではありません",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "transaction-pooling": {ko:{t:"Transaction Pooling",s:[["모드","개요",0],["성질","핵심 성질: 언제 묶이나",0],["핀","핀(Pin)이 걸리는 패턴",0]]}, en:{t:"Transaction Pooling",s:[["모드","Overview",0],["성질","The property that matters — when it pins",0],["핀","Patterns that Pin",0]]}, ja:{t:"Transaction Pooling",s:[["모드","概要",0],["성질","核心的な性質 — いつ固定されるか",0],["핀","ピン(Pin)がかかるパターン",0]]}},
    "ttl": {ko:{t:"TTL",s:[["세-곳","개요",0],["만료","만료는 「없음」이 아니라 「모름」입니다",0],["보안","공개 집계에서는 성능 손잡이가 아니라 보안 손잡이입니다",0],["쓰인-곳","이 사이트에서 쓰인 곳",0]]}, en:{t:"TTL",s:[["세-곳","Overview",0],["만료","Expiry means unknown, not absent",0],["보안","For published aggregates it is a security knob, not a performance one",0],["쓰인-곳","Where it is used on this site",0]]}, ja:{t:"TTL",s:[["세-곳","概要",0],["만료","期限切れは「無い」ではなく「分からない」です",0],["보안","公開集計では性能のつまみではなく安全のつまみです",0],["쓰인-곳","このサイトで使われている記事",0]]}},
    "warmup": {ko:{t:"Warm-up",s:[["원인","개요",0],["길이","얼마나 버리나",0]]}, en:{t:"Warm-up",s:[["원인","Overview",0],["길이","How much to throw away",0]]}, ja:{t:"Warm-up",s:[["원인","概要",0],["길이","どれだけ捨てるか",0]]}}
  };

  var DATA = {
    /* 「무엇을 하고 있다」가 아니라 **무엇을 냈고 무엇을 고쳤는지** 적는다. 앞의 형태로는
       2월에 멈춘 세 줄이 9월의 발행과 정정을 하나도 보여 주지 못했다. */
    news: {
      /* Milestones only: joining a company, a role change, a project, an organization membership (user decision, 2026-12-10).
         A merged pull request joins here only when its value review scores above 9 out of 10; none does yet.
         Each line is a noun phrase, and the date column carries the date. */
      items: [
        { date: "2026-11-30",
          links: [["Kubernetes Org", "https://github.com/kubernetes/org/issues/6852"]],
          status: ["member"],
          text: "Kubernetes Org Official Member",
          text_ko: "Kubernetes Org Official Member",
          text_ja: "Kubernetes Org Official Member" },
        { date: "2026-11-27",
          links: [["Kubernetes SIGs Org", "https://github.com/kubernetes/org/issues/6848"]],
          status: ["member"],
          text: "Kubernetes SIGs Org Official Member",
          text_ko: "Kubernetes SIGs Org Official Member",
          text_ja: "Kubernetes SIGs Org Official Member" },
        { date: "2026-06-01",
          links: [["Certified Kubernetes Administrator (CKA)", "assets/certifications/cka.png"]],
          status: ["cert"],
          text: "Certified Kubernetes Administrator (CKA)",
          text_ko: "Certified Kubernetes Administrator (CKA)",
          text_ja: "Certified Kubernetes Administrator (CKA)" },
        { date: "2026-04-05",
          links: [["HashiCorp Terraform Associate (004)", "assets/certifications/terraform-associate.png"]],
          status: ["cert"],
          text: "HashiCorp Terraform Associate (004)",
          text_ko: "HashiCorp Terraform Associate (004)",
          text_ja: "HashiCorp Terraform Associate (004)" },
        { date: "2026-03-26",
          links: [["NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)", "assets/certifications/nvidia-nca-aiio.png"]],
          status: ["cert"],
          text: "NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)",
          text_ko: "NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)",
          text_ja: "NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)" },
        { date: "2026-03-21",
          links: [["Kubernetes and Cloud Native Security Associate (KCSA)", "assets/certifications/kcsa.png"]],
          status: ["cert"],
          text: "Kubernetes and Cloud Native Security Associate (KCSA)",
          text_ko: "Kubernetes and Cloud Native Security Associate (KCSA)",
          text_ja: "Kubernetes and Cloud Native Security Associate (KCSA)" },
        { date: "2026-03-12",
          links: [["Kubernetes and Cloud Native Associate (KCNA)", "assets/certifications/kcna.png"]],
          status: ["cert"],
          text: "Kubernetes and Cloud Native Associate (KCNA)",
          text_ko: "Kubernetes and Cloud Native Associate (KCNA)",
          text_ja: "Kubernetes and Cloud Native Associate (KCNA)" },
        { date: "2026-02-06",
          links: [["GPUaaS Platform Control Plane", "projects/gpuaas-control-plane.html"]],
          status: ["ongoing"],
          text: "GPUaaS Platform Control Plane project",
          text_ko: "GPUaaS Platform Control Plane 프로젝트",
          text_ja: "GPUaaS Platform Control Plane プロジェクト" },
        /* The team move and the areas come from the work timeline in the storage repository (career/resume/innogrid/00-업무-연표.md).
           A point is a string, or a [label, sub-points] pair that renders one level deeper.
           The home page hides the points, and the News page lists them (user request, 2026-12-10). */
        { date: "2025-12-17",
          links: [["AWS Certified Solutions Architect - Associate (SAA-C03)", "assets/certifications/aws-solutions-architect-associate.png"]],
          status: ["cert"],
          text: "AWS Certified Solutions Architect - Associate (SAA-C03)",
          text_ko: "AWS Certified Solutions Architect - Associate (SAA-C03)",
          text_ja: "AWS Certified Solutions Architect - Associate (SAA-C03)" },
        { date: "2025-02-11",
          links: [["AWS Certified AI Practitioner (AIF-C01)", "assets/certifications/aws-ai-practitioner.png"]],
          status: ["cert"],
          text: "AWS Certified AI Practitioner (AIF-C01)",
          text_ko: "AWS Certified AI Practitioner (AIF-C01)",
          text_ja: "AWS Certified AI Practitioner (AIF-C01)" },
        { date: "2024-12-17",
          links: [["AWS Certified Cloud Practitioner (CLF-C02)", "assets/certifications/aws-cloud-practitioner.png"]],
          status: ["cert"],
          text: "AWS Certified Cloud Practitioner (CLF-C02)",
          text_ko: "AWS Certified Cloud Practitioner (CLF-C02)",
          text_ja: "AWS Certified Cloud Practitioner (CLF-C02)" },
        { date: "2024-05-27",
          links: [["Innogrid", "https://www.innogrid.com"]],
          status: ["current"],
          text: "Innogrid Cloud Platform Backend Engineer",
          text_ko: "Innogrid Cloud Platform Backend Engineer",
          text_ja: "Innogrid Cloud Platform Backend Engineer",
          /* Probation-period work on the multi-cloud CMP; source career/resume/innogrid/06-멀티클라우드-CMP.md in storage.
             The project name and the internal service name are left generic. */
          points: [["Infra Platform", [
            ["Compute", [["Instance HA", [{"ko": "L2/L3 Switch 장애로 정상 Compute가 장애로 판정돼 Evacuate가 대량 실행된 현상 분석", "en": "Analysis of mass evacuations triggered by an L2/L3 switch failure that made healthy compute nodes appear down", "ja": "L2/L3 Switch 障害で正常な Compute が障害と判定され、Evacuate が大量に実行された現象の分析"}, {"ko": "Controller Quorum 상실로 관측자 고립을 Compute 장애로 오인한 원인과 Split-Brain 위험 규명", "en": "Identification of lost controller quorum as the cause of the false failure verdict and the resulting split-brain risk", "ja": "Controller Quorum の喪失で観測側の孤立を Compute 障害と誤認した原因と Split-Brain リスクの特定", "posts": ["writing/the-hard-part-of-ha-was-not-recovery"]}, {"ko": "Heartbeat와 Quorum의 신뢰도를 구분한 장애 감지와 복구 실행의 2단계 판정 설계", "en": "Design of a two-stage decision process that separates failure detection from recovery execution and weighs heartbeat and quorum signals by reliability", "ja": "Heartbeat と Quorum の信頼度を区別し、障害検知と復旧実行を分ける二段階判定の設計", "posts": ["writing/instance-ha-2-what-each-signal-can-say"]}, {"ko": "8개 장애 조합 중 7개를 Hold로 두고 Fencing 확인 뒤에만 복구를 허용하는 정책 제안", "en": "Proposal to hold recovery in seven of eight failure scenarios and allow it only after fencing is confirmed", "ja": "障害の組み合わせ8通りのうち7通りを Hold とし、Fencing 確認後にのみ復旧を許可する方針の提案", "posts": ["writing/seven-of-eight-should-not-recover", "writing/instance-ha-4-no-fencing-no-recovery", "writing/instance-ha-5-quorum-does-not-cut-power"]}, {"ko": "관측자 자체 상태 확인과 복구 대상 선별 설계의 팀 구현 채택", "en": "Team adoption of the observer health check and recovery eligibility designs", "ja": "観測側の自己状態確認と復旧対象の選別設計のチーム実装への採用"}, {"ko": "감지, Fencing, Evacuate 단계별 복구 시간 산정", "en": "Recovery time estimate per detection, Fencing and Evacuate stage", "ja": "検知、Fencing、Evacuate の段階ごとの復旧時間の見積もり", "posts": ["writing/instance-ha-6-100-seconds-is-a-service-decision"]}, {"ko": "GPU, PCI 장치가 있는 Host로만 보내는 Evacuate 사전 검사 설계", "en": "Design of an Evacuate precheck that sends GPU and PCI instances only to hosts with the device", "ja": "GPU、PCI デバイスを持つ Host にだけ送る Evacuate 事前チェックの設計", "posts": ["writing/recovery-host-must-have-the-device"]}, {"ko": "복구 뒤 남은 자원 할당과 서비스 상태 정리", "en": "Cleanup of allocations and service state left after recovery", "ja": "復旧後に残る割り当てとサービス状態の整理", "posts": ["writing/what-recovery-leaves-behind"]}]], ["Host Evacuation", [{"ko": "NAS 환경에서 Evacuate 후 Active Instance가 `ERROR`로 전환되는 현상 재현", "en": "Reproduction of active instances entering `ERROR` after evacuation in a NAS-backed environment", "ja": "NAS 環境で Evacuate 後に Active Instance が `ERROR` へ移行する現象の再現"}, {"ko": "Source Host의 QEMU Write Lock이 Target Host의 Volume 쓰기를 막는 원인 규명과 재시험 성공 확인", "en": "Identification of the source host’s QEMU write lock blocking writes on the target host, followed by a successful evacuation retest", "ja": "Source Host の QEMU Write Lock が Target Host の Volume 書き込みを妨げる原因の特定と再試験での成功確認"}]], ["AutoScale", [{"ko": "Policy 생성 실패와 중지 후 Worker 잔존 및 `ERROR` 상태 삭제 정체 분석", "en": "Analysis of policy creation failures, workers that kept running after a stop request, and stuck deletion of policies in `ERROR`", "ja": "Policy の作成失敗、停止後も残る Worker、`ERROR` 状態での削除停滞の分析"}, {"ko": "Policy 상태와 Worker 수명주기를 맞춘 종료·재시작 및 `ERROR` 삭제 처리 구현", "en": "Implementation of stop, restart, and `ERROR`-state deletion behavior aligned with the worker lifecycle", "ja": "Policy の状態と Worker のライフサイクルをそろえる終了・再起動処理と `ERROR` 状態の削除処理の実装"}, {"ko": "Scale 동작 결함 조치와 Policy 생성 전 Flavor Validator 추가", "en": "Fixes for scaling failures and addition of a flavor validator before policy creation", "ja": "Scale 動作の不具合への対応と Policy 作成前の Flavor Validator の追加"}]], ["Instance Lifecycle", [{"ko": "누락된 DB Table 때문에 Instance 삭제가 실패한 경로 규명과 삭제 재시험 성공 확인", "en": "Identification of the missing database tables behind instance deletion failures and confirmation of a successful retest", "ja": "DB Table の不足で Instance の削除が失敗する経路の特定と再試験での成功確認"}, {"ko": "Volume Boot 신청에서 누락되던 Block Device Mapping의 변환 경로 수정", "en": "Correction of the conversion path that dropped block device mappings from volume boot requests", "ja": "Volume Boot の申請で Block Device Mapping が失われる変換経路の修正"}, {"ko": "Port만 지정할 때 빈 Network 객체가 전달되는 원인 규명과 Nova 객체 직접 전달 방식 적용", "en": "Identification of the empty network object sent on port-only requests and a fix that passes the Nova network object directly", "ja": "Port のみを指定した際に空の Network オブジェクトが渡る原因の特定と Nova オブジェクトの直接受け渡し方式の適用"}]], ["Placement", [{"ko": "Host 직접 지정 시 Availability Zone 분기 조건이 반대로 적용되던 결함 분석", "en": "Analysis of the inverted availability zone branch condition when a host was selected directly", "ja": "Host を直接指定した際に Availability Zone の分岐条件が逆に適用される不具合の分析"}, {"ko": "Boot 경로를 통합하고 Availability Zone 결정만 분기하는 방식으로 수정", "en": "Consolidation of boot handling into one path with a separate availability zone decision", "ja": "Boot 経路を一本化し、Availability Zone の決定だけを分岐させる方式への修正"}]]]],
            ["GPU Resource Management", [["PCI Passthrough", [{"ko": "장치별 Flavor 예약 구조의 제약과 PCI Passthrough의 장치 선택 방식 비교", "en": "Comparison of device selection approaches for PCI passthrough and analysis of the constraints of per-device flavor reservations", "ja": "装置別 Flavor 予約の制約分析と PCI Passthrough の装置選択方式の比較"}, {"ko": "PCI 장치의 Resource Class와 Trait 기반 할당 방식 설계", "en": "Design of PCI device allocation using resource classes and traits", "ja": "Resource Class と Trait に基づく PCI デバイス割り当て方式の設計"}]], ["vGPU", [{"ko": "VF별 Trait을 Flavor에 고정해 같은 규격의 vGPU 제공이 제한되는 구조 분석", "en": "Analysis of how tying flavors to per-VF traits limited provisioning of vGPUs of the same profile", "ja": "VF ごとの Trait を Flavor に固定することで、同じ規格の vGPU の提供が制限される構造の分析"}, {"ko": "mdev와 Profile별 Resource Class 및 공유 Trait을 이용한 vGPU 할당 설계", "en": "Design of vGPU allocation using mdev, per-profile resource classes, and shared traits", "ja": "mdev と Profile 別 Resource Class および共有 Trait を用いた vGPU 割り当ての設計"}]], ["MIG Design", [{"ko": "GPU 모델별 MIG 지원 제약과 Slice 단위 재고 관리 조건 분석", "en": "Analysis of model-specific MIG support constraints and the conditions for slice-level inventory", "ja": "GPU モデルごとの MIG 対応制約と Slice 単位の在庫管理条件の分析"}, {"ko": "MIG 전용 mdev Type과 Resource Class로 일반 vGPU 재고와 분리하는 Slice 할당 설계", "en": "Design of slice allocation using dedicated MIG mdev types and resource classes to separate MIG inventory from standard vGPUs", "ja": "MIG 専用の mdev Type と Resource Class で通常の vGPU 在庫と分ける Slice 割り当ての設計"}]], ["GPU Allocation Model", [{"ko": "Compute 사양과 GPU 장치 예약이 한 Flavor에 결합된 구조의 할당 제약 분석", "en": "Analysis of allocation constraints from combining compute sizing and GPU reservation in a single flavor", "ja": "Compute のスペックと GPU デバイス予約を一つの Flavor に結合した構造の割り当て制約の分析"}, {"ko": "Compute Flavor와 GPU Profile의 분리 설계 및 Resource Class 방식 공동 설계", "en": "Design separating compute flavors from GPU profiles and joint design of the resource class model", "ja": "Compute Flavor と GPU Profile を分離する設計および Resource Class 方式の共同設計"}, {"ko": "배정·Quota·과금 경계를 맡는 GPU Pool 제안과 사용률 기반 자동 재배치 설계", "en": "Proposal for GPU pools to handle assignment, quota, and billing boundaries, plus design of utilization-based automatic relocation", "ja": "割り当て・Quota・課金の境界を担う GPU Pool の提案と使用率に基づく自動再配置の設計"}]], ["Cyborg Feasibility", [{"ko": "GPU 제공 방식별 Cyborg 호환성과 Lifecycle 및 Nova·Placement 연계 분석 보고서 8편 작성", "en": "Authorship of eight reports on Cyborg feasibility, including GPU delivery modes, lifecycle, and Nova and Placement integration", "ja": "GPU 提供方式別の Cyborg 互換性、Lifecycle、Nova・Placement 連携を扱う調査報告書8本の執筆"}, {"ko": "기존 Nova 방식 유지와 OpenStack 버전 및 이기종 가속기 요구에 따른 재검토 권고", "en": "Recommendation to retain Nova-native allocation and revisit Cyborg when version and heterogeneous accelerator requirements warrant it", "ja": "既存の Nova 方式の維持と、OpenStack のバージョンおよび異種アクセラレーター要件に応じた再検討の提言"}]]]],
            ["Performance Optimization", [["Volume", [{"ko": "전체 Volume 조회 Timeout과 자원별 반복 OpenStack API 호출 분석", "en": "Analysis of volume list timeouts and repeated per-resource OpenStack API calls", "ja": "Volume 全件参照の Timeout とリソースごとの OpenStack API 重複呼び出しの分析"}, {"ko": "병렬 처리 조건 비교로 Cache 경합과 빈 결과 재조회 원인 규명", "en": "Identification of cache contention and repeated loads of empty results through comparison of parallel processing configurations", "ja": "並列処理条件の比較による Cache 競合と空結果の再取得原因の特定", "posts": ["writing/parallelism-made-the-tail-worse"]}, {"ko": "빈 결과도 보관하는 Caffeine Cache와 백그라운드 갱신 설계 및 적용", "en": "Design and application of a Caffeine cache that retains empty results and refreshes in the background", "ja": "空結果も保持する Caffeine Cache とバックグラウンド更新の設計・適用", "posts": ["writing/slow-screens-1-volume-list"]}]], ["Snapshot Query", [{"ko": "Snapshot 목록 지연을 유발한 Cinder 직접 호출과 Volume·Project 정보 중복 조회 분석", "en": "Analysis of direct Cinder calls and duplicate volume and project lookups behind snapshot list delays", "ja": "Snapshot 一覧の遅延を招いた Cinder の直接呼び出しと Volume・Project 情報の重複参照の分析"}, {"ko": "Caffeine `LoadingCache` 재사용과 백그라운드 갱신 적용 후 관리·Project 조회 지연 개선 확인", "en": "Verification of faster admin and project queries after reusing Caffeine `LoadingCache` data and adding background refresh", "ja": "Caffeine `LoadingCache` の再利用とバックグラウンド更新の適用後に、管理・Project の参照遅延が改善したことの確認"}]], ["Volume Creation", [{"ko": "생성 Modal 사전 조회와 반복 Polling이 겹쳐 요청이 적체되는 현상 분석", "en": "Analysis of request buildup when volume creation prefetching overlapped with recurring polling", "ja": "作成 Modal の事前取得と反復 Polling が重なり、リクエストが滞留する現象の分析"}, {"ko": "선택 시점에만 조회하고 Modal이 열린 동안 Polling을 중지하는 방식 구현과 즉시 열림 확인", "en": "Implementation of on-selection loading and suspension of polling while the modal is open, with immediate opening verified", "ja": "選択時にのみデータを取得し、Modal 表示中は Polling を停止する方式の実装と即時表示の確認", "posts": ["writing/slow-screens-6-polling-pileup"]}]], ["Query Load Testing", [{"ko": "Volume과 Snapshot 조회 개선안을 비교하기 위한 동일 부하 조건과 Endpoint별 측정 설계", "en": "Design of fixed load conditions and per-endpoint measurements for comparing volume and snapshot query changes", "ja": "Volume と Snapshot の参照改善案を比較するための同一負荷条件と Endpoint 別計測の設計"}, {"ko": "JMeter 설정 생성과 회차별 Report 보존을 자동화한 Harness 구축", "en": "Construction of a harness that automates JMeter configuration generation and preserves reports per run", "ja": "JMeter 設定の生成と実行回ごとの Report 保存を自動化する Harness の構築", "posts": ["writing/slow-screens-8-load-test-harness"]}]], ["Instance List", [{"ko": "Instance 목록 Timeout을 Nova CLI에서도 재현해 지연 범위 확인", "en": "Reproduction of the instance list timeout through the Nova CLI to isolate the source of delay", "ja": "Instance 一覧の Timeout を Nova CLI でも再現し、遅延範囲を確認"}, {"ko": "Swap 포화와 Nova DB의 Soft Delete 누적 분석 및 정기 Archive·Purge 제안", "en": "Analysis of swap saturation and accumulated soft-deleted Nova rows, with a proposal for periodic archival and purging", "ja": "Swap の逼迫と Nova DB の Soft Delete 行の蓄積の分析、および定期的な Archive・Purge の提案", "posts": ["writing/slow-screens-2-instance-list"]}, {"ko": "QA에서 Swap과 삭제 행 정리 후 CLI 조회 54초에서 약 1초로 회복 확인", "en": "Verification in QA that CLI query time recovered from 54 seconds to about one second after swap and deleted-row cleanup", "ja": "QA で Swap と削除済み行を整理した後、CLI 参照時間が54秒から約1秒に回復したことの確認"}]], ["User Role Lookup Cache", [{"ko": "Role 조회에서 Project Cache Miss마다 전체 Project 목록을 재호출하는 원인 규명", "en": "Identification of full project list reloads on every project cache miss during role lookup", "ja": "Role 参照で Project Cache Miss のたびに全 Project 一覧を再取得する原因の特定"}, {"ko": "Cache Miss와 만료를 구분해 만료 시에만 전체 목록을 갱신하도록 수정", "en": "Change to distinguish cache misses from expiration and refresh the full list only on expiration", "ja": "Cache Miss と期限切れを区別し、期限切れ時にのみ全一覧を更新するよう修正", "posts": ["writing/slow-screens-3-role-lookup"]}]], ["Integrated Monitoring Cache", [{"ko": "화면별 Metric 중복 수집과 가변 DTO 공유로 SSE 직렬화가 경합하는 문제 분석", "en": "Analysis of duplicate metric collection across views and SSE serialization races over shared mutable DTOs", "ja": "画面ごとの Metric 重複収集と可変 DTO の共有による SSE シリアライズ競合の分析"}, {"ko": "단일 Producer가 만든 불변 Snapshot을 여러 화면에서 공유하는 Cache 설계와 구현", "en": "Design and implementation of a shared cache in which one producer creates immutable snapshots for multiple views", "ja": "単一 Producer が生成した不変 Snapshot を複数画面で共有する Cache の設計と実装", "posts": ["writing/monitoring-one-shared-cache"]}, {"ko": "공유 Cache 추가로 생긴 경합 3가지 정리", "en": "Resolving three races introduced by the shared cache", "ja": "共有 Cache の追加で生じた競合 3 つの整理", "posts": ["writing/monitoring-three-races-in-one-cache"]}, {"ko": "REST와 SSE 첫 렌더 경로의 병목 분리 및 가상 자원 Quota N+1 제거 후 재측정", "en": "Isolation of first-render bottlenecks across REST and SSE and remeasurement after removing N+1 virtual-resource quota lookups", "ja": "REST と SSE の初回描画経路のボトルネック切り分けと、仮想リソースの Quota N+1 解消後の再計測", "posts": ["writing/monitoring-two-gates-one-screen"]}]]]],
            ["Storage", [["Volume", [{"ko": "Cinder Volume의 `DELETING`과 `ERROR_DELETING` 상태 갱신 실패 분석", "en": "Analysis of failed Cinder volume state updates to `DELETING` and `ERROR_DELETING`", "ja": "Cinder Volume の `DELETING` と `ERROR_DELETING` への状態更新失敗の分析"}, {"ko": "Horizon 대조로 미지원 상태를 확인하고 선택지 제거와 API 상태값 표기 수정", "en": "Confirmation of the unsupported state through comparison with Horizon, followed by removal of that option and correction of the API state spelling", "ja": "Horizon との比較による未対応状態の確認と、選択肢の削除および API 状態値の表記修正"}]], ["Volume Transfer", [{"ko": "Transfer 수락 시 Volume이 Service Project에 귀속돼 수신자가 조회하지 못하는 현상 분석", "en": "Analysis of accepted transfers assigning volumes to the service project and leaving them invisible to recipients", "ja": "Transfer の承認時に Volume が Service Project に帰属し、受領者から見えなくなる現象の分析"}, {"ko": "공용 Client 호출의 Project 누락을 확인하고 수신 Project 범위로 수락 경로 수정", "en": "Identification of missing project scope on the shared client call and correction of transfer acceptance to use the recipient project", "ja": "共用 Client 呼び出しでの Project 指定漏れの特定と、受領側の Project を使う承認経路への修正"}, {"ko": "Transfer 취소 후 삭제 실패를 Snapshot 의존성으로 좁히고 삭제 조건 재검증", "en": "Isolation of post-cancellation deletion failures to snapshot dependencies and verification of the deletion precondition", "ja": "Transfer 取り消し後の削除失敗を Snapshot 依存関係に絞り込み、削除条件を再検証"}]], ["Snapshot", [{"ko": "Instance Snapshot과 Volume Snapshot의 다운로드 경로 및 Glance 변환 필요 조건 분석", "en": "Analysis of instance and volume snapshot download paths and when a Glance image conversion is required", "ja": "Instance Snapshot と Volume Snapshot のダウンロード経路および Glance への変換が必要な条件の分析"}, {"ko": "Glance Binary Stream 기반 Image·Snapshot 다운로드 설계와 Backend 구현 및 로컬 검증", "en": "Design and backend implementation of image and snapshot downloads via Glance binary streams, with local verification", "ja": "Glance の Binary Stream を使う Image・Snapshot ダウンロードの設計と Backend 実装およびローカル検証"}, {"ko": "Ceph Snapshot 지연 재현과 실제 전송량 및 Network 병목 실측", "en": "Reproduction of Ceph snapshot latency and measurement of actual transfer volume and the network bottleneck", "ja": "Ceph Snapshot の遅延再現と実転送量および Network ボトルネックの実測", "posts": ["writing/the-40-gib-that-did-not-move"]}]], ["Snapshot Scheduler", [{"ko": "Snapshot Schedule Policy의 등록·수정·조회·삭제 API 설계와 Backend 구현", "en": "Design and backend implementation of APIs to create, update, read, and delete snapshot schedule policies", "ja": "Snapshot Schedule Policy の登録・更新・参照・削除 API の設計と Backend 実装"}, {"ko": "Controller 다중화에서 Batch가 중복 실행되는 문제에 대한 Quartz 단일 Trigger 획득 방식 적용", "en": "Use of single-node Quartz trigger acquisition to prevent duplicate batch runs across controllers", "ja": "Controller の多重化で Batch が重複実行される問題に対する Quartz の単一 Node による Trigger 取得方式の適用"}, {"ko": "묵은 Quartz 설정과 DB Column 누락 분석 및 재등록과 Schema 보완 후 Snapshot 생성 검증", "en": "Diagnosis of stale Quartz settings and missing database columns, with snapshot creation verified after job re-registration and a schema fix", "ja": "古い Quartz 設定と DB Column 不足の分析、および再登録と Schema 補完後の Snapshot 作成の検証"}, {"ko": "동명 Schedule의 전역 `JobKey` 충돌로 인한 실행 누락 규명과 UUID 기반 식별자 제안", "en": "Identification of silent scheduling failures caused by global `JobKey` collisions and proposal for UUID-based identifiers", "ja": "同名 Schedule のグローバルな `JobKey` 衝突による実行漏れの特定と UUID ベースの識別子の提案"}, {"ko": "매번 실패하는데도 `STARTED`로 표시되던 Schedule의 원인 추적", "en": "Tracing a schedule that failed on every run while showing `STARTED`", "ja": "毎回失敗しているのに `STARTED` と表示されていた Schedule の原因の追跡", "posts": ["writing/a-schedule-that-failed-in-silence"]}, {"ko": "Quota가 보관 개수와 같을 때 Snapshot Rotation이 멈추는 원인 분석", "en": "Analysis of why snapshot rotation stops when the quota equals the retention count", "ja": "Quota が保管数と同じときに Snapshot Rotation が止まる原因の分析", "posts": ["writing/self-heal-is-not-a-fixed-number"]}]], ["Snapshot Scheduler Execution History", [{"ko": "Snapshot 미생성 사유가 Log에만 남아 운영자가 화면에서 실행 결과를 확인하기 어려웠던 문제 분석", "en": "Analysis of the operator visibility gap when missing snapshots could only be explained from logs", "ja": "Snapshot が作成されない理由が Log にしか残らず、運用者が画面で実行結果を確認しにくい問題の分析", "posts": ["writing/snapshot-scheduler-observability.ko.html"]}, {"ko": "실행당 1행과 성공·일부 실패·실패 결과 및 사유를 남기는 Append-only 이력 설계", "en": "Design of an append-only history with one row per run, three outcome states, and failure reasons", "ja": "実行ごとに1行を記録し、成功・一部失敗・失敗の結果と理由を残す Append-only 履歴の設計", "posts": ["writing/snapshot-history-result-model.ko.html"]}, {"ko": "Schedule 삭제 후에도 이력을 보존하는 조회 API와 실행 이력 Tab 제안·구현·배포", "en": "Proposal, implementation, and deployment of a history API and tab that retain records after schedule deletion", "ja": "Schedule 削除後も履歴を保持する参照 API と実行履歴 Tab の提案・実装・デプロイ", "posts": ["writing/snapshot-history-outlives-schedule.ko.html"]}, {"ko": "이력이 남지 않던 실행 경로 보완", "en": "Closing execution paths that left no history", "ja": "履歴が残らなかった実行経路の補完", "posts": ["writing/the-history-tab-that-had-a-hole"]}, {"ko": "Bootable Mount Volume 오분류를 막는 Nova Root Device 우선 판정 구현과 생성 이력 검증", "en": "Implementation of Nova root device precedence to avoid misclassifying bootable mounted volumes, with verification of the resulting history", "ja": "Bootable な Mount Volume の誤分類を防ぐ Nova Root Device 優先判定の実装と作成履歴の検証", "posts": ["writing/snapshot-root-volume-identity.ko.html"]}]], ["Backup", [{"ko": "Cinder Backup 미배포와 Ceph 설정 누락으로 인한 Volume Backup 생성·삭제 실패 분석", "en": "Analysis of volume backup creation and deletion failures caused by an undeployed Cinder Backup service and missing Ceph configuration", "ja": "Cinder Backup の未デプロイと Ceph 設定の不足による Volume Backup の作成・削除失敗の分析"}, {"ko": "Cinder Backup 배포와 NFS 환경에서 생성·삭제 성공 확인", "en": "Deployment of Cinder Backup and confirmation of successful creation and deletion in an NFS environment", "ja": "Cinder Backup のデプロイと NFS 環境での作成・削除成功の確認"}, {"ko": "OpenStack Snapshot 생성 결과와 로컬 저장 실패를 분리하는 자동 Backup 구현", "en": "Implementation of automatic local backup with a separate outcome for local storage failures", "ja": "OpenStack Snapshot の作成結果とローカル保存の失敗を分けて扱う自動 Backup の実装"}]]]],
            ["Monitoring", [["Integrated Monitoring", [{"ko": "빈 조회 결과를 0대로 보내지 않는 자원 상태 분류 설계", "en": "Design of resource status rules that do not publish an empty result as zero", "ja": "空の結果を 0 台として出さないリソース状態の分類の設計", "posts": ["writing/monitoring-empty-is-not-zero"]}, {"ko": "Cold Cache에서 SSE 데이터 일부와 REST Fallback이 어긋나 Project Box가 사라진 원인 규명", "en": "Identification of partial SSE data and a broken REST fallback as the cause of missing project tiles on a cold cache", "ja": "Cold Cache 時に SSE データの一部と REST Fallback がかみ合わず Project Box が消える原因の特定", "posts": ["writing/cold-cache-hid-the-boxes.ko.html"]}, {"ko": "현재 Topology를 재조립하고 이전 실측값만 제한적으로 승계하는 화면 데이터 처리 구현", "en": "Implementation of a view model that rebuilds the current topology and carries forward prior measurements within limits", "ja": "現在の Topology を再構成し、過去の実測値のみを制限付きで引き継ぐ画面データ処理の実装"}, {"ko": "단일 Bucket 선택으로 가상 자원 Chart의 표본이 중복되거나 누락되는 원인 실측", "en": "Measurement of duplicate and skipped virtual-resource chart samples caused by selecting a single bucket per cycle", "ja": "単一 Bucket の選択によって仮想リソース Chart のサンプルが重複・欠落する原因の実測"}, {"ko": "조회 창의 전체 표본과 서버 시각 격자를 쓰고 미수집 값을 공백으로 유지하는 물리·가상 Chart 재설계와 적용", "en": "Redesign and rollout of physical and virtual charts using full-window samples and a server-time grid, with gaps preserved for missing measurements", "ja": "参照窓の全サンプルとサーバー時刻の Grid を使い、未収集値を空白に保つ物理・仮想 Chart の再設計と適用"}]], ["Monitoring SSE", [{"ko": "SSE 정상 종료를 오류 응답으로 처리해 예외가 연쇄 발생하는 경로 규명", "en": "Identification of the exception cascade caused by treating normal SSE disconnections as error responses", "ja": "SSE の正常終了をエラー応答として扱ったことで例外が連鎖する経路の特定"}, {"ko": "끊긴 SSE 연결을 목록에서 제거하고 종료를 기록하는 방식으로 수정", "en": "Change to remove disconnected SSE clients from the registry and log the closure", "ja": "切断済み SSE 接続を一覧から除外し、終了を記録する方式への修正"}]]]],
            ["Alerting", [["Node Alarm", [{"ko": "Disk 쓰기 알람이 읽기 Metric을 참조하고 주 경계를 넘긴 Schedule에서 평가가 누락되는 원인 규명", "en": "Identification of disk-write alarms reading the wrong metric and evaluations being skipped when schedules crossed a week boundary", "ja": "Disk 書き込み Alarm が読み取り Metric を参照し、週境界をまたぐ Schedule で評価が漏れる原因の特定"}, {"ko": "Measurement와 Field를 함께 매핑하고 요일을 순환 범위로 판정하는 설계와 회귀 검증", "en": "Design of paired measurement and field mapping and wraparound weekday checks, with regression verification", "ja": "Measurement と Field を一組で対応付け、曜日を循環範囲として判定する設計と回帰検証"}]], ["GPU Alarm", [{"ko": "GPU Alarm이 첫 발송 뒤 멈추거나 매분 반복 발송되는 현상의 원인 규명", "en": "Identification of why GPU alarms went silent after the first notification or repeated every minute", "ja": "GPU Alarm が初回送信後に停止したり毎分繰り返し送信されたりする現象の原因特定"}, {"ko": "운영자 활성화 설정과 발송 억제 상태를 분리하고 전원 발송 실패에만 재시도하도록 구현", "en": "Implementation of separate operator enablement and delivery suppression states, with retries only when every recipient fails", "ja": "運用者の有効化設定と送信抑止状態を分離し、全受信者への送信が失敗した場合のみ Retry する処理の実装"}, {"ko": "Metric 판정 구간 단위 교정과 변경된 설정의 하위 발송기·수집기 재적재 및 회귀 검증", "en": "Correction of metric window units and propagation of updated settings to the sender and collector, with regression verification", "ja": "Metric 判定区間の単位修正、変更設定の送信・収集コンポーネントへの再読み込み、および回帰検証"}]], ["Kakao AlimTalk Notification", [{"ko": "이메일을 AlimTalk으로 전환하면서 사용자 Session 없는 Batch의 인증 요구 분석", "en": "Analysis of authentication requirements for sessionless batch jobs during the switch from email to AlimTalk", "ja": "メールから AlimTalk への切り替えに伴う、ユーザー Session のない Batch の認証要件の分析"}, {"ko": "Server-to-Server Token Cache와 수신자별 발송 실패 격리 설계 및 구현", "en": "Design and implementation of server-to-server token caching and per-recipient delivery failure isolation", "ja": "Server-to-Server Token Cache と受信者単位の送信失敗の分離の設計・実装"}]], ["Alarm Trigger History Analysis", [{"ko": "VM·Node·GPU Alarm의 기존 Trigger 기록 범위와 발송 결과 누락 분석", "en": "Analysis of existing trigger coverage for VM, node, and GPU alarms and the missing delivery outcomes", "ja": "VM・Node・GPU Alarm の既存 Trigger 記録範囲と送信結果の欠落の分析"}, {"ko": "발송 이후 채널과 수신자별 결과를 별도 저장하는 공통 이력 구조 제안", "en": "Proposal for a shared history model that stores the channel and per-recipient outcomes after sending", "ja": "送信後にチャネルと受信者別の結果を別途保存する共通履歴構造の提案"}]], ["Alarm History", [{"ko": "Alarm 1회에 여러 수신자가 연결되는 발송 묶음과 수신자별 결과 저장 구조 설계", "en": "Design of a delivery record with separate recipient outcomes for each alarm notification", "ja": "Alarm 1回の送信記録に複数の受信者別結果をひも付ける保存構造の設計"}, {"ko": "VM·Node·GPU 발송 이력의 적재와 검색 화면 및 Excel 내보내기 구현", "en": "Implementation of delivery history recording, search, and Excel export for VM, node, and GPU alarms", "ja": "VM・Node・GPU の送信履歴の記録と検索画面および Excel エクスポートの実装"}, {"ko": "테스트 환경에서 실제 Alarm 발화 후 발송 이력 적재 확인", "en": "Verification that a triggered alarm produced a delivery history record in the test environment", "ja": "テスト環境で実際の Alarm 発火後に送信履歴が保存されることの確認"}]]]],
            ["Network", [["Neutron Network", [{"ko": "Network 생성에서 Cinder Availability Zone을 조회하던 오류 분석과 Neutron 조회로 수정", "en": "Identification of the Cinder availability zone lookup in network creation and a fix to query Neutron", "ja": "Network 作成時に Cinder の Availability Zone を参照していた誤りの特定と Neutron 参照への修正"}, {"ko": "고정 Availability Zone Hint가 환경과 맞지 않아 Router 생성이 실패하는 조건 규명", "en": "Identification of the fixed availability zone hint that caused router creation to fail in an incompatible environment", "ja": "固定の Availability Zone Hint が環境に合わず Router の作成が失敗する条件の特定"}]], ["Floating IP", [{"ko": "추가 Floating IP 연결 실패 재현과 Horizon 대조를 통한 연결 정책 확인", "en": "Reproduction of a failed additional floating IP association and confirmation of the association policy in Horizon", "ja": "追加の Floating IP 接続失敗の再現と Horizon との比較による接続ポリシーの確認"}, {"ko": "중복 연결과 Routing 부재 사유를 전달하는 HTTP `409` 응답 처리 개선", "en": "Improvement of HTTP `409` responses to convey duplicate association and missing route errors", "ja": "重複接続と Routing 不足の理由を伝える HTTP `409` 応答処理の改善"}]]]],
            ["Load Balancer", [["Octavia Load Balancer", [{"ko": "Listener와 Pool의 허용 Protocol 조합 조사 및 Pool 설정 수정", "en": "Investigation of supported listener and pool protocol combinations and correction of pool configuration", "ja": "Listener と Pool で許容される Protocol の組み合わせの調査と Pool 設定の修正"}, {"ko": "Listener 삭제 또는 생성 Timeout 뒤 Listener를 다시 추가할 수 없는 경로 분석", "en": "Analysis of the missing listener recovery path after deletion or a creation timeout", "ja": "Listener の削除または作成 Timeout 後に再追加できなくなる経路の分析"}, {"ko": "Listener 조회와 버튼의 판단 기준 통일 및 Server의 Listener 1개 정책 검증 구현", "en": "Use of a common data source for the listener list and creation button, with server-side enforcement of the single-listener policy", "ja": "Listener 一覧と作成ボタンの判定元の統一、および Server 側での Listener 1件制限の検証実装"}, {"ko": "중복 VIP가 생성 단계에서 거절되는 동작 재현과 Neutron Port 기반 사전 검사 제안", "en": "Reproduction of duplicate VIP rejection during creation and proposal for a Neutron port precheck", "ja": "重複 VIP が作成時に拒否される動作の再現と Neutron Port に基づく事前検査の提案"}]], ["Octavia Monitoring PoC", [{"ko": "Amphora HAProxy Stats Socket의 지표 조사와 Telegraf·InfluxDB 수집 경로 구성", "en": "Investigation of Amphora HAProxy stats socket metrics and setup of collection through Telegraf and InfluxDB", "ja": "Amphora HAProxy Stats Socket の指標調査と Telegraf・InfluxDB による収集経路の構成"}, {"ko": "Load Balancer 통계 API 6종 공동 설계와 조회 로직 공동 구현 및 PoC 응답 확인", "en": "Joint design of six load balancer statistics APIs and joint implementation of their query logic, with PoC responses verified", "ja": "Load Balancer 統計 API 6種の共同設計と取得ロジックの共同実装、および PoC 応答の確認"}]]]],
            ["Authentication", [["Keycloak OIDC SSO", [{"ko": "Keystone 결합을 줄인 제품 인증 경로에서 Keycloak 연동 PoC와 API 검증", "en": "Keycloak integration PoC and API verification on a product authentication path with reduced Keystone coupling", "ja": "Keystone との結合を減らした製品認証経路での Keycloak 連携 PoC と API 検証"}, {"ko": "미가입 사용자의 가입 전환과 OIDC Logout 및 Token Revocation 흐름 설계", "en": "Design of the registration handoff for unregistered users and the combined OIDC logout and token revocation flow", "ja": "未登録ユーザーを登録へ案内する経路と OIDC Logout および Token Revocation のフロー設計"}, {"ko": "설정으로 전환 가능한 로그인·로그아웃·가입 연동 구현과 제품 Branch 검증", "en": "Implementation of configurable login, logout, and registration integration, with verification on a product branch", "ja": "設定で切り替えられるログイン・ログアウト・登録連携の実装と製品 Branch での検証"}]], ["LDAP Login", [{"ko": "제품의 Login API가 Spring Security Filter Chain을 경유하지 않는 인증 경로 분석", "en": "Analysis of the product login API path that bypassed the Spring Security filter chain", "ja": "製品の Login API が Spring Security Filter Chain を通らない認証経路の分析"}, {"ko": "Filter Chain과 LDAP Template PoC 비교를 통한 Service 계층 직접 인증안 채택", "en": "Selection of direct service-layer authentication after comparing filter chain and LDAP Template PoCs", "ja": "Filter Chain と LDAP Template の PoC 比較による Service 層での直接認証案の選定"}]], ["Shibboleth SAML SSO", [{"ko": "Shibboleth IdP 구축과 Apache·Spring Security·Keystone 기반 SP 3안 비교 시험", "en": "Setup of a Shibboleth IdP and comparative testing of Apache, Spring Security, and Keystone service provider approaches", "ja": "Shibboleth IdP の構築と Apache・Spring Security・Keystone ベースの SP 3方式の比較試験"}, {"ko": "기존 인증 구성에 맞춘 Keystone Federation 채택과 Portal·Horizon 로그인 및 로그아웃 검증", "en": "Selection of Keystone Federation to match the existing authentication setup and verification of Portal and Horizon login and logout", "ja": "既存認証構成に合わせた Keystone Federation の採用と Portal・Horizon のログインおよびログアウトの検証"}]], ["Authentication Access History", [{"ko": "새 SSO 로그인 경로의 성공과 실패를 기존 Audit Service에 연결", "en": "Integration of successful and failed logins from the new SSO flow with the existing audit service", "ja": "新しい SSO ログイン経路の成功・失敗記録と既存 Audit Service の連携"}, {"ko": "SSE 로그아웃 시 Refresh Token 삭제 전에 세션별 종료 시각을 남기는 이력 연동", "en": "Audit integration that records each session’s end time before refresh token deletion during SSE logout", "ja": "SSE ログアウト時に Refresh Token を削除する前にセッションごとの終了時刻を残す履歴連携"}]], ["SSO Session Validation", [{"ko": "상위 Portal의 검증 장애와 만료 통보가 작업 중 무경고 로그아웃으로 이어진 경로 분석", "en": "Analysis of how an upstream portal validation outage and expiry notification caused a silent logout during active work", "ja": "上位 Portal の検証障害と期限切れ通知が作業中の予告なしログアウトにつながる経路の分析"}, {"ko": "사용자 확인 후 화면을 이동시키고 장애 흔적으로 안내 문구를 고르는 강제 로그아웃 흐름 설계", "en": "Design of a forced logout flow that waits for user acknowledgment and uses recent failure signals to select the message", "ja": "ユーザーの確認後に画面を遷移させ、障害の兆候から案内文を選ぶ強制ログアウトフローの設計", "posts": ["writing/validation-failed-is-not-invalid"]}]]]],
            ["Authorization", [["Project Authorization", [{"ko": "Realm·Client 단위 Keycloak Role과 고정 JWT Claim이 Project 전환을 표현하지 못하는 한계 분석", "en": "Analysis of why realm- or client-level Keycloak roles and fixed JWT claims cannot represent project switching", "ja": "Realm・Client 単位の Keycloak Role と固定された JWT Claim では Project 切り替えを表現できないという制約の分析"}, {"ko": "Keycloak JWT는 인증에 쓰고 제품 JWT는 Project별 인가에 쓰는 이중 Token 구조 설계", "en": "Design of a two-token model using the Keycloak JWT for authentication and the product JWT for project-level authorization", "ja": "Keycloak JWT を認証に使い、製品 JWT を Project 単位の認可に使う二重 Token 構造の設計"}]]]],
            ["RBAC", [["Project RBAC", [{"ko": "첫 Role만 적용한 Blocklist로 화면에서 허용한 동작을 API가 차단하는 원인 규명", "en": "Identification of first-role-only blocklist evaluation as the reason the API blocked actions enabled in the UI", "ja": "先頭の Role だけを適用する Blocklist により、画面で許可された操作を API が拒否する原因の特定"}, {"ko": "현재 Project의 Role별 Blocklist 교집합으로 화면과 Server 판정 일치", "en": "Alignment of UI and server decisions using the intersection of role blocklists in the current project", "ja": "現在の Project における Role 別 Blocklist の積集合による画面と Server の判定の統一"}, {"ko": "SSO 재로그인 때 이전 Role이 남는 Cache 원인 확인과 사용자 단위 무효화 구현", "en": "Identification of stale cached roles at SSO re-login and implementation of per-user invalidation", "ja": "SSO 再ログイン時に以前の Role が残る Cache の原因特定とユーザー単位の無効化の実装"}]], ["Keystone Application Credential RBAC", [{"ko": "제품 밖에서 사용되는 Application Credential의 권한 경계와 공유 계정 소유 모델 분석", "en": "Analysis of the permission boundary for application credentials used outside the product and of the shared-account ownership model", "ja": "製品外で使われる Application Credential の権限境界と共用アカウントの所有モデルの分析"}, {"ko": "Portal Role 상한과 Keystone 등록 Role의 교차 검증 및 Project·소유자 검사 설계와 구현", "en": "Design and implementation of role validation against portal role ceilings and Keystone’s role catalog, plus project and ownership checks", "ja": "Portal Role の上限と Keystone 登録 Role の突き合わせ、および Project・所有者検査の設計と実装"}, {"ko": "Unrestricted 정책의 잔여 권한 위험 문서화와 완화안 제안", "en": "Documentation of residual permission risks under the unrestricted policy and proposal of mitigations", "ja": "Unrestricted ポリシーに残る権限リスクの文書化と緩和策の提案"}]]]],
            ["Security", [["Tenant Isolation", [{"ko": "다른 Project의 비공개 Flavor가 조회되던 경로 분석과 현재 Project 기준 접근 필터 구현", "en": "Analysis of private flavors appearing across projects and implementation of a current-project access filter", "ja": "他 Project の非公開 Flavor が参照できた経路の分析と現在の Project に基づくアクセスフィルターの実装"}, {"ko": "Snapshot Scheduler 단건 API의 Project 소유권 확인과 동일한 `404` 응답 설계 및 구현", "en": "Design and implementation of project ownership checks on individual snapshot schedule APIs, with a uniform `404` response", "ja": "Snapshot Scheduler の単件 API における Project 所有権検査と統一した `404` 応答の設計・実装"}]], ["TLS", [{"ko": "인증서 등록 후에도 서비스 계정 인증이 실패해 조회가 막히는 TLS 경로 분석", "en": "Analysis of the TLS path blocking queries when service account authentication still failed after certificate registration", "ja": "証明書登録後もサービスアカウント認証が失敗し、参照が止まる TLS 経路の分析"}, {"ko": "JDK 배포판 변경과 TLS 1.2 지정 적용 후 인증 실패 해소 확인", "en": "Verification of restored authentication after changing the JDK distribution and setting TLS 1.2", "ja": "JDK ディストリビューションの変更と TLS 1.2 の指定後に認証失敗が解消したことの確認"}]], ["Browser Security", [{"ko": "CSP의 `form-action`이 SSO 로그아웃 뒤 Cross-Origin Redirect를 차단하는 경로 규명", "en": "Identification of the CSP `form-action` check blocking a cross-origin redirect after SSO logout", "ja": "CSP の `form-action` が SSO ログアウト後の Cross-Origin Redirect を遮断する経路の特定"}, {"ko": "CSP를 유지하며 JSON 응답과 Browser Navigation으로 로그아웃 이동 경로 재설계 및 구현", "en": "Redesign and implementation of logout navigation using a JSON response and browser navigation while preserving the CSP", "ja": "CSP を維持しながら JSON 応答と Browser Navigation を使うログアウト遷移経路の再設計・実装"}]], ["Security Conformance Testing", [{"ko": "OpenStack 시험 환경 구축과 VM 운용·네트워킹·파일 보호를 포함한 통제 영역 5개 시험", "en": "Setup of an OpenStack test environment and testing of five control areas including VM operations, networking, and file protection", "ja": "OpenStack の試験環境構築と VM 運用・ネットワーク・ファイル保護を含む5領域の統制試験"}, {"ko": "VM 삭제와 Network Port 조회·생성 실패의 수정 및 재시험 통과", "en": "Correction and successful retest of VM deletion and network port listing and creation failures", "ja": "VM 削除と Network Port の一覧取得・作成の失敗への修正および再試験の合格"}]]]],
            ["Release", [["Release Build", [{"ko": "v3.1·v3.2·v4.0 제품 Branch 병행 Build와 버전별 산출물 관리", "en": "Parallel builds of the v3.1, v3.2, and v4.0 product branches and management of versioned artifacts", "ja": "v3.1・v3.2・v4.0 製品 Branch の並行 Build とバージョン別成果物の管理"}, {"ko": "출시 전 Instance·Volume·Network 실패 경로의 원인 분석과 결함 수정", "en": "Diagnosis and correction of release defects in instance, volume, and network failure paths", "ja": "リリース前の Instance・Volume・Network の失敗経路の原因分析と不具合修正"}]], ["Deployment", [{"ko": "버전별 제품 Build의 시험 환경 배포와 Release Note 전달", "en": "Deployment of versioned product builds to test environments and handoff of release notes", "ja": "バージョン別製品 Build の試験環境へのデプロイと Release Note の引き渡し"}, {"ko": "장기 배포 Branch의 전용 기능과 공통 변경을 보존하는 파일별 Merge 방식 수립과 충돌 해결", "en": "Definition of a per-file merge approach and resolution of conflicts to preserve deployment-specific behavior and shared changes", "ja": "長期デプロイ Branch 固有の機能と共通変更を保持するファイル単位の Merge 方針の策定と競合解消"}, {"ko": "Merge 뒤 로그인·권한·SSE 등 회귀 7건의 원인 추적과 수정·검증", "en": "Diagnosis, correction, and verification of seven post-merge regressions across login, permissions, SSE, and related flows", "ja": "Merge 後のログイン・権限・SSE などの回帰7件の原因追跡と修正・検証"}]]]],
            ["Migration", [["Upgrade", [{"ko": "v3.2 계열 가이드와 v3.1.2 기준 Schema 차이 및 선행 변경 사항 분석", "en": "Analysis of gaps between the v3.2 upgrade guide and the v3.1.2 baseline schema, including prerequisite changes", "ja": "v3.2 系のガイドと v3.1.2 時点の Schema の差分および前提変更の分析"}, {"ko": "v3.1.2에서 v3.4.0으로 전환하는 격리 재현 Harness 설계와 구축", "en": "Design and construction of an isolated upgrade rehearsal harness for v3.1.2 to v3.4.0", "ja": "v3.1.2 から v3.4.0 への移行を隔離環境で再現する Harness の設計・構築"}, {"ko": "DB 배치 방식별 설치 및 Rollback Runbook 개정", "en": "Revision of installation and rollback runbooks for different database deployment models", "ja": "DB の配置方式別のインストールおよび Rollback Runbook の改訂"}]], ["Database Migration", [{"ko": "Schema 통합과 기존 설정 호환성 분석을 통한 백업·재구축·이관 경로 정리", "en": "Definition of a backup, rebuild, and migration path after analyzing schema consolidation and legacy configuration compatibility", "ja": "Schema 統合と既存設定の互換性を分析し、バックアップ・再構築・移行の手順を整理"}, {"ko": "공통 Column 복사와 설정 전용 처리를 분리한 로컬 이관 검증 설계 및 재현 성공 확인", "en": "Design and successful local verification of migration using shared-column copies and separate handling for settings", "ja": "共通 Column のコピーと設定専用処理を分けたローカル移行検証の設計と再現成功の確認"}]], ["Audit", [{"ko": "초기화로 사라질 작업·인증 이력의 보존 범위 분석과 Audit Table 8개 식별", "en": "Analysis of activity and authentication history at risk during reinitialization and identification of eight audit tables to preserve", "ja": "初期化で失われる作業・認証履歴の保全範囲の分析と Audit Table 8件の特定"}, {"ko": "Audit Table의 Column 호환성 대조와 백업본 이력 복사 검증", "en": "Verification of audit table column compatibility and successful history copying from backup", "ja": "Audit Table の Column 互換性の比較とバックアップからの履歴コピーの検証"}]], ["Usage History Migration", [{"ko": "Metering과 Billing 이력이 통합 Schema로 이동하는 경로와 보존 대상 Table 40개 분석", "en": "Analysis of migration to the consolidated schema and identification of 40 metering and billing tables to preserve", "ja": "Metering と Billing の履歴が統合 Schema に移る経路と保全対象 Table 40件の分析"}, {"ko": "Column 구조 비교와 백업 기반 Metering·Billing 이관의 로컬 검증", "en": "Column structure comparison and local verification of metering and billing migration from backup", "ja": "Column 構造の比較とバックアップに基づく Metering・Billing 移行のローカル検証"}]]]]
          ]], ["Hybrid Platform", [["Public Cloud API", [{"ko": "멀티클라우드 CMP 연동을 위한 KT Cloud, NHN Cloud Open API 분석과 명세서 작성", "en": "Analysis and specification of the KT Cloud and NHN Cloud Open APIs for multi-cloud CMP integration", "ja": "マルチクラウド CMP 連携のための KT Cloud、NHN Cloud Open API の分析と仕様書の作成"}, {"ko": "Postman으로 실제 요청과 응답 검증", "en": "Real requests and responses verified with Postman", "ja": "Postman による実際のリクエストとレスポンスの検証"}, {"ko": "VMware Table 정의서 작성", "en": "VMware table definitions", "ja": "VMware Table 定義書の作成"}]], ["Access Control", [{"ko": "기획 문서가 없던 접속 허용 IP 기능의 의도를 이전 담당자 확인과 회의로 파악", "en": "Intent of the undocumented allowed-IP feature recovered from the previous owner and a meeting", "ja": "企画文書がなかった接続許可 IP 機能の意図を前任者の確認と会議で把握"}, {"ko": "User Scope와 Global Scope 2계층 규칙과 미설정 시 허용 기본값 설계", "en": "Two-level rules for user and global scope, with allow as the default when unset", "ja": "User Scope と Global Scope の 2 階層ルールと未設定時は許可とする既定値の設計"}, {"ko": "관리자가 허용한 대역에서도 개인 설정 때문에 접속이 막히던 순차 AND 결함 규명", "en": "Finding that two checks chained with AND blocked users inside a range the admin had allowed", "ja": "管理者が許可した帯域でも個人設定のせいで接続が遮断されていた順次 AND の欠陥の究明"}]], ["System Management", [{"ko": "공통 코드를 삭제한 뒤 같은 이름으로 다시 만들면 과거 행위 로그가 붙어 조회되는 현상 재현", "en": "Reproduction of old action logs reappearing on a common code recreated with a deleted code's name", "ja": "共通コードを削除して同じ名前で作り直すと過去の行為ログが紐づいて表示される現象の再現"}, {"ko": "이름 기반 식별이 원인임을 규명하고 리팩터링 방향 제안", "en": "Name-based identification found as the cause, with a refactoring proposal", "ja": "名前ベースの識別が原因であることの究明とリファクタリング方針の提案"}, {"ko": "행위 로그 상태 Column 추가", "en": "Status column added to the action log", "ja": "行為ログの状態 Column の追加"}]], ["CI/CD", [{"ko": "AI 교육 플랫폼 프로젝트의 Backend, Frontend, Frontend SSL, Airflow Backend Jenkins Pipeline 4종 구축과 운영", "en": "Four Jenkins pipelines built and run for an AI education platform project: backend, frontend, frontend SSL and Airflow backend", "ja": "AI 教育プラットフォームプロジェクトの Backend、Frontend、Frontend SSL、Airflow Backend 向け Jenkins Pipeline 4 種の構築と運用"}, {"ko": "API Gateway 설정 방식 변경으로 생긴 배포 실패의 원인 규명과 설정 저장소 반영", "en": "Deployment failure traced to a changed API gateway configuration method and fixed in the configuration repository", "ja": "API Gateway の設定方式変更で起きたデプロイ失敗の原因究明と設定リポジトリへの反映"}]], ["Prediction Service", [{"ko": "VM 자원 예측 서비스 v0.5 → v0.7 고도화", "en": "VM resource prediction service upgraded from v0.5 to v0.7", "ja": "VM リソース予測サービスの v0.5 → v0.7 高度化"}, {"ko": "InfluxDB 과거 데이터와 MariaDB 예측 데이터 조회 기간을 고정값에서 설정값으로 전환", "en": "InfluxDB history and MariaDB prediction query ranges moved from fixed values to settings", "ja": "InfluxDB の過去データと MariaDB の予測データの照会期間を固定値から設定値へ転換"}, {"ko": "그래프 임계선을 설정값으로 전환해 배포 없이 기준 변경 가능", "en": "Graph threshold lines moved to settings, so the limits change without a deployment", "ja": "グラフのしきい値線を設定値へ転換し、デプロイなしで基準を変更可能に"}]]]]] },
        /* The KOSA record gives the same dates for the two earlier jobs, and a join has its matching leave (user request, 2026-12-10). */
        { date: "2023-07-19",
          links: [["Megazone Cloud", "https://www.megazone.com"]],
          status: ["leave"],
          text: "Megazone Cloud AWS Solutions Architect",
          text_ko: "Megazone Cloud AWS Solutions Architect",
          text_ja: "Megazone Cloud AWS Solutions Architect" },
        { date: "2023-03-20",
          links: [["Megazone Cloud", "https://www.megazone.com"]],
          status: ["join"],
          text: "Megazone Cloud AWS Solutions Architect",
          text_ko: "Megazone Cloud AWS Solutions Architect",
          text_ja: "Megazone Cloud AWS Solutions Architect",
          /* Onboarding simulation training with a fictional customer; source career/resume/megazonecloud/README.md in storage. */
          points: [["Architecture Design", [{"ko": "개발 VPC와 운영 VPC 분리, 개발 VPC 단일 구성으로 비용 절감", "en": "Separate development and production VPCs, with a single-instance development VPC to save cost", "ja": "開発 VPC と運用 VPC の分離と、開発 VPC の単一構成によるコスト削減"}, {"ko": "RDS 동기 복제와 Redis 비동기 복제를 구분한 3 Tier 설계", "en": "Three-tier design that separates synchronous RDS replication from asynchronous Redis replication", "ja": "RDS の同期レプリケーションと Redis の非同期レプリケーションを区別した 3 Tier 設計"}, {"ko": "Aurora 대비 17% 저렴한 RDS Multi-AZ, AZ별 NAT Gateway 등 단가 근거를 붙인 서비스 선택", "en": "Service choices backed by unit prices, such as RDS Multi-AZ at 17% below Aurora and one NAT Gateway per AZ", "ja": "Aurora より 17% 安い RDS Multi-AZ、AZ ごとの NAT Gateway など単価の根拠を添えたサービス選定"}, {"ko": "단계별 발표와 3라운드 피드백 반영 재설계", "en": "Stage reviews and a redesign over three rounds of feedback", "ja": "段階ごとの発表と 3 ラウンドのフィードバックを反映した再設計"}]], ["Migration Strategy", [{"ko": "TTL 선하향을 포함한 도메인 이관 6단계 설계", "en": "Six-step domain migration plan that lowers the TTL first", "ja": "TTL を先に下げる手順を含むドメイン移行 6 段階の設計"}, {"ko": "용량과 대역폭으로 산정한 데이터 이관 시간과 이관 서비스 10종 비교", "en": "Data transfer time estimated from size and bandwidth, and ten migration services compared", "ja": "容量と帯域から見積もったデータ移行時間と移行サービス 10 種の比較"}, {"ko": "Binary Log 복제로 Downtime을 줄이는 DB 이관 4단계 설계", "en": "Four-step database migration plan that shortens downtime with binary log replication", "ja": "Binary Log レプリケーションで Downtime を短くする DB 移行 4 段階の設計"}, {"ko": "고객사 공동 수행을 반영한 2주 WBS와 R&R", "en": "Two-week WBS and roles that put the customer in every stage but the build", "ja": "顧客との共同作業を反映した 2 週間の WBS と R&R"}]], ["Implementation", [{"repo": "lkhun9311/st_plumm_commerce", "ko": "Java 11, Spring Boot Backend의 S3 Upload와 Redis Cache 연동 구현", "en": "S3 upload and Redis cache integration in a Java 11 Spring Boot backend", "ja": "Java 11、Spring Boot の Backend における S3 Upload と Redis Cache 連携の実装"}, {"ko": "IP 대신 Security Group을 Source로 거는 계층별 Security Group 구성", "en": "Per-tier security groups that reference other security groups instead of IP ranges", "ja": "IP の代わりに Security Group を Source に指定する階層ごとの Security Group 構成"}, {"ko": "CloudFront OAC와 VPC Endpoint 조건으로 경로를 나눈 S3 Bucket 정책", "en": "S3 bucket policy that separates the CloudFront OAC path from the VPC endpoint path", "ja": "CloudFront OAC と VPC Endpoint の条件で経路を分けた S3 Bucket ポリシー"}, {"ko": "S3의 Dump를 Stream으로 RDS에 복원한 DB 이관 실행과 조회 검증", "en": "Database migration run by streaming a dump from S3 into RDS, verified by query", "ja": "S3 の Dump を Stream で RDS に復元した DB 移行の実行と照会による検証"}]], ["Requirements Analysis", [{"ko": "온보딩 Simulation Training에서 IDC 단일 서버로 운영하다 연 4회 이벤트마다 서버와 DB가 멈추던 가상 E-Commerce 고객 분석", "en": "Analysis of a fictional e-commerce customer in the onboarding simulation training, running on one IDC server whose server and database went down at each of four yearly events", "ja": "オンボーディングの Simulation Training で、IDC の単一サーバーで運用し年 4 回のイベントごとにサーバーと DB が止まっていた架空の E-Commerce 顧客の分析"}, {"ko": "고가용성, 탄력성, 글로벌 확장 등 요구 7건을 Multi-AZ, Auto Scaling, CloudFront, Bastion, CI/CD, NAT Gateway, RDS 결정으로 매핑", "en": "Mapping of seven requirements such as availability, elasticity and global reach to Multi-AZ, Auto Scaling, CloudFront, Bastion, CI/CD, NAT Gateway and RDS decisions", "ja": "高可用性、弾力性、グローバル展開など要件 7 件の Multi-AZ、Auto Scaling、CloudFront、Bastion、CI/CD、NAT Gateway、RDS への対応付け"}]], ["Demo", [{"ko": "GitHub Actions, S3, CodeDeploy CI/CD와 배포 뒤 CloudFront Cache 무효화", "en": "CI/CD with GitHub Actions, S3 and CodeDeploy, ending with a CloudFront cache invalidation", "ja": "GitHub Actions、S3、CodeDeploy による CI/CD とデプロイ後の CloudFront Cache 無効化"}, {"ko": "CodeDeploy Blue/Green 배포 실행", "en": "CodeDeploy Blue/Green deployment run", "ja": "CodeDeploy Blue/Green デプロイの実行"}, {"ko": "부하 시험으로 Auto Scaling Scale-out과 CPU 분산 실측", "en": "Load test that measured an Auto Scaling scale-out and the CPU spread", "ja": "負荷試験による Auto Scaling の Scale-out と CPU 分散の実測"}, {"ko": "WAF Web ACL 국가 차단 동작 확인", "en": "WAF web ACL country block verified", "ja": "WAF Web ACL の国別ブロックの動作確認"}]]] },
        { date: "2023-03-03",
          links: [["I2MAX", "https://www.i2max.co.kr"]],
          status: ["leave"],
          text: "I2MAX Salesforce Commerce Cloud Backend Engineer",
          text_ko: "I2MAX Salesforce Commerce Cloud Backend Engineer",
          text_ja: "I2MAX Salesforce Commerce Cloud Backend Engineer" },
        { date: "2022-11-21",
          links: [["I2MAX", "https://www.i2max.co.kr"]],
          status: ["join"],
          text: "I2MAX Salesforce Commerce Cloud Backend Engineer",
          text_ko: "I2MAX Salesforce Commerce Cloud Backend Engineer",
          text_ja: "I2MAX Salesforce Commerce Cloud Backend Engineer",
          /* New-hire OJT tasks; source career/resume/i2max/README.md in storage. */
          points: [["SFCC Extension", [{"ko": "신입 OJT 과제로 상품명 클릭을 기록하는 Custom Object와 Service 정의", "en": "Custom Object and Service that record product name clicks, built as a new-hire OJT task", "ja": "新人 OJT 課題として、商品名のクリックを記録する Custom Object と Service の定義"}, {"ko": "SFRA 기본 Cartridge를 덮어쓰는 별도 Cartridge 구성", "en": "Separate cartridge that overrides the base SFRA cartridge", "ja": "SFRA の基本 Cartridge を上書きする別 Cartridge の構成"}, {"ko": "ISML, Controller, Service 계층으로 상품 클릭 이력 기능 구현", "en": "Product click history built through ISML, controller and service layers", "ja": "ISML、Controller、Service の各層による商品クリック履歴機能の実装"}, {"ko": "Business Manager Attribute와 코드 요청의 `c_` 접두어 차이 발견", "en": "Finding that code requests need the `c_` prefix that Business Manager attributes omit", "ja": "Business Manager の Attribute とコードのリクエストにおける `c_` 接頭辞の違いの発見"}, {"ko": "Postman과 Business Manager로 저장 결과 검증", "en": "Stored results verified with Postman and Business Manager", "ja": "Postman と Business Manager による保存結果の検証"}]], ["Board REST API", [{"ko": "Node.js, Express 서버의 Account Manager Token 발급과 OCAPI Data API 연동", "en": "Account Manager token issuance and OCAPI Data API calls from a Node.js Express server", "ja": "Node.js、Express サーバーの Account Manager Token 発行と OCAPI Data API 連携"}, {"ko": "게시글 생성, 수정, 삭제 Route 구현과 Business Manager 확인", "en": "Create, update and delete routes for posts, checked in Business Manager", "ja": "投稿の作成、更新、削除 Route の実装と Business Manager での確認"}, {"ko": "제목 대신 UUID를 Key로 써야 하는 한계 기록", "en": "Limitation noted: records should be keyed by UUID, not title", "ja": "タイトルの代わりに UUID を Key にすべきという限界の記録"}, {"ko": "개발 환경 구성 절차 문서화", "en": "Development environment setup documented", "ja": "開発環境の構成手順の文書化"}]], ["Demo", [{"ko": "SFCC Demo Site 설계 참여", "en": "Contribution to the SFCC demo site design", "ja": "SFCC Demo Site の設計への参加"}]]] }
      ]
    },

    /* Merged pull requests the author opened in projects maintained by others (user decision, 2026-12-08).
       Each line was read from GitHub with `gh pr view`: author lkhun9311, state MERGED, title as merged.
       `rank` marks the featured five shown on the home page, in that order, by value to an AI infrastructure hiring reader (user request, 2026-12-11).
       `post` links a case study under Writing when one exists. */
    /* Tests and reproductions run on pull requests opened by others (user decision, 2026-12-08).
       A row with no outcome, such as an unanswered review on a pull request that replaced my own closed one, is left out (user decision, 2026-12-11).
       The row links my own comment; the pull request, its change and its numbers stay its author's.
       A Feedback list joins here once a comment with concrete code evidence exists. */
    osstesting: {
      items: [
        {"repo": "vllm-project/vllm", "number": 69887, "date": "2026-12-08", "github": "https://github.com/vllm-project/vllm/pull/69887", "author": "YaoleWu", "reporter": "tanpinsiang", "evidence": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7504240945", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7504240945"}, {"k": "report", "url": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7485144857"}, {"label": "PR #61625", "url": "https://github.com/vllm-project/vllm/pull/61625"}], "title": "Reproduced an output mismatch when a one-token prompt joins a running speculative decode", "title_ko": "한 토큰 프롬프트가 진행 중인 Speculative Decoding에 합류할 때의 출력 불일치 재현", "title_ja": "1 トークンのプロンプトが実行中の Speculative Decoding に合流したときの出力不一致を再現", "desc": "Ran a model-level test on an A10G with Qwen3.5-0.8B (GDN) and ngram_gpu (K=3), comparing each one-token prompt run alone with the same prompt joining a running decode. The top-2 check failed on main (04493a5) and passed in 3 of 3 runs with a local num_computed_tokens > 0 guard. The top-5 check also passed on main. The PR branch itself was not run.", "desc_ko": "A10G에서 Qwen3.5-0.8B(GDN)와 ngram_gpu(K=3)로, 한 토큰 프롬프트를 혼자 돌린 출력과 진행 중인 Decoding에 합류시킨 출력을 비교하는 테스트를 돌렸습니다. main(04493a5)에서는 top-2 검사가 실패했습니다. 로컬에서 num_computed_tokens > 0 조건을 넣자 3회 모두 통과했습니다. top-5 검사로는 main도 통과했습니다. PR 브랜치 자체는 돌리지 않았습니다.", "desc_ja": "A10G 上で Qwen3.5-0.8B(GDN)と ngram_gpu(K=3)を使い、1 トークンのプロンプトを単独で実行した出力と、実行中のデコードに合流させた出力を比べるテストを実行しました。main(04493a5)では top-2 の検査が失敗し、ローカルで num_computed_tokens > 0 の条件を加えると 3 回とも通りました。top-5 の検査では main も通りました。PR ブランチ自体は実行していません。"},
        {"repo": "vllm-project/vllm", "number": 65159, "date": "2026-12-05", "github": "https://github.com/vllm-project/vllm/pull/65159", "author": "Aravind0403", "evidence": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7432493839", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7432493839"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7453340689"}], "title": "Fuzzed the KV load-failure paths before and after the stale-output drain", "title_ko": "KV Load 실패 경로를 Fuzzing해 Stale Output Drain 수정 전후를 비교함", "title_ja": "KV Load 失敗の経路を Fuzzing し、Stale Output Drain の修正前後を比較", "desc": "Ran a seeded fuzzer over the scheduler's KV load-failure paths, with a real AsyncScheduler and a simulated connector and runner. At main d4d5313, async recompute stalled in 65/200 seeds. With this PR (af6d841) applied, 200/200 drained. At the PR head f7427ed, one seed still hung (chunked profile, seed 128), matching a shared-prefix case planned for a follow-up. Adding the pending_tokens line from that follow-up's candidate brought the hangs to 0 across 3 profiles × 200 seeds. The PR is still open.", "desc_ko": "실제 AsyncScheduler와 Simulation한 Connector, Runner로 Scheduler의 KV Load 실패 경로에 Seed 기반 Fuzzer를 돌렸습니다. main d4d5313에서는 Async recompute가 200개 Seed 중 65개에서 멈췄습니다. 이 PR(af6d841)을 적용하면 200/200이 모두 비워졌습니다. PR head f7427ed에서는 Seed 하나가 여전히 멈췄습니다(chunked Profile, Seed 128). 이 경우는 후속 PR로 계획된 Shared Prefix 케이스와 모양이 같았습니다. 그 후보 수정의 pending_tokens 한 줄을 더하자 3 Profile × 200 Seed에서 멈춤이 0건이 됐습니다. PR은 아직 열려 있습니다.", "desc_ja": "実際の AsyncScheduler と、Simulation した Connector と Runner を使い、Scheduler の KV Load 失敗経路に Seed ベースの Fuzzer を実行しました。main d4d5313 では Async recompute が 200 Seed のうち 65 で停止しました。この PR(af6d841)を適用すると 200/200 がすべて排出されました。PR head f7427ed では 1 つの Seed がまだ止まり(chunked Profile、Seed 128)、後続 PR で予定されている Shared Prefix のケースと同じ形でした。その候補修正の pending_tokens の 1 行を加えると、3 Profile × 200 Seed で停止は 0 件になりました。PR はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 51984, "date": "2026-12-04", "github": "https://github.com/sgl-project/sglang/pull/51984", "author": "adiggo", "evidence": "https://github.com/sgl-project/sglang/pull/51984#issuecomment-7417489262", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/pull/51984#issuecomment-7417489262"}], "title": "Re-measured Mamba2 kernel precompilation on an A10G at the author's request", "title_ko": "작성자 요청으로 A10G에서 Mamba2 Kernel 사전 컴파일 효과 재측정", "title_ja": "作成者の依頼で A10G 上の Mamba2 カーネル事前コンパイルの効果を再測定", "desc": "Nemotron-H-4B with chunked prefill 2048 at ab20b5de, main (4e0fd052) against the PR, with the Rust TreeCore in both arms. Mamba2 compiles after ready went from 48 to 0, first-burst TTFT p99 from 76.3 s to 42.1 s, and launch to ready from 155.0 s to 172.3 s. c16 ITL stayed at 23.4 ms. The unified-memory layout was not measured.", "desc_ko": "ab20b5de 기준으로 Nemotron-H-4B(chunked prefill 2048)에서 main(4e0fd052)과 PR을 비교했습니다. 두 쪽 모두 Rust TreeCore를 썼습니다. 준비 뒤 Mamba2 컴파일은 48건에서 0건으로, 첫 요청 묶음의 TTFT p99는 76.3초에서 42.1초로 줄었습니다. 시작부터 준비까지는 155.0초에서 172.3초로 늘었습니다. c16 ITL은 23.4ms로 같았습니다. Unified Memory 배치는 측정하지 않았습니다.", "desc_ja": "ab20b5de の時点で Nemotron-H-4B(chunked prefill 2048)を使い、main(4e0fd052)と PR を比べました。どちらも Rust TreeCore を使っています。準備完了後の Mamba2 コンパイルは 48 件から 0 件に、最初のリクエスト群の TTFT p99 は 76.3 秒から 42.1 秒に減りました。起動から準備完了までは 155.0 秒から 172.3 秒に増えました。c16 ITL は 23.4ms で変わりませんでした。Unified Memory の配置は測っていません。"},
        {"repo": "ai-dynamo/dynamo", "number": 19131, "date": "2026-12-02", "github": "https://github.com/ai-dynamo/dynamo/pull/19131", "author": "Yuzu23", "evidence": "https://github.com/ai-dynamo/dynamo/pull/19131#pullrequestreview-6152034111", "links": [{"k": "review", "url": "https://github.com/ai-dynamo/dynamo/pull/19131#pullrequestreview-6152034111"}], "title": "Reviewed the LWS rank expansion fix and confirmed the tests fail without it", "title_ko": "LWS Rank 확장 수정을 Review하고 수정 없이는 테스트가 실패함을 확인함", "title_ja": "LWS Rank 展開の修正をレビューし、修正がないとテストが失敗することを確認", "desc": "Reverting backend_vllm.go:900 made the four LWS cases fail with LWS_WORKER_INDEX: not found. With the fix all five passed, and go test ./internal/dynamo/... and go vet passed locally. Checked the other GetNodeRank() callers and found this was the only nested case. Grove's $((GROVE_PCLQ_POD_INDEX + 1)) does not match k8sVarPattern and stays unchanged. The PR is still open.", "desc_ko": "backend_vllm.go:900을 되돌리면 LWS 케이스 네 개가 LWS_WORKER_INDEX: not found로 실패했습니다. 수정을 넣으면 다섯 개가 모두 통과했습니다. 로컬에서 go test ./internal/dynamo/...와 go vet도 통과했습니다. 다른 GetNodeRank() 호출부를 살펴 중첩된 경우는 이곳뿐임을 확인했습니다. Grove의 $((GROVE_PCLQ_POD_INDEX + 1))은 k8sVarPattern에 맞지 않아 바뀌지 않습니다. PR은 아직 열려 있습니다.", "desc_ja": "backend_vllm.go:900 を戻すと、LWS の 4 ケースが LWS_WORKER_INDEX: not found で失敗しました。修正ありでは 5 件すべてが通り、ローカルで go test ./internal/dynamo/... と go vet も通りました。他の GetNodeRank() の呼び出し元を確認し、入れ子になるのはここだけであることを確かめました。Grove の $((GROVE_PCLQ_POD_INDEX + 1)) は k8sVarPattern に一致せず、変わりません。PR はまだ開いています。"},
        {"repo": "ros-controls/ros2_control", "number": 3815, "date": "2026-11-26", "github": "https://github.com/ros-controls/ros2_control/issues/3815", "author": "christophfroehlich", "evidence": "https://github.com/ros-controls/ros2_control/issues/3815#issuecomment-7185694562", "links": [{"k": "comment", "url": "https://github.com/ros-controls/ros2_control/issues/3815#issuecomment-7185694562"}], "title": "Counted the flaky spawner test's CI failures and ran it 644 times locally", "title_ko": "불안정한 Spawner 테스트의 CI 실패를 집계하고 로컬에서 644회 실행함", "title_ja": "不安定な Spawner テストの CI 失敗を集計し、ローカルで 644 回実行", "desc": "Went through recent CI runs: the test failed 8 times in about 85 runs of the lyrical, rolling and Debian jobs, and 0 times in about 115 runs on Python 3.12 or older. In every failure the spawner was still alive when timeout --signal=KILL 30 killed it. Split the failures by the last spawner log line into two shapes: 6 on Cyclone with Python 3.14 and 2 on Debian with Fast DDS. Could not reproduce it locally, with 0/644 runs failing in the lyrical and rolling images with and without CPU load. No root cause was found. Proposed running the spawner with PYTHONFAULTHANDLER=1 so the next failure prints the hung stack. The issue is still open.", "desc_ko": "최근 CI 실행을 살펴봤습니다. lyrical, rolling, Debian Job의 약 85회 실행에서 8번 실패했습니다. Python 3.12 이하의 약 115회 실행에서는 한 번도 실패하지 않았습니다. 모든 실패에서 Timeout --signal=KILL 30이 Process를 죽일 때 Spawner가 아직 살아 있었습니다. Spawner의 마지막 Log 줄로 실패를 두 유형으로 나눴습니다. Python 3.14의 Cyclone에서 6건, Fast DDS의 Debian에서 2건입니다. 로컬에서는 재현하지 못했습니다. lyrical과 rolling Image에서 CPU 부하를 주거나 주지 않고 돌린 결과는 0/644였습니다. 근본 원인은 찾지 못했습니다. 다음 실패 때 멈춘 Stack이 찍히도록 Spawner를 PYTHONFAULTHANDLER=1로 돌리자고 제안했습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "最近の CI 実行を調べました。lyrical、rolling、Debian の Job では約 85 回の実行で 8 回失敗し、Python 3.12 以前の約 115 回では 0 回でした。すべての失敗で、Timeout --signal=KILL 30 が終了させた時点で Spawner はまだ動いていました。Spawner の最後の Log 行で失敗を 2 つの型に分けました。Python 3.14 の Cyclone で 6 件、Fast DDS の Debian で 2 件です。ローカルでは再現できず、lyrical と rolling のイメージで CPU 負荷の有無を変えた結果は 0/644 でした。根本原因は見つかっていません。次の失敗で止まった Stack が出るよう、Spawner を PYTHONFAULTHANDLER=1 で動かすことを提案しました。Issue はまだ開いています。"},
        {"repo": "llm-d/llm-d-router", "number": 4525, "date": "2026-11-25", "github": "https://github.com/llm-d/llm-d-router/pull/4525", "author": "dundysm", "evidence": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6050177928", "links": [{"k": "review", "url": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6050177928"}, {"k": "approve", "url": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6151889563"}], "title": "Checked a prefix-cache fix against my A10G measurements and found a block-size gap", "title_ko": "Prefix Cache 수정을 A10G 실측값과 대조해 Block 크기가 다를 때의 차이를 찾음", "title_ja": "Prefix Cache の修正を A10G の実測値と照らし、Block サイズが違うときのずれを見つけた", "desc": "With router and engine block size 64, the capped match gave 448 and 512 tokens, the same as vLLM served in my #4373 measurements (vLLM v0.34.0, A10G). With the router default of 16 the prediction was 496 against 448 served, so I asked the README and release note to limit the claim to equal block sizes, and asked for per-prompt and multimodal tests. After both changes I ran the package tests on ec6fe436 and approved. The PR was merged.", "desc_ko": "Router와 Engine의 Block 크기가 모두 64일 때 수정된 매칭은 448, 512 Token으로, #4373에서 제가 측정한 vLLM 서빙 값(vLLM v0.34.0, A10G)과 같았습니다. Router 기본값 16에서는 예측이 496, 실제 서빙은 448이었습니다. 그래서 README와 릴리스 노트의 범위를 Block 크기가 같을 때로 좁혀 달라고 요청했습니다. 프롬프트별 상한과 멀티모달 테스트도 더해 달라고 했습니다. 두 가지가 반영된 뒤 ec6fe436에서 패키지 테스트를 돌려 보고 승인했습니다. PR은 병합됐습니다.", "desc_ja": "Router と Engine の Block サイズがどちらも 64 のとき、修正後のマッチは 448 と 512 Token で、#4373 で私が測った vLLM の提供値(vLLM v0.34.0、A10G)と同じでした。Router の既定値 16 では予測が 496、実際は 448 でした。そこで README とリリースノートを Block サイズが同じ場合に絞ること、プロンプトごとの上限とマルチモーダルのテストを足すことを頼みました。両方が入った後に ec6fe436 でパッケージのテストを実行し、承認しました。PR はマージされました。"},
        {"repo": "llm-d/llm-d-router", "number": 4491, "date": "2026-11-25", "github": "https://github.com/llm-d/llm-d-router/issues/4491", "author": "mfournioux", "evidence": "https://github.com/llm-d/llm-d-router/issues/4491#issuecomment-7362344959", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/4491#issuecomment-7149862713"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/4491#issuecomment-7362344959"}], "title": "Reproduced a throughput-ratio shift from published router traces and scoped a capacity scorer", "title_ko": "공개된 Router Trace에서 처리량 비율 변화를 재현하고 용량 기반 Scorer의 범위를 정함", "title_ja": "公開された Router Trace からスループット比の変化を再現し、容量ベースの Scorer の範囲を整理", "desc": "Recomputed from manasvin24's published per-request traces the AWQ/INT8 shift from 1.41x to 1.17x, and argued that a label capacity should be a prior that measurements refine. Found that after #4325 endpointOverrides let concurrency-detector filter each endpoint at its own limit, but nothing biases traffic toward the larger GPU below those limits. Noted that inflight-load-producer counts a request only in PreRequest, after the pick, so a burst would read stale counts and the scorer needs a reservation taken at selection time. The traces cover quantization modes on one A100 type, not mixed GPU generations. No scorer code was run. The issue is still open.", "desc_ko": "manasvin24가 공개한 요청별 Trace로 AWQ/INT8 비율이 1.41x에서 1.17x로 바뀌는 결과를 다시 계산했습니다. 그래서 Label로 준 용량은 고정값이 아니라 측정으로 보정할 초기값이어야 한다고 적었습니다. #4325 이후 endpointOverrides로 concurrency-detector가 Endpoint마다 자기 한도에서 걸러 내는 것을 확인했습니다. 다만 그 한도 아래에서는 큰 GPU 쪽으로 Traffic을 기울이는 장치가 없습니다. inflight-load-producer는 선택 뒤 PreRequest에서만 요청을 셉니다. 그래서 동시 Burst는 낡은 값을 읽습니다. Scorer에는 선택 시점의 예약이 필요하다고 짚었습니다. Trace는 A100 한 종류의 양자화 방식 비교이며 GPU 세대가 섞인 경우는 아닙니다. Scorer 코드는 돌리지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "manasvin24 が公開したリクエストごとの Trace から、AWQ/INT8 の比が 1.41x から 1.17x に変わる結果を再計算しました。Label で与える容量は固定値ではなく、測定で補正する初期値にすべきだと書きました。#4325 以降、endpointOverrides により concurrency-detector が Endpoint ごとの上限で絞り込むことを確認しました。ただしその上限より下では、大きい GPU に Traffic を寄せる仕組みがありません。inflight-load-producer は選択後の PreRequest でしかリクエストを数えないため、同時 Burst では古い値を読みます。Scorer には選択時点の予約が必要だと指摘しました。Trace は A100 1 種類での量子化方式の比較で、GPU 世代の混在ではありません。Scorer のコードは実行していません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 69095, "date": "2026-11-22", "coauthored": true, "github": "https://github.com/vllm-project/vllm/pull/69095", "author": "ZYZ666-RGB", "evidence": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7072935553", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7072935553"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7120656858"}, {"label": "b44db52a", "url": "https://github.com/vllm-project/vllm/pull/69095/commits/b44db52a2eae816f7a038d263de6c09dc511b655"}, {"label": "c4b4fc6a", "url": "https://github.com/vllm-project/vllm/pull/69095/commits/c4b4fc6a1602c4ba029a9e0f4e8bb73b766746cf"}], "title": "Found three HF3FS load-failure cases with tests; the author took my fix and test commits", "title_ko": "HF3FS 로드 실패 처리의 결함 세 가지를 테스트로 찾음: 수정과 테스트 Commit이 PR에 반영됨", "title_ja": "HF3FS のロード失敗処理の不具合 3 件をテストで見つけ、修正とテストの Commit が PR に取り込まれた", "desc": "Ran my tests from #69058 against the PR head (bb14b997); three failed: an assertion when a request finishes during its load, a wrong save boundary when only a later batch fails, and a reused block id marking another request as failed. I shared a fix branch, and the author added my two commits (b44db52a, c4b4fc6a) to the PR. On the next head (86ecdd70) the three cases passed on CPU (7 passed, 1 skipped). Not run on a GPU. The PR is still open.", "desc_ko": "#69058용으로 쓴 테스트를 PR head(bb14b997)에 돌리자 세 가지가 실패했습니다. 로드 중에 요청이 끝나면 assertion이 났습니다. 뒤쪽 배치만 실패하면 저장 경계가 틀렸습니다. 재사용된 Block ID가 다른 요청을 실패로 표시했습니다. 수정 브랜치를 공유하자 작성자가 제 Commit 두 개(b44db52a, c4b4fc6a)를 PR에 넣었습니다. 다음 head(86ecdd70)에서 세 경우가 CPU에서 통과했습니다(7 passed, 1 skipped). GPU에서는 돌리지 않았습니다. PR은 아직 열려 있습니다.", "desc_ja": "#69058 用に書いたテストを PR の head(bb14b997)で実行し、3 件が失敗しました。ロード中にリクエストが終わると assertion が起き、後ろのバッチだけが失敗すると保存の境界がずれ、再利用された Block ID が別のリクエストを失敗扱いにしていました。修正ブランチを共有し、作成者が私の Commit 2 件(b44db52a、c4b4fc6a)を PR に取り込みました。次の head(86ecdd70)では 3 件とも CPU で通りました(7 passed、1 skipped)。GPU では実行していません。PR はまだ開いています。"},
        {"repo": "llm-d/llm-d-router", "number": 1598, "date": "2026-11-22", "github": "https://github.com/llm-d/llm-d-router/issues/1598", "author": "elevran", "evidence": "https://github.com/llm-d/llm-d-router/issues/1598#issuecomment-7179317697", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/1598#issuecomment-7076295278"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/1598#issuecomment-7179317697"}], "title": "Ran a single-seed pilot of #4313 on four A10Gs and reported it as inconclusive", "title_ko": "A10G 네 장에서 #4313의 단일 Seed Pilot을 돌리고 판단할 수 없는 결과로 보고함", "title_ja": "A10G 4 枚で #4313 の単一 Seed の Pilot を実行し、判断できない結果として報告", "desc": "On g5.12xlarge (4× A10G) with vLLM 0.34.0 and Qwen2.5-3B, ran 64-request bursts with three engines each holding a 4,000-token prefill and one engine idle, 12 bursts per arm. The busiest engine's mean share was 21.3 of 64 with the optimized-baseline profile, 21.0 with #4313 at d44cd676, and 16.0 with round-robin. Placing requests one at a time by least tokens gives 22. Reported that the shift from 21.33 to 21.00 in one seed cannot be told apart from noise. The announced main run was not done, the default profile was not run, and scoreAtPick was not in the tested build. The issue is still open.", "desc_ko": "g5.12xlarge(4× A10G)에서 vLLM 0.34.0과 Qwen2.5-3B로 요청 64개짜리 Burst를 돌렸습니다. Engine 세 개는 각각 4,000 Token Prefill을 처리 중이었고 하나는 비어 있었습니다. 조건마다 Burst는 12번이었습니다. 가장 바쁜 Engine이 받은 평균 몫은 64개 중 optimized-baseline Profile이 21.3이었습니다. d44cd676의 #4313은 21.0이었습니다. round-robin은 16.0이었습니다. 요청을 하나씩 가장 적은 Token 쪽에 배치하면 22가 됩니다. Seed 하나에서 21.33이 21.00으로 바뀐 차이는 Noise와 구분할 수 없다고 보고했습니다. 예고했던 본 실행은 하지 않았습니다. 기본 Profile은 돌리지 않았습니다. 시험한 Build에는 scoreAtPick이 없었습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "g5.12xlarge(4× A10G)で vLLM 0.34.0 と Qwen2.5-3B を使い、64 リクエストの Burst を実行しました。Engine 3 つはそれぞれ 4,000 Token の Prefill を処理中で、1 つは空いていました。条件ごとに Burst は 12 回です。最も忙しい Engine の平均の取り分は 64 のうち、optimized-baseline Profile で 21.3、d44cd676 の #4313 で 21.0、round-robin で 16.0 でした。リクエストを 1 つずつ最も Token の少ない Engine に置くと 22 になります。1 つの Seed で 21.33 が 21.00 に変わった差は Noise と区別できないと報告しました。予告した本実行は行っておらず、デフォルトの Profile も動かしておらず、試した Build には scoreAtPick が入っていませんでした。Issue はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 52056, "date": "2026-11-21", "github": "https://github.com/sgl-project/sglang/pull/52056", "author": "QNan0513", "evidence": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7062499214", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7062499214"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7072806729"}, {"label": "a20bc9df", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/a20bc9df735c01ee268e15559c5829f3f2e2cf1f"}, {"label": "060c4bc6", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/060c4bc64fdb169a1b95219ef1e95235f7b66417"}, {"label": "d4896bb7", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/d4896bb7eeab60c71b8374c833a52c9a248bc20f"}, {"label": "4b8d4f09", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/4b8d4f09b45f4608f00054be114f366e9112467d"}, {"label": "d7ed4c6c", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/d7ed4c6c0066e6350377eac769b3231112326ec4"}], "coauthored": true, "title": "Checked the bootstrap room binding on CPU and contributed five fix and test commits", "title_ko": "Bootstrap Room 바인딩을 CPU에서 검증하고 수정 및 테스트 Commit 5개를 기여함", "title_ja": "Bootstrap Room のバインディングを CPU で検証し、修正とテストのコミット 5 件を提供", "desc": "The CPU checks found four issues: inputs missing from the transfer fingerprint (input_embeds, positional overrides, the LoRA adapter), a duplicate prefill sender under prefill_complete failing the owner's room, shared room state cleared while another sender still holds the claim, and multimodal fingerprint mismatches. Reproduced the owner's poll() changing from Bootstrapping to Failed with the test helpers. Five commits authored by lkhun9311 are in the PR: the fingerprint inputs, the LoRA adapter in the rebootstrap payload, a truncated-rebootstrap test and failing only the duplicate sender. On the new head dd674cb0 the disaggregation unit tests gave 620 passed, with the same 14 environment-only failures as before. GPU end-to-end validation of these additions was not run. The PR is still open.", "desc_ko": "CPU 검사에서 찾은 문제는 네 가지입니다. Transfer Fingerprint에서 빠진 입력(input_embeds, positional override, LoRA Adapter), prefill_complete에서 중복 Prefill 송신자가 원래 Room을 실패시키는 문제, 다른 송신자가 아직 Claim을 쥔 상태에서 공유 Room 상태가 지워지는 문제, Multimodal Fingerprint 불일치입니다. 테스트 Helper로 원래 요청의 poll()이 Bootstrapping에서 Failed로 바뀌는 것을 재현했습니다. Fingerprint 입력, Rebootstrap Payload의 LoRA Adapter, 잘린 Rebootstrap 테스트, 중복 송신자만 실패시키는 수정을 담은 lkhun9311의 Commit 5개가 PR에 들어갔습니다. 새 head dd674cb0에서 Disaggregation 단위 테스트는 620개가 통과했습니다(실패 14건은 이전과 같은 환경 문제). 이 추가분의 GPU End-to-End 검증은 돌리지 않았습니다. PR은 아직 열려 있습니다.", "desc_ja": "CPU での検査で 4 つの問題を見つけました。Transfer Fingerprint に含まれない入力(input_embeds、positional override、LoRA Adapter)、prefill_complete で重複した Prefill 送信者が元の Room を失敗させる問題、別の送信者が Claim を持ったまま共有 Room の状態が消える問題、Multimodal Fingerprint の不一致です。テスト Helper で、元のリクエストの poll() が Bootstrapping から Failed に変わることを再現しました。lkhun9311 が作成したコミット 5 件が PR に入っています。内容は Fingerprint の入力、Rebootstrap Payload の LoRA Adapter、切り詰めた Rebootstrap のテスト、重複送信者だけを失敗させる修正です。新しい head dd674cb0 では Disaggregation の単体テストが 620 件通り、失敗 14 件は以前と同じ環境由来のものでした。追加分の GPU End-to-End 検証は実行していません。PR はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 51980, "date": "2026-11-21", "github": "https://github.com/sgl-project/sglang/issues/51980", "author": "guesswhoami-ship-it", "evidence": "https://github.com/sgl-project/sglang/issues/51980#issuecomment-7058682452", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/issues/51980#issuecomment-7058682452"}], "title": "Reproduced the room-only commit check in a CPU unit test on SGLang main", "title_ko": "SGLang main의 CPU 단위 테스트에서 Room만 보는 Commit 검사를 재현함", "title_ja": "SGLang main の CPU 単体テストで、Room だけを見る Commit 時の検査を再現", "desc": "Reproduced the commit step in a CPU unit test on main fadfdc42: in the issue's order, request B's decode commits request A's first token, because the room is the only check at commit time. Noted that a duplicate-live-room check alone cannot catch this order, since A's and B's decode requests are never live on the same room at once. Proposed a per-request fingerprint in the unused metadata slot and failing a second receiver on a live room. No end-to-end NIXL run was posted here. Work continued as review and patches on #52056. The issue is still open.", "desc_ko": "main fadfdc42의 CPU 단위 테스트에서 Commit 단계를 재현했습니다. 이슈의 순서대로면 요청 B의 Decode가 요청 A의 첫 Token을 Commit합니다. Commit 시점의 검사가 Room 하나뿐이기 때문입니다. A와 B의 Decode 요청이 같은 Room에 동시에 살아 있는 순간이 없습니다. 그래서 중복 Room 검사만으로는 이 순서를 잡지 못한다고 짚었습니다. 비어 있는 Metadata 칸에 요청별 Fingerprint를 넣는 방법과 이미 살아 있는 Room의 두 번째 수신자를 실패시키는 방법을 제안했습니다. 이 댓글에는 NIXL End-to-End 실행 결과가 없습니다. 이후 작업은 #52056의 Review와 Patch로 이어졌습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "main fadfdc42 の CPU 単体テストで Commit の段階を再現しました。Issue の順序では、Commit 時の検査が Room だけなので、リクエスト B の Decode がリクエスト A の最初の Token を Commit します。A と B の Decode リクエストが同じ Room で同時に生きている瞬間はないため、重複 Room の検査だけではこの順序を捕まえられないと指摘しました。空いている Metadata の枠にリクエストごとの Fingerprint を入れる方法と、生きている Room への 2 つ目の受信者を失敗させる方法を提案しました。このコメントには NIXL の End-to-End 実行結果はありません。その後の作業は #52056 での Review と Patch に移りました。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 69058, "date": "2026-11-21", "github": "https://github.com/vllm-project/vllm/issues/69058", "author": "guesswhoami-ship-it", "evidence": "https://github.com/vllm-project/vllm/issues/69058#issuecomment-7058626846", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/69058#issuecomment-7058541417"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/69058#issuecomment-7058626846"}], "title": "Ran new HF3FS failed-load tests against main and a local fix on CPU", "title_ko": "새 HF3FS Load 실패 테스트를 CPU에서 main과 로컬 수정본에 돌림", "title_ja": "HF3FS の Load 失敗に関する新しいテストを CPU 上で main とローカルの修正版に対して実行", "desc": "Pointed out two more gaps. start_load_kv loads in batches of 128 blocks by default and overwrites the per-request future, so a failure in any batch but the last is lost. With kv_load_failure_policy=recompute, a request left with 0 computed tokens retries the same failing load without end. On CPU at vLLM 2f170a0fed, the new block-ID tests gave 3 failed on main (assert set() == {3, 5}) and 3 passed with the fix. With a real Scheduler, the fail policy left the request in WAITING_FOR_REMOTE_KVS on main and ended it as FINISHED_ERROR with the fix. The recompute policy counted 64 unfilled tokens as a cache hit on main and recomputed the whole 65-token prompt with the fix. The first-batch-fails case is CUDA-only: it ran on CPU with the scatter stubbed, and the GPU run was still queued. The issue is still open.", "desc_ko": "두 가지 빈틈을 더 짚었습니다. start_load_kv는 기본값으로 128개 Block씩 나눠 Load하면서 요청별 Future를 덮어씁니다. 그래서 마지막이 아닌 Batch의 실패는 사라집니다. kv_load_failure_policy=recompute에서는 계산된 Token이 0개로 남은 요청이 같은 실패 Load를 끝없이 다시 시도합니다. vLLM 2f170a0fed에서 CPU로 돌린 새 Block ID 테스트는 main에서 3개가 실패했습니다(assert set() == {3, 5}). 수정본에서는 3개가 통과했습니다. 실제 Scheduler를 쓴 테스트에서 fail 정책은 main에서 요청이 WAITING_FOR_REMOTE_KVS에 머물렀습니다. 수정본에서는 FINISHED_ERROR로 끝났습니다. recompute 정책은 main에서 채워지지 않은 64개 Token을 Cache Hit로 셌습니다. 수정본에서는 65 Token Prompt 전체를 다시 계산했습니다. 첫 Batch가 실패하는 케이스는 CUDA 전용입니다. CPU에서는 Scatter를 Stub으로 바꿔 돌렸고 GPU 실행은 대기 중이었습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "さらに 2 つの抜けを指摘しました。start_load_kv はデフォルトで 128 Block ずつ Load し、リクエストごとの Future を上書きするため、最後以外の Batch の失敗が失われます。kv_load_failure_policy=recompute では、計算済み Token が 0 のまま残ったリクエストが同じ失敗する Load を際限なく繰り返します。vLLM 2f170a0fed で CPU 上で実行した新しい Block ID のテストは、main で 3 件失敗し(assert set() == {3, 5})、修正版で 3 件通りました。実際の Scheduler を使うテストでは、fail ポリシーで main のリクエストが WAITING_FOR_REMOTE_KVS に留まり、修正版では FINISHED_ERROR で終わりました。recompute ポリシーでは、main が埋まっていない 64 Token を Cache Hit として数え、修正版は 65 Token の Prompt 全体を再計算しました。最初の Batch が失敗するケースは CUDA 専用で、CPU では Scatter を Stub にして実行し、GPU での実行は待機中でした。Issue はまだ開いています。"},
        {"repo": "LMCache/LMCache", "number": 6778, "date": "2026-11-21", "github": "https://github.com/LMCache/LMCache/issues/6778", "author": "cmartins88", "evidence": "https://github.com/LMCache/LMCache/issues/6778#issuecomment-7056258840", "links": [{"k": "comment", "url": "https://github.com/LMCache/LMCache/issues/6778#issuecomment-7056258840"}], "title": "Reproduced the GDN boundary block reuse race on upstream vLLM and LMCache with an A10G", "title_ko": "A10G에서 upstream vLLM과 LMCache로 GDN 경계 Block 재사용 경합을 재현함", "title_ja": "A10G 上で upstream の vLLM と LMCache を使い、GDN 境界 Block の再利用の競合を再現", "desc": "On one A10G with vLLM 7fb48d1567, LMCache 53bde913 and Qwen/Qwen3.5-0.8B in align mode, traced that vLLM frees a GDN boundary block and hands it back to the same request about 0.1 ms later. The MP connector's append-only block list still carries the freed ids in the full-chunk store, [[7], [6], [5], [26]] for the chunk ending at 40960, and nothing orders the server's copy against the free. In 3 repeats per arm, the control matched the cold run 3/3 and its copy finished 147 ms before the free. With a test-only 500 ms delay, 0/3 matched and the copy started about 240 ms after the block was reused. The delay arm shows that the race exists, not how often it happens or that it caused the reporter's failures. Proposed taking the full-chunk boundary state from vLLM's boundary_state_offloads. The issue is still open.", "desc_ko": "A10G 한 장에서 vLLM 7fb48d1567, LMCache 53bde913, Qwen/Qwen3.5-0.8B를 align 모드로 돌렸습니다. vLLM이 GDN 경계 Block을 해제한 뒤 약 0.1 ms 만에 같은 요청에 다시 내주는 것을 추적했습니다. MP Connector의 Append-only Block 목록은 Full Chunk Store에 해제된 id를 그대로 싣습니다. 40960에서 끝나는 Chunk의 Store는 [[7], [6], [5], [26]]을 실었습니다. Server의 복사와 해제 사이에는 순서를 정하는 장치가 없습니다. 조건마다 3회 반복했습니다. Control은 3/3이 Cold 실행과 같았습니다. 이때 복사는 해제보다 147 ms 먼저 끝났습니다. 테스트용 500 ms 지연을 넣으면 0/3이 같았습니다. 복사는 Block이 재사용된 뒤 약 240 ms에 시작했습니다. 지연 조건은 경합이 있다는 것만 보여 줍니다. 얼마나 자주 일어나는지, 보고자의 실패 원인인지는 보여 주지 않습니다. Full Chunk의 경계 상태를 vLLM의 boundary_state_offloads에서 가져오는 방법을 제안했습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "A10G 1 枚で vLLM 7fb48d1567、LMCache 53bde913、Qwen/Qwen3.5-0.8B を align モードで動かしました。vLLM が GDN 境界 Block を解放し、約 0.1 ms 後に同じリクエストへ戻すことを追跡しました。MP Connector の Append-only な Block 一覧は、解放済みの id を Full Chunk の Store にそのまま載せます。40960 で終わる Chunk の Store は [[7], [6], [5], [26]] を載せていました。Server のコピーと解放の順序を保証する仕組みはありません。条件ごとに 3 回繰り返し、Control は 3/3 が Cold 実行と一致し、コピーは解放の 147 ms 前に終わりました。テスト用に 500 ms の遅延を入れると一致は 0/3 で、コピーは Block の再利用から約 240 ms 後に始まりました。遅延条件は競合が存在することを示すだけで、頻度や報告者の失敗の原因かどうかは示しません。Full Chunk の境界状態を vLLM の boundary_state_offloads から取る方法を提案しました。Issue はまだ開いています。"},
        {"repo": "huggingface/lerobot", "number": 4293, "date": "2026-11-20", "github": "https://github.com/huggingface/lerobot/pull/4293", "author": "krmayn", "evidence": "https://github.com/huggingface/lerobot/pull/4293#pullrequestreview-5988184426", "links": [{"k": "review", "url": "https://github.com/huggingface/lerobot/pull/4293#pullrequestreview-5988184426"}], "title": "Reproduced a camera timeout during compile warmup without hardware and found an unbounded retry", "title_ko": "하드웨어 없이 컴파일 워밍업 중 카메라 Timeout을 재현해 상한 없는 재시도를 찾음", "title_ja": "ハードウェアなしでコンパイルのウォームアップ中のカメラ Timeout を再現し、上限のない再試行を見つけた", "desc": "Simulated the stall with a real OpenCVCamera read thread and a fake engine that starves it. On main a 1.5 s stall timed out every time (3/3); the PR finished warmup (3/3) and still raised on a 0.8 s hang after warmup. I also found that a camera that stops for good is retried forever (240 attempts over 8 s), and that the window right after ready flips crashed 5/5 in my simulation. The simulation is idealised on timing. The PR is still open.", "desc_ko": "실제 OpenCVCamera 읽기 스레드와, 그 스레드를 굶기는 가짜 엔진으로 멈춤을 모의했습니다. main에서는 1.5초 멈춤이 매번 Timeout으로 끝났습니다(3/3). PR에서는 워밍업이 끝났습니다(3/3). 워밍업 뒤 0.8초 멈춤에서는 여전히 예외가 났습니다. 카메라가 완전히 멈추면 끝없이 재시도한다는 것(8초 동안 240회)과, ready가 바뀐 직후 구간이 제 모의에서 5/5 실패한다는 것도 찾았습니다. 모의는 타이밍이 이상화돼 있습니다. PR은 아직 열려 있습니다.", "desc_ja": "実際の OpenCVCamera の読み取りスレッドと、そのスレッドを止める偽のエンジンで停止を模擬しました。main では 1.5 秒の停止が毎回 Timeout になり(3/3)、PR ではウォームアップを終え(3/3)、ウォームアップ後の 0.8 秒の停止では引き続き例外を出しました。カメラが完全に止まると無限に再試行すること(8 秒で 240 回)と、ready が切り替わった直後の区間が私の模擬で 5/5 失敗することも見つけました。模擬はタイミングが理想化されています。PR はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 51628, "date": "2026-11-20", "github": "https://github.com/sgl-project/sglang/issues/51628", "author": "leejnau", "evidence": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7058736716", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7031388697"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7058736716"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7088932607"}], "title": "Reproduced serving-time Mamba2 kernel compiles on an A10G after a first attempt on an L4 did not", "title_ko": "L4에서는 재현되지 않던 서빙 중 Mamba2 Kernel Compile을 A10G에서 재현함", "title_ja": "L4 では再現しなかったサービング中の Mamba2 カーネルのコンパイルを A10G で再現", "desc": "On one L4 with Falcon-H1-0.5B-Instruct at nightly 03fde9cc, no Mamba2 kernel compiled after serving started, because prefill CUDA graph capture had compiled them at startup. After the reporter shared logs, reproduced it on one A10G with nvidia/Nemotron-H-4B-Instruct-128K, where prefill CUDA graph is disabled: 53 Mamba2 compiles after ready (33.3 s in total, _chunk_scan_fwd_kernel 24×) and a first-burst TTFT of 50.1 s / 83.0 s (mean / p99). With --warmups prefill_shapes there were 11 compiles and 35.5 s / 53.8 s, but launch to ready went from 153.8 s to 210.4 s. Traced the second autotune to three optional pointer arguments that were None at startup. A narrower prewarm cut compiles after ready from 53 to 19. It was not opened as a PR, because adiggo's draft #51984 covers the issue more broadly, and testing moved there. The issue is still open.", "desc_ko": "L4 한 장에서 nightly 03fde9cc와 Falcon-H1-0.5B-Instruct로 돌렸을 때는 서빙 시작 뒤 Compile된 Mamba2 Kernel이 없었습니다. 시작 시 Prefill CUDA Graph Capture가 이미 Compile했기 때문입니다. 보고자가 Log를 공유한 뒤 A10G 한 장에서 nvidia/Nemotron-H-4B-Instruct-128K로 재현했습니다. 이 Model은 Prefill CUDA Graph가 꺼집니다. Ready 뒤 Mamba2 Compile이 53번 있었습니다(합계 33.3 s, _chunk_scan_fwd_kernel 24×). 첫 Burst의 TTFT는 50.1 s / 83.0 s(mean / p99)였습니다. --warmups prefill_shapes를 켜면 Compile은 11번이었습니다. TTFT는 35.5 s / 53.8 s였습니다. 대신 Launch부터 Ready까지가 153.8 s에서 210.4 s로 늘었습니다. 두 번째 Autotune은 시작 시 None이던 선택 Pointer 인자 세 개 때문임을 찾았습니다. 범위를 좁힌 Prewarm으로 Ready 뒤 Compile이 53번에서 19번으로 줄었습니다. adiggo의 Draft #51984가 이 이슈를 더 넓게 다루고 있어서 별도 PR은 열지 않았습니다. 이후 검증은 그 PR에서 이어 갔습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "L4 1 枚で nightly 03fde9cc と Falcon-H1-0.5B-Instruct を使ったときは、起動時の Prefill CUDA Graph Capture がすでにコンパイルしていたため、サービング開始後にコンパイルされた Mamba2 カーネルはありませんでした。報告者が Log を共有した後、A10G 1 枚で nvidia/Nemotron-H-4B-Instruct-128K を使って再現しました。このモデルでは Prefill CUDA Graph が無効になります。Ready 後の Mamba2 コンパイルは 53 回(合計 33.3 s、_chunk_scan_fwd_kernel 24×)、最初の Burst の TTFT は 50.1 s / 83.0 s(mean / p99)でした。--warmups prefill_shapes を有効にするとコンパイルは 11 回、TTFT は 35.5 s / 53.8 s でしたが、Launch から Ready までが 153.8 s から 210.4 s に延びました。2 回目の Autotune は、起動時に None だった省略可能な Pointer 引数 3 つが原因だと突き止めました。範囲を絞った Prewarm で Ready 後のコンパイルは 53 回から 19 回に減りました。adiggo の Draft #51984 がこの Issue をより広く扱っているため、別の PR は開かず、検証はそちらに移りました。Issue はまだ開いています。"},
        {"repo": "ros-industrial/ros2_canopen", "number": 464, "date": "2026-11-20", "github": "https://github.com/ros-industrial/ros2_canopen/issues/464", "author": "m5p3nc3r", "evidence": "https://github.com/ros-industrial/ros2_canopen/issues/464#issuecomment-7031560798", "links": [{"k": "comment", "url": "https://github.com/ros-industrial/ros2_canopen/issues/464#issuecomment-7031560798"}], "title": "Reproduced uninitialised CiA 402 driver state on a virtual CAN bus and traced it with valgrind", "title_ko": "가상 CAN Bus에서 초기화되지 않은 cia402 Driver 상태를 재현하고 valgrind로 추적함", "title_ja": "仮想 CAN Bus で未初期化の cia402 ドライバー状態を再現し、valgrind で追跡", "desc": "Reproduced it on master e13479d with the fake cia402_slave on vcan0. From activation until the init service is called, node 2's RPDO1 carried a leftover control word, with 670 frames of 202#372F00. valgrind traced the uninitialised bytes from the Motor402 allocation to the CAN socket. Added that the garbage control word can carry bit 7, which makes a rising edge on Fault Reset, and that DefaultHomingMode::status_ has the same problem. With default member initialisers, the bus showed 202#000100 until init and valgrind reported 0 errors. No hardware was used. The issue is still open.", "desc_ko": "master e13479d에서 vcan0의 가짜 cia402_slave로 재현했습니다. 활성화부터 init Service 호출까지 Node 2의 RPDO1에 남은 Control Word가 실렸습니다. 202#372F00 Frame이 670개였습니다. valgrind는 초기화되지 않은 Byte를 Motor402 할당에서 CAN Socket까지 추적했습니다. 쓰레기 Control Word에 Bit 7이 들어 있으면 Fault Reset의 상승 Edge가 생긴다는 점을 덧붙였습니다. DefaultHomingMode::status_에도 같은 문제가 있다는 점도 덧붙였습니다. 기본 Member 초기화를 넣으면 init 전까지 Bus에 202#000100이 실렸습니다. valgrind 오류는 0개였습니다. 실제 Hardware는 쓰지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "master e13479d で vcan0 上の偽の cia402_slave を使って再現しました。有効化から init Service の呼び出しまで、Node 2 の RPDO1 に残った Control Word が載り、202#372F00 の Frame が 670 個ありました。valgrind は未初期化の Byte を Motor402 の確保から CAN Socket まで追跡しました。不定の Control Word に Bit 7 が立つと Fault Reset の立ち上がり Edge になること、DefaultHomingMode::status_ にも同じ問題があることを補足しました。デフォルトのメンバー初期化を入れると、init までの Bus は 202#000100 になり、valgrind のエラーは 0 件でした。実機は使っていません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 68757, "date": "2026-11-19", "github": "https://github.com/vllm-project/vllm/pull/68757", "author": "chessing234", "evidence": "https://github.com/vllm-project/vllm/pull/68757#issuecomment-7025189887", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/68757#issuecomment-7025189887"}], "title": "Ran the #68414 reproducer against the chunk numbering change on an A10G", "title_ko": "A10G에서 #68414 재현 코드로 Chunk 번호 수정을 Kernel 수준에서 확인함", "title_ja": "A10G で #68414 の再現コードを使い Chunk 番号の修正をカーネル単位で確認", "desc": "On an A10G with the CI post-merge image for 8700cc9ba0, ran the reproducer from #68414: chunk_gated_delta_rule with cu_seqlens = [0, 5, 5, 75], compared with the same call without the empty sequence. Without the fix it gave unwritten 70, o_err 1234.1 and state_err nan. With the same numbering change it gave unwritten 0, o_err 0.0 and state_err 0.0. Had prepared the same fix for #68414 and left it to this PR. The PR is still open.", "desc_ko": "A10G에서 8700cc9ba0의 CI post-merge Image로 #68414의 재현 코드를 돌렸습니다. cu_seqlens = [0, 5, 5, 75]로 chunk_gated_delta_rule을 호출해 빈 Sequence가 없는 같은 호출과 비교했습니다. 수정 전에는 unwritten 70, o_err 1234.1, state_err nan이 나왔습니다. 같은 번호 변경을 넣으면 unwritten 0, o_err 0.0, state_err 0.0이었습니다. #68414용으로 같은 수정을 준비해 두었지만 이 PR에 맡겼습니다. PR은 아직 열려 있습니다.", "desc_ja": "A10G 上で 8700cc9ba0 の CI post-merge イメージを使い、#68414 の再現コードを実行しました。cu_seqlens = [0, 5, 5, 75] で chunk_gated_delta_rule を呼び、空の Sequence を除いた同じ呼び出しと比べました。修正前は unwritten 70、o_err 1234.1、state_err nan でした。同じ番号付けの変更を入れると unwritten 0、o_err 0.0、state_err 0.0 になりました。#68414 向けに同じ修正を用意していましたが、この PR に任せました。PR はまだ開いています。"},
        {"repo": "vllm-project/aibrix", "number": 3509, "date": "2026-11-19", "github": "https://github.com/vllm-project/aibrix/pull/3509", "author": "AarnavNoble", "evidence": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7004694414", "links": [{"k": "comment", "url": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7004694414"}, {"k": "retest", "url": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7035421221"}], "title": "Replayed the metric-failure scale-down hold on kind for KPA and APA, twice", "title_ko": "kind에서 KPA와 APA의 Metric 장애 중 Scale-down 보류를 두 차례 검증함", "title_ja": "kind 上で KPA と APA の Metric 障害時の Scale-down 保留を 2 回検証", "desc": "Ran the #3439 replay on kind at main afdb4791 and at cb1a2f3f for KPA and APA, with 4 ready pods, cooldown 0s and maxReplicas 6. With the annotation, the scale-down was held at 4 in both strategies. Reported five issues, including the new warning crowding out other events: in the no-annotation KPA run, 54 events were emitted and 27 reached the API server. A re-run at 43c27b35 found that the gauges are not updated when every source fails. Each case was one run on a single kind node. The PR was merged.", "desc_ko": "kind에서 main afdb4791과 cb1a2f3f를 대상으로 #3439 Replay를 KPA와 APA로 돌렸습니다(Ready Pod 4개, cooldown 0s, maxReplicas 6). Annotation을 켜면 두 방식 모두 Scale-down이 4에서 보류됐습니다. 새 Warning이 다른 Event를 밀어내는 문제를 포함해 다섯 가지를 보고했습니다. Annotation 없는 KPA 실행에서는 Event 54건 중 27건만 API Server에 도달했습니다. 43c27b35 재실행에서는 모든 Source가 실패하면 Gauge가 갱신되지 않는 문제를 찾았습니다. 경우마다 단일 kind Node에서 한 번씩 돌린 결과입니다. PR은 병합됐습니다.", "desc_ja": "kind 上で main afdb4791 と cb1a2f3f を対象に、#3439 の Replay を KPA と APA で実行しました(Ready Pod 4 個、cooldown 0s、maxReplicas 6)。Annotation を有効にすると、どちらの方式でも Scale-down が 4 で保留されました。新しい Warning が他の Event を押し出す問題を含め、5 つの点を報告しました。Annotation なしの KPA 実行では Event 54 件のうち 27 件しか API Server に届きませんでした。43c27b35 での再実行では、すべての Source が失敗すると Gauge が更新されない問題を見つけました。各ケースは単一の kind Node で 1 回ずつ実行した結果です。PR はマージされました。"},
        {"repo": "kubernetes/kubernetes", "number": 142885, "date": "2026-11-19", "github": "https://github.com/kubernetes/kubernetes/pull/142885", "author": "ajaysundark", "evidence": "https://github.com/kubernetes/kubernetes/pull/142885#issuecomment-7009845573", "links": [{"k": "comment", "url": "https://github.com/kubernetes/kubernetes/pull/142885#issuecomment-7009845573"}], "title": "Tested swap limit decreases on a single-node cluster and found two failure outcomes", "title_ko": "단일 Node Cluster에서 Swap Limit 축소를 시험해 두 가지 실패 양상을 확인함", "title_ja": "単一 Node のクラスタで Swap Limit の縮小を試し、2 種類の失敗を確認", "desc": "Ran a single-node cluster from 5a0b7d1 (cgroup v2, LimitedSwap, containerd 2.2.1, kernel 7.0) with limits.memory 128Mi, limits.swap 512Mi and ~256Mi of cold memory in swap. Lowering limits.swap from 512Mi to 64Mi 10s after the workload settled stayed at PodResizeInProgress=True/Error, and memory.swap.current stayed at about 256Mi for 5 minutes in all 3 runs. The same decrease sent right after allocation completed in 5/5 runs, leaving memory.swap.max below memory.swap.current. Outside the kubelet, a cgroup at memory.max that touched those pages was OOM-killed (3/3). The usage value the check actually read was not captured. The PR was merged.", "desc_ko": "5a0b7d1로 단일 Node Cluster를 띄웠습니다(cgroup v2, LimitedSwap, containerd 2.2.1, kernel 7.0). limits.memory 128Mi, limits.swap 512Mi에 ~256Mi의 Cold Memory를 Swap에 둔 Container로 시험했습니다. Workload가 안정되고 10s 뒤 limits.swap을 512Mi에서 64Mi로 줄이면 PodResizeInProgress=True/Error에 머물렀습니다. 3회 모두 memory.swap.current는 5분 동안 약 256Mi 그대로였습니다. 할당 직후 같은 축소를 보내면 5/5회 완료됐습니다. 그 결과 memory.swap.max가 memory.swap.current보다 낮은 상태가 남았습니다. Kubelet 밖에서는 memory.max에 닿은 cgroup이 그 Page를 건드리자 OOM-kill됐습니다(3/3). Check가 실제로 읽은 사용량 값은 수집하지 못했습니다. PR은 병합됐습니다.", "desc_ja": "5a0b7d1 で単一 Node のクラスタを立てました(cgroup v2、LimitedSwap、containerd 2.2.1、kernel 7.0)。limits.memory 128Mi、limits.swap 512Mi で、~256Mi の Cold Memory を Swap に置いた Container で試しました。Workload が落ち着いて 10s 後に limits.swap を 512Mi から 64Mi に下げると PodResizeInProgress=True/Error のままで、3 回とも memory.swap.current は 5 分間約 256Mi のままでした。割り当て直後に同じ縮小を送ると 5/5 回完了し、memory.swap.max が memory.swap.current より低い状態が残りました。Kubelet の外では、memory.max に達した cgroup がそのページに触れると OOM-kill されました(3/3)。チェックが実際に読んだ使用量の値は取得していません。PR はマージされました。"},
        {"repo": "llm-d/llm-d-router", "number": 2881, "date": "2026-11-19", "github": "https://github.com/llm-d/llm-d-router/issues/2881", "author": "jtechapps", "evidence": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7011245663", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7008278993"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7011245663"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7452023806"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7453250780"}], "title": "Reproduced flow-control releases rejected by the filter on kind and measured a re-queue branch", "title_ko": "kind에서 Flow Control이 내보낸 요청을 Filter가 거절하는 현상을 재현하고 Re-queue Branch를 측정함", "title_ja": "kind 上で Flow Control が送り出したリクエストを Filter が拒否する現象を再現し、Re-queue の Branch を測定", "desc": "On main e922a7ae on kind with llm-d-inference-sim (3 pods, --max-num-seqs=4, failOpen: false, headroom: 0), sent seeded bursts of 960 requests per seed over 3 seeds. Requests released by flow control and then emptied by the filter were 0 / 2880 in requests mode (1539 / 2880 on 69a3af43, before #3065), 1803 / 2880 in tokens mode and 1313 / 2880 in hybrid mode, with 0 / 240 in the low-load control. failOpen: true gave 0 503s but left 1927 / 2880 tokens-mode requests above 1024 estimated in-flight tokens. After #4751 was merged, implemented the re-queue step and measured it at 22c7f137 against main bd2e6641: 429s went 1810 → 1802 in tokens mode and 1311 → 1369 in hybrid mode, so the re-queue alone did not reduce them. The runs used a simulator and one EPP replica, and GPU utilization was not measured. The issue is still open.", "desc_ko": "kind에서 main e922a7ae와 llm-d-inference-sim(Pod 3개, --max-num-seqs=4, failOpen: false, headroom: 0)으로 Seed마다 960개 요청을 Burst로 보냈습니다. Seed는 3개였습니다. Flow Control이 내보낸 뒤 Filter가 후보를 모두 지운 요청은 requests 모드에서 0 / 2880이었습니다. #3065 이전인 69a3af43에서는 1539 / 2880이었습니다. tokens 모드는 1803 / 2880, hybrid 모드는 1313 / 2880이었습니다. 저부하 Control은 0 / 240이었습니다. failOpen: true에서는 503이 0건이었습니다. 대신 tokens 모드 요청 1927 / 2880이 추정 In-flight Token 1024를 넘긴 Pod로 갔습니다. #4751이 병합된 뒤 Re-queue 단계를 구현했습니다. 22c7f137을 main bd2e6641과 비교했습니다. 429는 tokens 모드에서 1810 → 1802, hybrid 모드에서 1311 → 1369였습니다. Re-queue만으로는 줄지 않았습니다. Simulator와 EPP Replica 하나로 돌렸습니다. GPU 사용률은 측정하지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "kind 上で main e922a7ae と llm-d-inference-sim(Pod 3 個、--max-num-seqs=4、failOpen: false、headroom: 0)を使い、Seed ごとに 960 リクエストを Burst で送りました。Seed は 3 つです。Flow Control が送り出した後に Filter が候補を空にしたリクエストは、requests モードで 0 / 2880(#3065 以前の 69a3af43 では 1539 / 2880)、tokens モードで 1803 / 2880、hybrid モードで 1313 / 2880、低負荷の Control で 0 / 240 でした。failOpen: true では 503 は 0 件でしたが、tokens モードのリクエスト 1927 / 2880 が推定 In-flight Token 1024 を超えた Pod に送られました。#4751 のマージ後に Re-queue の段階を実装し、22c7f137 を main bd2e6641 と比べました。429 は tokens モードで 1810 → 1802、hybrid モードで 1311 → 1369 で、Re-queue だけでは減りませんでした。Simulator と EPP Replica 1 つで実行し、GPU 使用率は測っていません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 56172, "date": "2026-11-19", "github": "https://github.com/vllm-project/vllm/issues/56172", "author": "capri-xiyue", "evidence": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7155468499", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7010280059"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7089554516"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7155468499"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7162949139"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7169379034"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7219416550"}, {"label": "PR #70236", "url": "https://github.com/vllm-project/vllm/pull/70236"}], "title": "Measured size-only multimodal rendering on CPU and its effect on generate TTFT on an A10G", "title_ko": "크기 정보만 쓰는 Multimodal Render를 CPU에서 측정하고 A10G에서 Generate TTFT에 주는 영향을 측정함", "title_ja": "サイズ情報だけを使う Multimodal Render を CPU で測定し、A10G で Generate の TTFT への影響を測定", "desc": "With vllm launch render from main b4853f2f49 on 4 CPU cores, replacing the HF Qwen2VLImageProcessor transform with a size-only stub cut server CPU per request from 195 to 80 ms for four 1080p images on Qwen2.5-VL-3B, with identical render responses across 36 setups. A rerun showed that #50411 already cuts render CPU by 38-54%, and the size-only path saves a further 29-51% on top. On one A10G with vllm serve --enable-scale-out at main 2f170a0fed, mm_payload \"none\" renders raised the generate TTFT mean from 1.41-1.42 s to 21.4-21.8 s, while the metadata-only branch kept it at 1.42-1.43 s at twice the render rate. --renderer-num-workers 4 on 689b84c369 did not change this (22.4-22.7s). Opened draft #70236, where a 4-image render call took 5ms instead of ~185ms in the HF transform. The runs cover one GPU type and one model. The issue is still open.", "desc_ko": "main b4853f2f49의 vllm launch render를 CPU Core 4개에서 돌렸습니다. HF Qwen2VLImageProcessor 변환을 크기만 계산하는 Stub으로 바꾸면 Qwen2.5-VL-3B에서 1080p Image 네 장 요청의 Server CPU가 195 ms에서 80 ms로 줄었습니다. 36개 설정에서 Render 응답은 같았습니다. 다시 측정해 보니 #50411이 이미 Render CPU를 38-54% 줄였습니다. 크기 기반 경로는 그 위에서 29-51%를 더 줄였습니다. A10G 한 장의 vllm serve --enable-scale-out(main 2f170a0fed)에서는 mm_payload \"none\" Render가 Generate TTFT 평균을 1.41-1.42 s에서 21.4-21.8 s로 올렸습니다. Metadata만 쓰는 Branch는 Render 처리량이 두 배인데도 1.42-1.43 s를 유지했습니다. 689b84c369에서 --renderer-num-workers 4를 줘도 달라지지 않았습니다(22.4-22.7s). Draft #70236을 열었습니다. 여기서 Image 4장 Render 호출은 HF 변환의 ~185ms 대신 5ms가 걸렸습니다. GPU 한 종류와 Model 하나로만 돌렸습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "main b4853f2f49 の vllm launch render を CPU 4 Core で実行しました。HF Qwen2VLImageProcessor の変換をサイズだけを計算する Stub に替えると、Qwen2.5-VL-3B で 1080p 画像 4 枚のリクエストの Server CPU が 195 ms から 80 ms に減り、36 の設定で Render の応答は同じでした。再測定では #50411 がすでに Render の CPU を 38-54% 減らしており、サイズベースの経路はその上でさらに 29-51% 減らしました。A10G 1 枚の vllm serve --enable-scale-out(main 2f170a0fed)では、mm_payload \"none\" の Render が Generate の TTFT 平均を 1.41-1.42 s から 21.4-21.8 s に押し上げ、Metadata だけを使う Branch は Render の処理量が 2 倍でも 1.42-1.43 s を保ちました。689b84c369 で --renderer-num-workers 4 にしても変わりませんでした(22.4-22.7s)。Draft #70236 を開き、そこでは画像 4 枚の Render 呼び出しが HF 変換の ~185ms ではなく 5ms でした。GPU 1 種類とモデル 1 つだけでの結果です。Issue はまだ開いています。"},
        {"repo": "kubernetes-sigs/node-readiness-controller", "number": 362, "date": "2026-11-19", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362", "author": "Sreejesh06", "evidence": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362#issuecomment-6997537729", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362#issuecomment-6997537729"}], "title": "Reproduced silent taint failures on kind and counted the Events the proposed fix emits", "title_ko": "kind에서 조용한 Taint 실패를 재현하고 제안된 수정이 남기는 Event 수를 셈", "title_ja": "kind 上で記録されない Taint の失敗を再現し、提案された修正が出す Event の数を集計", "desc": "On main 7758494 (v0.6.0) on kind with Kubernetes v1.37.0, removed patch and update on nodes from the controller's role so that the taint patch fails. The taint was not added, the rule showed Events: <none>, and the error appeared only in status.failedNodes. Retries followed the workqueue backoff, so the node stayed schedulable for about 11 minutes. With #363's event calls applied, 7 minutes of the same failure gave 17 reconciler errors and 2 events.k8s.io objects, both Warning AddTaintError on the Node. Traced the low count to client-go tools/events grouping repeats into a series. The rule-level ProcessNodesError path was not measured. The issue is still open.", "desc_ko": "kind의 Kubernetes v1.37.0에서 main 7758494(v0.6.0)를 돌렸습니다. Taint Patch가 실패하도록 Controller Role에서 nodes의 patch와 update 권한을 뺐습니다. Taint는 붙지 않았습니다. Rule에는 Events: <none>이 표시됐습니다. 오류는 status.failedNodes에만 남았습니다. 재시도는 Workqueue Backoff를 따랐습니다. 그래서 Node는 약 11분 동안 Scheduling 가능한 상태로 남았습니다. #363의 Event 호출을 넣고 같은 실패를 7분 동안 유지하자 Reconciler 오류 17건에 events.k8s.io 객체는 2개였습니다. 둘 다 Node에 대한 Warning AddTaintError였습니다. 적은 개수는 client-go tools/events가 반복 Event를 Series로 묶기 때문임을 찾았습니다. Rule 수준의 ProcessNodesError 경로는 측정하지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "kind 上の Kubernetes v1.37.0 で main 7758494(v0.6.0)を動かし、Taint の Patch が失敗するよう Controller の Role から nodes の patch と update を外しました。Taint は付かず、Rule には Events: <none> と表示され、エラーは status.failedNodes にだけ残りました。再試行は Workqueue の Backoff に従ったため、Node は約 11 分間 Scheduling 可能なままでした。#363 の Event 呼び出しを入れて同じ失敗を 7 分続けると、Reconciler のエラー 17 件に対して events.k8s.io のオブジェクトは 2 個で、どちらも Node に対する Warning AddTaintError でした。少ない理由は client-go の tools/events が繰り返しを Series にまとめるためだと突き止めました。Rule 単位の ProcessNodesError の経路は測っていません。Issue はまだ開いています。"},
        {"repo": "kubernetes-sigs/dra-driver-nvidia-gpu", "number": 1278, "date": "2026-11-19", "github": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278", "author": "gprocunier", "evidence": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278#issuecomment-7012582145", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278#issuecomment-7012582145"}], "title": "Ran the stale-checkpoint reproducer on an A10G and did not reproduce the leak", "title_ko": "A10G에서 남은 Checkpoint 재현 절차를 돌렸으나 누수가 재현되지 않음", "title_ja": "A10G で残存 Checkpoint の再現手順を実行し、リークは再現しないことを確認", "desc": "On one A10G (g5.xlarge) with kind v0.31.0, Kubernetes v1.34.3 via nvkind and the driver built from e775fdb, ran the candidate reproducer: take the plugin down with the claim at PrepareCompleted, force-delete the pod and the ResourceClaim, then bring the plugin back. In all 3 repetitions the kubelet kept retrying the unprepare while the plugin was down and called it once the plugin returned, and the checkpoint entry was gone at the first read. Concluded that something in the original environment drops the kubelet's record, such as a kubelet restart, a node reboot or a lost DRA manager checkpoint. Those cases were not tested. The issue is still open.", "desc_ko": "A10G 한 장(g5.xlarge)에서 kind v0.31.0, nvkind로 띄운 Kubernetes v1.34.3, e775fdb로 빌드한 Driver로 후보 재현 절차를 돌렸습니다. Claim이 PrepareCompleted인 상태에서 Plugin을 내리고 Pod와 ResourceClaim을 강제 삭제한 뒤 Plugin을 다시 올리는 절차입니다. 3회 반복 모두 Plugin이 내려가 있는 동안 kubelet이 Unprepare를 계속 재시도했습니다. Plugin이 돌아오자 kubelet이 Unprepare를 호출했습니다. 첫 확인 때 Checkpoint 항목은 이미 사라져 있었습니다. 원래 환경에서는 kubelet 재시작, Node 재부팅, DRA Manager Checkpoint 손실처럼 kubelet의 기록을 잃게 하는 무언가가 있을 것이라고 정리했습니다. 그런 경우는 시험하지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "A10G 1 枚(g5.xlarge)で kind v0.31.0、nvkind で立てた Kubernetes v1.34.3、e775fdb からビルドしたドライバーを使い、候補の再現手順を実行しました。Claim が PrepareCompleted の状態で Plugin を止め、Pod と ResourceClaim を強制削除し、Plugin を戻す手順です。3 回の繰り返しすべてで、Plugin が止まっている間 kubelet は Unprepare を再試行し続け、Plugin が戻ると呼び出しました。最初の確認時には Checkpoint の項目はすでに消えていました。元の環境では、kubelet の再起動、Node の再起動、DRA Manager の Checkpoint の喪失など、kubelet の記録を失わせる何かがあると整理しました。それらのケースは試していません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 67811, "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/pull/67811", "author": "matrixarkai", "evidence": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967453629", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967453629"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967700360"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6968495394"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-7347763934"}], "title": "Benchmarked the adaptive prefill budget on an A10G and traced why it stalled", "title_ko": "A10G에서 Adaptive Prefill 예산을 Benchmark하고 멈춤 원인을 추적함", "title_ja": "A10G で Adaptive Prefill の予算を Benchmark し、停止の原因を追跡", "desc": "Ran the serve.py comparison on one A10G (24 GB) with Qwen2.5-3B-Instruct fp16 and the 7 PR files from 4053e4e4c2f8 overlaid. The fixed 512 threshold cut short TTFT p95 from 1,501 to 836 ms against 1024. The adaptive arm did not get through the warm-up invocation on either engine and produced no output before the 130 s timeout. A CPU scheduler simulation stalled for ~149 simulated seconds with async scheduling, against 12 s with sync. A second traced A10G run showed the 4 long prompts held at one token per step, with token_ms ≈ 2.2 and decode_ms 1.53, which corrected the simulation's numbers. The PR is still open.", "desc_ko": "4053e4e4c2f8의 PR 파일 7개를 덮어쓴 Image로 A10G(24 GB) 한 장에서 Qwen2.5-3B-Instruct fp16의 serve.py 비교를 돌렸습니다. 고정 512 Threshold는 1024 대비 짧은 요청의 TTFT p95를 1,501ms에서 836ms로 줄였습니다. Adaptive 쪽은 두 Engine 모두 130초 Timeout까지 Warm-up 호출을 넘기지 못했습니다. CPU Scheduler Simulation에서는 Async Scheduling일 때 ~149 simulated seconds 동안 멈췄습니다. Sync에서는 12초에 끝났습니다. 두 번째 A10G Trace 실행에서는 긴 Prompt 4개가 Step마다 한 Token씩만 진행했습니다(token_ms ≈ 2.2, decode_ms 1.53). PR은 아직 열려 있습니다.", "desc_ja": "1 枚の A10G(24 GB)で Qwen2.5-3B-Instruct fp16 を使い、4053e4e4c2f8 の PR ファイル 7 個を重ねたイメージで serve.py の比較を実行しました。固定 512 の Threshold は 1024 に比べ、短いリクエストの TTFT p95 を 1,501ms から 836ms に下げました。Adaptive 側はどちらの Engine でも Warm-up の呼び出しを抜けられず、130 秒の Timeout まで出力がありませんでした。CPU の Scheduler Simulation では、Async Scheduling で ~149 simulated seconds 停止し、Sync では 12 秒で終わりました。2 回目の A10G でのトレース実行では、長い Prompt 4 件が Step ごとに 1 Token ずつしか進まず(token_ms ≈ 2.2、decode_ms 1.53)、Simulation の数値を訂正しました。PR はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 65584, "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/pull/65584", "author": "Aravind0403", "evidence": "https://github.com/vllm-project/vllm/pull/65584#issuecomment-6972041093", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65584#issuecomment-6972041093"}], "title": "Found the sliding-window backoff no longer runs on main and that the reverse pull still rewinds", "title_ko": "Sliding Window Backoff Patch가 main에서 실행되지 않는 문제와 Reverse Pull에 남은 Rewind 문제를 찾음", "title_ja": "Sliding Window Backoff のパッチが main で動かない問題と、Reverse Pull に残る巻き戻しの問題を発見", "desc": "On current main (2c1fc9b3d3, CPU), the patch made NixlConnectorScheduler.__init__ raise AttributeError for every model, because KVCacheGroup has no kv_cache_spec attribute. With the sliding-window check the file already uses, test_recomputed_token_window_survives_remote_prefill gave 3 failures without the source change (N = 143, 159, 175) and 48 passes with it. The reverse pull with bidirectional_kv_xfer still failed: N = 143, 159, 175 on main and 144, 160, 176 with this PR. Capping that load one token below the prompt left no failing N, and the test was shared. The PR is still open.", "desc_ko": "현재 main(2c1fc9b3d3, CPU)에서 이 Patch를 넣으면 모든 Model에서 NixlConnectorScheduler.__init__이 AttributeError를 냈습니다. KVCacheGroup에 kv_cache_spec 속성이 없기 때문입니다. 파일에 이미 있는 Sliding Window 판별로 바꾸자 test_recomputed_token_window_survives_remote_prefill은 소스 변경 없이 3개 실패(N = 143, 159, 175)였습니다. 소스 변경을 넣으면 48개 통과였습니다. bidirectional_kv_xfer의 Reverse Pull은 여전히 실패했습니다. 실패한 N은 main에서 143, 159, 175였습니다. 이 PR에서는 144, 160, 176이었습니다. 이 Load를 Prompt보다 한 Token 적게 제한하자 실패하는 N이 없어졌습니다. 그 테스트를 함께 공유했습니다. PR은 아직 열려 있습니다.", "desc_ja": "現在の main(2c1fc9b3d3、CPU)でこのパッチを入れると、すべての Model で NixlConnectorScheduler.__init__ が AttributeError を出しました。KVCacheGroup に kv_cache_spec 属性がないためです。ファイル内に既にある Sliding Window の判定に置き換えると、test_recomputed_token_window_survives_remote_prefill はソース変更なしで 3 件失敗(N = 143, 159, 175)、変更ありで 48 件通りました。bidirectional_kv_xfer の Reverse Pull はまだ失敗し、main では N = 143, 159, 175、この PR では 144, 160, 176 でした。この Load を Prompt より 1 Token 少なく制限すると失敗する N はなくなり、そのテストも共有しました。PR はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 68411, "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/issues/68411", "author": "jeffchen006", "evidence": "https://github.com/vllm-project/vllm/issues/68411#issuecomment-7075445739", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/68411#issuecomment-6981421076"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/68411#issuecomment-7075445739"}], "title": "Ran the top-p underflow reproducer under the Triton interpreter on three code states", "title_ko": "Top-p Underflow 재현 코드를 Triton Interpreter에서 세 가지 코드 상태로 돌림", "title_ja": "Top-p の Underflow 再現コードを Triton Interpreter で 3 つのコード状態に対して実行", "desc": "Ran the issue's reproducer (65×8192, top-p 0.5) under the Triton interpreter. main and the head of #60104 kept all 8192 tokens per row, while the head of #66792 kept 1, matching a float64 reference. Found that #60104's guard fires only when a block maximum exceeds the reference. Here the reference (~152) sits far above the max logit (30), so exp underflows to 0 and the guard never runs. Since #66792 removes the old kernel, did not send a separate fix and offered the reproducer as a regression test for #66792. The issue is still open.", "desc_ko": "이슈의 재현 코드(65×8192, top-p 0.5)를 Triton Interpreter에서 돌렸습니다. main과 #60104의 head는 행마다 8192개 Token을 모두 남겼습니다. #66792의 head는 1개를 남겨 float64 기준값과 같았습니다. #60104의 Guard는 Block 최대값이 기준값을 넘을 때만 동작합니다. 이 경우 기준값(~152)이 최대 Logit(30)보다 훨씬 커서 exp가 0으로 Underflow합니다. 그래서 Guard가 실행되지 않는다는 것을 찾았습니다. #66792가 기존 Kernel을 없애므로 별도 수정은 보내지 않았습니다. 대신 재현 코드를 #66792의 회귀 테스트로 제공하겠다고 했습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "Issue の再現コード(65×8192、top-p 0.5)を Triton Interpreter で実行しました。main と #60104 の head は行ごとに 8192 Token をすべて残し、#66792 の head は 1 個を残して float64 の基準と一致しました。#60104 の Guard は Block の最大値が基準値を超えたときだけ働きます。ここでは基準値(~152)が最大 Logit(30)よりはるかに大きく、exp が 0 に Underflow するため Guard が動かないことを突き止めました。#66792 は古いカーネルを削除するため別の修正は送らず、再現コードを #66792 の回帰テストとして提供すると伝えました。Issue はまだ開いています。"},
        {"repo": "kvcache-ai/Mooncake", "number": 5585, "date": "2026-11-18", "github": "https://github.com/kvcache-ai/Mooncake/issues/5585", "author": "AlanFokCo", "evidence": "https://github.com/kvcache-ai/Mooncake/issues/5585#issuecomment-6970700925", "links": [{"k": "comment", "url": "https://github.com/kvcache-ai/Mooncake/issues/5585#issuecomment-6970700925"}], "title": "Reproduced TCP transfer failures after a burst with a loopback stress test on CPU", "title_ko": "CPU Loopback 부하 테스트로 Burst 뒤 TCP 전송 실패를 재현함", "title_ja": "CPU の Loopback 負荷テストで、Burst 後の TCP 転送失敗を再現", "desc": "Ran a loopback stress test on one CPU machine with the TransferEngine calls the connector uses in TCP mode: two engines on 127.0.0.1, a burst of 256 calls from 64 threads with 40 descriptors / 655,360 bytes per call, then 5 serial probes. With 0.3.13.post1 defaults, 181 / 233 / 238 of 256 burst calls failed, and the probes returned -1 after 1.0001 s in 2 of 3 runs. With both per-peer limits raised to 65535, and on 0.3.14, there were 0 failures. 0.3.14 with both limits set to 1024 gave 155–190 failures per burst, but the probes went through. Traced the burst failures to the per-peer admission limits that #3710 raised in 0.3.14. Which change fixed the probe failures was not bisected. This was loopback with CPU buffers, not the reporter's two-node GPU setup. The issue is still open.", "desc_ko": "CPU 한 대에서 Connector가 TCP 모드로 쓰는 TransferEngine 호출로 Loopback 부하 테스트를 돌렸습니다. 127.0.0.1에 Engine 두 개를 띄웠습니다. 64개 Thread에서 256번을 한꺼번에 호출했습니다(호출마다 Descriptor 40개, 655,360 Byte). 이어서 Probe를 5번 순차로 보냈습니다. 0.3.13.post1 기본값에서는 256번 중 181 / 233 / 238번이 실패했습니다. 3회 중 2회는 Probe도 1.0001 s 뒤 -1을 돌려줬습니다. Peer별 한도 두 개를 65535로 올렸을 때와 0.3.14에서는 실패가 0번이었습니다. 0.3.14에서 두 한도를 1024로 낮추면 Burst마다 155–190번 실패했습니다. Probe는 통과했습니다. Burst 실패의 원인은 #3710이 0.3.14에서 올린 Peer별 Admission 한도였습니다. Probe 실패를 고친 변경은 Bisect하지 않았습니다. CPU Buffer를 쓴 Loopback이며 보고자의 두 Node GPU 환경은 아닙니다. 이슈는 아직 열려 있습니다.", "desc_ja": "CPU 1 台で、Connector が TCP モードで使う TransferEngine の呼び出しを使って Loopback の負荷テストを実行しました。127.0.0.1 に Engine を 2 つ立て、64 Thread から 256 回を一斉に呼び出し(1 回あたり Descriptor 40 個、655,360 Byte)、続けて Probe を 5 回順に送りました。0.3.13.post1 のデフォルトでは 256 回中 181 / 233 / 238 回が失敗し、3 回中 2 回は Probe も 1.0001 s 後に -1 を返しました。Peer ごとの上限 2 つを 65535 に上げた場合と 0.3.14 では失敗は 0 回でした。0.3.14 で 2 つの上限を 1024 にすると Burst ごとに 155–190 回失敗しましたが、Probe は通りました。Burst の失敗の原因は、#3710 が 0.3.14 で引き上げた Peer ごとの Admission 上限でした。Probe の失敗を直した変更は Bisect していません。CPU Buffer を使った Loopback で、報告者の 2 Node の GPU 環境ではありません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 66725, "date": "2026-11-17", "github": "https://github.com/vllm-project/vllm/pull/66725", "author": "drago1234", "evidence": "https://github.com/vllm-project/vllm/pull/66725#issuecomment-6934395864", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/66725#issuecomment-6934395864"}, {"label": "b59c3b2e", "url": "https://github.com/vllm-project/vllm/pull/66725/commits/b59c3b2e9de286686b641541b3f3cb276133efeb"}], "title": "Found the new SWA admission-cap test could not run and ported its setup", "title_ko": "실행되지 않던 SWA Admission Cap 테스트의 Setup을 이식해 검증함", "title_ja": "実行できない SWA Admission Cap テストの Setup を移植して検証", "desc": "At 4523d1b91c, all four cases of test_admission_cap_counts_recyclable_held_blocks stopped with NameError, because SlidingWindowSpec was no longer defined. Ported the setup to build the manager through layer_config, as the sibling test does. On CPU, 4 of 4 failed at the merge base 0ef2a95cc8 and 4 of 4 passed at 4523d1b91c. Changing held += block.ref_cnt == 1 to held += 1 failed only the two shared cases, so they are the only coverage for the ref_cnt > 1 part. The PR author's commit b59c3b2e9d carries the same setup code. The PR is still open.", "desc_ko": "4523d1b91c에서 test_admission_cap_counts_recyclable_held_blocks의 네 케이스가 모두 NameError로 멈췄습니다. SlidingWindowSpec이 더는 정의돼 있지 않았기 때문입니다. 옆 테스트처럼 layer_config로 Manager를 만들도록 Setup을 이식했습니다. CPU에서 Merge Base 0ef2a95cc8은 4개 중 4개가 실패했습니다. 4523d1b91c는 4개 중 4개가 통과했습니다. held += block.ref_cnt == 1을 held += 1로 바꾸면 shared 케이스 두 개만 실패했습니다. 이 두 케이스가 ref_cnt > 1 부분을 덮는 유일한 테스트입니다. PR 작성자의 Commit b59c3b2e9d에 같은 Setup 코드가 들어 있습니다. PR은 아직 열려 있습니다.", "desc_ja": "4523d1b91c で test_admission_cap_counts_recyclable_held_blocks の 4 ケースがすべて NameError で止まりました。SlidingWindowSpec がもう定義されていないためです。隣のテストと同じく layer_config で Manager を作るように Setup を移植しました。CPU では Merge Base 0ef2a95cc8 で 4 件中 4 件が失敗し、4523d1b91c で 4 件中 4 件が通りました。held += block.ref_cnt == 1 を held += 1 に変えると shared の 2 ケースだけが失敗し、この 2 ケースが ref_cnt > 1 の部分を確かめる唯一のテストです。PR 作成者のコミット b59c3b2e9d に同じ Setup のコードが入っています。PR はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 58420, "date": "2026-11-17", "github": "https://github.com/vllm-project/vllm/pull/58420", "author": "devtyagi3909", "evidence": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6939804174", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6939804174"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6979509406"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6987224085"}], "title": "Benchmarked SRPF scheduling against fcfs and priority on an A10G", "title_ko": "A10G에서 SRPF Scheduling을 fcfs, priority와 Benchmark로 비교함", "title_ja": "A10G で SRPF Scheduling を fcfs、priority と Benchmark で比較", "desc": "Replayed one frozen trace of 3,917 short and 185 long requests on one A10G with Qwen2.5-3B-Instruct, for aae949c on its merge base 5039f736. Against fcfs, SRPF lowered short TTFT p99 from 5,967 to 1,939 ms, while long-request completion p95 was +14%. The priority arm's short p99 was 1,480 ms. A threshold sweep on the new head b8b0d36 went the opposite way from the expected direction: threshold 2 gave short p99 1,717.6 ms and threshold 10 gave 2,359.4 ms. Each arm was one run, and async scheduling was off in every arm. The PR is still open.", "desc_ko": "A10G 한 장에서 Qwen2.5-3B-Instruct로 짧은 요청 3,917개와 긴 요청 185개의 고정 Trace를 Merge Base 5039f736 위의 aae949c로 재생했습니다. SRPF는 fcfs 대비 짧은 요청의 TTFT p99를 5,967ms에서 1,939ms로 낮췄습니다. 긴 요청의 완료 p95는 +14%였습니다. priority 쪽의 짧은 요청 p99는 1,480ms였습니다. 새 head b8b0d36의 Threshold Sweep은 예상과 반대 방향이었습니다. Threshold 2는 짧은 요청 p99 1,717.6ms, Threshold 10은 2,359.4ms였습니다. 각 조건은 한 번씩만 돌렸습니다(Async Scheduling은 모두 끔). PR은 아직 열려 있습니다.", "desc_ja": "A10G 1 枚で Qwen2.5-3B-Instruct を使い、短いリクエスト 3,917 件と長いリクエスト 185 件の固定 Trace を再生しました。対象は Merge Base 5039f736 上の aae949c です。SRPF は fcfs に比べ、短いリクエストの TTFT p99 を 5,967ms から 1,939ms に下げ、長いリクエストの完了 p95 は +14% でした。priority 側の短いリクエストの p99 は 1,480ms でした。新しい head b8b0d36 での Threshold Sweep は予想と逆の方向で、Threshold 2 は短いリクエストの p99 が 1,717.6ms、Threshold 10 は 2,359.4ms でした。各条件は 1 回ずつの実行で、Async Scheduling はすべての条件で無効でした。PR はまだ開いています。"},
        {"repo": "ai-dynamo/dynamo", "number": 18726, "date": "2026-11-17", "github": "https://github.com/ai-dynamo/dynamo/issues/18726", "author": "tmonty12", "evidence": "https://github.com/ai-dynamo/dynamo/issues/18726#issuecomment-6935044279", "links": [{"k": "comment", "url": "https://github.com/ai-dynamo/dynamo/issues/18726#issuecomment-6935044279"}], "title": "Reproduced the Planner's idle scale-down on busy-worker heartbeats without a GPU", "title_ko": "GPU 없이 바쁜 Worker의 HeartBeat만으로 Planner가 Idle Scale-down하는 현상을 재현함", "title_ja": "GPU なしで、忙しい Worker の HeartBeat だけで Planner が Idle Scale-down する現象を再現", "desc": "On main at 5b1c108, drove PlannerScalingState the way test_idle_scaling_recovery.py does, with a settled pool of 4 ready workers and min_endpoint=1. When every worker's latest frame on tick 2 was a v1.6-style heartbeat, the pool went 4 → 3 in prefill, decode, agg and disagg modes, and one worker still sending work blocked it. Found that in v1.6.2 and release/1.7.0 an empty heartbeat carries no field that separates idle from an older worker's busy heartbeat. Also showed that counting idle ticks does not bound the risk, because the subscriber keeps only the latest frame per worker. The test covers the decision path, not a worker terminated end to end. The issue is still open.", "desc_ko": "main 5b1c108에서 test_idle_scaling_recovery.py와 같은 방식으로 PlannerScalingState를 돌렸습니다. Ready Worker 4개로 안정된 Pool에 min_endpoint=1을 줬습니다. Tick 2에서 모든 Worker의 마지막 Frame이 v1.6 방식 HeartBeat이면 prefill, decode, agg, disagg 모드 모두 4 → 3으로 줄었습니다. Worker 하나라도 작업 Frame을 보내면 줄지 않았습니다. v1.6.2와 release/1.7.0에서 빈 HeartBeat에는 Idle과 구버전 Worker의 바쁜 HeartBeat를 구분할 필드가 없다는 것을 찾았습니다. Subscriber가 Worker마다 마지막 Frame만 남기므로 Idle Tick을 세는 방법으로는 위험을 막지 못한다는 점도 보였습니다. 테스트는 판정 경로만 다룹니다. Worker가 실제로 종료되는 End-to-End 과정은 다루지 않습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "main 5b1c108 で、test_idle_scaling_recovery.py と同じ方法で PlannerScalingState を動かしました。Ready Worker 4 個で安定した Pool に min_endpoint=1 を設定しました。Tick 2 ですべての Worker の最新 Frame が v1.6 形式の HeartBeat だと、prefill、decode、agg、disagg のどのモードでも 4 → 3 に減り、Worker が 1 つでも作業のある Frame を送ると減りませんでした。v1.6.2 と release/1.7.0 では、空の HeartBeat に Idle と古い Worker の忙しい HeartBeat を区別するフィールドがないことを突き止めました。Subscriber は Worker ごとに最新の Frame しか残さないため、Idle の Tick を数えてもリスクを抑えられないことも示しました。テストは判定の経路だけを扱い、Worker が実際に終了する End-to-End の流れは扱っていません。Issue はまだ開いています。"},
        {"repo": "vllm-project/aibrix", "number": 3439, "date": "2026-11-17", "github": "https://github.com/vllm-project/aibrix/issues/3439", "author": "AarnavNoble", "evidence": "https://github.com/vllm-project/aibrix/issues/3439#issuecomment-6980936845", "links": [{"k": "comment", "url": "https://github.com/vllm-project/aibrix/issues/3439#issuecomment-6934865719"}, {"k": "retest", "url": "https://github.com/vllm-project/aibrix/issues/3439#issuecomment-6980936845"}], "title": "Measured vLLM replica start-up on an A10G and replayed a failed metric source scaling a KPA down on kind", "title_ko": "A10G에서 vLLM Replica 기동 시간을 측정하고 kind에서 Metric Source 장애로 KPA가 축소되는 과정을 재현함", "title_ja": "A10G で vLLM Replica の起動時間を測り、kind で Metric Source の障害により KPA が縮小する過程を再現", "desc": "Measured vLLM start-up on one A10G with Qwen2.5-3B-Instruct. On v0.27.1 / v0.32.0, the image pull on a fresh node took 576 s / 282 s, the engine start with an empty compile cache 350 s / 125 s, and a warm restart 100 s / 67 s. Then replayed the reported case on kind at main 01ac3858c6, with two sources asking for 2 and 4 replicas. With scale-down-cooldown-window 0s, removing the external endpoint scaled 4 → 2 on the first reconcile, 13 s later, recorded as \"All metrics below target\". With the default 300s window, the scale-down came 5m07s after the last good reading. Recovery went 2 → 4 → 6 in both runs, and the only record of the failed source was the controller log. Each setting was one run on a single-node kind cluster with a simulator. The issue was closed.", "desc_ko": "A10G 한 장에서 Qwen2.5-3B-Instruct로 vLLM 기동 시간을 측정했습니다. v0.27.1 / v0.32.0 기준으로 새 Node의 Image Pull은 576 s / 282 s였습니다. 빈 Compile Cache로 Engine을 시작하는 데 350 s / 125 s가 걸렸습니다. Warm 재시작은 100 s / 67 s였습니다. 이어서 kind에서 main 01ac3858c6으로 보고된 상황을 재현했습니다. 두 Source가 각각 Replica 2개와 4개를 요구하는 설정입니다. scale-down-cooldown-window 0s에서는 외부 Endpoint를 없앤 뒤 첫 Reconcile인 13 s 뒤에 4 → 2로 줄었습니다. 기록된 사유는 \"All metrics below target\"였습니다. 기본 300s Window에서는 마지막 정상 측정 5m07s 뒤에 축소됐습니다. 두 실행 모두 복구는 2 → 4 → 6으로 진행됐습니다. Source 장애의 기록은 Controller Log뿐이었습니다. 설정마다 Simulator를 쓴 단일 Node kind Cluster에서 한 번씩 돌린 결과입니다. 이슈는 닫혔습니다.", "desc_ja": "A10G 1 枚で Qwen2.5-3B-Instruct を使い、vLLM の起動時間を測りました。v0.27.1 / v0.32.0 で、新しい Node でのイメージ Pull は 576 s / 282 s、空の Compile Cache からの Engine 起動は 350 s / 125 s、Warm な再起動は 100 s / 67 s でした。続いて kind 上の main 01ac3858c6 で報告された状況を再現しました。2 つの Source がそれぞれ Replica 2 個と 4 個を求める設定です。scale-down-cooldown-window 0s では、外部 Endpoint を消した後の最初の Reconcile、13 s 後に 4 → 2 に縮小し、理由は \"All metrics below target\" と記録されました。デフォルトの 300s Window では、最後の正常な測定から 5m07s 後に縮小しました。どちらの実行でも回復は 2 → 4 → 6 と進み、Source の障害の記録は Controller の Log だけでした。設定ごとに Simulator を使った単一 Node の kind Cluster で 1 回ずつ実行した結果です。Issue はクローズされました。"},
        {"repo": "kubernetes-sigs/kueue", "number": 18834, "date": "2026-11-16", "github": "https://github.com/kubernetes-sigs/kueue/pull/18834", "author": "YevheniiOrlovEngineering", "evidence": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6912393815", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6912393815"}, {"k": "retest", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6914232846"}, {"label": "47abcb61", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834/commits/47abcb61013e70684f02005b5334635f13bf4961"}], "coauthored": true, "title": "Verified the cohort requeue fix and wrote three cycle and reparenting test cases", "title_ko": "Cohort Requeue 수정을 검증하고 Cycle과 재배치 테스트 케이스 세 개를 작성함", "title_ja": "Cohort Requeue の修正を検証し、Cycle と付け替えのテストケースを 3 件作成", "desc": "At edd7897f4, the queue package tests passed, and the new integration spec passed in a focused run. With pkg/cache/queue/manager.go from the parent commit, the three new TestQueueInadmissibleWorkloads cases failed. Wrote three more cases: a ClusterQueue moving between child cohorts of one root, a ClusterQueue moving into a cohort cycle, and a Cohort reparented under its own child. All three passed and were shared as a diff. Commit 47abcb61 in the PR carries a Co-authored-by: lkhun9311 trailer. The PR was merged.", "desc_ko": "edd7897f4에서 queue Package 테스트가 통과했습니다. 새 Integration Spec도 단독 실행에서 통과했습니다. 부모 Commit의 pkg/cache/queue/manager.go로 바꾸면 새 TestQueueInadmissibleWorkloads 케이스 세 개가 실패했습니다. 같은 Root의 하위 Cohort 사이 이동, Cohort Cycle로의 이동, 자기 하위 Cohort 아래로의 재배치를 다루는 케이스 세 개를 더 작성했습니다. 모두 통과한 세 케이스를 diff로 공유했습니다. PR의 Commit 47abcb61에는 Co-authored-by: lkhun9311이 붙어 있습니다. PR은 병합됐습니다.", "desc_ja": "edd7897f4 で queue Package のテストが通り、新しい Integration Spec も単独実行で通りました。親コミットの pkg/cache/queue/manager.go に戻すと、新しい TestQueueInadmissibleWorkloads の 3 ケースが失敗しました。同じ Root の子 Cohort 間の移動、Cohort Cycle への移動、自分の子 Cohort の下への付け替えを扱うケースを 3 件追加で作成しました。3 件とも通り、diff として共有しました。PR のコミット 47abcb61 には Co-authored-by: lkhun9311 が付いています。PR はマージされました。"},
        {"repo": "llm-d/llm-d-router", "number": 4280, "date": "2026-11-16", "github": "https://github.com/llm-d/llm-d-router/pull/4280", "author": "satyamg1620", "evidence": "https://github.com/llm-d/llm-d-router/pull/4280#issuecomment-6912395319", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/pull/4280#issuecomment-6912395319"}], "title": "Ran the prompt-charging tests with and without the fix and tried three extra cases", "title_ko": "Usage 없는 Stream의 Prompt 과금 테스트를 수정 전후로 돌리고 추가 케이스 세 개를 확인함", "title_ja": "Usage のない Stream の Prompt 課金テストを修正前後で実行し、追加ケース 3 件を確認", "desc": "At 7bfb521a, go test -race on the weightedfairshare package passed. With weightedfairshare.go reverted to 93d930f5, TestResponseBody_TokenizedPromptFallback failed (70 vs 170, 35 vs 60), and so did TestResponseBody_MissingUsageChargedLikeReportedUsage (200 vs 1650). In extra local cases, a body with a nil TokenizedRequest was charged output only (70), and multi-prompt completions of 10 + 30 tokens were charged 40 prompt tokens. Usage with CompletionTokens > 0 and PromptTokens == 0 got no prompt fallback, which was raised as a question of intent. The PR was merged.", "desc_ko": "7bfb521a에서 weightedfairshare Package의 go test -race가 통과했습니다. weightedfairshare.go를 93d930f5로 되돌리면 TestResponseBody_TokenizedPromptFallback이 실패했습니다(70 vs 170, 35 vs 60). TestResponseBody_MissingUsageChargedLikeReportedUsage도 실패했습니다(200 vs 1650). 추가로 돌린 로컬 케이스에서 TokenizedRequest가 nil인 Body는 출력만 과금됐습니다(70). 10 + 30 Token의 Multi-prompt Completion은 Prompt 40 Token이 과금됐습니다. CompletionTokens > 0이고 PromptTokens == 0인 Usage에는 Prompt 대체 과금이 없어서 의도를 묻는 질문으로 남겼습니다. PR은 병합됐습니다.", "desc_ja": "7bfb521a で weightedfairshare Package の go test -race が通りました。weightedfairshare.go を 93d930f5 に戻すと TestResponseBody_TokenizedPromptFallback が失敗し(70 vs 170、35 vs 60)、TestResponseBody_MissingUsageChargedLikeReportedUsage も失敗しました(200 vs 1650)。追加のローカルケースでは、TokenizedRequest が nil の Body は出力分だけが課金されました(70)。10 + 30 Token の Multi-prompt Completion では Prompt 40 Token が課金されました。CompletionTokens > 0 かつ PromptTokens == 0 の Usage では Prompt の代替課金がなく、意図を確認する質問として残しました。PR はマージされました。"},
        {"repo": "vllm-project/vllm", "number": 67385, "date": "2026-11-16", "github": "https://github.com/vllm-project/vllm/pull/67385", "author": "jjbuck", "evidence": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6912394514", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6912394514"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6933175724"}], "title": "Reproduced a hold on windows with no embeddings and re-ran the fix on CPU", "title_ko": "Embedding 없는 구간에서도 요청을 붙잡는 동작을 재현하고 수정본을 CPU에서 재검증함", "title_ja": "Embedding のない範囲でもリクエストを保留する動作を再現し、修正版を CPU で再検証", "desc": "Pointed out that the CPU configuration turns async scheduling off, so the new async tests did not exercise their path; a wrapper restoring it gave 9 passed. In a synthetic LLaVA scheduler test, a later request whose remaining window held no embeddings was held after an encoder deferral: the baseline scheduled {'tail': 288} and the PR scheduled {}. At 40da635fdf on CPU, tests/v1/core/test_scheduler.py gave 310 passed. With the previous head's scheduler.py (8835e461c1) swapped in, three of the encoder_deferral cases failed. The original repro scheduled {'tail': 288} at 40da635fdf. The PR was merged.", "desc_ko": "CPU 설정이 Async Scheduling을 꺼서 새 Async 테스트가 해당 경로를 타지 않는다는 점을 짚었습니다. 설정을 되살리는 Wrapper로는 9개가 통과했습니다. LLaVA 설정의 합성 Scheduler 테스트에서 Encoder 지연 뒤 Embedding이 없는 구간만 남은 요청이 붙잡히는 것을 재현했습니다. 기준선은 {'tail': 288}을 Scheduling했습니다. PR은 {}였습니다. 40da635fdf에서 CPU로 돌린 tests/v1/core/test_scheduler.py는 310개가 통과했습니다. 이전 head의 scheduler.py(8835e461c1)로 바꾸면 encoder_deferral 케이스 중 세 개가 실패했습니다. 원래 재현 코드는 40da635fdf에서 {'tail': 288}을 Scheduling했습니다. PR은 병합됐습니다.", "desc_ja": "CPU の設定が Async Scheduling を無効にするため、新しい Async テストが対象の経路を通らないことを指摘しました。設定を戻す Wrapper では 9 件が通りました。LLaVA 設定の合成 Scheduler テストで、Encoder の延期の後に Embedding のない範囲だけが残ったリクエストが保留されることを再現しました。ベースラインは {'tail': 288} を Scheduling し、PR は {} でした。40da635fdf の CPU 実行で tests/v1/core/test_scheduler.py は 310 件通りました。以前の head の scheduler.py(8835e461c1)に差し替えると、encoder_deferral のケースのうち 3 件が失敗しました。元の再現コードは 40da635fdf で {'tail': 288} を Scheduling しました。PR はマージされました。"},
        {"repo": "vllm-project/vllm", "number": 59963, "date": "2026-11-16", "github": "https://github.com/vllm-project/vllm/pull/59963", "author": "sudhanshu112233shukla", "evidence": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6909375881", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6909375881"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6966397185"}], "title": "Measured decode stalls from same-step priority eviction at the scheduler level", "title_ko": "Scheduler 수준에서 같은 Step 우선순위 Eviction이 만드는 Decode 정체를 측정함", "title_ja": "Scheduler 単位で同一ステップの優先度 Eviction による Decode の停滞を測定", "desc": "Ran a scheduler-level comparison on CPU, with no model execution, between adac0c0f29 and its merge base bb23c0a817. With 8 low-priority decodes and priority-0 arrivals, low decode tokens scheduled fell from 600 to as few as 178 of 600, and up to 52 of 75 steps scheduled no low request. The run measured the decode side only. Also found that test_repro_step_unschedule.py failed to import at that head. At 71b5530883 all 24 cases matched the merge base, but the five repro tests still failed, and in three of them the higher-priority request was the one preempted. The PR is still open.", "desc_ko": "모델 실행 없이 CPU에서 adac0c0f29와 Merge Base bb23c0a817을 Scheduler 수준으로 비교했습니다. 낮은 우선순위 Decode 8개와 priority-0 요청 도착을 두자 낮은 쪽 Decode Token은 600개 중 최소 178개까지 줄었습니다. 75 Step 중 최대 52 Step에서 낮은 쪽 요청이 하나도 Scheduling되지 않았습니다. 이 실행은 Decode 쪽만 측정했습니다. 그 head에서 test_repro_step_unschedule.py가 Import에 실패하는 것도 찾았습니다. 71b5530883에서는 24개 케이스가 모두 Merge Base와 같았습니다. 다만 재현 테스트 다섯 개는 여전히 실패했습니다. 그중 세 개에서는 더 높은 우선순위 요청이 Preempt됐습니다. PR은 아직 열려 있습니다.", "desc_ja": "モデルを実行せず、CPU 上で adac0c0f29 と Merge Base bb23c0a817 を Scheduler 単位で比べました。低優先度の Decode 8 件に priority-0 のリクエストが到着すると、低優先度の Decode Token は 600 のうち最少で 178 まで減り、75 Step のうち最大 52 Step で低優先度のリクエストが 1 件も Scheduling されませんでした。この実行は Decode 側だけを測っています。その head で test_repro_step_unschedule.py が Import に失敗することも見つけました。71b5530883 では 24 ケースすべてが Merge Base と一致しましたが、再現テスト 5 件はまだ失敗し、そのうち 3 件ではより高い優先度のリクエストが Preempt されました。PR はまだ開いています。"},
        {"repo": "kubernetes-sigs/kueue", "number": 12701, "date": "2026-11-16", "github": "https://github.com/kubernetes-sigs/kueue/issues/12701", "author": "kimminw00", "evidence": "https://github.com/kubernetes-sigs/kueue/issues/12701#issuecomment-6912393256", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/issues/12701#issuecomment-6912393256"}], "title": "Tested node-failure recovery of non-TAS workloads on kind across timeouts, quota and Pod priority", "title_ko": "kind에서 비 TAS Workload의 Node 장애 복구를 Timeout, Quota, Pod 우선순위별로 시험함", "title_ja": "kind 上で非 TAS の Workload の Node 障害からの回復を、Timeout、Quota、Pod 優先度ごとに試験", "desc": "On kind with Kueue v0.20.6 and Kubernetes v1.36.1, ran two batch/v1 Jobs, serving and batch, each requesting 2 of 4 simulated GPU tokens. After docker stop of serving's worker, its Workload kept its reservation, and Kueue evicted it about 31 minutes later under the shipped 30-minute recovery timeout. It was re-admitted without preempting batch, and its replacement Pods stayed Pending through the 40-minute run. Shorter timeouts gave four evictions in 15 minutes but no recovery. Reducing quota from 4 to 2, setting Pod priorities to 1000/100, or using hostname-level TAS let serving recover by preempting batch. LWS and RayJob were not tested. The issue is still open.", "desc_ko": "kind에서 Kueue v0.20.6과 Kubernetes v1.36.1로 serving과 batch라는 batch/v1 Job 두 개를 돌렸습니다. 각 Job은 모의 GPU Token 4개 중 2개를 요청했습니다. serving의 Worker를 docker stop하자 Workload는 예약을 그대로 유지했습니다. 기본 30분 Recovery Timeout에 따라 Kueue는 약 31분 뒤에 이를 Evict했습니다. 이후 batch를 Preempt하지 않고 다시 Admit했습니다. 대체 Pod는 40분 실행이 끝날 때까지 Pending이었습니다. Timeout을 줄이면 15분 동안 Evict가 네 번 일어났지만 복구되지 않았습니다. Quota를 4에서 2로 줄이거나 Pod 우선순위를 1000/100으로 주거나 hostname 수준 TAS를 쓰면 batch를 Preempt해 serving이 복구됐습니다. LWS와 RayJob은 시험하지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "kind 上で Kueue v0.20.6 と Kubernetes v1.36.1 を使い、serving と batch という batch/v1 の Job を 2 つ動かしました。各 Job は模擬 GPU Token 4 個のうち 2 個を要求します。serving の Worker を docker stop すると Workload は予約を保ったままで、出荷時の 30 分の Recovery Timeout により Kueue は約 31 分後に Evict しました。その後 batch を Preempt せずに再び Admit し、代わりの Pod は 40 分の実行の終わりまで Pending のままでした。Timeout を短くすると 15 分で 4 回 Evict されましたが、回復はしませんでした。Quota を 4 から 2 に減らす、Pod の優先度を 1000/100 にする、hostname 単位の TAS を使う、のいずれかで batch が Preempt され serving が回復しました。LWS と RayJob は試していません。Issue はまだ開いています。"},
        {"repo": "llm-d/llm-d-router", "number": 4105, "date": "2026-11-15", "github": "https://github.com/llm-d/llm-d-router/issues/4105", "author": "ahg-g", "evidence": "https://github.com/llm-d/llm-d-router/issues/4105#issuecomment-6894756174", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/4105#issuecomment-6894756174"}], "title": "Measured KV events missed in ZMQ push mode against pull mode on kind", "title_ko": "kind에서 ZMQ Push 모드가 놓치는 KV Event를 Pull 모드와 비교해 측정함", "title_ja": "kind 上で ZMQ の Push モードが取りこぼす KV Event を Pull モードと比べて測定", "desc": "On kind with upstream's dev environment, the EPP from main at 3d0b21d and three llm-d-inference-sim v1.2.0 pods, compared push mode (bound socket) with pull mode. Deleting one simulator pod stopped every publisher's events for about 5 s in push mode: a prefix warmed on a healthy pod inside that window was predicted 0/5 times, against 5/5 in pull mode and in the control. During a rolling restart of the EPP, the new EPP got no events in push mode until the old pod exited (0/3 predicted, 3/3 after), while pull mode had no such window. Traced the first case in the code to one peer's EOF being returned from the shared socket's Recv, which the subscriber treats as fatal before a 5 s retry. The runs used a simulator, not vLLM, with sequential requests and no load. The issue is still open.", "desc_ko": "kind에서 upstream 개발 환경, main 3d0b21d로 만든 EPP, llm-d-inference-sim v1.2.0 Pod 세 개로 Push 모드(Bind한 Socket)와 Pull 모드를 비교했습니다. Push 모드에서는 Simulator Pod 하나를 지우면 모든 Publisher의 Event가 약 5 s 동안 끊겼습니다. 그 사이 정상 Pod에 Warm-up한 Prefix는 0/5번 예측됐습니다. Pull 모드와 Control에서는 5/5였습니다. EPP Rolling Restart 중 Push 모드의 새 EPP는 이전 Pod가 끝날 때까지 Event를 받지 못했습니다(예측 0/3, 이후 3/3). Pull 모드에는 이런 구간이 없었습니다. 첫 번째 경우는 한 Peer의 EOF가 공유 Socket의 Recv로 반환되기 때문임을 코드에서 찾았습니다. Subscriber는 이를 치명적 오류로 보고 5 s 뒤에 다시 시도합니다. vLLM이 아닌 Simulator로 돌렸습니다. 요청은 순차로 보냈고 부하는 없었습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "kind 上で upstream の開発環境、main 3d0b21d からビルドした EPP、llm-d-inference-sim v1.2.0 の Pod 3 個を使い、Push モード(Bind した Socket)と Pull モードを比べました。Push モードでは Simulator の Pod を 1 つ消すと、すべての Publisher の Event が約 5 s 止まりました。その間に正常な Pod で Warm-up した Prefix の予測は 0/5 で、Pull モードと Control では 5/5 でした。EPP の Rolling Restart 中、Push モードの新しい EPP は古い Pod が終わるまで Event を受け取れませんでした(予測 0/3、その後 3/3)。Pull モードにはこの区間はありませんでした。1 つ目のケースは、1 つの Peer の EOF が共有 Socket の Recv から返り、Subscriber がそれを致命的として 5 s 後に再試行するためだとコードから突き止めました。vLLM ではなく Simulator を使い、リクエストは逐次で負荷はかけていません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 57413, "date": "2026-11-15", "github": "https://github.com/vllm-project/vllm/issues/57413", "author": "javimp2003", "evidence": "https://github.com/vllm-project/vllm/issues/57413#issuecomment-6894756392", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/57413#issuecomment-6894756392"}], "title": "Measured a long-prefill threshold and an in-flight prefill limit on an A10G, alone and together", "title_ko": "A10G에서 Long Prefill Threshold와 동시 Prefill 제한을 각각, 그리고 함께 측정함", "title_ja": "A10G で Long Prefill の Threshold と同時 Prefill の制限を、単独と併用で測定", "desc": "On one A10G with vLLM v0.27.1, Qwen2.5-3B-Instruct, --max-num-batched-tokens=512 and priority scheduling, replayed two tenants for 420 s: short premium requests at 9.25/s and 7,695-token contender prompts at 0.5/s. Premium TTFT p99 relative to no limit was 0.99 with one long prefill in flight, 1.09 to 1.19 with --long-prefill-token-threshold=384 alone, and about 0.30 with both, e.g. 452 ms against 1,486 ms. A Kubernetes run of the same traces on another A10G gave 0.28 to 0.31. The in-flight limit was a gateway hold, not a scheduler field. FCFS, long-context prompts, large budgets, MoE, TP > 1 and the proposed in-engine implementations were not covered. The issue is still open.", "desc_ko": "A10G 한 장에서 vLLM v0.27.1, Qwen2.5-3B-Instruct, --max-num-batched-tokens=512, Priority Scheduling으로 두 Tenant를 420 s 동안 재생했습니다. 짧은 Premium 요청은 9.25/s, 7,695 Token Prompt의 Contender 요청은 0.5/s였습니다. 제한 없음 대비 Premium TTFT p99는 긴 Prefill 하나만 동시에 돌리면 0.99였습니다. --long-prefill-token-threshold=384만 쓰면 1.09에서 1.19였습니다. 둘을 함께 쓰면 약 0.30이었습니다(예: 452 ms 대 1,486 ms). 같은 Trace를 다른 A10G의 Kubernetes 배포로 돌린 결과는 0.28에서 0.31이었습니다. 동시 Prefill 제한은 Scheduler 필드가 아니라 Gateway에서 요청을 붙잡는 방식이었습니다. FCFS, 긴 Context Prompt, 큰 예산, MoE, TP > 1, 제안된 Engine 내부 구현은 다루지 않았습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "A10G 1 枚で vLLM v0.27.1、Qwen2.5-3B-Instruct、--max-num-batched-tokens=512、Priority Scheduling を使い、2 つの Tenant を 420 s 再生しました。短い Premium リクエストは 9.25/s、7,695 Token の Prompt を持つ Contender リクエストは 0.5/s です。制限なしに対する Premium の TTFT p99 は、長い Prefill を同時に 1 つだけにすると 0.99、--long-prefill-token-threshold=384 だけだと 1.09 から 1.19、両方で約 0.30 でした(例: 452 ms 対 1,486 ms)。同じ Trace を別の A10G 上の Kubernetes 配備で実行すると 0.28 から 0.31 でした。同時 Prefill の制限は Scheduler のフィールドではなく Gateway でリクエストを保留する方式です。FCFS、長い Context の Prompt、大きな予算、MoE、TP > 1、提案された Engine 内の実装は対象外です。Issue はまだ開いています。"}
      ]
    },

    ossfeedback: {
      items: [
        {"repo": "kubernetes-sigs/kueue", "number": 20249, "date": "2026-12-03", "github": "https://github.com/kubernetes-sigs/kueue/pull/20249", "author": "reruno", "evidence": "https://github.com/kubernetes-sigs/kueue/pull/20249#issuecomment-7373161852", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/pull/20249#issuecomment-7373161852"}, {"label": "PR #19708", "url": "https://github.com/kubernetes-sigs/kueue/pull/19708"}], "title": "Asked which order the KEP allows when a reactivated workload slice scales up", "title_ko": "다시 활성화된 Workload Slice가 확장될 때 KEP가 어떤 순서를 허용하는지 질문함", "title_ja": "再び有効になった Workload Slice が拡張されるとき、KEP がどの順序を許すかを質問", "desc": "While writing the integration test in my #19708, I saw that the current code can either resize the slice before admission or admit it at its original count first, and pointed to the line in workloadslicing/manager.go. I asked which behaviour the KEP should require and offered a follow-up PR with regression tests. The PR is still open.", "desc_ko": "제 #19708의 통합 테스트를 쓰다가, 지금 코드는 Slice를 승인 전에 키울 수도 있고 원래 개수로 먼저 승인할 수도 있다는 것을 보았습니다. 그래서 workloadslicing/manager.go의 해당 줄을 짚었습니다. KEP가 어느 동작을 요구해야 하는지 물었습니다. 회귀 테스트를 담은 후속 PR도 제안했습니다. PR은 아직 열려 있습니다.", "desc_ja": "私の #19708 の結合テストを書いていて、今のコードは Slice を承認前に広げることも、元の数で先に承認することもあり得ると気づき、workloadslicing/manager.go の該当行を示しました。KEP がどちらの動作を求めるべきかを尋ね、回帰テストを含む後続の PR を提案しました。PR はまだ開いています。"},
        {"repo": "ai-dynamo/dynamo", "number": 17158, "date": "2026-11-19", "github": "https://github.com/ai-dynamo/dynamo/issues/17158", "author": "tmonty12", "evidence": "https://github.com/ai-dynamo/dynamo/issues/17158#issuecomment-7002887940", "links": [{"k": "comment", "url": "https://github.com/ai-dynamo/dynamo/issues/17158#issuecomment-7002887940"}], "title": "Showed the generated Ray leader command dropping the executor flag for sh -c commands", "title_ko": "sh -c 명령에서 생성된 Ray Leader 명령이 Executor 옵션을 잃는 것을 보임", "title_ja": "sh -c コマンドで、生成された Ray Leader のコマンドが Executor のオプションを失うことを提示", "desc": "Rendered the operator's Ray leader command on main 8f7eaec for a container command of sh -c \"<script>\". The leader appends --distributed-executor-backend ray after the script, so the flag becomes the inner shell's $0 and vLLM gets no executor flag. Suggested that the 1.7 deprecation warning also cover Ray leaders with a shell-script command. The comment shows only the rendered command. The issue is still open.", "desc_ko": "main 8f7eaec에서 Container 명령이 sh -c \"<script>\"일 때 Operator가 만드는 Ray Leader 명령을 생성해 봤습니다. Leader는 Script 뒤에 --distributed-executor-backend ray를 붙입니다. 그래서 이 옵션은 안쪽 Shell의 $0이 됩니다. vLLM은 Executor 옵션을 받지 못합니다. 1.7의 폐기 경고가 Shell Script 명령을 쓰는 Ray Leader도 다루도록 하자고 제안했습니다. 댓글에는 생성된 명령만 있습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "main 8f7eaec で、Container のコマンドが sh -c \"<script>\" のときに Operator が生成する Ray Leader のコマンドを出力しました。Leader は Script の後ろに --distributed-executor-backend ray を付けるため、このオプションは内側の Shell の $0 になり、vLLM は Executor のオプションを受け取りません。1.7 の非推奨警告が Shell Script のコマンドを使う Ray Leader も対象にするよう提案しました。コメントにあるのは生成されたコマンドだけです。Issue はまだ開いています。"},
        {"repo": "llm-d/llm-d-router", "number": 3077, "date": "2026-11-14", "github": "https://github.com/llm-d/llm-d-router/issues/3077", "author": "elevran", "evidence": "https://github.com/llm-d/llm-d-router/issues/3077#issuecomment-6877307772", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/3077#issuecomment-6877307772"}], "title": "Traced how flow control and legacy admission call Locate and proposed two scopes", "title_ko": "Flow Control과 기존 Admission의 Locate 호출을 추적하고 두 가지 범위를 제안함", "title_ja": "Flow Control と従来の Admission による Locate の呼び出しを追い、2 つの対応範囲を提案", "desc": "Read current main at 3d0b21d. Flow control calls Locate(ctx, nil) and compares one pool saturation value with each priority band's ceiling. Legacy admission and routing pass request metadata to Locate. Noted that the Endpoint Picker Protocol's MUST covers endpoint selection, and that admission and saturation are outside it. Proposed two scopes: pool-wide saturation gating under both strategies, or deprecating endpoint subsetting under an N+2 policy. The issue was closed.", "desc_ko": "현재 main 3d0b21d의 코드를 읽었습니다. Flow Control은 Locate(ctx, nil)을 호출해 Pool 전체의 Saturation 값 하나를 Priority Band마다의 상한과 비교합니다. 기존 Admission과 Routing은 요청 Metadata를 Locate에 넘깁니다. Endpoint Picker Protocol의 MUST는 Endpoint 선택에만 적용된다는 점을 짚었습니다. Admission과 Saturation은 그 범위 밖입니다. Pool 전체 Saturation 판정으로 통일하는 범위와 Endpoint Subsetting을 N+2 정책으로 폐기하는 범위, 두 가지를 제안했습니다. 이슈는 닫혔습니다.", "desc_ja": "現在の main 3d0b21d のコードを読みました。Flow Control は Locate(ctx, nil) を呼び、Pool 全体の Saturation 値 1 つを Priority Band ごとの上限と比べます。従来の Admission と Routing はリクエストの Metadata を Locate に渡します。Endpoint Picker Protocol の MUST は Endpoint の選択だけに適用され、Admission と Saturation はその外にあることを指摘しました。Pool 全体の Saturation 判定にそろえる範囲と、Endpoint Subsetting を N+2 のポリシーで廃止する範囲の 2 つを提案しました。Issue はクローズされました。"}
      ]
    },

    opensource: {
      tagGroups: { "Project": ["vLLM", "SGLang", "llm-d", "Kubernetes SIGs", "Volcano", "ROS 2"] },
      items: [
        {"repo": "llm-d/llm-d-batch-gateway", "number": 861, "date": "2026-12-10", "title": "fix: keep request body numbers as written when the plan source decodes a line", "github": "https://github.com/llm-d/llm-d-batch-gateway/pull/861", "tags": ["llm-d"], "kind": "Fix", "labels": [["bug", "d73a4a"]], "issues": [{"label": "#857", "url": "https://github.com/llm-d/llm-d-batch-gateway/issues/857"}], "desc": "Ingestion accepted a body number such as 1e400, but the plan source decoded every body number as float64, so the line failed to parse and the job stopped. Integers above 2^53 were also rounded. The line is now decoded with UseNumber, so body numbers are forwarded as written. Checked with unit tests that fail on main.", "desc_ko": "Ingestion은 1e400 같은 본문 숫자를 받아들였지만 Plan Source는 본문 숫자를 모두 float64로 읽었습니다. 그래서 그 줄의 Parse가 실패하고 Job이 멈췄습니다. 2^53보다 큰 정수도 반올림됐습니다. UseNumber로 읽어 본문 숫자를 적힌 그대로 전달하도록 고쳤습니다. main에서 실패하는 단위 테스트로 확인했습니다.", "desc_ja": "Ingestion は 1e400 のような本文の数値を受け付けますが、Plan Source は本文の数値をすべて float64 として読んでいました。そのためその行の Parse が失敗し、Job が止まりました。2^53 を超える整数も丸められていました。UseNumber で読み、本文の数値を書かれたとおりに渡すよう直しました。main で失敗する単体テストで確認しました。"},
        {"repo": "vllm-project/vllm", "number": 69271, "date": "2026-12-08", "title": "[Bugfix][KV Connector] Finish HF3FS saves of preempted requests before reuse", "github": "https://github.com/vllm-project/vllm/pull/69271", "tags": ["vLLM"], "desc": "HF3FS saves on a background thread, and preemption frees a request's blocks at once, so a queued save could gather another request's KV into the preempted request's block hashes. The fix implements handle_preemptions: before a step that preempts a request runs, it waits until that request's saves have finished gathering. On one A10G, main stored the other request's KV in 14 of 15 pages, and with the fix all 15 pages matched.", "desc_ko": "HF3FS는 백그라운드 Thread에서 저장합니다. Preemption은 요청의 Block을 바로 해제합니다. 그래서 대기 중인 저장이 Preempt된 요청의 Block Hash 아래에 다른 요청의 KV를 모을 수 있었습니다. handle_preemptions를 구현해, 요청을 Preempt하는 Step이 실행되기 전에 그 요청의 저장이 Gather를 마칠 때까지 기다리도록 고쳤습니다. A10G 한 장에서 main은 Page 15개 중 14개에 다른 요청의 KV를 저장했습니다. 수정 후에는 15개 모두 일치했습니다.", "desc_ja": "HF3FS はバックグラウンドの Thread で保存し、Preemption はリクエストの Block をすぐに解放します。そのため、待機中の保存が Preempt されたリクエストの Block Hash の下に別のリクエストの KV を集めることがありました。handle_preemptions を実装し、リクエストを Preempt する Step の実行前に、そのリクエストの保存が Gather を終えるまで待つよう直しました。A10G 1 枚で、main では Page 15 個のうち 14 個に別のリクエストの KV が保存されました。修正後は 15 個すべてが一致しました。", "kind": "Fix", "labels": [["bug", "d73a4a"], ["ready", "2ebc4f"], ["kv-connector", "4417cb"]], "issues": [{"label": "#69269", "url": "https://github.com/vllm-project/vllm/issues/69269"}], "rank": 2},
        {"repo": "sgl-project/sglang", "number": 51644, "date": "2026-12-08", "title": "[Perf] scheduler: Vectorize the bounded-LPM gate prefix comparison", "github": "https://github.com/sgl-project/sglang/pull/51644", "tags": ["SGLang"], "kind": "Performance", "labels": [], "desc": "With --schedule-policy lpm and more than 128 waiting requests, the bounded-LPM gate copied every token of 64 requests into Python tuples and compared prefixes one token at a time. Long windows now take a NumPy path, and every non-timing result matches the old code in the tested cases. On one L4 with a shared 32k-token prefix, one gate call fell from 166–202 ms to 5.9–8.0 ms. No consistent end-to-end gain was shown.", "desc_ko": "--schedule-policy lpm에서 대기 요청이 128개를 넘으면 bounded-LPM Gate가 요청 64개의 모든 Token을 Python Tuple로 복사해 한 Token씩 Prefix를 비교했습니다. 긴 구간은 NumPy로 비교하도록 바꿨고 시간을 뺀 결과는 시험한 경우 모두 기존 코드와 같습니다. L4 한 장에서 32k Token 공유 Prefix 기준 Gate 호출 한 번이 166–202ms에서 5.9–8.0ms로 줄었습니다. 전체 지연 시간이 꾸준히 좋아지는 것은 확인하지 못했습니다.", "desc_ja": "--schedule-policy lpm で待機リクエストが 128 件を超えると、bounded-LPM Gate がリクエスト 64 件の全 Token を Python の Tuple にコピーし、1 Token ずつ Prefix を比較していました。長い区間は NumPy で比較するように変え、時間以外の結果は試したケースですべて既存のコードと一致します。L4 1 枚、32k Token の共有 Prefix で、Gate 1 回の呼び出しが 166–202ms から 5.9–8.0ms に減りました。全体のレイテンシが一貫して改善することは確認できていません。", "rank": 3},
        {"repo": "vllm-project/vllm", "number": 72220, "date": "2026-12-07", "title": "[Bugfix][KV Offload] Refresh sliding-window block ids from the scheduler on cache reset", "github": "https://github.com/vllm-project/vllm/pull/72220", "tags": ["vLLM"], "post": "open-source/vllm-offload-swa-reset-block-ids.html", "desc": "With a sliding-window attention group, resetting the prefix cache while requests ran let the KV offloading connector read block ids the scheduler had already freed. The fix copies the scheduler's block ids into the connector on reset. Checked with unit tests and on an A10G.", "desc_ko": "Sliding Window Attention 그룹이 있을 때 요청 처리 중에 Prefix Cache를 초기화하면, KV Offloading Connector가 Scheduler가 이미 해제한 Block ID를 읽을 수 있었습니다. 초기화할 때 Scheduler의 Block ID를 Connector로 복사하도록 고쳤습니다. 단위 테스트와 A10G에서 확인했습니다.", "desc_ja": "Sliding Window Attention のグループがあるとき、リクエスト処理中に Prefix Cache を初期化すると、KV Offloading Connector が Scheduler の解放済み Block ID を読む状態になっていました。初期化時に Scheduler の Block ID を Connector へコピーするよう直しました。単体テストと A10G で確認しました。", "kind": "Fix", "labels": [["bug", "d73a4a"], ["kv-connector", "4417cb"], ["kv-cache-manager", "d065a7"]], "issues": [{"label": "#72193", "url": "https://github.com/vllm-project/vllm/issues/72193"}], "rank": 1},
        {"repo": "llm-d/llm-d-router", "number": 4751, "date": "2026-12-05", "title": "fix: return 429 rejected-saturated when a saturation filter drains the candidates", "github": "https://github.com/llm-d/llm-d-router/pull/4751", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["area/flowcontrol", "ebd368"], ["size/XL", "ee5500"]], "desc": "With failOpen false, a request whose candidates were all removed by the saturation filter got the same 503 rejected-no-endpoints as an empty pool. It now gets 429 rejected-saturated when every failed profile was a saturation drain. Checked with unit tests and a director test that return 503 on the base commit.", "desc_ko": "failOpen이 false일 때 포화 Filter가 후보를 모두 지운 요청은 빈 Pool과 같은 503 rejected-no-endpoints를 받았습니다. 실패한 Profile이 모두 포화로 비워진 경우에는 429 rejected-saturated를 돌려주도록 고쳤습니다. 기준 Commit에서 503을 돌려주는 단위 테스트와 Director 테스트로 확인했습니다.", "desc_ja": "failOpen が false のとき、飽和 Filter が候補をすべて除いたリクエストは空の Pool と同じ 503 rejected-no-endpoints を受けていました。失敗した Profile がすべて飽和で空になった場合は 429 rejected-saturated を返すよう直しました。基準 Commit で 503 を返す単体テストと Director テストで確認しました。"},
        {"repo": "llm-d/llm-d-router", "number": 4412, "date": "2026-12-05", "title": "handlers: forward passthrough response chunks as they arrive", "github": "https://github.com/llm-d/llm-d-router/pull/4412", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/XXL", "ee0000"]], "issues": [{"label": "llm-d/llm-d#3089", "url": "https://github.com/llm-d/llm-d/issues/3089", "repro": "https://github.com/llm-d/llm-d/issues/3089#issuecomment-7039736614"}], "desc": "A gRPC server-streaming call routed with passthrough-parser reached the client only after the backend finished, because the EPP buffered every chunk. On this path the EPP now forwards each chunk as it arrives. On a CPU kind node, p50 time to first message fell from 1454.0 ms to 83.2 ms.", "desc_ko": "passthrough-parser로 Routing한 gRPC Server Streaming 호출은 EPP가 모든 Chunk를 모아 두는 바람에 Backend가 끝난 뒤에야 Client에 도착했습니다. 이 경로에서는 EPP가 Chunk를 받는 대로 넘기도록 고쳤습니다. CPU kind Node에서 첫 메시지까지 걸린 시간의 p50이 1454.0 ms에서 83.2 ms로 줄었습니다.", "desc_ja": "passthrough-parser で Routing した gRPC Server Streaming の呼び出しは、EPP がすべての Chunk をためていたため、Backend が終わるまで Client に届きませんでした。この経路では EPP が Chunk を受け取りしだい渡すよう直しました。CPU の kind Node で、最初のメッセージまでの時間の p50 が 1454.0 ms から 83.2 ms に減りました。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1147, "date": "2026-12-02", "title": "fix: log while waiting for workers to exit and test the wait on the preprocessing failure path", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1147", "tags": ["Kubernetes SIGs"], "kind": "Test", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1132", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/1132"}], "desc": "No test caught a missing worker-exit wait on the preprocessing failure path, and a long wait printed nothing until its 60s warning. A test now checks that no worker is alive after the run, and the wait logs one INFO line once it passes 1s. Both new tests fail without the change.", "desc_ko": "전처리 실패 경로에서 Worker 종료 대기가 빠져도 잡아내는 테스트가 없었고 긴 대기는 60초 경고 전까지 아무것도 출력하지 않았습니다. 실행이 끝난 뒤 살아 있는 Worker가 없는지 보는 테스트를 넣었고 대기가 1초를 넘으면 INFO 로그를 한 줄 남기도록 했습니다. 새 테스트 두 개는 변경 없이는 실패합니다.", "desc_ja": "前処理の失敗経路で Worker 終了の待機が抜けても検出するテストがなく、長い待機は 60 秒の警告まで何も出力しませんでした。実行後に生きている Worker がないかを見るテストを加え、待機が 1 秒を超えると INFO ログを 1 行出すようにしました。新しい 2 つのテストは変更なしでは失敗します。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1130, "date": "2026-12-02", "title": "fix: re-check the clock after each timer wake so requests never dispatch early", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1130", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/XL", "ee5500"]], "issues": [{"label": "#1104", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/1104"}], "desc": "Under uvloop a timer could wake early, so some requests were sent before their scheduled time. Both dispatch paths now re-check the clock after each wake and wait again until the deadline. Checked with fake-clock tests that fail before the fix and one real uvloop test.", "desc_ko": "uvloop에서는 Timer가 일찍 깨어날 수 있어 일부 요청이 예정 시각보다 먼저 나갔습니다. 두 전송 경로 모두 깨어날 때마다 시각을 다시 보고 예정 시각까지 다시 기다리도록 고쳤습니다. 수정 전에 실패하는 가짜 시계 테스트와 실제 uvloop 테스트 하나로 확인했습니다.", "desc_ja": "uvloop では Timer が早く起きることがあり、一部のリクエストが予定時刻より前に送られていました。2 つの送信経路とも、起きるたびに時刻を確かめ直し、予定時刻まで待ち直すよう直しました。修正前に失敗する偽の時計のテストと、実際の uvloop のテスト 1 つで確認しました。"},
        {"repo": "kubernetes-sigs/node-readiness-controller", "number": 508, "date": "2026-12-01", "title": "fix: retry bootstrap completion when the annotation write fails", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/pull/508", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]], "issues": [{"label": "#507", "url": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/507"}], "desc": "For a bootstrap-only rule, a failed write of the bootstrap-completed annotation was recorded as a success and not retried, so the node could later be tainted again. The error is now returned, so the node is recorded as failed and requeued with backoff. Checked with a unit test that fails without the change and on a kind cluster.", "desc_ko": "bootstrap-only Rule에서 bootstrap-completed Annotation 쓰기가 실패해도 성공으로 기록되고 재시도되지 않았습니다. 그래서 그 Node가 나중에 다시 Taint될 수 있었습니다. 이제 오류를 돌려주므로 Node가 실패로 기록되고 Backoff와 함께 다시 처리됩니다. 변경 없이는 실패하는 단위 테스트와 kind Cluster에서 확인했습니다.", "desc_ja": "bootstrap-only Rule で bootstrap-completed Annotation の書き込みが失敗しても成功として記録され、再試行されませんでした。そのためその Node が後で再び Taint されることがありました。エラーを返すようにしたので、Node は失敗として記録され、Backoff 付きで再処理されます。変更なしでは失敗する単体テストと kind Cluster で確認しました。"},
        {"repo": "ros-controls/ros2_controllers", "number": 2762, "date": "2026-11-30", "title": "cartesian_trajectory_controller: accept joints in any order", "github": "https://github.com/ros-controls/ros2_controllers/pull/2762", "tags": ["ROS 2"], "kind": "Feature", "labels": [], "issues": [{"label": "#2759", "url": "https://github.com/ros-controls/ros2_controllers/issues/2759"}], "desc": "The Cartesian trajectory controller rejected any joints order other than base to tip, because the kinematics plugin works in chain order. It now maps the joints to chain order and back, so joints can be listed in any order. Checked with tests that permute the joints for both position and start velocity.", "desc_ko": "Kinematics Plugin이 Chain 순서로 동작하기 때문에 Cartesian Trajectory Controller는 base에서 tip 순서가 아닌 joints를 거부했습니다. 이제 joints를 Chain 순서로 바꿨다가 되돌리므로 어떤 순서로 적어도 됩니다. 위치와 시작 속도 모두 joints 순서를 섞은 테스트로 확인했습니다.", "desc_ja": "Kinematics Plugin が Chain の順で動くため、Cartesian Trajectory Controller は base から tip の順でない joints を拒否していました。joints を Chain の順に変えてから戻すようにしたので、どの順で書いてもよくなりました。位置と開始速度の両方で joints の順を入れ替えたテストで確認しました。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1120, "date": "2026-11-29", "title": "fix: wait for workers to exit before the collector sentinel", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1120", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#913", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/913", "repro": "https://github.com/kubernetes-sigs/inference-perf/issues/913#issuecomment-6978977669"}], "desc": "A multi-worker run returned without waiting for its workers, so metrics still in a worker's queue could land behind the collector's stop sentinel and be lost while the run exited 0. The run now waits up to 60s for its workers to exit. An integration test failed on main in 3 of 3 runs and passes with the change.", "desc_ko": "여러 Worker로 도는 실행이 Worker를 기다리지 않고 끝났습니다. 그래서 Worker의 Queue에 남은 Metric이 Collector의 종료 표시 뒤로 밀려 사라질 수 있었고 실행은 0으로 끝났습니다. 이제 Worker가 끝날 때까지 최대 60초를 기다립니다. 통합 테스트가 main에서는 3번 중 3번 실패했고 변경 후에는 통과합니다.", "desc_ja": "複数の Worker で動く実行が Worker を待たずに終わっていました。そのため Worker の Queue に残った Metric が Collector の終了の印の後ろに回って失われることがあり、実行は 0 で終わっていました。Worker が終わるまで最大 60 秒待つようにしました。統合テストは main で 3 回中 3 回失敗し、変更後は通ります。"},
        {"repo": "kubernetes-sigs/kueue", "number": 19219, "date": "2026-11-27", "title": "Elastic partial scale-up: Start a suspended job on the admitted slice its pending scale-up probe replaces", "github": "https://github.com/kubernetes-sigs/kueue/pull/19219", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/integrations", "0052cc"], ["size/L", "ee9900"]], "issues": [{"label": "#19524", "url": "https://github.com/kubernetes-sigs/kueue/issues/19524"}], "desc": "With the partial scale-up strategy, a suspended elastic job could stay suspended while its partially admitted Workload held quota, for example after its slice was evicted and re-admitted partially. The job now starts on the admitted slice that a pending scale-up probe replaces, unless that slice is being deleted. New Job and SparkApplication integration specs fail on main and pass with the change.", "desc_ko": "Partial Scale-up 전략에서 Slice가 축출된 뒤 일부만 다시 승인되면 Workload가 Quota를 잡고 있는데도 Elastic Job이 Suspend 상태로 남을 수 있었습니다. 대기 중인 Scale-up Probe가 대신하는 승인된 Slice에서 Job이 시작되도록 고쳤습니다. 그 Slice가 삭제 중이면 시작하지 않습니다. 새로 넣은 Job과 SparkApplication 통합 테스트는 main에서 실패하고 이 수정으로 통과합니다.", "desc_ja": "Partial Scale-up 戦略で Slice が退避されて一部だけ再承認されると、Workload が Quota を確保しているのに Elastic Job が Suspend のまま残ることがありました。待機中の Scale-up Probe が置き換える承認済み Slice で Job が起動するよう修正しました。その Slice が削除中なら起動しません。新しく加えた Job と SparkApplication の統合テストは main で失敗し、この修正で通ります。", "rank": 5},
        {"repo": "llm-d/llm-d-router", "number": 4592, "date": "2026-11-26", "title": "fix: drop the null arg kind-dev-env.sh renders for an empty VLLM_EXTRA_ARGS_* value", "github": "https://github.com/llm-d/llm-d-router/pull/4592", "tags": ["llm-d"], "kind": "Fix", "labels": [["area/dev", "ebd368"], ["size/XS", "009900"]], "issues": [{"label": "#4257", "url": "https://github.com/llm-d/llm-d-router/issues/4257"}], "desc": "With an empty VLLM_EXTRA_ARGS_* value, the dev kind script rendered a bare list item that YAML read as null, so each model server container got a null argument. The script now drops such an item. Checked with script tests and by rendering all five dev overlays.", "desc_ko": "VLLM_EXTRA_ARGS_* 값이 비어 있으면 개발용 kind Script가 빈 목록 항목을 만들었고 YAML은 그것을 null로 읽었습니다. 그래서 Model Server Container마다 null 인자가 붙었습니다. 이제 Script가 그런 항목을 지웁니다. Script 테스트와 개발용 Overlay 다섯 개를 모두 Rendering해서 확인했습니다.", "desc_ja": "VLLM_EXTRA_ARGS_* の値が空だと、開発用の kind Script が空のリスト項目を作り、YAML はそれを null として読んでいました。そのため Model Server の Container ごとに null の引数が付いていました。Script がその項目を取り除くようにしました。Script のテストと、開発用 Overlay 5 つすべての Rendering で確認しました。"},
        {"repo": "kubernetes-sigs/model-serving-signals", "number": 84, "date": "2026-11-25", "title": "docs: note vllm tpot zero samples for single-token requests", "github": "https://github.com/kubernetes-sigs/model-serving-signals/pull/84", "tags": ["Kubernetes SIGs"], "kind": "Docs", "labels": [["kind/documentation", "c7def8"], ["size/XS", "009900"]], "desc": "vLLM records 0 TPOT for requests with at most one output token, while SGLang, TensorRT-LLM and TokenSpeed skip them. As agreed in the issue, the contract stays as it is and the vLLM profile gets a note that links the vLLM fix.", "desc_ko": "vLLM은 출력 Token이 1개 이하인 요청의 TPOT를 0으로 기록합니다. SGLang, TensorRT-LLM, TokenSpeed는 이런 요청을 건너뜁니다. 이슈에서 합의한 대로 계약은 그대로 두고 vLLM Profile에 vLLM 수정 PR을 가리키는 주석을 달았습니다.", "desc_ja": "vLLM は出力 Token が 1 個以下のリクエストの TPOT を 0 として記録します。SGLang、TensorRT-LLM、TokenSpeed はこうしたリクエストを飛ばします。Issue で合意したとおり、契約はそのままにし、vLLM Profile に vLLM の修正 PR を示す注記を加えました。"},
        {"repo": "llm-d/llm-d-router", "number": 4411, "date": "2026-11-24", "title": "epp: write logs to stdout without blocking request handlers", "github": "https://github.com/llm-d/llm-d-router/pull/4411", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/telemetry", "ebd368"]], "issues": [{"label": "#4340", "url": "https://github.com/llm-d/llm-d-router/issues/4340", "repro": "https://github.com/llm-d/llm-d-router/issues/4340#issuecomment-7042879480"}], "desc": "The EPP wrote logs to stdout synchronously, so when nothing read the pipe one blocked write stopped every goroutine that logs, and the EPP stopped answering requests while its health check still passed. The EPP now writes logs through a bounded queue and counts any records it drops. Checked on kind.", "desc_ko": "EPP는 stdout에 로그를 동기로 썼습니다. 그래서 Pipe를 읽는 쪽이 없으면 막힌 쓰기 하나가 로그를 남기는 모든 Goroutine을 멈췄고 Health Check는 통과하는 채로 EPP가 요청에 응답하지 않았습니다. 이제 EPP는 크기가 정해진 Queue를 거쳐 로그를 쓰고 버린 기록의 수를 셉니다. kind에서 확인했습니다.", "desc_ja": "EPP は stdout にログを同期的に書いていました。そのため Pipe を読む側がないと、詰まった書き込み 1 つがログを出すすべての Goroutine を止め、Health Check は通ったまま EPP がリクエストに応答しなくなりました。EPP は大きさに上限のある Queue を通してログを書き、捨てた記録の数を数えるようにしました。kind で確認しました。"},
        {"repo": "volcano-sh/volcano", "number": 6364, "date": "2026-11-23", "title": "scheduler: assign pods to subgroup policies without matchLabelKeys", "github": "https://github.com/volcano-sh/volcano/pull/6364", "tags": ["Volcano"], "post": "open-source/volcano-subgroup-policy-without-match-labels.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]], "issues": [{"label": "#6363", "url": "https://github.com/volcano-sh/volcano/issues/6363", "repro": "https://github.com/volcano-sh/volcano/issues/6363#issuecomment-6984140850"}], "desc": "A PodGroup whose subGroupPolicy had only a labelSelector was never scheduled when minSubGroups was above zero, because matching pods fell into the default subJob. Matching pods now go to their policy's subJob. Checked with unit tests for both policy forms.", "desc_ko": "subGroupPolicy에 labelSelector만 있는 PodGroup은 minSubGroups가 0보다 크면 Scheduling되지 않았습니다. 조건에 맞는 Pod가 기본 subJob으로 들어갔기 때문입니다. 이제 맞는 Pod는 그 Policy의 subJob으로 들어갑니다. 두 가지 Policy 형태의 단위 테스트로 확인했습니다.", "desc_ja": "subGroupPolicy に labelSelector だけがある PodGroup は、minSubGroups が 0 より大きいと Scheduling されませんでした。条件に合う Pod が既定の subJob に入っていたためです。合う Pod はその Policy の subJob に入るよう直しました。2 種類の Policy の形の単体テストで確認しました。"},
        {"repo": "kubernetes-sigs/lws", "number": 1341, "date": "2026-11-23", "title": "fix: reuse the existing revision when a leaderworkerset rolls back during an update", "github": "https://github.com/kubernetes-sigs/lws/pull/1341", "tags": ["Kubernetes SIGs"], "post": "open-source/lws-rollback-reuses-revision.html", "desc": "Rolling a LeaderWorkerSet back to its previous template during a rolling update created a second ControllerRevision for the same template. The fix reuses the existing revision. Checked with unit tests, envtest and kind.", "desc_ko": "Rolling Update 중에 LeaderWorkerSet을 이전 Template으로 되돌리면 같은 Template의 ControllerRevision이 하나 더 생겼습니다. 기존 Revision을 다시 쓰도록 고쳤습니다. 단위 테스트, envtest, kind로 확인했습니다.", "desc_ja": "Rolling Update の途中で LeaderWorkerSet を前の Template に戻すと、同じ Template の ControllerRevision がもう一つ作られていました。既存の Revision を再利用するよう直しました。単体テスト、envtest、kind で確認しました。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1338", "url": "https://github.com/kubernetes-sigs/lws/issues/1338"}]},
        {"repo": "kubernetes-sigs/jobset", "number": 1411, "date": "2026-11-23", "title": "Validate the coordinator on elastic ReplicatedJob scale-down", "github": "https://github.com/kubernetes-sigs/jobset/pull/1411", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1409", "url": "https://github.com/kubernetes-sigs/jobset/issues/1409"}], "desc": "With ElasticJobSet enabled, an update could scale the coordinator's ReplicatedJob below the coordinator pod index, which deleted the coordinator that the other pods still pointed to. Such an update is now rejected. Checked with unit tests and on kind.", "desc_ko": "ElasticJobSet을 켜면 Coordinator가 속한 ReplicatedJob을 Coordinator Pod 번호보다 작게 줄이는 Update가 통과했습니다. 그 결과 다른 Pod가 여전히 가리키는 Coordinator가 지워졌습니다. 이제 그런 Update를 거부합니다. 단위 테스트와 kind에서 확인했습니다.", "desc_ja": "ElasticJobSet を有効にすると、Coordinator が属する ReplicatedJob を Coordinator Pod の番号より小さく縮める Update が通っていました。その結果、他の Pod がまだ指している Coordinator が削除されました。そうした Update を拒否するようにしました。単体テストと kind で確認しました。"},
        {"repo": "ros-controls/ros2_control", "number": 3814, "date": "2026-11-22", "title": "Add int64 and uint64 handle data types", "github": "https://github.com/ros-controls/ros2_control/pull/3814", "tags": ["ROS 2"], "post": "open-source/ros2-control-int64-handles.html", "kind": "Feature", "labels": [], "issues": [{"label": "#3806", "url": "https://github.com/ros-controls/ros2_control/issues/3806"}], "desc": "Adds uint64 and int64 handle data types to ros2_control, as agreed in the issue. The unsigned parsers now also reject negative input that used to wrap into range. Covered by tests at the type limits.", "desc_ko": "이슈에서 합의한 대로 ros2_control에 uint64와 int64 Handle 자료형을 추가했습니다. 부호 없는 Parser가 범위 안으로 돌아 들어오던 음수 입력도 이제 거부합니다. 자료형 경계값 테스트로 확인했습니다.", "desc_ja": "Issue で合意したとおり、ros2_control に uint64 と int64 の Handle データ型を加えました。符号なしの Parser は、範囲内に回り込んでいた負の入力も拒否するようになりました。型の境界値のテストで確認しました。"},
        {"repo": "kubernetes-sigs/kwok", "number": 1816, "date": "2026-11-19", "title": "Keep node cumulative usage separate per resource", "github": "https://github.com/kubernetes-sigs/kwok/pull/1816", "tags": ["Kubernetes SIGs"], "post": "open-source/kwok-cumulative-usage-per-resource.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1815", "url": "https://github.com/kubernetes-sigs/kwok/issues/1815"}], "desc": "kwok kept a node's cumulative usage under the node name alone, so all resources of a node shared one total and a GPU counter followed the CPU rate. Each resource now keeps its own total. A new test fails on main and passes with the change.", "desc_ko": "kwok은 Node의 누적 사용량을 Node 이름 하나로만 저장했습니다. 그래서 한 Node의 모든 자원이 합계 하나를 같이 썼고 GPU 값이 CPU 속도를 따라갔습니다. 이제 자원마다 합계를 따로 둡니다. 새 테스트는 main에서 실패하고 변경 후에는 통과합니다.", "desc_ja": "kwok は Node の累積使用量を Node 名だけで保存していました。そのため 1 つの Node のすべての資源が 1 つの合計を共有し、GPU の値が CPU の速さに従っていました。資源ごとに合計を分けて持つようにしました。新しいテストは main で失敗し、変更後は通ります。"},
        {"repo": "llm-d/llm-d-router", "number": 4310, "date": "2026-11-18", "title": "sidecar: report the prefill cached tokens on the P2P connector", "github": "https://github.com/llm-d/llm-d-router/pull/4310", "tags": ["llm-d"], "post": "open-source/llm-d-router-prefill-cached-tokens.html", "desc": "With the P2P KV connector, clients received the decode pod's cached token count, which counts the pulled prompt as cached. The fix reports the prefill pod's count instead, in JSON and SSE responses. Tested with fake backends, CPU only.", "desc_ko": "P2P KV Connector를 쓰면 Client가 Decode Pod의 cached token 수를 받았는데, 이 값은 Prefill에서 가져온 Prompt까지 Cache로 셉니다. JSON과 SSE 응답 모두 Prefill Pod의 값을 보내도록 고쳤습니다. 가짜 Backend로 CPU에서만 확인했습니다.", "desc_ja": "P2P KV Connector を使うと、Client は Decode Pod の cached token 数を受け取っていました。この値は Prefill から取り込んだ Prompt まで Cache として数えます。JSON と SSE の両方の応答で Prefill Pod の値を返すよう直しました。偽の Backend を使い、CPU だけで確認しました。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/sidecar", "ebd368"], ["area/docs", "ebd368"], ["size/L", "ee9900"]], "rank": 4},
        {"repo": "llm-d/llm-d-router", "number": 4259, "date": "2026-11-18", "title": "scripts: split unquoted VLLM_EXTRA_ARGS_* items into separate args", "github": "https://github.com/llm-d/llm-d-router/pull/4259", "tags": ["llm-d"], "post": "open-source/llm-d-router-extra-args-split.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/dev", "ebd368"], ["area/docs", "ebd368"], ["size/L", "ee9900"]], "desc": "The dev kind script passed a VLLM_EXTRA_ARGS_* value with several flags to the model server as one argument, so the simulator failed to start. The script now writes each plain flag as its own list item. Other values are substituted unchanged, as before.", "desc_ko": "개발용 kind Script는 Flag 여러 개가 든 VLLM_EXTRA_ARGS_* 값을 Model Server에 인자 하나로 넘겼습니다. 그래서 Simulator가 시작하지 못했습니다. 이제 Script가 Flag마다 목록 항목을 하나씩 만듭니다. 그 밖의 값은 전처럼 그대로 넣습니다.", "desc_ja": "開発用の kind Script は、Flag を複数含む VLLM_EXTRA_ARGS_* の値を Model Server に 1 つの引数として渡していました。そのため Simulator が起動できませんでした。Script が Flag ごとにリスト項目を 1 つずつ作るようにしました。それ以外の値は以前と同じくそのまま入れます。"},
        {"repo": "llm-d/llm-d-router", "number": 4258, "date": "2026-11-18", "title": "preciseprefixcache: register the endpoint-notification source in pull mode", "github": "https://github.com/llm-d/llm-d-router/pull/4258", "tags": ["llm-d"], "post": "open-source/llm-d-router-pull-mode-kv-events.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/L", "ee9900"]], "issues": [{"label": "#4256", "url": "https://github.com/llm-d/llm-d-router/issues/4256"}], "desc": "In pull mode, the precise prefix cache producer could start with no KV event subscribers and log nothing, because it did not declare that it needs an endpoint notification source. It now registers that source by default in pull mode, as similar plugins already do.", "desc_ko": "pull 모드에서 Precise Prefix Cache Producer는 Endpoint Notification Source가 필요하다고 선언하지 않았습니다. 그래서 KV Event 구독자 없이 시작하고 아무 로그도 남기지 않을 수 있었습니다. 비슷한 Plugin처럼 pull 모드에서는 그 Source를 기본으로 등록하도록 고쳤습니다.", "desc_ja": "pull モードの Precise Prefix Cache Producer は、Endpoint Notification Source が必要だと宣言していませんでした。そのため KV Event の購読者なしで起動し、何のログも残さないことがありました。同様の Plugin と同じく、pull モードではその Source を既定で登録するよう直しました。"},
        {"repo": "llm-d/llm-d-inference-sim", "number": 920, "date": "2026-11-17", "title": "Exit non-zero when the simulator or dataset tool fails to start", "github": "https://github.com/llm-d/llm-d-inference-sim/pull/920", "tags": ["llm-d"], "post": "open-source/inference-sim-exit-non-zero.html", "kind": "Fix", "labels": [], "issues": [{"label": "#919", "url": "https://github.com/llm-d/llm-d-inference-sim/issues/919"}], "desc": "The simulator and the dataset tool logged a startup error and still exited with status 0, and a failed rank left the other ranks serving. Both now exit with status 1 on an error, and a failed rank shuts the others down. A requested stop still exits 0.", "desc_ko": "Simulator와 Dataset Tool은 시작 오류를 로그로 남기고도 상태 0으로 끝났습니다. 실패한 Rank가 있어도 다른 Rank는 계속 요청을 받았습니다. 이제 둘 다 오류가 나면 상태 1로 끝나고 실패한 Rank는 다른 Rank도 내립니다. 요청받은 종료는 여전히 0으로 끝납니다.", "desc_ja": "Simulator と Dataset Tool は起動エラーをログに残しても状態 0 で終わっていました。失敗した Rank があっても、他の Rank は動き続けていました。どちらもエラー時は状態 1 で終わり、失敗した Rank は他の Rank も止めるようにしました。要求された停止は引き続き 0 で終わります。"},
        {"repo": "llm-d/llm-d-inference-sim", "number": 915, "date": "2026-11-17", "title": "Count only started requests in the latency histograms and running gauge", "github": "https://github.com/llm-d/llm-d-inference-sim/pull/915", "tags": ["llm-d"], "post": "open-source/inference-sim-started-requests-only.html", "kind": "Fix", "labels": [], "issues": [{"label": "#896", "url": "https://github.com/llm-d/llm-d-inference-sim/issues/896"}], "desc": "A request rejected during tokenization or validation was still counted as started, so it appeared in the running gauge and the latency histograms. The start event now comes after those steps. The change also stops a request taken directly by a worker from removing a queued request's LoRA waiting count.", "desc_ko": "Tokenization이나 검증에서 거부된 요청도 시작된 요청으로 세어져 실행 중 Gauge와 지연 시간 Histogram에 들어갔습니다. 이제 시작 Event는 그 단계가 끝난 뒤에 기록됩니다. Worker가 바로 가져간 요청이 대기 중인 요청의 LoRA 대기 수를 줄이던 문제도 함께 고쳤습니다.", "desc_ja": "Tokenization や検証で拒否されたリクエストも開始済みとして数えられ、実行中の Gauge と遅延時間の Histogram に入っていました。開始 Event はそれらの段階の後に記録するようにしました。Worker が直接取ったリクエストが、待機中のリクエストの LoRA 待機数を減らしていた問題も併せて直しました。"}
      ]
    },

    /* Case studies of the merged pull requests above, moved from Writing (user decision, 2026-12-08).
       The key matches the folder, because the article rail builds its tag links from it. */
    "open-source": {
      items: [
        {
          title: "Why did llm-d-inference-sim exit 0 when it failed to start?",
          title_ko: "llm-d-inference-sim이 시작에 실패하고도 종료 코드 0을 반환한 이유",
          title_ja: "llm-d-inference-sim は起動に失敗したのになぜ終了コード 0 を返したのか？",
          url: "open-source/inference-sim-exit-non-zero.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-inference-sim/pull/920",
          date: "2026-11-17", dateLabel: "Nov 17, 2026",
          desc: "llm-d/llm-d-inference-sim #920. The simulator and its dataset tool logged a startup error and returned from main, so the process exited 0, and with data parallelism one failed rank left the others serving. The merged fix exits 1 on those errors, stops every rank when one fails and keeps a requested stop at 0. Subprocess tests of the built binaries and unit tests of the rank logic, CPU only, no GPU and no cluster. English only.",
          tags: ["llm-d"]
        },
        {
          title: "Why did llm-d-inference-sim count rejected requests as started?",
          title_ko: "llm-d-inference-sim이 거부한 요청까지 시작된 요청으로 집계한 이유",
          title_ja: "llm-d-inference-sim はなぜ拒否したリクエストを開始済みとして数えたのか？",
          url: "open-source/inference-sim-started-requests-only.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-inference-sim/pull/915",
          date: "2026-11-17", dateLabel: "Nov 17, 2026",
          desc: "llm-d/llm-d-inference-sim #915. The simulator announced a request as started before tokenizing and validating it, so a 400 for an over-long prompt entered the running gauge and both latency histograms, although vLLM rejects such a request before its engine. The merged fix moves the start after validation and keeps LoRA waiting references with the requests that queued. Unit tests and a manual run of the binary, no GPU. English only.",
          tags: ["llm-d"]
        },
        {
          title: "Why did llm-d's P2P connector report the decode pod's cached tokens to the client?",
          title_ko: "llm-d의 P2P Connector가 decode Pod의 Cache에 있는 Token 수를 Client에 알린 이유",
          title_ja: "llm-d の P2P Connector はなぜ decode Pod の Cache にある Token 数を Client に伝えたのか？",
          url: "open-source/llm-d-router-prefill-cached-tokens.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4310",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4310. With the offloading (P2P) KV connector over HTTP, the client received the decode pod's cached_tokens, which counts the pulled prompt as cached. When the prefill response has usage, the merged fix rewrites decode's count to prefill's, in JSON and SSE responses. Tested with in-process fake backends, CPU only, no GPU. English only.",
          tags: ["llm-d"]
        },
        {
          title: "Why did make env-dev-kind pass two flags to the simulator as one argument?",
          title_ko: "make env-dev-kind가 Simulator에 Flag 2개를 인자 1개로 넘긴 이유",
          title_ja: "make env-dev-kind はなぜ Flag 2つを引数1つとして Simulator に渡したのか？",
          url: "open-source/llm-d-router-extra-args-split.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4259",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4259. kustomize v5.8.1 renders the VLLM_EXTRA_ARGS placeholders without quotes, so the script's quoted-item splitter never ran and a two-flag value reached the simulator as one argument. The merged fix adds one narrow awk step. Checked with a committed test on a rendered Deployment fixture and a separate render comparison, CPU only, no cluster run after the fix. English only.",
          tags: ["llm-d"]
        },
        {
          title: "Why did llm-d's precise prefix cache subscribe to no pods in pull mode?",
          title_ko: "llm-d의 Precise Prefix Cache가 pull mode에서 Pod를 하나도 구독하지 않은 이유",
          title_ja: "llm-d の Precise Prefix Cache はなぜ pull mode でどの Pod も購読しなかったのか？",
          url: "open-source/llm-d-router-pull-mode-kv-events.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4258",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4258. In pull mode the precise prefix cache producer never declared the endpoint-notification source it depends on, so two configurations started with no KV-event subscribers and no error. The merged fix registers that source with a default. Checked with unit tests through the runtime and on kind with simulator pods, CPU only. English only.",
          tags: ["llm-d"]
        },
        {
          title: "Why did a Volcano subgroup policy with only a labelSelector never schedule its pods?",
          title_ko: "labelSelector만 지정한 Volcano Subgroup 정책에서 Pod가 배치되지 않은 이유",
          title_ja: "labelSelector だけを指定した Volcano の Subgroup ポリシーでは、なぜ Pod が配置されなかったのか？",
          url: "open-source/volcano-subgroup-policy-without-match-labels.html",
          source: "oss", sourceLabel: "Open Source", project: "Volcano",
          github: "https://github.com/volcano-sh/volcano/pull/6364",
          date: "2026-11-23", dateLabel: "Nov 23, 2026",
          desc: "volcano-sh/volcano #6364. A PodGroup whose subgroup policies had a labelSelector, no matchLabelKeys and minSubGroups above zero was never scheduled, because the scheduler read an empty slice meaning matched as no match. The merged fix checks for nil. Checked with a unit test and on a one-node kind cluster against master, with a pause container, no GPU. English only.",
          tags: ["Volcano"]
        },
        {
          title: "Why did a KV offload cache reset read sliding-window blocks the scheduler had already freed?",
          title_ko: "KV Offload Cache를 초기화하자 Scheduler가 이미 해제한 Sliding Window Block을 읽은 이유",
          title_ja: "KV Offload の Cache をリセットすると、なぜ Scheduler が解放済みの Sliding Window Block を読んだのか？",
          url: "open-source/vllm-offload-swa-reset-block-ids.html",
          source: "oss", sourceLabel: "Open Source", project: "vLLM",
          github: "https://github.com/vllm-project/vllm/pull/72220",
          date: "2026-12-07", dateLabel: "Dec 7, 2026",
          desc: "vllm-project/vllm #72220. With a sliding-window attention group, resetting the KV offloading connector cache while requests ran restarted the store from chunk 0 over block ids the scheduler had already freed and reused. The merged fix copies the scheduler's current block ids into the connector on reset. Checked with unit tests and on one A10G with a 1B model. English only.",
          tags: ["vLLM"]
        },
        {
          title: "Why did rolling back a LeaderWorkerSet mid-update create a second ControllerRevision?",
          title_ko: "업데이트 도중 LeaderWorkerSet을 롤백하자 2번째 ControllerRevision이 생긴 이유",
          title_ja: "更新中の LeaderWorkerSet をロールバックすると、なぜ2つ目の ControllerRevision が作られたのか？",
          url: "open-source/lws-rollback-reuses-revision.html",
          source: "oss", sourceLabel: "Open Source", project: "LWS",
          github: "https://github.com/kubernetes-sigs/lws/pull/1341",
          date: "2026-11-23", dateLabel: "Nov 23, 2026",
          desc: "kubernetes-sigs/lws #1341. Reverting a LeaderWorkerSet to its previous template before a rolling update finished created a second ControllerRevision for the same template and an ERROR log line on every later lookup of that revision. The merged fix reuses the existing revision. Checked with unit tests and envtest, and on kind against an earlier version of the fix with a pause container, no GPU. English only.",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "Why did ros2_control handles need their own int64 and uint64 types?",
          title_ko: "ros2_control Handle에 전용 int64와 uint64 타입이 필요했던 이유",
          title_ja: "ros2_control の Handle になぜ独自の int64 と uint64 型が必要だったのか？",
          url: "open-source/ros2-control-int64-handles.html",
          source: "oss", sourceLabel: "Open Source", project: "ros2_control",
          github: "https://github.com/ros-controls/ros2_control/pull/3814",
          date: "2026-11-22", dateLabel: "Nov 22, 2026",
          desc: "ros-controls/ros2_control #3814. A handle could not hold a 64-bit integer and a double is exact only up to 2^53, so 64-bit ids and nanosecond timestamps were split into two uint32 interfaces. The merged change adds int64 and uint64 handle types that are not castable to double. Checked with unit tests in a ROS 2 Rolling container, no robot hardware, no GPU. English only.",
          tags: ["ROS 2"]
        },
        {
          title: "Why did KWOK's node GPU counter grow at the CPU rate?",
          title_ko: "KWOK의 Node GPU Counter가 CPU와 같은 속도로 증가한 이유",
          title_ja: "KWOK の Node GPU Counter はなぜ CPU と同じペースで増えたのか？",
          url: "open-source/kwok-cumulative-usage-per-resource.html",
          source: "oss", sourceLabel: "Open Source", project: "KWOK",
          github: "https://github.com/kubernetes-sigs/kwok/pull/1816",
          date: "2026-11-19", dateLabel: "Nov 19, 2026",
          desc: "kubernetes-sigs/kwok #1816. KWOK kept one running total per node under the node name alone, so with CPU and GPU usage configured the node's GPU counter grew at the CPU rate while the pod's grew at the GPU rate. The merged fix keys node totals by resource and node. A unit test with fake getters and a kwokctl binary run on one simulated node from the issue, no GPU hardware. English only.",
          tags: ["Kubernetes SIGs"]
        }
      ]
    },

    projects: {
      /* Writing과 같은 축으로 나눈다 — 섹션마다 기준이 달라지면 왼쪽 레일을 매번 다시 배운다.
         The company work is backend, control plane and operations of an IaaS platform, and both projects carry monitoring (user correction, 2026-12-11). */
      tagGroups: {
        "Area": ["GPU", "Kubernetes", "Backend", "IaaS", "Control Plane"],
        "Perspective": ["Observability", "Operations"]
      },
      items: [
        {
          title: "GPUaaS Platform Control Plane: Kubernetes-native AI Infrastructure",
          authors: "Personal Project",
          date: "2026-02-06",
          dateLabel: "Feb 6, 2026",
          url: "projects/gpuaas-control-plane.html",
            github: "https://github.com/lkhun9311/gpu-platform-control-plane",
          desc: "A control-plane project for GPU-based AI workloads, focused on node readiness, tenant-level GPU governance, admission control, inference workload management, and operational observability.",
          desc_ko: "GPU 기반 AI 워크로드를 위한 Control Plane 프로젝트입니다. Node 준비 상태, 테넌트 단위 GPU 거버넌스, 어드미션 제어, 추론 워크로드 관리, 운영 관측을 다룹니다.",
          desc_ja: "GPU ベースの AI ワークロードのためのコントロールプレーンのプロジェクトです。ノードの準備状態、テナント単位の GPU ガバナンス、アドミッション制御、推論ワークロード管理、運用の可観測性を扱います。",
          tags: ["GPU", "Kubernetes", "Control Plane", "Observability"],
          stacks: [["Kubernetes", "kubernetes"], ["Python", "python"], ["Go", "go"], ["GPU", "gpu"], ["vLLM", "vllm"], ["Prometheus", "prometheus"], ["Grafana", "grafana"], ["AWS", "aws"]]
        },
        {
          title: "Cloud Platform Backend Engineering: Control Plane and Operations",
          authors: "Company Work",
          date: "2026-01-28",
          dateLabel: "Jan 28, 2026",
          url: "projects/iaas-backend.html",
          github: "https://github.com/lkhun9311",
          desc: "Backend engineering experience across IaaS infrastructure systems, including compute, storage, identity, monitoring, automation, production troubleshooting, Linux-based operations, and operational response.",
          desc_ko: "IaaS 인프라 시스템 전반의 백엔드 엔지니어링 경험입니다. 컴퓨트 · 스토리지 · 인증 · 모니터링 · 자동화와 운영 장애 대응, 리눅스 기반 운영을 포함합니다.",
          desc_ja: "IaaS インフラ全般のバックエンドエンジニアリング経験です。コンピュート・ストレージ・認証・監視・自動化と、本番障害対応、Linux ベースの運用を含みます.",
          tags: ["IaaS", "Backend", "Control Plane", "Operations", "Observability"],
          stacks: [["Java", "java"], ["Spring Boot", "spring"], ["IaaS", "iaas"], ["OpenStack", "openstack"], ["Linux", "linux"], ["Monitoring", "monitoring"], ["Operations", "operations"]]
        }
      ]
    },

    writing: {
      /* 왼쪽 필터의 묶음. "무엇에 대한 글인가"(영역)와 "무엇을 다루는 글인가"(관점)는 고르는
         이유가 다르다 — 한 줄에 섞어 두면 열다섯 개를 매번 처음부터 읽게 된다. */
      tagGroups: {
        /* 프로젝트를 맨 위에 둔다 — 「어느 시스템 이야기인가」가 독자의 첫 질문이다.
           글 머리의 #태그 버튼이 여기로 걸러 들어온다. */
        /* Open source case studies moved to the Open Source section (user decision, 2026-12-08). */
        "Project": ["GPUaaS Platform Control Plane", "Product Retrieval Studio", "Driving Data Studio"],
        "Area": ["GPU", "Kubernetes", "Backend", "IaaS", "Control Plane", "Data Platform"],
        "Perspective": ["Observability", "Reliability", "Performance", "Concurrency", "Verification",
                "Security", "Design", "Cost", "Operations"]
      },
      items: [
        /* archived 2026-11-23: product-retrieval-09-crop-before-search.ko
        {
          title: "Product Retrieval 09. Searching a whole room photo found one product in ten",
          url: "writing/product-retrieval-09-crop-before-search.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "On 205 IKEA room photos, searching the whole photo put 11.8% of each room's products in the top 10. Detecting objects, searching each crop and merging by rank raised that to 24.8% (+0.1295, 95% interval +0.1116 to +0.1475). The settings were chosen after seeing aggregate numbers, so this is exploratory. Korean only.",
          desc_ko: "IKEA 방 사진 205장을 통째로 검색하면 상위 10개에 방에 있는 상품의 11.8%가 들어왔습니다. 검출기로 잘라 검색하고 순위로 합치자 24.8%였습니다. 설정을 결과를 본 뒤에 골라 탐색 결과로만 보고합니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-08-graded-labels.ko
        {
          title: "Product Retrieval 08. Graded relevance labels are not adopted for now",
          url: "writing/product-retrieval-08-graded-labels.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Industry datasets collect graded relevance, but people disagree at the boundaries. Simulated corrections cannot produce a similar label and the preregistered target is same-product R@5, so M1 keeps two levels. A 200-pair pilot and its pass criteria are fixed in advance. Korean only.",
          desc_ko: "업계는 판단을 여러 단계로 받지만 경계에서 의견이 갈립니다. 모의 교정은 유사를 만들 수 없고 사전등록 기준과도 맞지 않아 M1은 두 단계로 두었습니다. 200쌍 시험과 통과 기준을 먼저 정했습니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-07-noisy-corrections.ko
        {
          title: "Product Retrieval 07. With 20% of simulated corrections wrong, R@5 fell from 0.857 to 0.299",
          url: "writing/product-retrieval-07-noisy-corrections.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Flipping 20% of simulated answers dropped one seed to R@5 0.2985 at 100 labels, and the 3,000-label mean stayed below baseline. Because positives are rare, a 20% flip makes about 80% of positive labels fake by calculation. A deployment gate on R@5, positive-label rate and R@1 is designed but not built. Korean only.",
          desc_ko: "모의 교정의 20%를 뒤집자 라벨 100개에서 R@5가 0.2985까지 떨어진 seed가 있었습니다. 정답이 드물어서 뒤집기 20%가 정답 라벨에서는 계산상 80%의 오염이 됩니다. R@5, 정답 라벨 비율, R@1을 확인하는 배포 게이트를 설계했고 아직 구현하지 않았습니다.",
          tags: ["Product Retrieval Studio", "Operations"]
        },
        */
        /* archived 2026-11-23: product-retrieval-06-learning-curve.ko
        {
          title: "Product Retrieval 06. 108 runs and the R@5 0.887 target was not reached",
          url: "writing/product-retrieval-06-learning-curve.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "All 108 preregistered runs completed. No seed reached validation R@5 0.887 within 3,000 labels, and the one-time test check came in at +0.0096 over baseline, 0.0204 short of the success line. The small gain reproduced on both splits; the +0.03 target did not. Korean only.",
          desc_ko: "사전등록한 108개 조건을 모두 실행했습니다. 어느 seed도 라벨 3,000개까지 목표 R@5 0.887에 도달하지 못했습니다. 한 번 연 시험셋에서도 기준선보다 0.0096 높아 성공 기준에 0.0204 모자랐습니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-05-reranker-features.ko
        {
          title: "Product Retrieval 05. A reranker stuck at R@5 0.858 even with 100,000 labels",
          url: "writing/product-retrieval-05-reranker-features.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Rerankers fed score features and image statistics stayed at R@5 0.858 even with 33 times the label budget, because every feature came from the cosine similarity the search had already used. Feeding the vector components directly (v2) was the first model that improved as labels grew. Korean only.",
          desc_ko: "점수와 이미지 통계를 넣은 재정렬 모델은 라벨을 예산의 33배로 늘려도 R@5가 0.858에 머물렀습니다. 특징이 모두 검색이 이미 쓴 코사인 유사도에서 나왔기 때문입니다. 벡터 성분을 직접 넣은 v2에서 처음으로 라벨이 늘수록 R@5가 올랐습니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-04-event-labels.ko
        {
          title: "Product Retrieval 04. Candidates nobody clicked are not negative labels",
          url: "writing/product-retrieval-04-event-labels.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Only match and not-match become labels; skips and no-response do not. When judgements on the same candidate disagree, the last one within a session wins and sessions vote, with the winning share kept as a weight. Simulated corrections produced no conflicts. Korean only.",
          desc_ko: "\"맞다\"와 \"아니다\"만 라벨이 됩니다. 건너뛰기와 무반응은 라벨을 만들지 않습니다. 같은 후보에 판단이 엇갈리면 세션 안에서는 고친 판단을, 세션 사이에서는 다수결을 씁니다. 모의 교정에서는 충돌이 없었습니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-03-preregistration.ko
        {
          title: "Product Retrieval 03. Fixing the order to collect 3,000 correction labels before running",
          url: "writing/product-retrieval-03-preregistration.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Before the experiment, a contract fixed how candidates are picked for labels (alternating across three rank bands), nine measurement points from 100 to 3,000, and the target of validation R@5 0.887. Same seed, same labels and same answers. Korean only.",
          desc_ko: "실험 전에 계약으로 라벨 고르는 방법, 측정 지점, 성공 기준을 고정했습니다. 후보는 순위 구간 세 층에서 번갈아 고릅니다. 목표는 검증셋 R@5 0.887입니다. 같은 seed면 같은 후보와 같은 답이 나옵니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-02-query-id-leak.ko
        {
          title: "Product Retrieval 02. The IDs of all 53,882 training queries contained the answer",
          url: "writing/product-retrieval-02-query-id-leak.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Every one of the 53,882 training query IDs carried its answer product ID, so any code could read the answer by splitting a string. Found in a contract review before any experiment; the ID became a hash and the old format is now refused. Korean only.",
          desc_ko: "학습셋 질의 53,882개 전부의 ID에 정답 상품 ID가 그대로 들어 있었습니다. 문자열을 나누기만 하면 정답을 읽을 수 있었습니다. 실험 전 계약 검토에서 찾아 ID를 Hash로 바꿨습니다. 옛 형식이 다시 들어오면 실행을 거부하게 했습니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-01-reorder-not-retrain.ko
        {
          title: "Product Retrieval 01. If 98% of answers are already in the top 100, what should change",
          url: "writing/product-retrieval-01-reorder-not-retrain.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Changing the embedding model means re-embedding the whole gallery. On 3,243 validation products, product-level R@100 was 98.1% and R@5 was 85.7%, so I fixed the embedding and decided to change only the order of candidates. The code is split into three layers to match. Korean only.",
          desc_ko: "임베딩 모델을 바꾸면 갤러리 전체를 다시 임베딩해야 합니다. 검증셋 상품 3,243개에서 상품 단위 R@100은 98.1%, R@5는 85.7%였습니다. 임베딩은 고정한 채 후보의 순서만 고치기로 했습니다. 그 결정에 맞춰 코드를 세 층으로 나눈 방식도 다룹니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        {
          title: "GPUaaS Input Length: One Character Still Cost 30 Tokens",
          title_ko: "GPUaaS 입력 길이: 문자 1개에도 30 Token이 들었습니다",
          title_ja: "GPUaaS の入力長: 1文字でも30 Token かかった",
          url: "writing/gpu-input-length-in-characters.html",
          homeRank: 3,
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10", dateLabel: "Oct 2026",
          desc: "The CRD declares input length in tokens and the trace generator takes characters. The ceil(chars/4) estimate that joined them puts 50 tokens against a measured 68 at 200 characters and 10,000 against 7,695 at 40,000, so the direction flips, and the characters-to-tokens curve is not monotone either. Measured inside the serving image, 256 tokens is 1,174 characters and 8,192 is 42,579.",
          desc_ko: "CRD는 입력 길이를 토큰으로 선언하고 트레이스 생성기는 문자 수를 받습니다. 둘을 잇는 ceil(chars/4) 어림은 200자에서 50토큰을 추정했는데 실측이 68이고 40,000자에서 10,000을 추정했는데 실측이 7,695여서 방향이 뒤집혔고 문자에서 토큰으로 가는 곡선은 단조도 아니었습니다. 서빙 이미지 안에서 재서 256토큰은 1,174자, 8,192토큰은 42,579자로 고정했습니다.",
          desc_ja: "CRD は入力長をトークンで宣言し、トレース生成器は文字数を受け取ります。両者をつなぐ ceil(chars/4) の目安は 200 文字で 50 トークンと見積もったのに実測は 68 で、40,000 文字で 10,000 と見積もったのに実測は 7,695 でした。方向が逆転します。文字からトークンへの曲線は単調でもありません。Serving Image の中で測り、256 トークンは 1,174 文字、8,192 トークンは 42,579 文字に固定しました。",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Observability", "Kubernetes"]
        },
        /* archived 2026-11-23: autonomy-9-no-optimistic-approve.ko
        {
          title: "Why the Console Does Not Show \"Approved\" When You Click Approve",
          url: "writing/autonomy-9-no-optimistic-approve.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "The operator console changes a release badge only after the event arrives, borrows AWS console and CI/CD grammar, and keeps one name in three languages.",
          desc_ko: "승인을 눌러도 결과 이벤트가 오기 전에는 「승인됨」을 띄우지 않습니다. AWS 콘솔과 CI/CD 도구의 화면 문법을 빌린 운영 콘솔 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        /* archived 2026-11-23: autonomy-8-borrowed-instruments.ko
        {
          title: "Three Outside Instruments Instead of Grading Ourselves",
          url: "writing/autonomy-8-borrowed-instruments.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "MLPerf Storage, Croissant and RefAV score three results; reading the MLPerf rules split M2 into a closed-division run and a separate format comparison.",
          desc_ko: "스스로 정한 숫자만 내놓지 않으려고 외부 계측기 셋을 붙였습니다. MLPerf Storage 규칙을 끝까지 읽고 M2를 Closed 실행과 별도 포맷 비교로 나눈 과정도 적었습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Performance"]
        },
        */
        /* archived 2026-11-23: autonomy-7-counting-skipped-gates.ko
        {
          title: "Why Sensor Gates Count Evaluations and Skips",
          url: "writing/autonomy-7-counting-skipped-gates.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Six sensor-level checks, four counters per gate, and separating \"incomplete\" from \"skipped\" so a stopped check never looks green.",
          desc_ko: "「실패 0건」은 깨끗한 날과 검사가 멈춘 날에 똑같이 나옵니다. 평가 횟수와 건너뜀을 함께 세고 미완료를 따로 둔 센서 품질 Gate 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Observability"]
        },
        */
        /* archived 2026-11-23: autonomy-6-how-far-equivalence-goes.ko
        {
          title: "How Far Can \"Batch and Streaming Agree\" Go?",
          url: "writing/autonomy-6-how-far-equivalence-goes.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Two README claims were retracted: sensor rates do not reorder events by themselves, and equal final tables do not prove exactly-once.",
          desc_ko: "센서 주기가 순서를 뒤섞는다는 문장과 결과가 같으면 exactly-once라는 문장을 폐기하고 주장을 출고된 테이블의 다중집합 비교로 좁혔습니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        /* archived 2026-11-23: autonomy-5-outbox-defaults.ko
        {
          title: "Four Defaults That Break a Transactional Outbox",
          url: "writing/autonomy-5-outbox-defaults.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "An adversarial review turned a ten-row failure table into thirty findings; four documented defaults in Kafka, Debezium and Postgres anchor them.",
          desc_ko: "실패 처리 표 10행을 공격받아 30줄이 돌아왔습니다. Kafka · Debezium · Postgres 기본값 넷이 만드는 실패와, 그 결과로 바뀐 원칙 다섯입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-4-where-kafka-sits.ko
        {
          title: "Kafka Stays Out of the M1 Data Path Because Batch Is the Reference",
          url: "writing/autonomy-4-where-kafka-sits.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Kafka was placed seven times in a month; the M1 data path never used it, and why that changed from \"static data\" to \"batch is the oracle\".",
          desc_ko: "Kafka의 자리는 한 달 사이 일곱 번 정해졌습니다. M1 데이터 경로에는 한 번도 들어가지 않았고 그 이유가 정적 데이터에서 비교 기준으로 바뀐 기록입니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        /* archived 2026-11-23: autonomy-3-snapshots-do-not-guard-blobs.ko
        {
          title: "Does an Iceberg Snapshot Protect the File Behind blob_uri?",
          url: "writing/autonomy-3-snapshots-do-not-guard-blobs.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "A snapshot guards table files, not the sensor files rows point to; content-addressed names, immutability and read-time checks fill the gap.",
          desc_ko: "Snapshot은 Iceberg가 관리하는 테이블 파일만 지킵니다. 행이 가리키는 센서 파일을 지키려고 내용 기반 이름 · 덮어쓰기 금지 · 읽을 때 대조를 더했습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-2-what-a-release-pins.ko
        {
          title: "What a Release Id Has to Pin to Return the Same Rows and Bytes",
          url: "writing/autonomy-2-what-a-release-pins.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Five things a dataset release pins, publishing across Iceberg and Postgres in one transaction, and fixing the pin when evaluation starts.",
          desc_ko: "Snapshot id · 파일 Hash · 변환과 정책 버전 · 검사 결과 · 선택된 행을 함께 고정합니다. Iceberg와 Postgres에 걸친 공개를 한 Transaction으로 묶고 평가 시작에 Pin을 고정한 이유입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-1-why-a-data-platform.ko
        {
          title: "Why a Solo Autonomous-Driving Project Became a Data Platform",
          url: "writing/autonomy-1-why-a-data-platform.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Measuring the machine first, finding the AWS path, and narrowing twelve planned directories to one data platform with a release contract.",
          desc_ko: "로컬 GPU가 없다는 이유로 범위를 줄이려던 첫 판정이 틀렸습니다. 제약을 시간과 예산으로 다시 적고 Iceberg가 해 주는 일과 직접 만들 일을 가른 과정입니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        {
          title: "A Half-Filled Cache Erased the Project Boxes on Cold Start",
          title_ko: "반만 채워진 Cache 때문에 Cold Start에서 프로젝트 박스가 사라졌습니다",
          title_ja: "半分しか埋まっていない Cache が Cold Start でプロジェクトのボックスを消した",
          url: "writing/cold-cache-hid-the-boxes.ko.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-22", dateLabel: "Sep 22, 2026",
          desc: "A shared-cache refactor that made partial failures robust created a cold-start state where node was filled but instance was empty; the front end read that empty half as the source for project boxes, and the REST fallback that should have saved it had been a self-assignment no-op for years.",
          desc_ko: "부분 실패에 강하게 만든 공유 Cache 리팩터가 cold에서 node는 채우고 instance는 비운 반쪽 상태를 만들었고, 프론트가 그 빈 목록을 프로젝트 박스 소스로 읽었습니다. 살렸어야 할 REST Fallback은 자기대입 no-op으로 죽어 있었고, 결정론적 재현으로 단일 소스 수정을 검증했습니다.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Why a Quota Equal to Retention Stops Snapshot Rotation",
          title_ko: "Quota가 보관 개수와 같으면 Snapshot Rotation이 멈추는 이유",
          title_ja: "Quota が保持数と同じだと Snapshot Rotation が止まる理由",
          url: "writing/self-heal-is-not-a-fixed-number.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "When a project's snapshot hard quota equals the retention count, rotation that creates before it deletes is refused at the create step and every run fails. A design review of the cause, how three clouds avoid it, five options and the order chosen. Not implemented yet.",
          desc_ja: "スナップショットのハードクォータが保持数と等しいと、新しいものを作ってから古いものを消すローテーションが作成の段階で止まり、毎回失敗します。原因、クラウド3社の方式、5つの設計案と選んだ順序をまとめた設計レビューです。まだ実装していません。",
          desc_ko: "Snapshot 하드 Quota가 보관 개수와 같으면, 새것을 만든 뒤 옛것을 지우는 회전이 생성 단계에서 막혀 매 실행이 실패합니다. 원인과 클라우드 3사의 방식, 설계안 다섯 가지와 고른 순서를 정리한 설계 검토입니다. 아직 구현하지 않았습니다.",
          tags: ["IaaS", "Backend", "Reliability", "Design"]
        },
        {
          title: "Instance HA 8. Recovery Succeeded and It Still Was Not Over",
          title_ko: "Instance HA 8. 복구는 성공했지만 아직 끝나지 않았습니다",
          title_ja: "Instance HA 8. 復旧は成功しても、まだ終わっていなかった",
          url: "writing/what-recovery-leaves-behind.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 8 of the Instance HA design series. A successful move makes recovery look finished, but an allocation stays where the instance left, the failed node's compute service is still off, a shared state file can be overwritten, and the agent may not come back. The next recovery is the one that fails for it.",
          desc_ko: "Instance HA 설계 8편. 옮기는 데 성공하면 끝난 것처럼 보이지만 떠난 자리에 자원 할당이 남고 장애 Node의 Compute 서비스는 꺼진 채이며 공유된 상태 파일이 덮어써지기도 하고 Agent가 돌아오지 않기도 합니다. 그 대가는 다음 복구가 치릅니다.",
          desc_ja: "Instance HA 設計の第8編。移すのに成功すると終わったように見えますが、去った場所に資源の割り当てが残り、障害ノードの Compute サービスは切れたままで、共有された状態ファイルが上書きされ、Agent が戻らないこともあります。その代償は次の復旧が払います。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Instance HA 7. A GPU Instance Only Goes to a Host That Has the Device",
          title_ko: "Instance HA 7. GPU Instance는 장치가 있는 Host로만 옮길 수 있습니다",
          title_ja: "Instance HA 7. GPU Instance はデバイスを備えた Host にしか移せない",
          url: "writing/recovery-host-must-have-the-device.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 7 of the Instance HA design series. Recovery evacuation names its target host outright, so no scheduler picks a suitable one. Required resources and traits are read from the flavor and matched against what each host actually holds across its provider tree. Two quiet defects in that logic are written up with what each one did.",
          desc_ko: "Instance HA 설계 7편. 복구의 evacuate는 타깃 Host를 강제로 지정해 Scheduler가 끼어들지 않습니다. flavor에서 요구 자원과 필수 특성을 읽고 Host가 공급자 트리에 실제로 가진 것과 맞춰 봅니다. 그 로직에서 조용히 틀린 두 곳도 증상과 함께 적었습니다.",
          desc_ja: "Instance HA 設計の第7編。復旧の evacuate は対象ホストを強制で指定するため、スケジューラが入りません。flavor から要求資源と必須の特性を読み、ホストが提供者ツリーに実際に持つものと突き合わせます。その処理で静かに間違えた二箇所も症状とともに書きました。",
          tags: ["IaaS", "Backend", "Reliability", "GPU", "Control Plane"]
        },
        {
          title: "All Twenty-Three Recorded Runs Used the Same Condition",
          title_ko: "기록된 실행 23건은 모두 같은 조건이었습니다",
          title_ja: "記録された23回の実行はすべて同じ条件だった",
          url: "writing/twenty-three-runs-one-condition.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "This harness exists to compare a workload that honours the termination signal against one that ignores it. Twenty-three recorded runs had piled up and every one was the no-preemption condition. After firing the refusal paths for real I ran all three side by side, then five times each. Owner wait separated into 23.40, 2.79 and 19.42 seconds, and the 19 turned out to be computed rather than measured.",
          desc_ko: "선점을 존중하는 작업과 무시하는 작업을 비교하려고 만든 도구인데 쌓인 실측 23건이 전부 선점 없는 조건이었습니다. 거부 경로를 실물로 행사한 뒤 세 조건을 처음 나란히 돌리고 다섯 번씩 반복했습니다. 소유자 대기가 23.40초와 2.79초와 19.42초로 갈렸고 그 19초는 재는 값이 아니라 계산되는 값이었습니다.",
          desc_ja: "終了信号を尊重する作業と無視する作業を比べるために作った道具なのに、溜まった実測23件はすべて先取りのない条件でした。拒否経路を実物で行使したあと三つの条件を初めて並べ、五回ずつ繰り返しました。所有者の待ちは23.40秒と2.79秒と19.42秒に分かれ、その19秒は測る値ではなく計算される値でした。",
          tags: ["GPUaaS Platform Control Plane", "Observability", "Reliability"]
        },
        {
          title: "I Fired Every Refusal Path in a GPU Experiment Harness for Real",
          title_ko: "GPU 실험 Harness의 모든 거부 경로를 실제로 작동시켰습니다",
          title_ja: "GPU 実験 Harness のすべての拒否経路を実際に作動させた",
          url: "writing/refusal-paths-exercised-for-real.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Numbers from an experiment harness are worth something only when the cluster is proven clean at the start and at the end. Four gates went up, and each refusal path was fired for real by cutting one verb from a role and injecting a defect into a file. Fixing observation continuity showed the old collector's 4.8 seconds had been measurement error, with an unmoved row inside the same run as the control.",
          desc_ko: "실험 Harness가 내놓는 숫자는 클러스터가 시작할 때 깨끗했고 끝날 때도 깨끗함이 증명될 때만 값어치가 있습니다. 게이트 넷을 세우고 권한을 한 동사만 잘라 내거나 파일에 결함을 넣어 거부 경로를 실제로 발화시켰습니다. 관측 연속성을 고치자 구 컬렉터가 재던 4.8초가 측정 오차였음이 드러났고 같은 실행 안의 움직이지 않는 행이 대조군이 됐습니다.",
          desc_ja: "実験 Harness が出す数字は、クラスタが始まるときに綺麗で終わるときにも綺麗だと証明できるときにだけ価値があります。ゲートを四つ立て、権限を一つの動詞だけ削ったりファイルに欠陥を入れたりして拒否経路を実際に発火させました。観測の連続性を直すと、旧コレクタが測っていた4.8秒は測定誤差だったと分かりました。",
          tags: ["GPUaaS Platform Control Plane", "Observability", "Reliability"]
        },
        {
          title: "Instance HA 6. Recovery Time Would Not Fit in One Number",
          title_ko: "Instance HA 6. 복구 시간을 숫자 1개로 표현할 수 없었습니다",
          title_ja: "Instance HA 6. 復旧時間は1つの数値では表せなかった",
          url: "writing/instance-ha-6-100-seconds-is-a-service-decision.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Final part of the Instance HA design series. Recovery time broken into detection, fencing, and evacuation, coming to roughly 100 to 160 seconds, then split across stateless, database backed, and NFV services. An estimate, not a measurement, and the design marks it as needing team agreement. The shortened option is written down with its cost.",
          desc_ko: "Instance HA 설계 마지막 편. 복구 시간을 감지와 Fencing과 Evacuate 세 단계로 나눠 약 100~160초로 산정하고 Stateless와 DB와 NFV로 허용 기준을 갈랐습니다. 실측이 아니라 산정치이며 팀 합의가 필요한 값입니다. 단축안은 대가와 함께 적었습니다.",
          desc_ja: "Instance HA 設計の最終編。復旧時間を検知と Fencing と Evacuate の三段階に分けて約100〜160秒と試算し、Stateless と DB と NFV で許容基準を分けました。実測ではなく試算値で、チームの合意が要る値です。短縮案は代償と一緒に書きました。",
          tags: ["IaaS", "Backend", "Reliability", "Operations"]
        },
        {
          title: "Instance HA 5. Quorum Cannot Cut the Power",
          title_ko: "Instance HA 5. Quorum으로는 전원을 차단할 수 없습니다",
          title_ja: "Instance HA 5. Quorum では電源を切れない",
          url: "writing/instance-ha-5-quorum-does-not-cut-power.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 5 of the Instance HA design series. Three architectures compared on one yardstick. The original table lined them up under a single row called consensus mechanism, which hid the real difference; split into four layers, only the bottom one is empty. Galera has its own quorum, so what a DB lock fails to prevent is not split brain but a double attachment.",
          desc_ko: "Instance HA 설계 5편. 세 아키텍처를 같은 기준으로 비교했습니다. 「합의 방식」 한 줄이 차이를 가리고 있어 Membership과 Quorum 판정과 실행 Lock과 Fencing 네 층으로 갈랐더니 비어 있는 칸은 맨 아래 하나뿐이었습니다. Galera에도 자체 Quorum이 있으므로 DB Lock이 못 막는 것은 Split-Brain이 아니라 이중 접속입니다.",
          desc_ja: "Instance HA 設計の第5編。三つのアーキテクチャを同じ物差しで比べました。「合意方式」という一行が違いを隠していたため、Membership と Quorum 判定と実行 Lock と Fencing の四層に分けたところ、空いている枠は一番下の一つだけでした。Galera にも自前の Quorum があるので、DB Lock が防げないのは Split-Brain ではなく二重接続です。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Instance HA 4. The Design Asked for Fencing and the Build Kills Processes",
          title_ko: "Instance HA 4. 설계는 Fencing을 요구했고 구현은 Process를 종료합니다",
          title_ja: "Instance HA 4. 設計は Fencing を求め、実装は Process を終了する",
          url: "writing/instance-ha-4-no-fencing-no-recovery.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 4 of the Instance HA design series. The design required cutting power and confirming it went down before moving anything. The shipped build has no such confirmation, and in its place a node that decides it has failed kills the VM processes running on itself, with an exempt list for anything being moved.",
          desc_ko: "Instance HA 설계 4편. 설계는 전원을 내리고 내려갔는지 확인한 뒤에만 옮기라고 요구했습니다. 그런데 현재 구현에는 그 확인이 없고 대신 Node가 스스로 장애를 확정하면 자기 위의 VM Process를 종료합니다. 이주 중인 VM은 종료 제외 목록으로 따로 둡니다.",
          desc_ja: "Instance HA 設計の第4編。設計は電源を落として落ちたと確認できてから移すよう求めました。ところが現在の実装にはその確認がなく、代わりにノードが自分で障害を確定すると自分の上の VM プロセスを終了します。移動中の VM は除外リストで別に扱います。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Instance HA 2. Each Signal Can See Something Different",
          title_ko: "Instance HA 2. 신호마다 볼 수 있는 범위가 다릅니다",
          title_ja: "Instance HA 2. シグナルごとに見える範囲が違う",
          url: "writing/instance-ha-2-what-each-signal-can-say.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 2 of the Instance HA design series. When the observer is isolated, no amount of extra precision makes its observation trustworthy. So instead of sharpening detection we decided what each signal can actually see, putting the Agent HeartBeat highest and the EXT Probe lowest. Each of the six EXT Probe parameters carries the reason for the value it holds. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 2편. 관측자가 고립되면 정확도를 아무리 올려도 그 관측을 믿을 수 없습니다. 그래서 감지를 정교하게 만드는 대신 신호마다 볼 수 있는 범위를 정했고 Agent HeartBeat를 Highest로 EXT Probe를 Low로 두었습니다. EXT Probe 파라미터 여섯 개에는 각각 무엇을 구별하려는 값인지 근거를 붙였습니다.",
          desc_ja: "Instance HA 設計の第2編。観測者が孤立していれば精度をいくら上げてもその観測を信じられません。そこで検知を精緻にする代わりに信号ごとに見えている範囲を決め、Agent HeartBeat を Highest に、EXT Probe を Low に置きました。EXT Probe のパラメータ六つにはそれぞれ何を区別するための値かという根拠を付けました。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        /* unlisted 2026-11-23: two-lines-that-asked-nothing
        {
          title: "The AWS Teardown Report's [No Remnants] Was Not [Empty] but [Not Queried]",
          url: "writing/two-lines-that-asked-nothing.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-09-18", dateLabel: "Sep 18, 2026",
          desc: "A nightly AWS Teardown always reported [No Remnants] as success. But some of that output was an empty value that AWS was never even queried for, because the VPC was already gone — [Not Queried], not [Empty].",
          desc_ko: "밤마다 도는 AWS Teardown이 늘 [잔여 없음]으로 성공했습니다. 그러나 출력 일부는 VPC가 이미 없어 AWS에 조회조차 하지 않은 빈 값이었습니다 — [Empty]가 아니라 [Not Queried]이었습니다.",
          desc_ja: "毎晩走る AWS Teardown はいつも [残存なし] で成功していました。しかし出力の一部は、VPC がすでに無いため AWS に照会すらしていない空値でした — [Empty] ではなく [Not Queried] でした。",
          tags: ["GPUaaS Platform Control Plane", "Operations", "Cost", "Kubernetes"]
        },
        */
        {
          title: "Instance HA 1. We Judged a Live Node Dead",
          title_ko: "Instance HA 1. 살아 있는 Node를 장애로 판정했습니다",
          title_ja: "Instance HA 1. 稼働中の Node を障害と判定した",
          url: "writing/the-hard-part-of-ha-was-not-recovery.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-19", dateLabel: "Sep 19, 2026",
          desc: "Part 1 of the Instance HA design series. An L2/L3 switch failure cut the controllers from each other rather than the compute nodes, and in that state a leader controller judged a live Compute dead and fired Nova Evacuate at scale. This part covers how four network strands ended up in different states and how an observer's isolation was read as the target's failure. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 1편. L2/L3 Switch가 죽었는데 끊긴 것은 Compute가 아니라 Controller끼리의 통신이었고 그 상태에서 Leader Controller가 살아 있는 Compute를 죽었다고 판정해 Nova Evacuate가 대량 실행됐습니다. 네트워크 네 갈래가 서로 다른 상태가 되는 구조와 관측자의 고립을 대상의 장애로 읽은 경로를 정리했습니다.",
          desc_ja: "Instance HA 設計の第1編。L2/L3 スイッチが死んだとき切れたのは Compute ではなく Controller 同士の通信で、その状態で Leader Controller が生きている Compute を死んだと判定して Nova Evacuate が大量に実行されました。四本のネットワークが別々の状態になる構造と、観測者の孤立を対象の障害として読んだ経路をまとめました。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "I Thought 40 GiB Was Moving. The Real Data Was 1.8 GiB.",
          title_ko: "40GiB가 이동한다고 생각했습니다. 실제 데이터는 1.8GiB였습니다.",
          title_ja: "40GiB が転送されると思っていた。実データは 1.8GiB だった。",
          url: "writing/the-40-gib-that-did-not-move.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-18", dateLabel: "Sep 18, 2026",
          desc: "A snapshot was said to take three hours, so I wrote the cause down first — then measured two real snapshots and watched the 40 GiB model fall apart: the bytes tracked the real ~1.8 GiB and it finished in minutes. Instead of guessing why 'three hours' was real, I filled a disk on purpose and timed snapshots at 1.8, 5.7, and 11 GiB — 11 GiB alone took 30 minutes. Also in Korean and Japanese.",
          desc_ko: "느린 Snapshot의 원인을 문서로 먼저 적었다가, 실제 Snapshot 두 건을 재보며 40 GiB 모델을 지웠습니다. 바이트는 실데이터(약 1.8 GiB)를 따라갔고 실행은 몇 분에 끝났습니다. '세 시간'을 추측으로 메우는 대신 디스크를 직접 채워 1.8·5.7·11 GiB에서 Snapshot을 쟀고 11 GiB만으로 30분이 걸렸습니다. 영어·일본어로도 볼 수 있습니다.",
          desc_ja: "遅いスナップショットの原因を先に書きましたが、実際のスナップショット2件を測って 40 GiB モデルを消しました。バイトは実データ（約 1.8 GiB）に沿い、実行は数分で終わりました。「3時間」を推測で埋める代わりにディスクを直接埋めて 1.8・5.7・11 GiB でスナップショットを測り、11 GiB だけで 30 分かかりました。韓国語・英語でも読めます。",
          tags: ["IaaS", "Backend", "Performance", "Reliability"]
        },
        {
          title: "Did the Snapshot Scheduler Run? Making Invisible Automation Trustworthy",
          title_ko: "Snapshot Scheduler의 실행 여부를 확인해 보이지 않는 자동화에 신뢰 더하기",
          title_ja: "Snapshot Scheduler は動いたのか？ 見えない自動化を信頼できるようにする",
          url: "writing/snapshot-scheduler-observability.ko.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "A Korean series overview about designing and implementing run history after quota failures looked like scheduler defects, then extending OpenStack4j to identify root volumes correctly.",
          desc_ko: "Snapshot 생성 여부를 확인할 수 없어 할당량 부족도 Scheduler 장애로 오인됐습니다. 실행 이력을 직접 설계·구현해 동작을 추적하고 고객 신뢰를 높인 과정과 OpenStack4j 확장까지 정리했습니다.",
          tags: ["IaaS", "Backend", "Observability", "Operations"]
        },
        {
          title: "Which Volume Is Root When Both Are Bootable?",
          title_ko: "두 Volume 모두 부팅할 수 있을 때 Root를 가리는 법",
          title_ja: "両方の Volume が起動可能なら、どちらが Root なのか？",
          url: "writing/snapshot-root-volume-identity.ko.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The third article in a Korean series on Snapshot Scheduler run history follows root-volume identity through Nova microversions and an SDK's ThreadLocal session context.",
          desc_ko: "실행 이력 설계 상세 3편. OpenStack4j에 Nova root_device_name을 직접 확장하고 microversion과 ThreadLocal session 경계까지 바로잡아 Root 오분류를 해결했습니다.",
          tags: ["IaaS", "Backend", "Reliability"]
        },
        {
          title: "Run History Should Outlive Its Schedule",
          title_ko: "Schedule을 삭제해도 실행 이력은 남아야 합니다",
          title_ja: "Schedule がなくなっても実行履歴は残すべきだ",
          url: "writing/snapshot-history-outlives-schedule.ko.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The second article in a Korean series separates mutable schedule state from execution evidence with an append-only row, a frozen JSON snapshot, and ownership fallback after deletion.",
          desc_ko: "실행 이력 설계 상세 2편. 삭제되는 현재 상태와 보존할 실행 증거를 분리하기 위해 FK와 세 삭제 경로를 걷어내고 실행 시점 설정을 JSON으로 남겼습니다.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Why Is a 2/2 Run Only Partially Successful?",
          title_ko: "2/2를 완료한 실행이 부분 성공인 이유",
          title_ja: "2/2 を完了した実行がなぜ部分成功なのか？",
          url: "writing/snapshot-history-result-model.ko.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The first article in a Korean series models snapshot creation counts separately from retention and local-save outcomes so that 2/2 and PARTIAL can both be true without contradiction.",
          desc_ko: "실행 이력 설계 상세 1편. Snapshot 생성 Count와 보관 정리·로컬 저장 결과를 분리해 2/2와 일부 작업 실패가 모순 없이 함께 참이 되게 했습니다.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Logging Out When Validation Fails Evicts Only the Busiest Users",
          title_ko: "검증 실패 시 로그아웃하면 가장 활발한 사용자만 쫓겨납니다",
          title_ja: "検証に失敗したらログアウトさせると、最も活発なユーザーだけが追い出される",
          url: "writing/validation-failed-is-not-invalid.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-13", dateLabel: "Sep 13, 2026",
          desc: "An upstream identity portal returned 500 while pushing a session-expired notice, and users were thrown out in silence. The prescription that followed, log out when validation fails, would have evicted only the users still working: the browser drives the polling, so it stops exactly when the risk is real.",
          desc_ko: "상위 인증 Portal이 500을 내면서 Session 만료를 밀어 보냈고 사용자가 조용히 튕겼습니다. 뒤이어 나온 처방 「검증이 안 되면 로그아웃」은 계속 쓰고 있는 사용자만 쫓아냅니다. Polling을 브라우저가 돌리므로 위험이 진짜인 순간에 오히려 멈추기 때문입니다.",
          desc_ja: "上位の認証ポータルが 500 を返しながらセッション満了を押し出し、ユーザーが静かに弾き出されました。続いて出た処方「検証できなければログアウト」は、使い続けている人だけを追い出します。ポーリングを回すのはブラウザなので、危険が本物になる瞬間にこそ止まるからです。",
          tags: ["IaaS", "Backend", "Reliability"]
        },
        {
          title: "The Run History Tab Had a Path That Left No History",
          title_ko: "실행 이력 탭에도 기록이 남지 않는 경로가 있었습니다",
          title_ja: "実行履歴タブに記録が残らない経路があった",
          url: "writing/the-history-tab-that-had-a-hole.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "대상이 사라져 중단된 실행까지 기록해야 미실행과 실패를 구분할 수 있었습니다. 모든 종료 경로가 한 줄의 증거를 남기게 만든 과정입니다.",
          desc_ja: "スナップショットスケジューラの実行履歴を画面に付けたのに、対象が消えて停止した実行は履歴が一行も残りませんでした。照会の失敗を対象無しと読み、一時的な障害が永久停止になっていました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A run history was attached to the scheduler, and a run stopped by a deleted target left no row at all. A failed lookup was read as absent, turning a transient error into a permanent stop. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "A Snapshot Schedule Failed Every Run and the Screen Said STARTED",
          title_ko: "Snapshot Schedule은 실행할 때마다 실패했지만 화면에는 STARTED가 표시되었습니다",
          title_ja: "Snapshot Schedule は毎回失敗していたのに、画面は STARTED と表示していた",
          url: "writing/a-schedule-that-failed-in-silence.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "할당량 부족으로 Snapshot 생성이 거절됐지만 실패가 화면에 전달되지 않아 Scheduler 장애로 오인됐습니다. 실패 경로와 이전 백업을 먼저 지우던 보관 순서를 바로잡았습니다.",
          desc_ja: "プロジェクトのスナップショットクォータが満杯だとスケジューラが毎回失敗するのに画面は STARTED でした。FAILED という状態値はすでにあり、それを書くコードがありませんでした。そしてその瞬間にコードは前のバックアップを先に消していました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A full snapshot quota made every run fail while the screen stayed healthy. The FAILED state already existed and nothing wrote it, and the code was deleting the previous backup first. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Reliability", "Control Plane"]
        },
        {
          title: "Why the Go Benchmark Harness Could Not Reuse a Connection",
          title_ko: "Go Benchmark Harness가 Connection을 재사용하지 못한 이유",
          title_ja: "Go Benchmark Harness が Connection を再利用できなかった理由",
          url: "writing/every-rejection-opened-a-new-connection.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "pooled 모드인 Go Benchmark Harness가 요청마다 새 Connection을 열고 있었습니다. 429 Response의 Body를 읽지 않고 닫아 Connection이 Pool로 돌아가지 못했기 때문입니다. Pool 효과의 근거였던 431→6은 거부가 0건인 Trace에서 잰 값이었습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          desc_ja: "pooled モードの Go Benchmark Harness が要求ごとに新しい Connection を開いていました。429 Response の Body を読まずに閉じたため、Connection が Pool へ戻らなかったからです。Pool の効果を示した 431 → 6 は、拒否が 0 件の Trace で測った数字でした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The Go Benchmark Harness ran in pooled mode yet opened a new Connection for every request. It closed each 429 Response without reading the Body, so the Connection never returned to the Pool. The 431 → 6 figure that showed the Pool working had been measured on a Trace with zero rejections. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Performance"]
        },
        {
          title: "An Operator Green in Every Test Crashed Six Times on EKS",
          title_ko: "모든 테스트를 통과한 Operator가 EKS에서 6번 비정상 종료되었습니다",
          title_ja: "すべてのテストに通った Operator が EKS で6回クラッシュした",
          url: "writing/the-dependency-only-the-tests-installed.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "Kueue CRD를 테스트 환경 셋은 각자 설치했고 GitOps 배포 경로만 설치하지 않았습니다. 그래서 Operator의 시작 실패 분기는 테스트에서 한 번도 실행되지 않았습니다. 손으로 CRD를 넣어 원인은 확인했고 GitOps로 고친 경로는 확인하지 않았습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          desc_ja: "Kueue CRD をテスト環境の3つはそれぞれ入れていて、GitOps のデプロイ経路だけが入れていませんでした。そのため Operator の起動失敗の分岐はテストで一度も実行されませんでした。CRD を手で入れて原因は確かめましたが、GitOps で直した経路は確かめていません。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Three test environments each installed the Kueue CRDs and the GitOps deployment path was the only one that did not, so the operator's start-up failure branch never ran in a test. Installing the CRDs by hand confirmed the cause; the GitOps fix was not confirmed. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "Reliability"]
        },
        {
          title: "Splitting One Card Meets a Latency Target the Shared Engine Never Does",
          title_ko: "공유 엔진이 한 번도 맞추지 못한 지연 목표를 카드 1장 분할로 달성했습니다",
          title_ja: "共有エンジンでは一度も満たせなかった遅延目標を、カード1枚の分割で達成した",
          url: "writing/the-ladder-that-could-not-be-climbed.html",
          homeRank: 2,
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "GPU 한 장을 두 테넌트가 나눠 쓸 때, 엔진을 따로 주면 통짜 구성이 어떤 부하에서도 맞추지 못하는 139 ms 목표를 1.16과 2.31 req/s에서 맞춥니다. 그걸 알아내기 전에, 답이 이미 정해져 있던 사다리에 돈을 썼습니다. 기준도 판정도 정지 규칙도 옳았고 틀린 것은 검색 방향이었습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          desc_ja: "A10G 1 枚を 2 テナントで分け合うとき、テナントごとにエンジンを与えると 1.16 と 2.31 req/s で 139 ms の目標を満たします。共有構成は測ったどの負荷でも満たしません。それを知る前に、答えがすでに決まっていた梯子にお金を使いました。誤っていたのは基準でも判定でもなく探索の向きでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Two tenants on one A10G. An engine each meets a 139 ms premium tail target at 1.16 and 2.31 requests per second, where one shared engine misses it at every rate measured. Before finding that out I paid for a ladder whose answer was already decided: the criterion and the readings were right, the search direction was not. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Performance"]
        },
        {
          title: "Four GPU Quota Defences Broke the Same Way",
          title_ko: "GPU Quota 방어책 4개가 같은 방식으로 뚫렸습니다",
          title_ja: "GPU Quota の防御策4つが同じやり方で破られた",
          url: "writing/every-guarantee-ends-at-a-writable-field.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "같은 방식으로 뚫린 방어 4건. 전부 읽어서가 아니라 공격해서 찾았습니다. 검사는 자기가 읽은 것에 대해 옳았고 틀린 것은 테넌트가 쓰는 값을 테넌트에 관한 증거로 읽은 쪽이었습니다.",
          desc_ja: "同じやり方で破られた防御が 4 件。すべて読んで見つけたのではなく攻撃して見つけた。検査は自分が読んだものについては正しく、誤っていたのはテナントが書く値をテナントについての証拠として読んだ側だった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four quota defences broken the same way, each found by attacking it. Forged ownerReferences, a self-granted exemption, a grace period the victim sets, and a reservation for Pods that can never exist. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "Security", "GPU"]
        },
        /* unlisted 2026-11-23: the-only-control-that-caught-something
        {
          title: "Only the Budget Alert Caught a Cost Error in My AWS GPU Lab",
          url: "writing/the-only-control-that-caught-something.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "개인 AWS GPU 랩 계정의 비용 통제 기록. 손으로 만든 예산 알람 하나가 제 추정에서 통째로 빠져 있던 항목을 찾아냈고 Terraform이 그 알람을 조용히 지울 뻔했습니다.",
          desc_ja: "個人の GPU ラボアカウントにおけるコストとアカウント運用の記録。手で作った予算アラート 1 つが、私の見積りから丸ごと抜けていた項目を見つけた。そして Terraform がそのアラートを静かに消すところだった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Several layers of cost control on a GPU lab account, and the one that caught an error in the cost itself was a hand-made budget alert Terraform nearly deleted. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Cost", "Operations"]
        },
        */
        /* unlisted 2026-11-23: it-deleted-the-tenant
        {
          title: "The Hallucination in the GPU Admission Control Report That Omitted the 413 Response",
          url: "writing/it-deleted-the-tenant.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "단일 GPU 4-arm 실험에서 p99를 지켰다던 Admission Control Arm이 실은 요청 1,788건을 413으로 버렸습니다. Report가 429만 집계하고 413을 빼서 유료 실험 네 번 내내 드러나지 않았습니다.",
          desc_ja: "GPU 1 枚の 4-arm 実験で、p99 を守ったとされた Admission Control Arm が、実際には要求 1,788 件を 413 で捨てていました。Report が 429 だけを集計して 413 を除いたため、有料の実験 4 回のあいだ表に出ませんでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "On a single-GPU four-arm experiment, the Admission Control Arm that supposedly protected p99 had in fact dropped 1,788 requests with 413. The Report counted only 429 and left 413 out, so it stayed hidden across four paid experiments. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Observability", "Kubernetes"]
        },
        */
        {
          title: "A 2,255-Commit Migration Made Three Runbooks Wrong",
          title_ko: "2,255 Commit을 건너뛴 이관으로 Runbook 3편이 틀렸음이 드러났습니다",
          title_ja: "2,255 Commit をまたぐ移行で、Runbook 3本が誤っていたと分かった",
          url: "writing/three-documents-on-a-false-premise.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "2,255 Commit을 건너뛰는 버전 이관. 문서 추론으로는 어디서 깨질지 알 수 없어 격리 환경에 옛 버전을 세우고 한 번 깨뜨려 봤습니다. 그러자 제 앞선 문서 세 편의 전제가 틀렸다는 게 나왔습니다.",
          desc_ja: "2,255 コミットを飛び越えるバージョン移行。文書からの推論ではどこで壊れるか分からないので、隔離環境に旧バージョンを立てて一度壊してみた。すると私が先に書いた文書 3 本の前提が誤りだと分かった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A migration across 2,255 commits. Reasoning from documents could not say where it breaks, so the old version went up in an isolated container and broke once. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Operations"]
        },
        {
          title: "Instance HA 3. Of Eight Failures, Only One Should Recover",
          title_ko: "Instance HA 3. 장애 8건 중 1건만 복구해야 합니다",
          title_ja: "Instance HA 3. 障害8件のうち復旧すべきなのは1件だけ",
          url: "writing/seven-of-eight-should-not-recover.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Instance HA 설계 3편. 「정말 장애인가」와 「지금 실행해도 되는가」가 한 판정에 섞여 있어 Storage 장애가 Compute 장애로 읽혔습니다. 두 질문을 Phase 1과 Phase 2로 가르고 판정 순서를 의사코드로 고정했습니다. 같은 기준으로 시나리오 여덟 개를 판정하니 Fencing 1건에 Hold 7건이었습니다.",
          desc_ja: "Instance HA 設計の第3編。「本当に障害か」と「今実行してよいか」が一つの判定に混ざり、Storage の障害が Compute の障害として読まれていました。二つを Phase 1 と Phase 2 に分け、判定順序を擬似コードで固定しました。同じ基準で八つのシナリオを判定すると Fencing 1 件と Hold 7 件でした。",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 3 of the Instance HA design series. Asking whether a node failed and whether recovery may run were welded into one verdict, which let a storage fault read as a compute fault. Splitting them into Phase 1 and Phase 2 and pinning the order in pseudocode left one fencing and seven holds across eight scenarios. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Reliability", "Control Plane"]
        },
        /* unlisted 2026-11-23: four-fixes-that-were-not-there
        {
          title: "Four GPU Guard Fixes I Reported Were Not in the Commits",
          url: "writing/four-fixes-that-were-not-there.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "처음으로 돈을 내고 GPU를 빌리기 직전에, 완료로 보고한 가드 4건이 코드에서는 그 모습이 아니었습니다. 셋은 과금이 계속되는 것을 막는 장치입니다. 저장소에 물어보니 넷 다 제 Commit에서 처음 들어왔는데 git은 잃어버린 편집과 하지 않은 편집을 가르지 못합니다. 나머지를 세는 스크립트를 짰더니 이번엔 판정식이 틀렸습니다.",
          desc_ja: "はじめてお金を払って GPU を借りる直前に、完了と報告したガード 4 件がコードではその姿ではありませんでした。3 つは課金が続くのを止める装置です。リポジトリに聞くと 4 つとも私のコミットではじめて入っていましたが、git は失った編集と書かなかった編集を分けられません。残りを数えるスクリプトを書いたら、今度は判定式が誤っていました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Right before renting a GPU with real money for the first time, four guards I had reported complete did not look that way in the code. Three of them stop billing from continuing. The repository says all four first appear in my own commits, though git cannot tell a lost edit from one never made. Then I wrote a script to count the rest, and its own test was wrong. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Verification", "GPU", "Kubernetes"]
        },
        */
        {
          title: "Merging Three Monitoring Caches Made Them Erase Each Other",
          title_ko: "모니터링 Cache 3개를 합치자 서로의 값이 지워졌습니다",
          title_ja: "モニタリング用の Cache 3つをまとめたら、互いの値を消すようになった",
          url: "writing/monitoring-one-shared-cache.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "세 화면이 같은 원천을 따로 수집하고 있어 Cache 셋을 하나로 합쳤습니다. 합치자마자 한 화면만 열어 두면 다른 화면의 마지막 값이 사라지는 회귀가 나왔습니다. 분리된 Cache가 암묵적으로 지키던 규칙이 사라진 것이고 아무도 그것을 적어 둔 적이 없었습니다. 연작 ‘통합 모니터링’ ⑤, 마지막 편.",
          desc_ja: "三画面が同じ源を別々に収集していたので Cache 三つを一つにまとめました。まとめた直後に、一つの画面だけ開いていると別の画面の最後の値が消える回帰が出ました。分離された Cache が黙って持っていた契約が消えたのであり、誰もそれを書き残していませんでした。連載「統合モニタリング」⑤、最終編。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The three screens were collecting the same source separately, so the three caches became one. Merging produced a regression at once: with only one screen open, another screen's last value disappeared. The contract the separated caches had been keeping silently was gone, and nobody had ever written it down. Unified Monitoring, part five and last. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Concurrency", "Reliability"]
        },
        {
          title: "Fixing Only REST or Only SSE Left the Screen Where It Was",
          title_ko: "REST와 SSE 중 한쪽만 고쳐서는 화면이 빨라지지 않았습니다",
          title_ja: "REST と SSE の片方だけを直しても画面は速くならなかった",
          url: "writing/monitoring-two-gates-one-screen.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "가상자원 화면에는 따로 시작하는 경로가 둘 있어 한쪽만 고쳐서는 빨라지지 않았습니다. 프로젝트마다 도는 호출을 병렬화 대신 요청에서 떼어 냈고 빈 목록을 성공으로 받으면 기존 값이 0으로 덮인다는 지적을 받았습니다. 그리고 SSE가 빨라지자 숨어 있던 순서 의존이 드러났습니다. 연작 ‘통합 모니터링’ ④.",
          desc_ja: "仮想リソース画面には別々に始まる経路が二つあり、片方だけ直しても速くなりませんでした。プロジェクトごとに回る呼び出しを並列化ではなくリクエストから外し、空のリストを成功として受け取ると既存の値が 0 で塗り替えられるという指摘を受けました。そして SSE が速くなると隠れていた順序依存が表に出ました。連載「統合モニタリング」④。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The virtual resources screen had two independently starting paths, so fixing one did not make it faster. The per-project fan-out came off the request instead of being parallelised, a review caught that an empty list accepted as success overwrites the value with zero, and speeding up SSE exposed a hidden ordering dependency. Unified Monitoring, part four. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Observability"]
        },
        {
          title: "An Empty List Could Mean Zero Nodes or a Failed Query",
          title_ko: "빈 목록은 Node가 0대거나 조회가 실패했다는 뜻일 수 있습니다",
          title_ja: "空の一覧は Node が0台でも、照会に失敗しても返る",
          url: "writing/monitoring-empty-is-not-zero.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "물리 Node 화면에 같은 serve-stale 패턴을 옮기다가 ‘빈 결과를 0대로 발행해도 되는가’에서 멈췄습니다. 대상이 없어서 빈 것과 못 가져와서 빈 것이 같은 모양으로 옵니다. 빈 결과를 다섯 갈래로 갈라 둘만 새 값으로 발행하고 나머지는 마지막 정상값을 유지하도록 했습니다. 연작 ‘통합 모니터링’ ③.",
          desc_ja: "物理ノード画面に同じ serve-stale のパターンを移す途中で「空の結果を 0 台として公開してよいのか」で止まりました。対象が無くて空なのと、取れなくて空なのが同じ形で届きます。空の結果を五つに分け、二つだけを新しい値として公開しました。連載「統合モニタリング」③。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Carrying the same serve-stale pattern to the physical nodes screen stopped at one question: may an empty result be published as zero nodes? Empty because nothing is there and empty because nothing could be fetched arrive in the same shape. Empty results were split five ways, two published as new values and the rest keeping the last good one. Unified Monitoring, part three. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Adding One Cache to a Monitoring Screen Created Three Kinds of Race",
          title_ko: "모니터링 화면에 Cache 1개를 추가하자 경합이 3가지 생겼습니다",
          title_ja: "モニタリング画面に Cache を1つ加えたら3種類の競合が起きた",
          url: "writing/monitoring-three-races-in-one-cache.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "대시보드의 첫 데이터가 6.8s였던 이유는 접속이 곧 계산이었기 때문입니다. 요청 경로에서 계산을 떼어 내 10ms가 됐는데 그 과정에서 갱신이 취소되는 것·같은 값을 전체에 여러 번 뿌리는 것·Timeout 하나가 남의 Query를 끊는 것, 경합 셋이 나왔습니다. 연작 ‘통합 모니터링’ ②.",
          desc_ja: "ダッシュボードの最初のデータが 6.8 秒だった理由は、接続がそのまま計算だったからです。リクエスト経路から計算を外して 10ms になりましたが、その過程で更新が取り消されること・同じ値を全体に何度も配ること・Timeout 一つが他人のクエリを切ることという競合が三つ出てきました。連載「統合モニタリング」②。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "First data on the dashboard took 6.8 seconds because connecting was computing. Moving the computation off the request path brought it to 10 ms, and along the way three races appeared: a cancelled refresh, the same value broadcast many times, and one timeout cutting somebody else's query. Unified Monitoring, part two. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Concurrency"]
        },
        {
          title: "The Screen I Found No Case to Fix Took 6.8 Seconds",
          title_ko: "고칠 근거를 찾지 못했던 화면에 6.8s가 걸렸습니다",
          title_ja: "直す根拠が見つからなかった画面に 6.8s かかった",
          url: "writing/monitoring-the-screen-i-said-not-to-fix.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "모니터링 화면 3개를 검토하고 ‘고칠 근거를 못 찾았다’고 발행했는데 같은 화면의 첫 데이터가 6.8s였습니다. 저는 REST 응답을 쟀고 사용자는 SSE의 첫 data를 기다리고 있었습니다. 요청 경로에서 계산을 떼어 내자 세 화면 모두 약 23ms가 됐습니다. 연작 ‘통합 모니터링’ ①.",
          desc_ja: "モニタリング画面 3 つをレビューして「直す根拠が見つからなかった」と公開したのに、同じ画面の最初のデータが 6.8 秒でした。私は REST の応答を測り、利用者は SSE の最初の data を待っていました。リクエスト経路から計算を外すと、三画面とも約 23ms になりました。連載「統合モニタリング」①。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "I reviewed three monitoring screens, published that there was no case for a change, and first data on the same screen took 6.8 seconds. I had measured the REST response while users waited for the first SSE data event. Taking the computation off the request path brought all three screens to about 23 ms. Unified Monitoring, part one. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Verification"]
        },
        {
          title: "I Pinned the Declared Load Conditions Across Six Runs",
          title_ko: "선언한 부하 조건을 6번의 실행에 고정했습니다",
          title_ja: "明示した負荷条件を6回の実行で固定した",
          url: "writing/slow-screens-8-load-test-harness.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "구성 6가지를 비교하려면 같은 조건으로 6번을 돌려야 합니다. 부하 조건을 상수로 옮겨 JMX를 생성하는 Harness를 짰습니다. 그런데 결과 파일이 하나도 없어도 실행 스크립트는 ‘완료’를 찍고 0으로 끝났고 어느 회차가 어느 구성이었는지는 도구 밖에만 남았습니다. Volume/Snapshot 조회 성능 개선 연작 04, 마지막 편.",
          desc_ja: "構成 6 通りを比べるには同じ条件で 6 回まわす必要があります。負荷条件を定数に移して JMX を生成する Harness を書きました。ところが結果ファイルが 1 つもなくても実行スクリプトは「完了」と出して 0 で終わり、どの回がどの構成だったかは道具の外にしか残りませんでした。連載「遅い画面」⑧、最終編。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Comparing six configurations means six runs under the same conditions. I moved the load conditions into constants and generated the JMX from them. Then I found the run script printing a completion message and exiting zero with no result files at all, and nothing in the output naming which run was which. Slow Screens, part eight and last. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        /* unlisted 2026-11-23: slow-screens-7-nothing-to-fix
        {
          title: "A Performance Review That Found No Case to Change Anything",
          url: "writing/slow-screens-7-nothing-to-fix.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "모니터링 화면 3개를 검토했는데 새로 최적화할 근거를 못 찾았습니다. Cache를 더 넣으려던 자리는 줄일 것이 작아 보였고 과해 보이던 설정 하나는 화면 깜빡임을 막고 있었습니다. 부하 테스트는 돌리지 않았고 왜 안 돌렸는지도 적었습니다.",
          desc_ja: "モニタリング画面 3 つをレビューしましたが、新しく最適化する根拠が見つかりませんでした。Cache を足そうとした場所は削れるものが小さく、過剰に見えた設定 1 つはグラフのちらつきを防いでいました。負荷試験は回しておらず、なぜ回さなかったのかも書きます。連載「遅い画面」⑦。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "I reviewed three monitoring screens and found no case for a new optimisation. Where a cache would have gone there was little to save, and a setting that looked excessive was keeping the graph from flickering. I never ran a load test, and the article says why. Slow Screens, part seven. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        */
        {
          title: "The Request Pileup in the Cloud Console Made by Prefetch and 5s Polling",
          title_ko: "Prefetch와 5s Polling이 Cloud Console에 만든 요청 적체",
          title_ja: "Prefetch と 5s 間隔の Polling でクラウドコンソールに滞留したリクエスト",
          url: "writing/slow-screens-6-polling-pileup.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Volume 생성 Modal이 열리지 않았습니다. 안 고른 선택지까지 전부 미리 조회하는 Prefetch와, 10s 넘는 목록을 5s마다 다시 부르는 Polling이 겹쳐 요청 적체를 만들었습니다. 그리고 그 5s가 Backend Cache 결정의 근거가 됐습니다. Volume/Snapshot 조회 성능 개선 연작 03.",
          desc_ja: "Volume 作成 Modal が開きませんでした。選んでいない選択肢まで先に取る Prefetch と、10s を超える一覧を 5s ごとに取り直す Polling が重なって Request Pileup を作りました。そしてその 5s が Backend Cache の判断の根拠になりました。連載「遅い画面」⑥。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The Volume create Modal would not open. A Prefetch that fetched every option no one had selected, layered over Polling that re-ran a 10s list every 5s, combined into a Request Pileup — and those 5s became the reason behind a Backend Cache setting. Slow Screens, part six. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        /* unlisted 2026-11-23: slow-screens-4-client-per-loop
        {
          title: "A Monitoring Screen's Initial Load Authenticated Once Per Project",
          url: "writing/slow-screens-4-client-per-loop.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "시계열 그래프를 그리는 화면이라 Query를 의심했는데 아니었습니다. 초기 로드가 프로젝트마다 Client를 새로 만들고 있었고 우리가 쓰던 팩터리는 Client를 줄 때마다 Keystone에 인증합니다. 다만 이 글에는 전후를 잰 숫자가 없습니다. 왜 없는지가 글의 절반입니다.",
          desc_ja: "時系列グラフを描く画面なのでクエリを疑いましたが違いました。初期ロードがプロジェクトごとに Client を作り直しており、使っていたファクトリは Client を渡すたびに Keystone へ認証します。ただしこの記事には前後を測った数値がありません。なぜ無いのかが記事の半分です。連載「遅い画面」④。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "It draws time-series graphs, so the query looked like the suspect. It was not. The initial load built a new client per project, and that factory authenticates to Keystone every time it hands one out. This article has no before-and-after numbers, and why it does not is half the story. Slow Screens, part four. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        */
        {
          title: "A Project Role Lookup: 1,409 ms → 1 ms",
          title_ko: "프로젝트 역할 조회: 1,409ms → 1ms",
          title_ja: "プロジェクトのロール照会: 1,409ms → 1ms",
          url: "writing/slow-screens-3-role-lookup.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "화면에 Cache가 이미 있었는데 그 Cache 때문에 느렸습니다. 찾은 8줄은 전부 0ms였고 못 찾은 6줄을 더하면 1,409ms로 타이머가 찍은 총계와 같았습니다. 못 찾을 때마다 프로젝트 전체 목록을 다시 부르고 있었는데 그 6개 id는 다시 받아도 없는 프로젝트였습니다.",
          desc_ja: "画面にはすでに Cache があり、その Cache のせいで遅くなっていました。解決できた 8 行はすべて 0ms、できなかった 6 行を足すと 1,409ms でタイマーの合計と同じでした。解決できないたびにプロジェクト全件を取り直しており、その 6 つの id は取り直しても存在しません。連載「遅い画面」③。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The screen already had a cache, and the cache was why it was slow. The eight rows that resolved cost 0 ms; the six that did not sum to 1,409 ms, the whole recorded span. Every failed lookup refetched the entire project list, and those six ids were never in it. Slow Screens, part three. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Listing Instances: 54-Second CLI Query → One Second",
          title_ko: "Instance 목록: CLI 조회 54s → 1s",
          title_ja: "Instance 一覧: CLI での取得 54s → 1s",
          url: "writing/slow-screens-2-instance-list.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Instance는 20개인데 목록이 Timeout이 났습니다. CLI로 불러도 54s여서 느린 구간이 Backend 아래에 있다는 것까지는 알았습니다. Swap이 8.0GiB 전부 차 있었고 instances Table에는 삭제 표시만 된 행이 1,021개 남아 있었습니다. 그리고 제가 쓴 명령은 운영에서 쓰면 안 되는 것이었습니다.",
          desc_ja: "Instance は 20 個なのに一覧が Timeout しました。同じ取得を CLI で実行しても 54 秒で、コードが容疑から外れました。Swap が 8.0GiB すべて埋まり、instances テーブルには削除の印だけが付いた行が 1,021 件。そして私が使ったコマンドは本番で使ってはいけないものでした。連載「遅い画面」②。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Twenty instances, and the list screen timed out. The same query from the CLI also took 54 seconds, which ruled the application code out. Swap was full and the instances table held 1,021 rows only marked deleted. The commands that fixed it are not ones to run in production, and this article says so. Slow Screens, part two. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Listing Volumes: 10min Timeout → P99 23ms",
          title_ko: "Volume 목록 조회: 같은 부하로 6가지 구성을 비교했습니다",
          title_ja: "Volume一覧取得：10min Timeout → P99 23ms",
          url: "writing/slow-screens-1-volume-list.html",
          homeRank: 5,
          source: "company", sourceLabel: "Company Work",
          desc_ko: "관리 Volume 목록 조회가 부하 Test에서 54건 중 45건 Timeout으로 끝났습니다. 같은 부하로 6가지 구성을 따로 재자 Cache를 둔 채 병렬로 바꾼 구성에서 Median은 줄고 P99는 늘었습니다. 마지막 구성은 오류율 0%, P99 23ms였습니다. 구성별 Code 판이 남아 있지 않아 원인은 가설로 남기고 다시 잰다면 무엇을 기록할지 적었습니다.",
          desc_ja: "管理ボリューム一覧が 6 回に 5 回 Timeout しました。直したあと構成を 6 通りに分けて同じ負荷で測ると、秒を最も減らしたのは Cache 1 つで、並列化は中央値と裾を逆方向に動かしました。連載「遅い画面」①。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "An admin volume list timed out five runs out of six. Measured across six configurations under the same load: one cache bought the largest drop in seconds, and parallelising moved the median and the tail in opposite directions. Slow Screens, part one. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Going Parallel Made the Volume List p99 1.85 Times Worse",
          title_ko: "병렬화하자 Volume 목록의 p99가 1.85배로 늘었습니다",
          title_ja: "並列化したら Volume 一覧の p99 が1.85倍に悪化した",
          url: "writing/parallelism-made-the-tail-worse.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Cache 설정을 고정한 채 순차를 병렬로 바꾸니 P99가 42.6s에서 79.0s로 나빠졌습니다. 처음 의심한 computeIfAbsent는 측정한 경로가 아니었고 남은 후보는 Lock 안의 외부 API 대기와 공유 Executor 포화입니다. 여섯 구성을 같은 조건으로 재고 나서야 보였습니다. Volume/Snapshot 조회 성능 개선 연작 02.",
          desc_ja: "キャッシュ設定を固定したまま逐次を並列に変えると、p99 が 42.6 秒から 79.0 秒へ悪化した。computeIfAbsent の中で外部 API を呼ぶとそのビンがロックされる。6 構成を同条件で測って初めて見えたこと。連載「遅い画面」⑤。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "With the cache held fixed, going parallel took p99 from 42.6s to 79.0s. An external call inside computeIfAbsent, and the six-configuration test that made it visible. Slow Screens, part five. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Reclaim Admitted the Owner in 120 ms. The Device Came 10 Seconds Later.",
          title_ko: "Reclaim으로 소유자가 120ms 만에 입장했습니다. 장치는 10s 뒤에 할당되었습니다.",
          title_ja: "Reclaim で所有者は 120ms で受け入れられた。デバイスが割り当てられたのは 10s 後だった。",
          url: "writing/gpu-quota-control-plane.html",
          homeRank: 1,
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "테넌트 예산을 한 번 선언하고 일의 종류마다 다른 엔진이 집행합니다. Kueue의 회수 손잡이를 같은 원장에서 양방향으로 쟀더니, 끄면 낭비 0에 소유자 10.1s 대기, 켜면 120 ms 입장에 39.3 GPU-초 폐기였습니다. 그 두 번째 숫자에 대한 첫 발표가 「왜」를 틀렸고 적대적 리뷰가 만든 대조 실험이 그것을 고쳤습니다. 숫자는 살아남고 메커니즘은 죽었습니다.",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A tenant GPU budget declared once and enforced where the work is admitted. Kueue reclaim measured both ways on one ledger: 0 wasted GPU-seconds against 39.3, and what the admission figure turned out not to mean.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "GPU", "Design"]
        },
        {
          title: "A Stopped Kubelet Quarantined the Node in 46 Seconds",
          title_ko: "Kubelet이 멈추자 46s 만에 Node가 격리되었습니다",
          title_ja: "Kubelet が停止すると 46s で Node が隔離された",
          url: "writing/gpu-node-readiness.html",
          homeRank: 4,
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "GPU Node의 「Ready」가 무엇에 대한 주장이어야 하는지를 CRD로 명시했습니다. 관측을 먼저 집행을 나중에 두 단계로 만들었고 cordon·유예 기간·결함 신호 트리거·자동 drain 네 가지는 미룬 것이 아니라 거절했습니다. kind 워커의 kubelet을 멈추자 Ready → Quarantine → Ready가 0s·46s·48초에 나왔고 그 46초가 컨트롤러가 아니라는 것은 측정이 아니라 설계에서 읽은 것이라고 적었습니다.",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Node readiness as an explicit CRD phase rather than an operational assumption. Observation first, then one taint, and four things declined on purpose.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "GPU", "Observability"]
        },
        {
          title: "Thirteen Write-Ups, and Two Results That Came Out Backwards",
          title_ko: "글 13편과 예상과 반대로 나온 결과 2건",
          title_ja: "13本の記事と、予想とは逆に出た2つの結果",
          url: "writing/iaas-backend-performance.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four screens that each looked like a slow query and were not, six configurations measured one at a time, and the two results that came out the opposite way round from what the review expected. English only.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Why Every Kubernetes GPU Scheduling Test Passed With the Implementation as Its Oracle",
          title_ko: "구현을 Oracle로 삼은 Kubernetes GPU Scheduling 테스트가 모두 통과한 이유",
          title_ja: "実装を Oracle にした Kubernetes GPU Scheduling のテストがすべて通った理由",
          url: "writing/bugs-that-return-exit-code-zero.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "Multi-tenant GPU Scheduling Kubernetes Operator와 Gateway를 일주일 검증하며 결함 10건을 찾았지만, 어느 것도 Test를 실패시키지 않았습니다. Test의 Oracle이 Spec이 아니라 코드의 현재 Implementation이었기 때문입니다.",
          date: "2026-08", dateLabel: "Aug 2026",
          desc: "A week of verifying a multi-tenant GPU Scheduling Kubernetes Operator and Gateway turned up ten defects, yet none of them failed a Test. The Test's Oracle was the code's current Implementation, not the Spec.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "Observability", "GPU"]
        }
      ]
    },

    notes: {
      /* 왼쪽 필터의 묶음. 용어 노트(#Harness처럼 말 자체가 태그인 것)와 분류를 갈라 놓는다 —
         한 줄에 섞여 있으면 "무엇으로 고르는 목록인지"를 매번 다시 읽어야 한다. */
      tagGroups: {
        "Term": ["Harness", "Percentile", "SSE", "Apdex", "Fencing", "Swap", "Soft Delete", "Bin Lock", "Cache Stampede", "Timeout", "Grace Period", "Admission Control", "Stub", "Quorum", "TTL", "Warm-up", "Arm", "Connection Pool", "Connection Pooler",
                "Transaction Pooling", "Mutation Testing", "Fail-closed"],
        /* 뒤쪽 다섯(Troubleshooting…Certification)은 **자리를 잡아 둔 것**이다. 지금 이 태그를 단
           노트가 없으므로 버튼도 안 나온다 — 자격증·컨퍼런스 노트를 실제로 쓰면 그때 돌아온다.
           ⚠️ 이 다섯은 원래 안내문만 있는 가짜 노트 두 쪽이 받치고 있었다. 그 둘을 지웠다
           (사용자 지시, 2026-09-12). 항목 없는 태그를 버튼으로 내면 눌러도 빈 목록이 나온다. */
        "Kind": ["Performance", "Database", "Verification", "Design", "Reliability",
                "Observability", "Concurrency", "Network", "Security", "Hardware",
                "Troubleshooting", "Operating", "Debugging", "Chore", "Certification"]
      },
      facetGroups: ["Kind"],
      items: [
        {
          title: "Admission Control",
          title_ko: "Admission Control",
          title_ja: "Admission Control",
          url: "notes/admission-control.html",
          desc: "Deciding whether to take work before it starts. It stands in front of the engine, so switching it on quietly changes the population the latency metric is computed over.",
          desc_ko: "일이 시작되기 전에 받을지 말지를 정하는 장치. 엔진 앞에 서기 때문에, 켜는 순간 지연 지표가 계산되는 모수가 조용히 바뀝니다.",
          desc_ja: "仕事が始まる前に受けるかどうかを決める仕掛け。エンジンの前に立つので、入れた瞬間に遅延指標の母数が静かに変わります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Admission Control", "Reliability"]
        },
        {
          title: "Stub",
          title_ko: "Stub",
          title_ja: "Stub",
          url: "notes/stub.html",
          desc: "A fake server standing in for an external dependency while you measure. Confirm it answers with the value you asked for by identity, not by timing.",
          desc_ko: "측정하는 동안 외부 의존을 대신 세워 두는 가짜 서버. 요청한 값으로 답하는지는 시간이 아니라 신원으로 확인합니다.",
          desc_ja: "測定のあいだ外部依存の代わりに立てる偽のサーバー。要求した値で答えているかは時間ではなく素性で確かめます。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Stub", "Verification"]
        },
        {
          title: "Quorum",
          title_ko: "Quorum",
          title_ja: "Quorum",
          url: "notes/quorum.html",
          desc: "The minimum number needed to reach agreement. It tells you whether you have standing to decide, not whether the other side died.",
          desc_ko: "합의를 이루는 데 필요한 최소 인원. 상대가 죽었는지가 아니라 지금 판정할 자격이 있는지를 말해 줍니다.",
          desc_ja: "合意を作るのに必要な最小の数。相手が死んだかではなく、今判定する資格があるかを教えます。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Quorum", "Reliability"]
        },
        {
          title: "TTL",
          title_ko: "TTL",
          title_ja: "TTL",
          url: "notes/ttl.html",
          desc: "How long a value counts as valid. Expiry means unknown rather than absent, and for published aggregates the interval is a security knob.",
          desc_ko: "값을 언제까지 유효하다고 볼지 정하는 시간. 만료는 「없음」이 아니라 「모름」이고 공개 집계에서는 그 간격이 보안 손잡이입니다.",
          desc_ja: "値をいつまで有効と見るかを決める時間。期限切れは「無い」ではなく「分からない」で、公開集計ではその間隔が安全のつまみです。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["TTL", "Performance"]
        },
        {
          title: "Timeout",
          title_ko: "Timeout",
          title_ja: "Timeout",
          url: "notes/timeout.html",
          desc: "A ceiling placed on waiting. Connect and read cut different intervals, a configured value is not a measured one, and a number pinned to the ceiling is not a latency.",
          desc_ko: "기다림에 걸어 두는 상한. Connect와 Read는 다른 구간을 자르고 설정값은 측정값이 아니며 상한에 걸린 숫자는 지연이 아닙니다.",
          desc_ja: "待つことに掛ける上限。Connect と Read は別の区間を切り、設定値は測定値ではなく、上限に貼り付いた数字は遅延ではありません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Timeout", "Reliability"]
        },
        {
          title: "Grace Period",
          title_ko: "Grace Period",
          title_ja: "Grace Period",
          url: "notes/grace-period.html",
          desc: "How long a process gets after the termination signal before it is killed. Reclaim waits on it, and the side being reclaimed is the side that writes the value.",
          desc_ko: "종료 신호를 보낸 뒤 강제로 죽이기까지 기다려 주는 시간. 회수가 그 시간을 기다리는데 값을 적는 쪽은 회수당하는 쪽입니다.",
          desc_ja: "終了信号を送ったあと強制的に殺すまで待つ時間。回収がその時間を待ちますが、値を書くのは回収される側です。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Grace Period", "Reliability"]
        },
        {
          title: "Bin Lock",
          title_ko: "Bin Lock",
          title_ja: "Bin Lock",
          url: "notes/bin-lock.html",
          desc: "How ConcurrentHashMap locks just the bucket a key falls into. The mapping function of computeIfAbsent runs inside that lock, so an external call there keeps the bin locked for a whole round trip.",
          desc_ko: "ConcurrentHashMap이 키가 속한 Bucket 하나만 잠그는 방식. computeIfAbsent의 매핑 함수가 그 잠금 안에서 돌기 때문에 거기서 외부 호출을 하면 왕복 시간 내내 Bucket이 잠깁니다.",
          desc_ja: "ConcurrentHashMap がキーの属するバケット一つだけをロックする方式。computeIfAbsent のマッピング関数がその中で回るので、そこで外部呼び出しをすると往復のあいだずっとバケットがロックされます.",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Bin Lock", "Concurrency"]
        },
        {
          title: "Cache Stampede",
          title_ko: "Cache Stampede",
          title_ja: "Cache Stampede",
          url: "notes/cache-stampede.html",
          desc: "One key goes missing and everyone who needed it calls the origin at once. The companion defect is not caching “nothing”, which makes the cache useless in the most frequent case.",
          desc_ko: "키 하나가 비는 순간 그 키를 필요로 하던 여럿이 동시에 원본을 부르는 일. 짝이 되는 결함은 「없음」을 담지 않는 것이고 그러면 가장 흔한 경우에 Cache가 통째로 작동하지 않습니다.",
          desc_ja: "あるキーが空になった瞬間に、それを必要としていた複数が同時に原本を呼ぶ事象。対になる欠陥は「無い」を保存しないことで、最も頻繁な場合に Cache がまるごと効かなくなります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Cache Stampede", "Performance"]
        },
        {
          title: "Swap",
          title_ko: "Swap",
          title_ja: "Swap",
          url: "notes/swap.html",
          desc: "The place the kernel parks pages on disk when RAM runs short. A full swap is circumstance, not cause \u2014 the verdict is in the flow, si and so and major page faults.",
          desc_ko: "RAM이 모자랄 때 페이지를 디스크로 내려두는 자리. 꽉 찬 것은 정황일 뿐이고 판정은 오가는 양, 즉 si · so와 major page fault에 있습니다.",
          desc_ja: "RAM が足りないときにページをディスクへ退避させる場所。埋まっているのは状況にすぎず、判定は流量、つまり si · so と major page fault にあります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Swap", "Performance"]
        },
        {
          title: "Soft Delete",
          title_ko: "Soft Delete",
          title_ja: "Soft Delete",
          url: "notes/soft-delete.html",
          desc: "Flipping a deletion marker instead of removing the row. It disappears from reads and stays in the table, so the pile has to be archived and purged somewhere other than the main table.",
          desc_ko: "행을 없애지 않고 삭제 표시만 바꾸는 방식. 조회에서는 사라지고 Table에는 남으므로 쌓인 것은 본 Table이 아닌 다른 자리에서 Archive 하고 Purge 해야 합니다.",
          desc_ja: "行を消さずに削除マークだけ変える方式。読み取りからは消えテーブルには残るので、積もったものは本テーブルではない場所で Archive し Purge する必要があります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Soft Delete", "Database"]
        },
        {
          title: "Fencing",
          title_ko: "Fencing",
          title_ja: "Fencing",
          url: "notes/fencing.html",
          desc: "Making sure the original is off before recovery starts. Not answering is not the same as being dead, and if the original cannot be turned off nothing may be started.",
          desc_ko: "복구를 시작하기 전에 원본을 확실히 끄는 일. 응답이 없다는 것은 죽었다는 뜻이 아니고 끌 수 없으면 띄우면 안 됩니다.",
          desc_ja: "復旧を始める前に元を確実に切ること。応答が無いことは死んだという意味ではなく、切れなければ立ててはいけません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Fencing", "Reliability"]
        },
        {
          title: "Apdex",
          title_ko: "Apdex",
          title_ja: "Apdex",
          url: "notes/apdex.html",
          desc: "Response times turned into one score between 0 and 1, using a threshold T. Without its T an Apdex cannot be placed next to one from another report.",
          desc_ko: "응답 시간을 기준 시간 T로 나눠 0에서 1 사이 점수 하나로 바꾼 값. T를 안 적은 Apdex는 다른 보고서의 Apdex와 견줄 수 없습니다.",
          desc_ja: "応答時間を基準時間 T で分け、0 から 1 の点数一つに変えた値。T を書いていない Apdex はほかのレポートと並べられません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Apdex", "Observability"]
        },
        {
          title: "SSE",
          title_ko: "SSE",
          title_ja: "SSE",
          url: "notes/sse.html",
          desc: "One connection held open while the server pushes values into it. Opening the connection is not the same as the first value arriving, and one slow consumer can block the rest.",
          desc_ko: "연결을 한 번 맺어 두고 서버가 값을 밀어 넣는 방식. 연결이 열린 시각과 첫 값이 온 시각은 다르고 느린 소비자 하나가 나머지를 막을 수 있습니다.",
          desc_ja: "接続を一度張っておきサーバーが値を押し込む方式。接続が開いたことと最初の値が来たことは違い、遅い消費者一つが残りを塞ぐことがあります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["SSE", "Network"]
        },
        {
          title: "Harness",
          title_ko: "Harness",
          title_ja: "Harness",
          url: "notes/load-test-harness.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A set of tools bundled so load can be generated and the result measured the same way, repeatedly.",
          desc_ko: "부하를 만들어 걸고 결과를 같은 방식으로 반복 측정할 수 있게 묶어 둔 도구 모음.",
          desc_ja: "負荷をかけて結果を同じやり方で繰り返し測れるようにまとめた道具一式。",
          tags: ["Harness", "Verification"]
        },
        {
          title: "Percentile",
          title_ko: "Percentile",
          title_ja: "Percentile",
          url: "notes/percentile.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "p50 · p95 · p99. Line the response times up and take the value at one position. p95 means 5% were slower.",
          desc_ko: "p50 · p95 · p99. 응답시간을 줄 세웠을 때 특정 위치의 값. p95는 5%가 그보다 느렸다는 뜻.",
          desc_ja: "p50 · p95 · p99。応答時間を並べたときの特定の位置の値。p95 は 5% がそれより遅かったという意味。",
          tags: ["Percentile", "Observability"]
        },
        {
          title: "Connection Pooler",
          title_ko: "Connection Pooler",
          title_ja: "Connection Pooler",
          url: "notes/connection-pooler.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A middle server that folds thousands of app connections into dozens of database connections. RDS Proxy, PgBouncer.",
          desc_ko: "앱 Connection 수천 개를 DB Connection 수십 개로 묶어 주는 중간 서버. RDS Proxy·PgBouncer 등.",
          desc_ja: "アプリの Connection 数千本を DB の Connection 数十本にまとめる中間サーバ。RDS Proxy・PgBouncer など。",
          tags: ["Connection Pooler", "Database"]
        },
        {
          title: "Transaction Pooling",
          title_ko: "Transaction Pooling",
          title_ja: "Transaction Pooling",
          url: "notes/transaction-pooling.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The mode in which a connection pooler lends out a connection per transaction and takes it back.",
          desc_ko: "Connection Pooler가 Transaction 단위로 Connection을 빌려주고 돌려받는 방식.",
          desc_ja: "Connection Pooler が Transaction 単位で Connection を貸し出して返してもらう方式。",
          tags: ["Transaction Pooling", "Database"]
        },
        {
          title: "Connection Pool",
          title_ko: "Connection Pool",
          title_ja: "Connection Pool",
          url: "notes/connection-pool.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The list of database connections an app holds in order to reuse them. HikariCP by default in Spring Boot.",
          desc_ko: "앱이 DB Connection을 재사용하려고 들고 있는 목록. Spring Boot 기본은 HikariCP.",
          desc_ja: "アプリが DB Connection を再利用するために持っている一覧。Spring Boot の既定は HikariCP。",
          tags: ["Connection Pool", "Database"]
        },
        {
          title: "Mutation Testing",
          title_ko: "Mutation Testing",
          title_ja: "Mutation Testing",
          url: "notes/mutation-testing.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Break the code on purpose and see whether a test goes red.",
          desc_ko: "코드를 일부러 망가뜨린 뒤 테스트가 빨간불이 되는지 보는 방법.",
          desc_ja: "コードをわざと壊して、テストが赤くなるかを見る方法。",
          tags: ["Mutation Testing", "Verification"]
        },
        {
          title: "Fail-closed",
          title_ko: "Fail-closed",
          title_ja: "Fail-closed",
          url: "notes/fail-closed.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A design that falls towards blocking when it breaks. The opposite is Fail-open.",
          desc_ko: "고장 났을 때 막는 쪽으로 넘어지는 설계. 반대는 Fail-open.",
          desc_ja: "壊れたときに止める側へ倒れる設計。反対は Fail-open。",
          tags: ["Fail-closed", "Reliability", "Security"]
        },
        {
          title: "Warm-up",
          title_ko: "Warm-up",
          title_ja: "Warm-up",
          url: "notes/warmup.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The stretch at the front of a measurement that gets thrown away. It is not steady state.",
          desc_ko: "측정 앞부분을 버리는 구간. 그 구간은 정상 상태가 아닙니다.",
          desc_ja: "測定の先頭を捨てる区間。そこは定常状態ではない。",
          tags: ["Warm-up", "Performance"]
        },
        {
          title: "Arm",
          title_ko: "Arm",
          title_ja: "Arm",
          url: "notes/arm.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "One branch of a comparison run. One variable differs; everything else is held the same.",
          desc_ko: "비교 실험에서 한 갈래의 실행입니다. 한 변수만 다르고 나머지는 같아야 합니다.",
          desc_ja: "比較実験の一方の実行。変数は一つだけ違い、残りは同じにする。",
          tags: ["Arm", "Hardware"]
        }
      ]
    }
  };

  // News items are filtered by year — derive a "#YYYY" tag from each date.
  DATA.news.items.forEach(function (it) {
    if (!it.tags) it.tags = [String(it.date).slice(0, 4)];
  });

  // A post's source (Company Work, Personal Project) is a tag too, so the #Company Work tag in an article's rail filters the Writing list (user request, 2026-12-09).
  // It goes first because the source is the first thing a reader asks about a post.
  DATA.writing.items.forEach(function (it) {
    if (it.sourceLabel && (it.tags || []).indexOf(it.sourceLabel) === -1) it.tags = [it.sourceLabel].concat(it.tags || []);
  });
  DATA.writing.tagGroups = Object.assign({ "Source": ["Company Work", "Personal Project"] }, DATA.writing.tagGroups);

  window.SITE_CONTENT = DATA;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function tagsOf(items) {
    var seen = {}, out = [];
    items.forEach(function (it) {
      (it.tags || []).forEach(function (t) { if (!seen[t]) { seen[t] = 1; out.push(t); } });
    });
    out.sort(function (a, b) { return a.localeCompare(b); });
    return out;
  }

  function nameOf(it) { return it.title || it.text || ""; }

  function sortItems(items) {
    return items.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return nameOf(a).localeCompare(nameOf(b));
    });
  }

  /* "이건 사이드 프로젝트인가 회사 일인가"는 독자가 주장의 무게를 정할 때 먼저 묻는 것이다.
     source가 없는 항목에는 아무것도 그리지 않는다: 확인하지 않은 분류를 붙이면 배지 전체가
     못 믿을 것이 된다. */
  function sourceTag(it) {
    if (!it.source || !it.sourceLabel) return "";
    /* The project chip shows the repository as GitHub writes it, owner/repo, read from the pull request link. */
    var repo = it.project && /github\.com\/([^\/]+\/[^\/]+)/.exec(it.github || "");
    return '<span class="card-chips"><span class="card-source ' + esc(it.source) + ' notranslate">' + esc(it.sourceLabel) + "</span>" +
      (it.project ? '<span class="card-source project p-' + esc(it.project.toLowerCase().replace(/[^a-z0-9]+/g, "-")) + ' notranslate">' + esc(repo ? repo[1] : it.project) + "</span>" : "") + "</span>";
  }

  /* An Open Source card links its upstream change.
     The link sits beside the card's own anchor, not inside it, because an anchor inside an anchor is invalid. */
  function prLink(it) {
    if (!it.github) return "";
    return '<span class="card-gh notranslate">' + githubLink(it.github, it.project + " change on GitHub") + "</span>";
  }

  /* Home cards put every tag above the title, as the list rows do (user request, 2026-12-10). */
  function cardMini(it) {
    return (
      '<div class="dated-card' + (it.github ? " has-gh" : "") + '"><a class="mini-line-card" href="' + BASE + esc(it.url) + '">' +
      sourceTag(it) +
      '<h3 class="notranslate">' + esc(f(it, "title")) + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" +
      "<p>" + esc(f(it, "desc")) + "</p></a>" + prLink(it) + "</div>"
    );
  }

  /* 섹션 Index는 **행**으로 그린다.
     카드 격자였을 때는 열세 장이 전부 같은 무게로 서 있고 카드마다 요약이 네댓 줄이라
     "먼저 읽을 것"이 보이지 않았다. 행으로 바꾸면 제목이 왼쪽 한 줄로 정렬돼 훑는 축이 하나가
     되고 요약을 한 줄로 자르면 행 높이가 균일해져 눈이 흔들리지 않는다. 테두리도 사라진다.
     날짜·배지는 **제목 위**에 둔다(사용자 지시, 2026-09-11). 왼쪽 칸에 두면 훑는 축이 둘이 된다. */
  function cardArticle(it) {
    /* 날짜는 제목 바로 아래에 연과 월만 둔다(사용자 지시, 2026-12-10).
       2026-09-12 에는 목록에서 뺐었다.
       배지가 없으면 `.entry-meta` 자체를 안 그린다 — 빈 칸이 남으면 행 높이만 들쭉날쭉해진다. */
    var badge = sourceTag(it);
    return (
      '<div class="entry-wrap' + (it.github ? " has-gh" : "") + '"><a class="entry-row" href="' + BASE + esc(it.url) + '">' +
      (badge ? '<div class="entry-meta">' + badge + "</div>" : "") +
      '<div class="entry-main">' +
      '<h2 class="entry-title notranslate">' + esc(f(it, "title")) + "</h2>" +
      (it.date ? '<span class="entry-date notranslate">' + esc(dateLabel(it, true)) + "</span>" : "") +
      '<p class="entry-desc">' + esc(f(it, "desc")) + "</p></div></a>" + prLink(it) + "</div>"
    );
  }

  /* Every Writing post by its path without the language suffix, built once. */
  var WRITING_BY_PATH = null;
  function writingByPath() {
    if (WRITING_BY_PATH) return WRITING_BY_PATH;
    WRITING_BY_PATH = {};
    Object.keys(DATA).forEach(function (k) {
      ((DATA[k] && DATA[k].items) || []).forEach(function (it) {
        if (it.url && it.url.indexOf("writing/") === 0) WRITING_BY_PATH[it.url.replace(/\.(ko|ja)\.html$|\.html$/, "")] = it;
      });
    });
    return WRITING_BY_PATH;
  }

  /* From the second level down, a point with sub-points folds, so a long role reads as its work areas first (user request, 2026-12-10).
     A click on the area opens its items. */
  function newsPoints(list, depth) {
    depth = depth || 0;
    return '<ul class="news-points notranslate">' + list.map(function (x) {
      if (typeof x === "string") return "<li>" + esc(x) + "</li>";
      if (!Array.isArray(x)) {
        /* A name copied from code, written between backticks, shows as inline code like in an article (user request, 2026-12-10). */
        var text = esc(x[LANG] || x.en).replace(/`([^`]+)`/g, '<code class="news-code">$1</code>');
        /* A point may name a public GitHub repository, listed under it the same way as a post (user request, 2026-12-10). */
        var repo = x.repo ? '<li><a class="news-post" href="https://github.com/' + esc(x.repo) + '">GitHub ' + esc(x.repo) + "</a></li>" : "";
        if (!x.posts && !repo) return "<li>" + text + "</li>";
        if (!x.posts) return "<li>" + text + '<ul class="news-points news-posts">' + repo + "</ul></li>";
        /* The work stays a noun phrase, and the posts that tell it sit one level below it under their own titles (user request, 2026-12-10). */
        return "<li>" + text + '<ul class="news-points news-posts">' + x.posts.map(function (h) {
          var post = writingByPath()[h.replace(/\.(ko|ja)\.html$|\.html$/, "")];
          var title = post ? f(post, "title") : h;
          var href = /\.html$/.test(h) ? h : langPage(h, LANG);
          return '<li><a class="news-post" href="' + BASE + esc(href) + '">' + esc(title) + "</a></li>";
        }).join("") + "</ul></li>";
      }
      /* Every array point folds, from the role line down, so a long tree starts short (user request, 2026-12-10).
         Only a toggle with another toggle under it carries the expand control, because a single toggle opens with one click anyway. */
      return '<li><details class="news-fold"><summary>' + esc(x[0]) + (hasFold(x[1]) ? foldControls() : "") + "</summary>" + newsPoints(x[1], depth + 1) + "</details></li>";
    }).join("") + "</ul>";
  }

  function hasFold(list) {
    for (var i = 0; list && i < list.length; i++) if (Array.isArray(list[i])) return true;
    return false;
  }

  /* Joining, leaving and current employment show as tags beside the line instead of a word in it (user request, 2026-12-10).
     The words live here, so the entries carry only the state. */
  var STATUS_L = {
    join: { ko: "입사", ja: "入社", en: "Joined" },
    leave: { ko: "퇴사", ja: "退社", en: "Left" },
    current: { ko: "재직 중", ja: "在職中", en: "Current" },
    member: { ko: "등록", ja: "登録", en: "Added" },
    ongoing: { ko: "진행 중", ja: "進行中", en: "In progress" },
    cert: { ko: "취득", ja: "取得", en: "Earned" }
  };
  function statusTags(list) {
    if (!list) return "";
    return list.map(function (k) {
      var l = STATUS_L[k];
      return l ? '<span class="news-status news-status-' + k + '">' + esc(l[LANG] || l.en) + "</span>" : "";
    }).join("");
  }

  var NEWS_NO_YEAR = false;

  function cardNews(it) {
    var folds = hasFold(it.points);
    return (
      '<div class="news-row">' +
      '<span class="date notranslate">' + esc(dateLabel(it, false, NEWS_NO_YEAR)) + "</span>" +
      "<div><p" + (folds ? ' class="news-head"' : "") + ">" + linkify(esc(f(it, "text")), f(it, "links")) + statusTags(it.status) + (folds ? foldControls() : "") + "</p>" +
      (it.points ? newsPoints(it.points) : "") +
      "</div></div>"
    );
  }

  /* One expand control sits right after a label, styled like the post tags, and appears when the pointer is over the label (user decision, 2026-12-10).
     It reads 펼치기 until pressed, then 접기, and the headline's control works on the whole tree while a summary's works on that toggle and everything inside it.
     Keyboard focus and touch screens, which have no hover, show it too. */
  var FOLD_L = { ko: ["펼치기", "접기"], ja: ["展開", "折りたたむ"], en: ["Expand", "Collapse"] };
  function foldControls() {
    var l = FOLD_L[LANG] || FOLD_L.en;
    return '<button type="button" class="news-fold-ctl" aria-expanded="false" data-open="' + esc(l[0]) + '" data-close="' + esc(l[1]) + '">' + esc(l[0]) + "</button>";
  }
  function setFoldCtl(b, open) {
    b.setAttribute("aria-expanded", open ? "true" : "false");
    b.textContent = b.getAttribute(open ? "data-close" : "data-open");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".news-fold-ctl");
    if (!b) return;
    var open = b.getAttribute("aria-expanded") !== "true";
    var own = b.closest("summary") ? b.closest("details") : null;
    if (own) e.preventDefault();
    var scope = own || b.closest(".news-row");
    scope.querySelectorAll("details.news-fold").forEach(function (d) { d.open = open; });
    if (own) own.open = open;
    scope.querySelectorAll(".news-fold-ctl").forEach(function (x) { setFoldCtl(x, open); });
    setFoldCtl(b, open);
  });
  /* A toggle closed by hand resets its own control, so the label never says 접기 over a closed list. */
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d.classList || !d.classList.contains("news-fold") || d.open) return;
    var c = d.querySelector(":scope > summary > .news-fold-ctl");
    if (c) setFoldCtl(c, false);
  }, true);

  /* A news line names its pull request or project; each name in it.links becomes a link in every language.
     The label is matched after escaping, so a label must be plain text that appears as is in each translation.
     Links are listed in text order, and each search starts after the previous link.
     Otherwise a label such as "kubernetes" would match inside an earlier "kubernetes-sigs" link. */
  function linkify(html, links) {
    var from = 0;
    (links || []).forEach(function (l) {
      var label = esc(l[0]), url = /^https?:/.test(l[1]) ? l[1] : BASE + l[1];
      /* An outside page or a certificate image opens in a new tab (user request, 2026-12-11). */
      var ext = /^https?:/.test(l[1]) || /\.(png|jpe?g|pdf)$/i.test(l[1]) ? ' target="_blank" rel="noopener noreferrer"' : "";
      var i = html.indexOf(label, from);
      if (i < 0) return;
      var a = '<a href="' + esc(url) + '"' + ext + ">" + label + "</a>";
      html = html.slice(0, i) + a + html.slice(i + label.length);
      from = i + a.length;
    });
    return html;
  }

  /* The GitHub mark, inlined because the page loads no icon font and a CSP blocks remote images.
     aria-label carries what the removed word said, so nothing is lost to a screen reader. */
  function githubLink(href, label) {
    return (
      '<a class="icon-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"' +
      ' aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
      '<svg viewBox="0 0 16 16" width="19" height="19" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>' +
      "</svg></a>"
    );
  }

  function cardProject(it) {
    /* The whole card is the link to the detail page, not a "Details" button beside the title. A card that
       looks clickable and is not is a worse affordance than no affordance, and a reader who wants the detail
       page is aiming at the title anyway. The anchor stays on the title and stretches over the card with a
       pseudo-element, because nesting the GitHub link inside an anchor would be invalid; the actions row is
       raised above it so that link still receives its own clicks. */
    var title = esc(it.title);
    if (it.url) {
      title = '<a class="card-link" href="' + BASE + esc(it.url) + '">' + title + "</a>";
    }
    /* A private repository gets a Private badge where the GitHub link would be. Linking anyway would
       hand every reader a 404, and leaving the slot empty would read as "no code exists". */
    var repo = it.private
      ? '<span class="repo-private notranslate" translate="no">' + esc("Private") + "</span>"
      : githubLink(it.github, esc(it.title) + " on GitHub");

    return (
      '<div class="dated-card"><article class="content-card' + (it.url ? " is-linked" : "") + '">' +
      /* The gradient banner above the title is gone, as on the other cards (user request, 2026-12-10). */
      '<div class="card-content"><div class="project-top"><div>' +
      /* The tags from the right rail also sit on each card, after where the work came from (user request, 2026-12-11). */
      '<div class="card-chips"><span class="card-source author notranslate">' + esc(it.authors) + "</span>" +
      (it.tags || []).map(function (t) { return '<span class="kind-pill notranslate">' + esc(t) + "</span>"; }).join("") + "</div>" +
      '<h3 class="card-title notranslate">' + title + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" +
      '</div><div class="project-actions notranslate">' + repo + "</div></div>" +
      /* The stack chips moved to each project's own page (user request, 2026-11-26). */
      '<div class="detail-block"><p>' + esc(f(it, "desc")) + "</p></div>" +
      "</div></article></div>"
    );
  }

  /* Open Source rows link the pull request itself, since the merged change is the evidence.
     A case study under Writing, when one exists, is a second link beside the row, not inside it. */

  /* The kind is drawn like the tag filter above the list, so the row keeps the site's look (user decision, 2026-12-08).
     Projects label the same kind differently (kind/bug, bug, [Bugfix]), so one name per kind is used here. */
  function kindChip(it) {
    return it.kind ? '<span class="kind-pill notranslate">' + esc(it.kind) + "</span>" : "";
  }

  /* The #number sits at the right end of the title and links the pull request or issue itself (user request, 2026-12-10). */
  function numLink(it) {
    return it.number && it.github ? " " + ext(it.github, "pr-num notranslate", "#" + it.number) : "";
  }

  /* On the Open Source page every row says what kind of work it is: Merged, Testing or Feedback (user request, 2026-12-10). */
  function typeChip(it) {
    return it.ossType ? '<span class="kind-pill notranslate">' + esc(it.ossType) + "</span>" : "";
  }

  function prChips(it) {
    return '<span class="card-chips">' +
      '<span class="card-source project notranslate">' + esc(it.repo) + "</span>" + typeChip(it) + kindChip(it) + "</span>";
  }

  function ext(url, cls, text) {
    return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
  }

  /* The title is one link stretched over the row, so a click anywhere opens the detail.
     The #number moved out of the title into the chip row (user request, 2026-12-10). */
  function prTitle(it, href, title) {
    var internal = href.indexOf("http") !== 0;
    var link = internal ? '<a class="row-link" href="' + BASE + esc(href) + '">' + esc(title) + "</a>" : ext(href, "row-link", esc(title));
    return '<h2 class="entry-title notranslate">' + link + numLink(it) + "</h2>";
  }

  /* The date sits under the title as year and month, as on the other lists (user request, 2026-12-08). */
  function prDate(it) {
    return '<span class="card-date pr-date notranslate">' + esc(dateLabel(it, true)) + "</span>";
  }

  /* A merged row opens its case study when there is one, and the pull request otherwise. */
  function cardPR(it) {
    var desc = f(it, "desc");
    return (
      '<div class="entry-wrap pr-row"><div class="entry-row">' +
      '<div class="entry-meta">' + prChips(it) + "</div>" +
      '<div class="entry-main">' + prTitle(it, it.post || it.github, it.title) + prDate(it) +
      (desc ? '<p class="entry-desc">' + esc(desc) + "</p>" : "") + "</div></div></div>"
    );
  }

  /* A Testing or Feedback row opens my own comment or review, since that is what I did.
     The pull request, its change and its numbers stay its author's, so the author is named under the title.
     Co-authored marks a row whose pull request carries commits I wrote or a Co-authored-by trailer for me. */
  function cardContrib(it) {
    return (
      '<div class="entry-wrap pr-row"><div class="entry-row">' +
      '<div class="entry-meta"><span class="card-chips"><span class="card-source project notranslate">' + esc(it.repo) + "</span>" + typeChip(it) +
      (it.coauthored ? '<span class="kind-pill notranslate">Co-authored</span>' : "") + "</span></div>" +
      '<div class="entry-main">' + prTitle(it, it.evidence, f(it, "title")) + prDate(it) +
      '<p class="entry-desc">' + esc(f(it, "desc")) + "</p></div></div></div>"
    );
  }

  /* The Open Source page shows one list instead of four sections under their own heads (user request, 2026-12-10).
     The title counts every row, and the line under it counts each kind and filters by it.
     The tag row holds projects only, so a kind and a project together list the rows that match both.
     The tag row lists each repository by its full owner/repo name (user request, 2026-12-10). */
  var OSS_PARTS = [["opensource", "Merged"], ["osstesting", "Testing"], ["ossfeedback", "Feedback"]];
  window.buildOpenSourceAll = function () {
    if (DATA.ossall) return "ossall";
    var items = [];
    OSS_PARTS.forEach(function (p) {
      (DATA[p[0]] ? DATA[p[0]].items : []).forEach(function (it) {
        items.push(Object.assign({}, it, { ossType: p[1], tags: [it.repo.split("/")[0], it.repo] }));
      });
    });
    items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    DATA.ossall = { items: items };
    return "ossall";
  };

  window.renderOpenSourceKinds = function (el, list) {
    if (!el || !DATA.ossall || !list) return;
    var cur = "";
    /* The home kind links open this page as ?kind=Merged, so the list starts on that kind. */
    try {
      var wantKind = decodeURIComponent((/[?&]kind=([^&]+)/.exec(location.search) || [])[1] || "");
      if (OSS_PARTS.some(function (p) { return p[1] === wantKind; })) cur = wantKind;
    } catch (e) { /* 잘못 인코딩된 주소는 무시한다 */ }
    /* An All button leads the row, so a reader who opened one kind can return to every row (user request, 2026-12-11). */
    var allOn = !cur;
    el.innerHTML = '<button type="button" class="facet oss-kind' + (allOn ? " active" : "") + '" data-kind="" aria-pressed="' + allOn + '">' +
      '<span class="facet-label">All</span><span class="n">+' + DATA.ossall.items.length + "</span></button>" +
      OSS_PARTS.map(function (p) {
      var n = DATA.ossall.items.filter(function (it) { return it.ossType === p[1]; }).length;
      var on = p[1] === cur;
      return n ? '<button type="button" class="facet oss-kind' + (on ? " active" : "") + '" data-kind="' + esc(p[1]) + '" aria-pressed="' + on + '">' +
        '<span class="facet-label">' + esc(p[1]) + '</span><span class="n">+' + n + "</span></button>" : "";
    }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-kind]");
      if (!b) return;
      var k = b.getAttribute("data-kind");
      cur = k && cur !== k ? k : "";
      var bs = el.querySelectorAll("[data-kind]");
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute("data-kind") === cur;
        bs[i].classList.toggle("active", on);
        bs[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
      list.redraw();
    });
    if (cur) setTimeout(function () { list.redraw(); }, 0);
    return function (it) { return !cur || it.ossType === cur; };
  };

  function cardOss(it) {
    return it.ossType === "Merged" ? cardPR(it) : cardContrib(it);
  }

  /* The home page keeps cards rather than list rows (user decision, 2026-12-10).
     Inside, a card follows a list row: chips, the pull request title, the date, then the summary (user request, 2026-12-10). */
  function cardPRFeatured(it) {
    /* The title links the detail and stretches over the card; the #number at its right end links GitHub (user request, 2026-12-10).
       The two links sit side by side, because an anchor inside an anchor is invalid. */
    var href = it.post ? BASE + esc(it.post) : esc(it.github);
    var title = '<a class="row-link" href="' + href + '"' + (it.post ? "" : ' target="_blank" rel="noopener noreferrer"') + ">" + esc(it.title) + "</a>";
    return (
      '<div class="dated-card pr-card"><div class="mini-line-card pr-card-body">' +
      '<span class="card-chips"><span class="card-source project notranslate">' + esc(it.repo) + "</span>" + kindChip(it) + "</span>" +
      '<h3 class="notranslate">' + title + numLink(it) + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" +
      "<p>" + esc(f(it, "desc")) + "</p></div></div>"
    );
  }



  window.renderOpenSourceFeatured = function (el) {
    if (!el || !DATA.opensource) return;
    el.innerHTML = DATA.opensource.items
      .filter(function (it) { return it.rank; })
      .sort(function (a, b) { return a.rank - b.rank; })
      .map(cardPRFeatured).join("");
  };

  /* 목록 검색(사용자 결정, 2026-12-10: 제목 줄 오른쪽 1안).
     이미 받은 매니페스트에서 지금 언어의 제목과 설명, 태그, 저장소 이름과 번호를 찾는다.
     NFKC 로 전각과 반각, 대소문자를 맞추고, 단어가 여럿이면 모두 들어 있는 항목만 남긴다.
     한 페이지에 목록이 여럿이면(Open Source) 검색창 하나가 모든 목록을 함께 거른다. */
  var SEARCH_L = ({
    ko: { ph: "검색", label: "검색", n: "{n}건", none: "맞는 항목이 없습니다." },
    ja: { ph: "検索", label: "検索", n: "{n}件", none: "一致する項目がありません。" }
  })[LANG] || { ph: "Search", label: "Search", n: "{n} results", none: "No matches." };
  /* Every list's search box says only 검색, 検索 or Search (user request, 2026-12-10). */

  function norm(v) {
    v = String(v == null ? "" : v);
    if (v.normalize) v = v.normalize("NFKC");
    return v.toLowerCase().replace(/\s+/g, " ").trim();
  }

  function haystack(it) {
    if (it._q === undefined) {
      it._q = norm([f(it, "title"), f(it, "desc"), (it.tags || []).join(" "), it.sourceLabel, it.source,
        it.repo, it.number ? "#" + it.number : "", it.kind, it.author].filter(Boolean).join(" "));
    }
    return it._q;
  }

  var SEARCH = { lists: [], q: "", tokens: [], box: null };

  function matches(it) {
    if (!SEARCH.tokens.length) return true;
    var h = haystack(it);
    for (var i = 0; i < SEARCH.tokens.length; i++) if (h.indexOf(SEARCH.tokens[i]) === -1) return false;
    return true;
  }

  function emptyNote() { return '<p class="search-empty">' + esc(SEARCH_L.none) + "</p>"; }

  function applySearch() {
    var total = 0;
    SEARCH.lists.forEach(function (fn) { total += fn(); });
    var st = SEARCH.box && SEARCH.box.querySelector(".search-status");
    if (st) st.textContent = SEARCH.q ? SEARCH_L.n.replace("{n}", total) : "";
  }

  function setQuery(q, syncUrl) {
    SEARCH.q = q;
    SEARCH.tokens = norm(q).split(" ").filter(Boolean);
    applySearch();
    if (syncUrl && window.history && history.replaceState) {
      try {
        var u = new URL(location.href);
        if (q.trim()) u.searchParams.set("q", q.trim()); else u.searchParams.delete("q");
        history.replaceState(history.state, "", u.pathname + u.search + u.hash);
      } catch (e) { /* 주소를 못 고쳐도 검색은 된다 */ }
    }
  }

  /* 페이지 머리(.page-hero)에 검색창을 한 번만 단다.
     목록 화면이 아니면(홈 미리보기) 달지 않는다. */
  function mountSearch(anchorEl) {
    if (SEARCH.box) return SEARCH.box;
    var page = anchorEl && anchorEl.closest && anchorEl.closest(".container");
    var hero = page && page.querySelector(".page-hero");
    var h1 = hero && hero.querySelector("h1");
    if (!h1) return null;
    var box = document.createElement("div");
    box.className = "list-search notranslate";
    box.setAttribute("role", "search");
    box.innerHTML =
      '<label class="search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<input type="search" autocomplete="off" spellcheck="false" placeholder="' + esc(SEARCH_L.ph) + '" aria-label="' + esc(SEARCH_L.label) + '">' +
      '<kbd aria-hidden="true">/</kbd></label>' +
      '<p class="search-status" role="status" aria-live="polite"></p>';
    h1.parentNode.insertBefore(box, h1.nextSibling);
    hero.classList.add("has-search");
    SEARCH.box = box;

    var input = box.querySelector("input");
    var timer = null, composing = false;
    function later() { clearTimeout(timer); timer = setTimeout(function () { setQuery(input.value, true); }, 120); }
    input.addEventListener("compositionstart", function () { composing = true; });
    input.addEventListener("compositionend", function () { composing = false; later(); });
    input.addEventListener("input", function (e) { if (!composing && !e.isComposing) later(); });
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.isComposing || composing) return;
      if (input.value) { input.value = ""; clearTimeout(timer); setQuery("", true); }
      else input.blur();
    });
    /* `/` 로 검색창에 간다.
       다른 입력칸에 쓰는 중이면 가로채지 않는다. */
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      e.preventDefault();
      input.focus();
    });

    var q0 = "";
    try { q0 = new URLSearchParams(location.search).get("q") || ""; } catch (e) { /* 무시 */ }
    if (q0) { input.value = q0; SEARCH.q = q0; SEARCH.tokens = norm(q0).split(" ").filter(Boolean); }
    return box;
  }

  var CARDS = { mini: cardMini, article: cardArticle, news: cardNews, project: cardProject, pr: cardPR, oss: cardOss };

  /* Generic renderer.
     opts: { card, limit (0=all), tagRow (element|null), allLabel }
       allLabel: label for the leading "show-all" button ("Recent"/"All"/"Main Project"…)
                 pass null/false to omit it (only the real tags are shown). */
  function newsByYear(items) {
    var out = "", i = 0;
    NEWS_NO_YEAR = true;
    while (i < items.length) {
      var y = String(items[i].date || "").slice(0, 4), j = i;
      while (j < items.length && String(items[j].date || "").slice(0, 4) === y) j++;
      out += '<h3 class="news-year notranslate">' + esc(y) + "</h3>" +
        items.slice(i, j).map(function (it) { return cardNews(it); }).join("");
      i = j;
    }
    NEWS_NO_YEAR = false;
    return out;
  }

  function render(key, cardsEl, opts) {
    var sec = DATA[key];
    if (!sec || !cardsEl) return;
    opts = opts || {};
    var limit = opts.limit || 0;
    var card = CARDS[opts.card] || cardMini;
    var tagRowEl = opts.tagRow || null;
    var hasAll = !(opts.allLabel === null || opts.allLabel === false);
    var allLabel = hasAll ? (opts.allLabel || "Recent") : null;

    /* opts.preFilter narrows the items before the tag row and the search, and can change later.
       The Open Source page uses it for the kind line under the title (user request, 2026-12-10). */
    var pre = opts.preFilter || null;
    function base() { return pre ? sec.items.filter(pre) : sec.items; }

    var tagList = tagsOf(sec.items);
    var initial = hasAll ? allLabel : (tagList[0] || null);
    /* opts.tag 가 있고 그 태그가 붙은 항목이 하나라도 있을 때만 그 태그로 시작한다.
       하나도 없으면 비어 보이는 목록 대신 최신 항목으로 되돌린다. */
    if (opts.tag && tagList.indexOf(opts.tag) !== -1) initial = opts.tag;

    /* 기사에서 `?tag=Performance` 로 넘어오면 그 태그를 켠 채로 연다. 링크를 눌렀는데 전체
       목록이 나오면 "누른 것이 안 먹었나"를 다시 확인하게 된다. 없는 태그면 무시한다. */
    try {
      var wanted = decodeURIComponent((/[?&]tag=([^&]+)/.exec(location.search) || [])[1] || "");
      if (wanted && tagList.indexOf(wanted) !== -1) initial = wanted;
    } catch (e) { /* 잘못 인코딩된 주소는 그냥 무시한다 */ }

    /* 태그는 **제목 아래 버튼 줄**로 그린다(사용자 지시, 2026-09-12).
       가로로 밀지 않고 폭이 차면 다음 줄로 넘긴다.
       묶음 이름은 CSS 에서 숨기고 태그만 잇는다(사용자 지시, 2026-12-10).
       홈에는 태그 줄 자체가 없다 — 미리보기 5건에 필터는 번잡하기만 하다. */

    function countOf(tag) {
      if (tag === allLabel) return base().length;
      return base().filter(function (it) { return (it.tags || []).indexOf(tag) !== -1; }).length;
    }

    function facetRow(t, active, label) {
      return (
        '<button type="button" class="facet' + (active ? " active" : "") + (t === allLabel ? " facet-all" : "") + '" data-tag="' + esc(t) + '">' +
        '<span class="facet-label">' + esc(label || t) + "</span>" +
        '<span class="n">+' + countOf(t) + "</span></button>"
      );
    }

    // 아무것도 걸러내지 못하는 레일은 숨긴다. 태그가 없거나(항목에 tags가 없음), 있어도 모든
    // 태그가 전체 건수와 같으면(News의 #2026처럼 연도 하나뿐) 눌러도 목록이 그대로다 —
    // 고를 것이 없는 필터는 자리만 차지하고 "여기서 뭘 고르지"를 매번 다시 묻게 만든다.
    var narrows = tagList.some(function (t) { return countOf(t) < sec.items.length; });
    if (tagRowEl && !narrows) {
      tagRowEl.hidden = true;
      var browse = tagRowEl.closest && tagRowEl.closest(".section-browse");
      if (browse) browse.classList.add("no-facets");
      // 레일이 없으면 본문을 바깥으로 밀 이유도 없다 — 컨테이너에도 표시해 CSS가 밀기를 끈다.
      var page = tagRowEl.closest && tagRowEl.closest(".container");
      if (page) page.classList.add("no-facets");
    } else if (tagRowEl) {
      // 섹션이 tagGroups를 선언하면 그 순서·묶음대로, 아니면 한 덩어리로 그린다.
      var groups = sec.tagGroups || null;
      /* 대소문자를 가리지 않는 문자순이다.
         같은 이름이 대소문자만 다르면 원래 문자열 순서로 정한다. */
      /* Year tags such as News years list the newest year first (user decision, 2026-12-10). */
      function byName(a, b) {
        if (/^\d{4}$/.test(a) && /^\d{4}$/.test(b)) return b < a ? -1 : b > a ? 1 : 0;
        return a.localeCompare(b, "en", { sensitivity: "base" }) || (a < b ? -1 : a > b ? 1 : 0);
      }
      var html = hasAll ? facetRow(allLabel, initial === allLabel) : "";
      if (opts.railGroups) {
        /* The Open Source rail lists each GitHub organization with its repositories under it (user decision, 2026-12-10).
           A group opens when it or one of its repositories is chosen. */
        var orgs = tagList.filter(function (t) { return t.indexOf("/") < 0; }).sort(byName);
        html += orgs.map(function (org) {
          var repos = tagList.filter(function (t) { return t.indexOf(org + "/") === 0; }).sort(byName);
          var open = initial === org || repos.indexOf(initial) !== -1;
          return '<div class="rail-group' + (open ? " open" : "") + '">' + facetRow(org, initial === org) +
            '<div class="rail-repos">' + repos.map(function (r) { return facetRow(r, initial === r, r.slice(org.length + 1)); }).join("") +
            "</div></div>";
        }).join("");
      } else if (groups) {
        var placed = {};
        /* 이 줄은 **카테고리**다(사용자 지시, 2026-09-12). 용어 노트의 `Term` 처럼 태그 하나가
           항목 하나인 묶음은 고를 것이 없으므로 버튼으로 내지 않는다. 태그 자체는 남아 있어서
           `?tag=` 주소로는 그대로 걸린다. */
        var shown = sec.facetGroups
          ? Object.keys(groups).filter(function (n) { return sec.facetGroups.indexOf(n) !== -1; })
          : Object.keys(groups);
        /* 숨긴 묶음의 태그가 아래 Other로 새지 않게 미리 자리를 잡아 둔다. */
        Object.keys(groups).forEach(function (n) {
          groups[n].forEach(function (t) { placed[t] = 1; });
        });
        /* All 다음의 태그는 묶음을 나누지 않고 이름의 문자순으로 한 줄에 잇는다(사용자 지시, 2026-12-10).
           묶음 이름은 화면에 내지 않으므로 묶음 순서를 지켜도 읽는 사람에게 보이는 기준이 없다.
           숨긴 묶음의 태그는 여기에도 넣지 않는다. */
        var visible = {};
        shown.forEach(function (name) {
          groups[name].forEach(function (t) { visible[t] = 1; });
        });
        tagList.forEach(function (t) { if (!placed[t]) visible[t] = 1; });
        /* Each group now shows under its own heading, in the declared order (user decision, 2026-12-11, replacing the flat line of 2026-12-10).
           A tag no group names goes to a last group, Other.
           With a single group shown, as on Notes, the heading is left out. */
        var named = shown.map(function (name) {
          return [name, groups[name].filter(function (t) { return tagList.indexOf(t) !== -1; }).sort(byName)];
        });
        var rest = tagList.filter(function (t) { return !placed[t]; }).sort(byName);
        if (rest.length) named.push(["Other", rest]);
        named = named.filter(function (g) { return g[1].length; });
        html += named.map(function (g) {
          return '<div class="facet-group">' + (named.length > 1 ? '<p class="facet-group-label notranslate">' + esc(g[0]) + "</p>" : "") +
            g[1].map(function (t) { return facetRow(t, t === initial); }).join("") + "</div>";
        }).join("");
      } else {
        html += '<div class="facet-group">' +
                tagList.slice().sort(byName)
                  .map(function (t) { return facetRow(t, t === initial); }).join("") + "</div>";
      }
      tagRowEl.innerHTML = html;

      /* 세로 휠로도 밀 수 있게 한다. 트랙패드에는 가로 제스처가 있지만 마우스 휠에는 없어서,
         칩이 잘려 보여도 미는 방법을 못 찾는다. 양 끝에 닿으면 가로채지 않고 페이지에 돌려준다 —
         가로채 버리면 목록 화면에서 휠이 멈춘 것처럼 보인다. */
      tagRowEl.addEventListener("wheel", function (e) {
        if (!e.deltaY || e.shiftKey) return;
        var max = tagRowEl.scrollWidth - tagRowEl.clientWidth;
        if (max <= 0) return;
        var next = tagRowEl.scrollLeft + e.deltaY;
        if (next < 0 || next > max) return;
        e.preventDefault();
        tagRowEl.scrollLeft = next;
      }, { passive: false });
    }

    var curTag = initial;
    function draw(tag) {
      curTag = tag;
      var items = sortItems(base());
      if (tag && tag !== allLabel) {
        items = items.filter(function (it) { return (it.tags || []).indexOf(tag) !== -1; });
      }
      if (tagRowEl) items = items.filter(matches);
      /* A home section can show hand-picked items in a set order instead of the newest (user request, 2026-12-11). */
      if (opts.featured) {
        var ranked = items.filter(function (it) { return it.homeRank; })
          .sort(function (a, b) { return a.homeRank - b.homeRank; });
        if (ranked.length) items = ranked;
      }
      if (limit > 0) items = items.slice(0, limit);
      /* The News page groups All under large pink year headings, without a count beside them (user decisions, 2026-12-11).
         A year chip already shows one year, so the headings appear only under All. */
      if (opts.card === "news" && tagRowEl && tag === allLabel && items.length) {
        cardsEl.innerHTML = newsByYear(items);
        return items.length;
      }
      cardsEl.innerHTML = items.length || !SEARCH.q || !tagRowEl ? items.map(card).join("") : emptyNote();
      return items.length;
    }

    /* 목록 화면(태그 줄이 있는 곳)에만 검색창을 단다.
       태그와 검색어는 둘 다 맞는 항목만 남긴다. */
    if (tagRowEl && mountSearch(tagRowEl)) {
      SEARCH.lists.push(function () { return draw(curTag); });
      // On a list page with a right rail the search box heads the rail (user decision, 2026-12-10).
      if (SEARCH.box && tagRowEl.closest(".rail-browse")) {
        tagRowEl.insertBefore(SEARCH.box, tagRowEl.firstChild);
        var hero = document.querySelector(".page-hero.has-search");
        if (hero) hero.classList.remove("has-search");
      }
    }

    if (tagRowEl) {
      tagRowEl.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-tag]");
        if (!btn) return;
        var bs = tagRowEl.querySelectorAll(".facet");
        for (var i = 0; i < bs.length; i++) bs[i].classList.remove("active");
        btn.classList.add("active");
        if (opts.railGroups) {
          var gs = tagRowEl.querySelectorAll(".rail-group");
          var mine = btn.closest(".rail-group");
          for (var g = 0; g < gs.length; g++) gs[g].classList.toggle("open", gs[g] === mine);
        }
        /* 누른 칩이 줄 밖으로 반쯤 걸쳐 있으면 안으로 끌어 온다. 어느 것을 눌렀는지 안 보이면
           방금 한 일이 지워진다. */
        if (btn.scrollIntoView) btn.scrollIntoView({ inline: "nearest", block: "nearest" });
        draw(btn.getAttribute("data-tag"));
      });
    }

    draw(initial);
    if (tagRowEl && SEARCH.q) applySearch();

    /* Redraw after preFilter changed: the tag counts follow the narrowed items, then the list. */
    return {
      redraw: function () {
        if (tagRowEl) {
          var bs = tagRowEl.querySelectorAll(".facet");
          for (var i = 0; i < bs.length; i++) {
            var n = bs[i].querySelector(".n");
            var c = countOf(bs[i].getAttribute("data-tag"));
            if (n) n.textContent = "+" + c;
            // A tag with no row under the chosen kind cannot be picked, so it never opens an empty list.
            bs[i].disabled = c === 0 && !bs[i].classList.contains("active");
          }
        }
        if (SEARCH.q) applySearch(); else draw(curTag);
      }
    };
  }

  window.renderSection = render;

  /* Convenience wrappers (Home uses #Recent, index pages use #All). */
  window.renderHomeSection = function (key, cardsEl, limit, tag) {
    render(key, cardsEl, { card: "mini", limit: limit || 5, allLabel: "Recent", tag: tag, featured: true });
  };
  window.renderGrid = function (key, gridEl, tagRowEl) {
    render(key, gridEl, { card: "article", limit: 0, tagRow: tagRowEl, allLabel: "All" });
  };

  /* 기사 왼쪽 레일.
     오른쪽은 이 글 안을 오가는 목차이고 왼쪽은 **이 글 밖으로** 나가는 길이다 —
     같은 주제의 다른 글과 같은 프로젝트의 다른 글. 글 끝에 붙이면 끝까지 읽은 사람만 보지만,
     레일에 두면 읽는 도중에도 "이 얘기 딴 데서 더 봤나"에 답할 수 있다.

     slug는 언어 접미사를 뗀 이름이다(`slow-screens-1-volume-list`). 한국어판에서 눌러도
     lang.js가 저장된 언어 선호를 보고 손으로 쓴 판으로 데려간다. */
  window.renderArticleAside = function (el, key, slug) {
    if (!el || !DATA[key]) return;
    var items = DATA[key].items;
    var me = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].url && items[i].url.split("/").pop() === slug + ".html") { me = items[i]; break; }
    }
    /* ⚠️ 용어 노트의 **하위 쪽은 목록 데이터에 없다.** 카드로 뜨는 것은 용어 9개뿐이고
       02.. 쪽은 나무에만 있다. 여기서 돌아가 버리면 하위 쪽의 레일이 통째로 비어 버린다.
       나무는 `me` 가 없어도 그릴 수 있으므로, 노트는 그냥 지나간다. */
    if (!me && key !== "notes") return;   // 데이터에 없는 글이면 레일을 그리지 않는다.

    /* 레일 제목은 **읽는 사람의 언어**를 따른다. 페이지 언어를 따르게 두면, 한국어 독자가
       한국어판이 없는 영문 글을 볼 때 메뉴는 한국어인데 이 레일만 영어로 남는다. */
    var lang = LANG || (document.documentElement.lang || "en").slice(0, 2);
    var L = ({
      ko: { tags: "태그", more: "관련 글" },
      ja: { tags: "タグ", more: "関連記事" }
    })[lang] || { tags: "Tags", more: "Related" };

    var html = "";

    /* 노트 쪽에는 **노트 나무**를 맨 위에 둔다. <details> 라 JavaScript 없이도 펴고 접힌다.
       한 항목이 여러 쪽이다 — 01 개요, 02.. 주제별 쪽. 나무의 항목은 앵커가 아니라 **주소**다.
       ⚠️ 라벨을 「용어」라고 불렀었다. 노트에는 원리·자격증·컨퍼런스도 들어오므로 그 이름이
       칸을 좁게 만들었다(사용자 지시, 2026-09-12). */
    if (key === "notes" && NOTES_NAV) {
      var treeLabel = ({ ko: "노트", ja: "ノート" })[lang] || "Notes";
      var slugs = [];
      for (var k in NOTES_NAV) if (NOTES_NAV.hasOwnProperty(k)) slugs.push(k);
      slugs.sort(function (a, b) {
        var ta = (NOTES_NAV[a][lang] || NOTES_NAV[a].en).t;
        var tb = (NOTES_NAV[b][lang] || NOTES_NAV[b].en).t;
        return ta.localeCompare(tb);
      });
      var rows = slugs.map(function (sl) {
        var e = NOTES_NAV[sl][lang] || NOTES_NAV[sl].en;
        /* 이 용어의 어느 쪽에 있어도 그 용어는 펴 둔다. */
        var here = slug === sl || (slug || "").indexOf(sl + "-") === 0;
        /* 셋째 칸이 1이면 그 항목은 **쪽**이고 0이면 이 쪽 안의 **절**이다.
           용어를 한 번에 다 쪼갤 수 없으므로 두 모양이 섞여 있어도 맞게 그린다. */
        var pages = e.s.map(function (x, i) {
          var isPage = x[2] === 1;
          var href = isPage
            ? BASE + langPage("notes/" + x[0], lang)
            : BASE + langPage("notes/" + sl, lang) + "#" + x[0];
          var cur = isPage && slug === x[0];
          var no = ("0" + (i + 1)).slice(-2);
          return '<li><a href="' + esc(href) + '"' + (cur ? ' aria-current="page" class="is-here"' : "") +
                 '><span class="sec-no">' + no + "</span>" + esc(x[1]) + "</a></li>";
        }).join("");
        if (!pages) {
          return '<li class="term-leaf"><a href="' + esc(BASE + langPage("notes/" + sl, lang)) +
                 '">' + esc(e.t) + "</a></li>";
        }
        return '<li><details class="term"' + (here ? " open" : "") + ">" +
               "<summary>" + esc(e.t) + "</summary><ul>" + pages + "</ul></details></li>";
      }).join("");
      html += '<div class="aside-group aside-terms"><p class="aside-label">' + esc(treeLabel) +
              "</p><ul>" + rows + "</ul></div>";
    }

    var tags = (me && me.tags) || [];
    /* The source tag above the title becomes a #Company Work link like the other tags, so it filters the list too (user request, 2026-12-09).
       The page keeps its plain label for readers without JavaScript. */
    if (key === "writing" && me && me.sourceLabel) {
      var srcTag = document.querySelector(".hero-top .source-tag");
      if (srcTag) {
        var link = document.createElement("a");
        link.className = "project-tag notranslate";
        link.href = BASE + "writing/index.html?tag=" + encodeURIComponent(me.sourceLabel);
        link.textContent = "#" + me.sourceLabel;
        srcTag.parentNode.replaceChild(link, srcTag);
      }
    }
    /* 용어 노트에는 태그도 관련 글도 안 붙인다 — 나무 하나로 끝낸다(사용자 지시, 2026-09-12). */
    if (key === "notes") {
      if (html) el.innerHTML = html;
      return;
    }
    if (tags.length) {
      html += '<div class="aside-group"><p class="aside-label notranslate">' + esc(L.tags) + '</p><ul>' +
        tags.map(function (t) {
          return '<li><a class="notranslate" href="' + BASE + esc(key) + "/index.html?tag=" +
            encodeURIComponent(t) + '">#' + esc(t) + "</a></li>";
        }).join("") + "</ul></div>";
    }

    /* 관련 글은 **주제**로 고른다(사용자 지시, 2026-09-12).
       예전에는 `source` 가 같은 글 넷을 그냥 잘라 왔다. 「회사 업무」가 같다는 것은 주제가
       아니라 출처라, Volume 목록 글 옆에 프라이버시 보장선 글이 붙었다. 태그가 겹치는 수로
       줄을 세우고 겹치는 것이 없을 때만 같은 출처로 내려간다. */
    /* 겹치는 태그를 그냥 세면 **흔한 태그가 이긴다.** `#Method` 는 거의 모든 글에 붙어 있어서
       그것 하나만 겹치는 글 넷이 올라왔다. 태그마다 **드문 정도**로 무게를 준다. */
    var df = {};
    items.forEach(function (it) {
      (it.tags || []).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
    });
    /* 연작은 서로가 가장 관련 있는 글이다. 파일 이름의 첫 낱말이 같으면 같은 연작으로 본다.
       ⚠️ 다만 `a-pooler-…` 와 `a-stopped-…` 처럼 흔한 낱말은 연작이 아니다. 그래서
       **세 편 이상이 공유하는 첫 낱말만** 연작으로 인정한다 — 목록이 늘어도 손댈 것이 없다. */
    function head(u) { return ((u || "").split("/").pop().split("-")[0] || ""); }
    var headCount = {};
    items.forEach(function (it) { var h = head(it.url); if (h) headCount[h] = (headCount[h] || 0) + 1; });
    function series(u) {
      var h = head(u);
      return h && headCount[h] >= 3 ? h : null;
    }
    var mySeries = series(me.url);

    function overlap(it) {
      var a = it.tags || [], n = 0;
      // The source tag is skipped here because the same source already breaks ties below.
      for (var i = 0; i < a.length; i++) if (a[i] !== it.sourceLabel && tags.indexOf(a[i]) >= 0) n += 1 / df[a[i]];
      if (mySeries && series(it.url) === mySeries) n += 1;
      return n;
    }
    /* 읽는 사람의 언어로 된 제목이 있는 글을 먼저 올린다. 영문 전용 네 편이 한국어 레일에
       영어 제목으로 서면, 「제목만으로 무슨 말인지 모르겠다」가 그대로 남는다. 빼지는 않는다 —
       관련 있는 글인 것은 사실이고 뒤로 밀 뿐이다. */
    function sameLang(it) {
      return lang === "en" || it["title_" + lang] ? 1 : 0;
    }
    var pool = items.filter(function (it) { return it !== me && it.url; });
    pool.sort(function (x, y) {
      var l = sameLang(y) - sameLang(x);
      if (l) return l;
      var d = overlap(y) - overlap(x);
      if (Math.abs(d) > 1e-9) return d;
      var sx = x.source === me.source ? 1 : 0, sy = y.source === me.source ? 1 : 0;
      if (sy - sx) return sy - sx;
      return (y.date || "") < (x.date || "") ? -1 : 1;   // 최신 먼저
    });
    var siblings = pool.slice(0, 4);

    /* 관련 글은 제목만 보인다(사용자 지시, 2026-12-07).
       제목 밑 요약 한 줄은 뺐다. */
    if (siblings.length) {
      html += '<div class="aside-group aside-more"><p class="aside-label">' + esc(L.more) +
        '</p><ul>' + siblings.map(function (it) {
          return '<li><a class="notranslate" href="' + BASE + esc(it.url) + '">' +
            '<span class="aside-more-title">' + esc(f(it, "title")) + "</span>" +
            "</a></li>";
        }).join("") + "</ul></div>";
    }

    if (!html) return;
    el.innerHTML = html;
  };

  /* Sets a "+N" count element's text from a section's item count. */
  window.setCount = function (el, key) {
    if (el && DATA[key]) el.textContent = DATA[key].items.length;
  };
})();
