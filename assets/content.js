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
  function dateLabel(it, monthOnly) {
    var parts = String(it.date || "").split("-");
    var y = +parts[0], m = +parts[1], d = parts.length > 2 && !monthOnly ? +parts[2] : 0;
    if (monthOnly && y && m && LANG !== "ko" && LANG !== "ja") return MONTH_EN[m - 1] + " " + y;
    if (!y || !m) return it.dateLabel || "";
    if (LANG === "ko") return d ? y + "년 " + m + "월 " + d + "일" : y + "년 " + m + "월";
    if (LANG === "ja") return d ? y + "年" + m + "月" + d + "日" : y + "年" + m + "月";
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
      /* Milestones only: a job, a project, an open source first (user request, 2026-11-26).
         Each merged pull request has its own post under Writing instead. */
      items: [
        { date: "2026-11-30", dateLabel: "Nov 30, 2026",
          links: [["kubernetes-sigs", "https://github.com/kubernetes/org/issues/6848"], ["kubernetes", "https://github.com/kubernetes/org/issues/6852"]],
          text: "Joined the Kubernetes GitHub organizations: kubernetes-sigs on Nov 27 and kubernetes on Nov 30.",
          text_ko: "Kubernetes GitHub 조직의 멤버가 되었습니다. kubernetes-sigs는 11월 27일, kubernetes는 11월 30일입니다.",
          text_ja: "Kubernetes の GitHub Organization のメンバーになりました。kubernetes-sigs は 11 月 27 日、kubernetes は 11 月 30 日です。" },
        { date: "2026-11-19", dateLabel: "Nov 19, 2026",
          links: [["kubernetes-sigs/kwok#1816", "https://github.com/kubernetes-sigs/kwok/pull/1816"]],
          text: "First pull request merged in a Kubernetes SIG project: kubernetes-sigs/kwok#1816.",
          text_ko: "Kubernetes SIG 프로젝트에서 첫 PR이 병합되었습니다. kubernetes-sigs/kwok#1816입니다.",
          text_ja: "Kubernetes SIG のプロジェクトで最初の PR がマージされました。kubernetes-sigs/kwok#1816 です。" },
        { date: "2026-11-17", dateLabel: "Nov 17, 2026",
          links: [["#915", "https://github.com/llm-d/llm-d-inference-sim/pull/915"], ["#920", "https://github.com/llm-d/llm-d-inference-sim/pull/920"]],
          text: "First upstream pull requests merged: llm-d/llm-d-inference-sim #915 and #920.",
          text_ko: "첫 업스트림 PR이 병합되었습니다. llm-d/llm-d-inference-sim #915, #920입니다.",
          text_ja: "最初のアップストリーム PR がマージされました。llm-d/llm-d-inference-sim の #915 と #920 です。" },
        { date: "2026-11-14", dateLabel: "Nov 14, 2026",
          links: [["llm-d", "https://github.com/llm-d"]],
          text: "Started contributing to AI infrastructure open source, beginning with llm-d.",
          text_ko: "AI 인프라 오픈 소스에 기여하기 시작했습니다. 첫 프로젝트는 llm-d입니다.",
          text_ja: "AI インフラのオープンソースへの貢献を始めました。最初のプロジェクトは llm-d です。" },
        { date: "2026-02-06", dateLabel: "Feb 6, 2026",
          links: [["GPUaaS", "projects/gpuaas-control-plane.html"]],
          text: "Started building a Kubernetes-native GPUaaS platform control plane.",
          text_ko: "Kubernetes 기반 GPUaaS 플랫폼 Control Plane을 만들기 시작했습니다.",
          text_ja: "Kubernetes ネイティブな GPUaaS プラットフォームのコントロールプレーンを作り始めました。" },
        { date: "2024-05", dateLabel: "May 2024",
          text: "Joined a cloud company as an IaaS backend engineer, working on compute, storage, identity and monitoring for its OpenStack-based cloud.",
          text_ko: "클라우드 회사에 IaaS 백엔드 엔지니어로 입사했습니다. OpenStack 기반 클라우드의 컴퓨트, 스토리지, 인증, 모니터링을 맡고 있습니다.",
          text_ja: "クラウド企業に IaaS バックエンドエンジニアとして入社しました。OpenStack ベースのクラウドのコンピュート、ストレージ、認証、監視を担当しています。" }
      ]
    },

    /* Merged pull requests the author opened in projects maintained by others (user decision, 2026-12-08).
       Each line was read from GitHub with `gh pr view`: author lkhun9311, state MERGED, title as merged.
       `rank` marks the featured three shown on the home page, in that order.
       `post` links a case study under Writing when one exists. */
    /* Tests and reproductions run on pull requests opened by others (user decision, 2026-12-08).
       The row links my own comment; the pull request, its change and its numbers stay its author's.
       A Feedback list joins here once a comment with concrete code evidence exists. */
    osstesting: {
      items: [
        {"repo": "vllm-project/vllm", "number": 69887, "date": "2026-12-08", "github": "https://github.com/vllm-project/vllm/pull/69887", "author": "YaoleWu", "reporter": "tanpinsiang", "evidence": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7504240945", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7504240945"}, {"k": "report", "url": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7485144857"}, {"label": "PR #61625", "url": "https://github.com/vllm-project/vllm/pull/61625"}], "title": "Reproduced an output mismatch when a one-token prompt joins a running speculative decode", "title_ko": "한 토큰 프롬프트가 진행 중인 Speculative Decoding에 합류할 때의 출력 불일치 재현", "title_ja": "1 トークンのプロンプトが実行中の Speculative Decoding に合流したときの出力不一致を再現", "desc": "Ran a model-level test on an A10G with Qwen3.5-0.8B (GDN) and ngram_gpu (K=3), comparing each one-token prompt run alone with the same prompt joining a running decode. The top-2 check failed on main (04493a5) and passed in 3 of 3 runs with a local num_computed_tokens > 0 guard. The top-5 check also passed on main. The PR branch itself was not run.", "desc_ko": "A10G에서 Qwen3.5-0.8B(GDN)와 ngram_gpu(K=3)로, 한 토큰 프롬프트를 혼자 돌린 출력과 진행 중인 Decoding에 합류시킨 출력을 비교하는 테스트를 돌렸습니다. main(04493a5)에서는 top-2 검사가 실패했습니다. 로컬에서 num_computed_tokens > 0 조건을 넣자 3회 모두 통과했습니다. top-5 검사로는 main도 통과했습니다. PR 브랜치 자체는 돌리지 않았습니다.", "desc_ja": "A10G 上で Qwen3.5-0.8B(GDN)と ngram_gpu(K=3)を使い、1 トークンのプロンプトを単独で実行した出力と、実行中のデコードに合流させた出力を比べるテストを実行しました。main(04493a5)では top-2 の検査が失敗し、ローカルで num_computed_tokens > 0 の条件を加えると 3 回とも通りました。top-5 の検査では main も通りました。PR ブランチ自体は実行していません。"},
        {"repo": "vllm-project/vllm", "number": 65159, "date": "2026-12-05", "github": "https://github.com/vllm-project/vllm/pull/65159", "author": "Aravind0403", "evidence": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7432493839", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7432493839"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7453340689"}], "title": "Fuzzed the KV load-failure paths before and after the stale-output drain", "title_ko": "KV Load 실패 경로를 Fuzzing해 Stale Output Drain 수정 전후를 비교함", "title_ja": "KV Load 失敗の経路を Fuzzing し、Stale Output Drain の修正前後を比較", "desc": "Ran a seeded fuzzer over the scheduler's KV load-failure paths, with a real AsyncScheduler and a simulated connector and runner. At main d4d5313, async recompute stalled in 65/200 seeds. With this PR (af6d841) applied, 200/200 drained. At the PR head f7427ed, one seed still hung (chunked profile, seed 128), matching a shared-prefix case planned for a follow-up. Adding the pending_tokens line from that follow-up's candidate brought the hangs to 0 across 3 profiles × 200 seeds. The PR is still open.", "desc_ko": "실제 AsyncScheduler와 Simulation한 Connector, Runner로 Scheduler의 KV Load 실패 경로에 Seed 기반 Fuzzer를 돌렸습니다. main d4d5313에서는 Async recompute가 200개 Seed 중 65개에서 멈췄습니다. 이 PR(af6d841)을 적용하면 200/200이 모두 비워졌습니다. PR head f7427ed에서는 Seed 하나가 여전히 멈췄습니다(chunked Profile, Seed 128). 이 경우는 후속 PR로 계획된 Shared Prefix 케이스와 모양이 같았습니다. 그 후보 수정의 pending_tokens 한 줄을 더하자 3 Profile × 200 Seed에서 멈춤이 0건이 됐습니다. PR은 아직 열려 있습니다.", "desc_ja": "実際の AsyncScheduler と、Simulation した Connector と Runner を使い、Scheduler の KV Load 失敗経路に Seed ベースの Fuzzer を実行しました。main d4d5313 では Async recompute が 200 Seed のうち 65 で停止しました。この PR(af6d841)を適用すると 200/200 がすべて排出されました。PR head f7427ed では 1 つの Seed がまだ止まり(chunked Profile、Seed 128)、後続 PR で予定されている Shared Prefix のケースと同じ形でした。その候補修正の pending_tokens の 1 行を加えると、3 Profile × 200 Seed で停止は 0 件になりました。PR はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 51984, "date": "2026-12-04", "github": "https://github.com/sgl-project/sglang/pull/51984", "author": "adiggo", "evidence": "https://github.com/sgl-project/sglang/pull/51984#issuecomment-7417489262", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/pull/51984#issuecomment-7417489262"}], "title": "Re-measured Mamba2 kernel precompilation on an A10G at the author's request", "title_ko": "작성자 요청으로 A10G에서 Mamba2 Kernel 사전 컴파일 효과 재측정", "title_ja": "作成者の依頼で A10G 上の Mamba2 カーネル事前コンパイルの効果を再測定", "desc": "Nemotron-H-4B with chunked prefill 2048 at ab20b5de, main (4e0fd052) against the PR, with the Rust TreeCore in both arms. Mamba2 compiles after ready went from 48 to 0, first-burst TTFT p99 from 76.3 s to 42.1 s, and launch to ready from 155.0 s to 172.3 s. c16 ITL stayed at 23.4 ms. The unified-memory layout was not measured.", "desc_ko": "ab20b5de 기준으로 Nemotron-H-4B(chunked prefill 2048)에서 main(4e0fd052)과 PR을 비교했습니다. 두 쪽 모두 Rust TreeCore를 썼습니다. 준비 뒤 Mamba2 컴파일은 48건에서 0건으로, 첫 요청 묶음의 TTFT p99는 76.3초에서 42.1초로 줄었습니다. 시작부터 준비까지는 155.0초에서 172.3초로 늘었습니다. c16 ITL은 23.4ms로 같았습니다. Unified Memory 배치는 측정하지 않았습니다.", "desc_ja": "ab20b5de の時点で Nemotron-H-4B(chunked prefill 2048)を使い、main(4e0fd052)と PR を比べました。どちらも Rust TreeCore を使っています。準備完了後の Mamba2 コンパイルは 48 件から 0 件に、最初のリクエスト群の TTFT p99 は 76.3 秒から 42.1 秒に減りました。起動から準備完了までは 155.0 秒から 172.3 秒に増えました。c16 ITL は 23.4ms で変わりませんでした。Unified Memory の配置は測っていません。"},
        {"repo": "ai-dynamo/dynamo", "number": 19131, "date": "2026-12-02", "github": "https://github.com/ai-dynamo/dynamo/pull/19131", "author": "Yuzu23", "evidence": "https://github.com/ai-dynamo/dynamo/pull/19131#pullrequestreview-6152034111", "links": [{"k": "review", "url": "https://github.com/ai-dynamo/dynamo/pull/19131#pullrequestreview-6152034111"}], "title": "Reviewed the LWS rank expansion fix and confirmed the tests fail without it", "title_ko": "LWS Rank 확장 수정을 Review하고 수정 없이는 테스트가 실패함을 확인함", "title_ja": "LWS Rank 展開の修正をレビューし、修正がないとテストが失敗することを確認", "desc": "Reverting backend_vllm.go:900 made the four LWS cases fail with LWS_WORKER_INDEX: not found. With the fix all five passed, and go test ./internal/dynamo/... and go vet passed locally. Checked the other GetNodeRank() callers and found this was the only nested case. Grove's $((GROVE_PCLQ_POD_INDEX + 1)) does not match k8sVarPattern and stays unchanged. The PR is still open.", "desc_ko": "backend_vllm.go:900을 되돌리면 LWS 케이스 네 개가 LWS_WORKER_INDEX: not found로 실패했습니다. 수정을 넣으면 다섯 개가 모두 통과했습니다. 로컬에서 go test ./internal/dynamo/...와 go vet도 통과했습니다. 다른 GetNodeRank() 호출부를 살펴 중첩된 경우는 이곳뿐임을 확인했습니다. Grove의 $((GROVE_PCLQ_POD_INDEX + 1))은 k8sVarPattern에 맞지 않아 바뀌지 않습니다. PR은 아직 열려 있습니다.", "desc_ja": "backend_vllm.go:900 を戻すと、LWS の 4 ケースが LWS_WORKER_INDEX: not found で失敗しました。修正ありでは 5 件すべてが通り、ローカルで go test ./internal/dynamo/... と go vet も通りました。他の GetNodeRank() の呼び出し元を確認し、入れ子になるのはここだけであることを確かめました。Grove の $((GROVE_PCLQ_POD_INDEX + 1)) は k8sVarPattern に一致せず、変わりません。PR はまだ開いています。"},
        {"repo": "llm-d/llm-d-router", "number": 4525, "date": "2026-11-25", "github": "https://github.com/llm-d/llm-d-router/pull/4525", "author": "dundysm", "evidence": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6050177928", "links": [{"k": "review", "url": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6050177928"}, {"k": "approve", "url": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6151889563"}], "title": "Checked a prefix-cache fix against my A10G measurements and found a block-size gap", "title_ko": "Prefix Cache 수정을 A10G 실측값과 대조해 Block 크기가 다를 때의 차이를 찾음", "title_ja": "Prefix Cache の修正を A10G の実測値と照らし、Block サイズが違うときのずれを見つけた", "desc": "With router and engine block size 64, the capped match gave 448 and 512 tokens, the same as vLLM served in my #4373 measurements (vLLM v0.34.0, A10G). With the router default of 16 the prediction was 496 against 448 served, so I asked the README and release note to limit the claim to equal block sizes, and asked for per-prompt and multimodal tests. After both changes I ran the package tests on ec6fe436 and approved. The PR was merged.", "desc_ko": "Router와 Engine의 Block 크기가 모두 64일 때 수정된 매칭은 448, 512 Token으로, #4373에서 제가 측정한 vLLM 서빙 값(vLLM v0.34.0, A10G)과 같았습니다. Router 기본값 16에서는 예측이 496, 실제 서빙은 448이었습니다. 그래서 README와 릴리스 노트의 범위를 Block 크기가 같을 때로 좁혀 달라고 요청했습니다. 프롬프트별 상한과 멀티모달 테스트도 더해 달라고 했습니다. 두 가지가 반영된 뒤 ec6fe436에서 패키지 테스트를 돌려 보고 승인했습니다. PR은 병합됐습니다.", "desc_ja": "Router と Engine の Block サイズがどちらも 64 のとき、修正後のマッチは 448 と 512 Token で、#4373 で私が測った vLLM の提供値(vLLM v0.34.0、A10G)と同じでした。Router の既定値 16 では予測が 496、実際は 448 でした。そこで README とリリースノートを Block サイズが同じ場合に絞ること、プロンプトごとの上限とマルチモーダルのテストを足すことを頼みました。両方が入った後に ec6fe436 でパッケージのテストを実行し、承認しました。PR はマージされました。"},
        {"repo": "vllm-project/vllm", "number": 69095, "date": "2026-11-22", "coauthored": true, "github": "https://github.com/vllm-project/vllm/pull/69095", "author": "ZYZ666-RGB", "evidence": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7072935553", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7072935553"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7120656858"}, {"label": "b44db52a", "url": "https://github.com/vllm-project/vllm/pull/69095/commits/b44db52a2eae816f7a038d263de6c09dc511b655"}, {"label": "c4b4fc6a", "url": "https://github.com/vllm-project/vllm/pull/69095/commits/c4b4fc6a1602c4ba029a9e0f4e8bb73b766746cf"}], "title": "Found three HF3FS load-failure cases with tests; the author took my fix and test commits", "title_ko": "HF3FS 로드 실패 처리의 결함 세 가지를 테스트로 찾음: 수정과 테스트 Commit이 PR에 반영됨", "title_ja": "HF3FS のロード失敗処理の不具合 3 件をテストで見つけ、修正とテストの Commit が PR に取り込まれた", "desc": "Ran my tests from #69058 against the PR head (bb14b997); three failed: an assertion when a request finishes during its load, a wrong save boundary when only a later batch fails, and a reused block id marking another request as failed. I shared a fix branch, and the author added my two commits (b44db52a, c4b4fc6a) to the PR. On the next head (86ecdd70) the three cases passed on CPU (7 passed, 1 skipped). Not run on a GPU. The PR is still open.", "desc_ko": "#69058용으로 쓴 테스트를 PR head(bb14b997)에 돌리자 세 가지가 실패했습니다. 로드 중에 요청이 끝나면 assertion이 났습니다. 뒤쪽 배치만 실패하면 저장 경계가 틀렸습니다. 재사용된 Block ID가 다른 요청을 실패로 표시했습니다. 수정 브랜치를 공유하자 작성자가 제 Commit 두 개(b44db52a, c4b4fc6a)를 PR에 넣었습니다. 다음 head(86ecdd70)에서 세 경우가 CPU에서 통과했습니다(7 passed, 1 skipped). GPU에서는 돌리지 않았습니다. PR은 아직 열려 있습니다.", "desc_ja": "#69058 用に書いたテストを PR の head(bb14b997)で実行し、3 件が失敗しました。ロード中にリクエストが終わると assertion が起き、後ろのバッチだけが失敗すると保存の境界がずれ、再利用された Block ID が別のリクエストを失敗扱いにしていました。修正ブランチを共有し、作成者が私の Commit 2 件(b44db52a、c4b4fc6a)を PR に取り込みました。次の head(86ecdd70)では 3 件とも CPU で通りました(7 passed、1 skipped)。GPU では実行していません。PR はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 52056, "date": "2026-11-21", "github": "https://github.com/sgl-project/sglang/pull/52056", "author": "QNan0513", "evidence": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7062499214", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7062499214"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7072806729"}, {"label": "a20bc9df", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/a20bc9df735c01ee268e15559c5829f3f2e2cf1f"}, {"label": "060c4bc6", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/060c4bc64fdb169a1b95219ef1e95235f7b66417"}, {"label": "d4896bb7", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/d4896bb7eeab60c71b8374c833a52c9a248bc20f"}, {"label": "4b8d4f09", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/4b8d4f09b45f4608f00054be114f366e9112467d"}, {"label": "d7ed4c6c", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/d7ed4c6c0066e6350377eac769b3231112326ec4"}], "coauthored": true, "title": "Checked the bootstrap room binding on CPU and contributed five fix and test commits", "title_ko": "Bootstrap Room 바인딩을 CPU에서 검증하고 수정 및 테스트 Commit 5개를 기여함", "title_ja": "Bootstrap Room のバインディングを CPU で検証し、修正とテストのコミット 5 件を提供", "desc": "The CPU checks found four issues: inputs missing from the transfer fingerprint (input_embeds, positional overrides, the LoRA adapter), a duplicate prefill sender under prefill_complete failing the owner's room, shared room state cleared while another sender still holds the claim, and multimodal fingerprint mismatches. Reproduced the owner's poll() changing from Bootstrapping to Failed with the test helpers. Five commits authored by lkhun9311 are in the PR: the fingerprint inputs, the LoRA adapter in the rebootstrap payload, a truncated-rebootstrap test and failing only the duplicate sender. On the new head dd674cb0 the disaggregation unit tests gave 620 passed, with the same 14 environment-only failures as before. GPU end-to-end validation of these additions was not run. The PR is still open.", "desc_ko": "CPU 검사에서 찾은 문제는 네 가지입니다. Transfer Fingerprint에서 빠진 입력(input_embeds, positional override, LoRA Adapter), prefill_complete에서 중복 Prefill 송신자가 원래 Room을 실패시키는 문제, 다른 송신자가 아직 Claim을 쥔 상태에서 공유 Room 상태가 지워지는 문제, Multimodal Fingerprint 불일치입니다. 테스트 Helper로 원래 요청의 poll()이 Bootstrapping에서 Failed로 바뀌는 것을 재현했습니다. Fingerprint 입력, Rebootstrap Payload의 LoRA Adapter, 잘린 Rebootstrap 테스트, 중복 송신자만 실패시키는 수정을 담은 lkhun9311의 Commit 5개가 PR에 들어갔습니다. 새 head dd674cb0에서 Disaggregation 단위 테스트는 620개가 통과했습니다(실패 14건은 이전과 같은 환경 문제). 이 추가분의 GPU End-to-End 검증은 돌리지 않았습니다. PR은 아직 열려 있습니다.", "desc_ja": "CPU での検査で 4 つの問題を見つけました。Transfer Fingerprint に含まれない入力(input_embeds、positional override、LoRA Adapter)、prefill_complete で重複した Prefill 送信者が元の Room を失敗させる問題、別の送信者が Claim を持ったまま共有 Room の状態が消える問題、Multimodal Fingerprint の不一致です。テスト Helper で、元のリクエストの poll() が Bootstrapping から Failed に変わることを再現しました。lkhun9311 が作成したコミット 5 件が PR に入っています。内容は Fingerprint の入力、Rebootstrap Payload の LoRA Adapter、切り詰めた Rebootstrap のテスト、重複送信者だけを失敗させる修正です。新しい head dd674cb0 では Disaggregation の単体テストが 620 件通り、失敗 14 件は以前と同じ環境由来のものでした。追加分の GPU End-to-End 検証は実行していません。PR はまだ開いています。"},
        {"repo": "huggingface/lerobot", "number": 4293, "date": "2026-11-20", "github": "https://github.com/huggingface/lerobot/pull/4293", "author": "krmayn", "evidence": "https://github.com/huggingface/lerobot/pull/4293#pullrequestreview-5988184426", "links": [{"k": "review", "url": "https://github.com/huggingface/lerobot/pull/4293#pullrequestreview-5988184426"}], "title": "Reproduced a camera timeout during compile warmup without hardware and found an unbounded retry", "title_ko": "하드웨어 없이 컴파일 워밍업 중 카메라 Timeout을 재현해 상한 없는 재시도를 찾음", "title_ja": "ハードウェアなしでコンパイルのウォームアップ中のカメラ Timeout を再現し、上限のない再試行を見つけた", "desc": "Simulated the stall with a real OpenCVCamera read thread and a fake engine that starves it. On main a 1.5 s stall timed out every time (3/3); the PR finished warmup (3/3) and still raised on a 0.8 s hang after warmup. I also found that a camera that stops for good is retried forever (240 attempts over 8 s), and that the window right after ready flips crashed 5/5 in my simulation. The simulation is idealised on timing. The PR is still open.", "desc_ko": "실제 OpenCVCamera 읽기 스레드와, 그 스레드를 굶기는 가짜 엔진으로 멈춤을 모의했습니다. main에서는 1.5초 멈춤이 매번 Timeout으로 끝났습니다(3/3). PR에서는 워밍업이 끝났습니다(3/3). 워밍업 뒤 0.8초 멈춤에서는 여전히 예외가 났습니다. 카메라가 완전히 멈추면 끝없이 재시도한다는 것(8초 동안 240회)과, ready가 바뀐 직후 구간이 제 모의에서 5/5 실패한다는 것도 찾았습니다. 모의는 타이밍이 이상화돼 있습니다. PR은 아직 열려 있습니다.", "desc_ja": "実際の OpenCVCamera の読み取りスレッドと、そのスレッドを止める偽のエンジンで停止を模擬しました。main では 1.5 秒の停止が毎回 Timeout になり(3/3)、PR ではウォームアップを終え(3/3)、ウォームアップ後の 0.8 秒の停止では引き続き例外を出しました。カメラが完全に止まると無限に再試行すること(8 秒で 240 回)と、ready が切り替わった直後の区間が私の模擬で 5/5 失敗することも見つけました。模擬はタイミングが理想化されています。PR はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 68757, "date": "2026-11-19", "github": "https://github.com/vllm-project/vllm/pull/68757", "author": "chessing234", "evidence": "https://github.com/vllm-project/vllm/pull/68757#issuecomment-7025189887", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/68757#issuecomment-7025189887"}], "title": "Ran the #68414 reproducer against the chunk numbering change on an A10G", "title_ko": "A10G에서 #68414 재현 코드로 Chunk 번호 수정을 Kernel 수준에서 확인함", "title_ja": "A10G で #68414 の再現コードを使い Chunk 番号の修正をカーネル単位で確認", "desc": "On an A10G with the CI post-merge image for 8700cc9ba0, ran the reproducer from #68414: chunk_gated_delta_rule with cu_seqlens = [0, 5, 5, 75], compared with the same call without the empty sequence. Without the fix it gave unwritten 70, o_err 1234.1 and state_err nan. With the same numbering change it gave unwritten 0, o_err 0.0 and state_err 0.0. Had prepared the same fix for #68414 and left it to this PR. The PR is still open.", "desc_ko": "A10G에서 8700cc9ba0의 CI post-merge Image로 #68414의 재현 코드를 돌렸습니다. cu_seqlens = [0, 5, 5, 75]로 chunk_gated_delta_rule을 호출해 빈 Sequence가 없는 같은 호출과 비교했습니다. 수정 전에는 unwritten 70, o_err 1234.1, state_err nan이 나왔습니다. 같은 번호 변경을 넣으면 unwritten 0, o_err 0.0, state_err 0.0이었습니다. #68414용으로 같은 수정을 준비해 두었지만 이 PR에 맡겼습니다. PR은 아직 열려 있습니다.", "desc_ja": "A10G 上で 8700cc9ba0 の CI post-merge イメージを使い、#68414 の再現コードを実行しました。cu_seqlens = [0, 5, 5, 75] で chunk_gated_delta_rule を呼び、空の Sequence を除いた同じ呼び出しと比べました。修正前は unwritten 70、o_err 1234.1、state_err nan でした。同じ番号付けの変更を入れると unwritten 0、o_err 0.0、state_err 0.0 になりました。#68414 向けに同じ修正を用意していましたが、この PR に任せました。PR はまだ開いています。"},
        {"repo": "vllm-project/aibrix", "number": 3509, "date": "2026-11-19", "github": "https://github.com/vllm-project/aibrix/pull/3509", "author": "AarnavNoble", "evidence": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7004694414", "links": [{"k": "comment", "url": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7004694414"}, {"k": "retest", "url": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7035421221"}], "title": "Replayed the metric-failure scale-down hold on kind for KPA and APA, twice", "title_ko": "kind에서 KPA와 APA의 Metric 장애 중 Scale-down 보류를 두 차례 검증함", "title_ja": "kind 上で KPA と APA の Metric 障害時の Scale-down 保留を 2 回検証", "desc": "Ran the #3439 replay on kind at main afdb4791 and at cb1a2f3f for KPA and APA, with 4 ready pods, cooldown 0s and maxReplicas 6. With the annotation, the scale-down was held at 4 in both strategies. Reported five issues, including the new warning crowding out other events: in the no-annotation KPA run, 54 events were emitted and 27 reached the API server. A re-run at 43c27b35 found that the gauges are not updated when every source fails. Each case was one run on a single kind node. The PR was merged.", "desc_ko": "kind에서 main afdb4791과 cb1a2f3f를 대상으로 #3439 Replay를 KPA와 APA로 돌렸습니다(Ready Pod 4개, cooldown 0s, maxReplicas 6). Annotation을 켜면 두 방식 모두 Scale-down이 4에서 보류됐습니다. 새 Warning이 다른 Event를 밀어내는 문제를 포함해 다섯 가지를 보고했습니다. Annotation 없는 KPA 실행에서는 Event 54건 중 27건만 API Server에 도달했습니다. 43c27b35 재실행에서는 모든 Source가 실패하면 Gauge가 갱신되지 않는 문제를 찾았습니다. 경우마다 단일 kind Node에서 한 번씩 돌린 결과입니다. PR은 병합됐습니다.", "desc_ja": "kind 上で main afdb4791 と cb1a2f3f を対象に、#3439 の Replay を KPA と APA で実行しました(Ready Pod 4 個、cooldown 0s、maxReplicas 6)。Annotation を有効にすると、どちらの方式でも Scale-down が 4 で保留されました。新しい Warning が他の Event を押し出す問題を含め、5 つの点を報告しました。Annotation なしの KPA 実行では Event 54 件のうち 27 件しか API Server に届きませんでした。43c27b35 での再実行では、すべての Source が失敗すると Gauge が更新されない問題を見つけました。各ケースは単一の kind Node で 1 回ずつ実行した結果です。PR はマージされました。"},
        {"repo": "kubernetes/kubernetes", "number": 142885, "date": "2026-11-19", "github": "https://github.com/kubernetes/kubernetes/pull/142885", "author": "ajaysundark", "evidence": "https://github.com/kubernetes/kubernetes/pull/142885#issuecomment-7009845573", "links": [{"k": "comment", "url": "https://github.com/kubernetes/kubernetes/pull/142885#issuecomment-7009845573"}], "title": "Tested swap limit decreases on a single-node cluster and found two failure outcomes", "title_ko": "단일 Node Cluster에서 Swap Limit 축소를 시험해 두 가지 실패 양상을 확인함", "title_ja": "単一 Node のクラスタで Swap Limit の縮小を試し、2 種類の失敗を確認", "desc": "Ran a single-node cluster from 5a0b7d1 (cgroup v2, LimitedSwap, containerd 2.2.1, kernel 7.0) with limits.memory 128Mi, limits.swap 512Mi and ~256Mi of cold memory in swap. Lowering limits.swap from 512Mi to 64Mi 10s after the workload settled stayed at PodResizeInProgress=True/Error, and memory.swap.current stayed at about 256Mi for 5 minutes in all 3 runs. The same decrease sent right after allocation completed in 5/5 runs, leaving memory.swap.max below memory.swap.current. Outside the kubelet, a cgroup at memory.max that touched those pages was OOM-killed (3/3). The usage value the check actually read was not captured. The PR was merged.", "desc_ko": "5a0b7d1로 단일 Node Cluster를 띄웠습니다(cgroup v2, LimitedSwap, containerd 2.2.1, kernel 7.0). limits.memory 128Mi, limits.swap 512Mi에 ~256Mi의 Cold Memory를 Swap에 둔 Container로 시험했습니다. Workload가 안정되고 10s 뒤 limits.swap을 512Mi에서 64Mi로 줄이면 PodResizeInProgress=True/Error에 머물렀습니다. 3회 모두 memory.swap.current는 5분 동안 약 256Mi 그대로였습니다. 할당 직후 같은 축소를 보내면 5/5회 완료됐습니다. 그 결과 memory.swap.max가 memory.swap.current보다 낮은 상태가 남았습니다. Kubelet 밖에서는 memory.max에 닿은 cgroup이 그 Page를 건드리자 OOM-kill됐습니다(3/3). Check가 실제로 읽은 사용량 값은 수집하지 못했습니다. PR은 병합됐습니다.", "desc_ja": "5a0b7d1 で単一 Node のクラスタを立てました(cgroup v2、LimitedSwap、containerd 2.2.1、kernel 7.0)。limits.memory 128Mi、limits.swap 512Mi で、~256Mi の Cold Memory を Swap に置いた Container で試しました。Workload が落ち着いて 10s 後に limits.swap を 512Mi から 64Mi に下げると PodResizeInProgress=True/Error のままで、3 回とも memory.swap.current は 5 分間約 256Mi のままでした。割り当て直後に同じ縮小を送ると 5/5 回完了し、memory.swap.max が memory.swap.current より低い状態が残りました。Kubelet の外では、memory.max に達した cgroup がそのページに触れると OOM-kill されました(3/3)。チェックが実際に読んだ使用量の値は取得していません。PR はマージされました。"},
        {"repo": "vllm-project/vllm", "number": 67811, "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/pull/67811", "author": "matrixarkai", "evidence": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967453629", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967453629"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967700360"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6968495394"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-7347763934"}], "title": "Benchmarked the adaptive prefill budget on an A10G and traced why it stalled", "title_ko": "A10G에서 Adaptive Prefill 예산을 Benchmark하고 멈춤 원인을 추적함", "title_ja": "A10G で Adaptive Prefill の予算を Benchmark し、停止の原因を追跡", "desc": "Ran the serve.py comparison on one A10G (24 GB) with Qwen2.5-3B-Instruct fp16 and the 7 PR files from 4053e4e4c2f8 overlaid. The fixed 512 threshold cut short TTFT p95 from 1,501 to 836 ms against 1024. The adaptive arm did not get through the warm-up invocation on either engine and produced no output before the 130 s timeout. A CPU scheduler simulation stalled for ~149 simulated seconds with async scheduling, against 12 s with sync. A second traced A10G run showed the 4 long prompts held at one token per step, with token_ms ≈ 2.2 and decode_ms 1.53, which corrected the simulation's numbers. The PR is still open.", "desc_ko": "4053e4e4c2f8의 PR 파일 7개를 덮어쓴 Image로 A10G(24 GB) 한 장에서 Qwen2.5-3B-Instruct fp16의 serve.py 비교를 돌렸습니다. 고정 512 Threshold는 1024 대비 짧은 요청의 TTFT p95를 1,501ms에서 836ms로 줄였습니다. Adaptive 쪽은 두 Engine 모두 130초 Timeout까지 Warm-up 호출을 넘기지 못했습니다. CPU Scheduler Simulation에서는 Async Scheduling일 때 ~149 simulated seconds 동안 멈췄습니다. Sync에서는 12초에 끝났습니다. 두 번째 A10G Trace 실행에서는 긴 Prompt 4개가 Step마다 한 Token씩만 진행했습니다(token_ms ≈ 2.2, decode_ms 1.53). PR은 아직 열려 있습니다.", "desc_ja": "1 枚の A10G(24 GB)で Qwen2.5-3B-Instruct fp16 を使い、4053e4e4c2f8 の PR ファイル 7 個を重ねたイメージで serve.py の比較を実行しました。固定 512 の Threshold は 1024 に比べ、短いリクエストの TTFT p95 を 1,501ms から 836ms に下げました。Adaptive 側はどちらの Engine でも Warm-up の呼び出しを抜けられず、130 秒の Timeout まで出力がありませんでした。CPU の Scheduler Simulation では、Async Scheduling で ~149 simulated seconds 停止し、Sync では 12 秒で終わりました。2 回目の A10G でのトレース実行では、長い Prompt 4 件が Step ごとに 1 Token ずつしか進まず(token_ms ≈ 2.2、decode_ms 1.53)、Simulation の数値を訂正しました。PR はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 65584, "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/pull/65584", "author": "Aravind0403", "evidence": "https://github.com/vllm-project/vllm/pull/65584#issuecomment-6972041093", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65584#issuecomment-6972041093"}], "title": "Found the sliding-window backoff no longer runs on main and that the reverse pull still rewinds", "title_ko": "Sliding Window Backoff Patch가 main에서 실행되지 않는 문제와 Reverse Pull에 남은 Rewind 문제를 찾음", "title_ja": "Sliding Window Backoff のパッチが main で動かない問題と、Reverse Pull に残る巻き戻しの問題を発見", "desc": "On current main (2c1fc9b3d3, CPU), the patch made NixlConnectorScheduler.__init__ raise AttributeError for every model, because KVCacheGroup has no kv_cache_spec attribute. With the sliding-window check the file already uses, test_recomputed_token_window_survives_remote_prefill gave 3 failures without the source change (N = 143, 159, 175) and 48 passes with it. The reverse pull with bidirectional_kv_xfer still failed: N = 143, 159, 175 on main and 144, 160, 176 with this PR. Capping that load one token below the prompt left no failing N, and the test was shared. The PR is still open.", "desc_ko": "현재 main(2c1fc9b3d3, CPU)에서 이 Patch를 넣으면 모든 Model에서 NixlConnectorScheduler.__init__이 AttributeError를 냈습니다. KVCacheGroup에 kv_cache_spec 속성이 없기 때문입니다. 파일에 이미 있는 Sliding Window 판별로 바꾸자 test_recomputed_token_window_survives_remote_prefill은 소스 변경 없이 3개 실패(N = 143, 159, 175)였습니다. 소스 변경을 넣으면 48개 통과였습니다. bidirectional_kv_xfer의 Reverse Pull은 여전히 실패했습니다. 실패한 N은 main에서 143, 159, 175였습니다. 이 PR에서는 144, 160, 176이었습니다. 이 Load를 Prompt보다 한 Token 적게 제한하자 실패하는 N이 없어졌습니다. 그 테스트를 함께 공유했습니다. PR은 아직 열려 있습니다.", "desc_ja": "現在の main(2c1fc9b3d3、CPU)でこのパッチを入れると、すべての Model で NixlConnectorScheduler.__init__ が AttributeError を出しました。KVCacheGroup に kv_cache_spec 属性がないためです。ファイル内に既にある Sliding Window の判定に置き換えると、test_recomputed_token_window_survives_remote_prefill はソース変更なしで 3 件失敗(N = 143, 159, 175)、変更ありで 48 件通りました。bidirectional_kv_xfer の Reverse Pull はまだ失敗し、main では N = 143, 159, 175、この PR では 144, 160, 176 でした。この Load を Prompt より 1 Token 少なく制限すると失敗する N はなくなり、そのテストも共有しました。PR はまだ開いています。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 913, "date": "2026-11-18", "github": "https://github.com/kubernetes-sigs/inference-perf/issues/913", "author": "Bslabe123", "evidence": "https://github.com/kubernetes-sigs/inference-perf/issues/913#issuecomment-6978977669", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/913#issuecomment-6978977669"}], "title": "Reproduced results lost between the workers and the collector, and tested a fix", "title_ko": "Worker와 Collector 사이에서 결과가 사라지는 현상을 재현하고 수정안을 시험함", "title_ja": "Worker と Collector の間で結果が失われる現象を再現し、修正案を検証", "desc": "Reproduced a short report on CPU at main c34e956, with exit 0 and 0 failures. Results still in the workers' feeder buffers land behind the collector's None sentinel and are dropped. With the main process paused, the CLI run reported 598 and 420 of 600 requests, and an integration test with a slow reader failed with assert 14 == 40 in 3 runs out of 3. Having mp_run wait for the workers to exit, capped at 60 s, made the integration test pass 3 of 3 and the paused 1 MB run report 600 of 600. Whether this path caused the original CI run was not shown. The issue is still open.", "desc_ko": "main c34e956에서 CPU로 짧은 Report를 재현했습니다. exit 0이었고 실패는 0건이었습니다. Worker의 Feeder Buffer에 남은 결과가 Collector의 None Sentinel 뒤로 들어가 버려집니다. Main Process를 일시 정지하면 CLI 실행의 Report는 600개 중 598개, 420개였습니다. 느린 Reader를 둔 Integration 테스트는 3회 중 3회 assert 14 == 40으로 실패했습니다. mp_run이 Worker 종료를 최대 60 s 기다리게 하자 Integration 테스트는 3회 중 3회 통과했습니다. 일시 정지한 1 MB 실행도 600개 중 600개를 Report했습니다. 원래 CI 실행이 이 경로 때문이었는지는 보이지 못했습니다. 이슈는 아직 열려 있습니다.", "desc_ja": "main c34e956 の CPU 上で短い Report を再現しました。exit 0 で、失敗は 0 件でした。Worker の Feeder Buffer に残った結果が Collector の None Sentinel の後ろに入り、捨てられます。Main Process を一時停止すると、CLI 実行の Report は 600 件中 598 件と 420 件で、遅い Reader を置いた Integration テストは 3 回中 3 回 assert 14 == 40 で失敗しました。mp_run が Worker の終了を最大 60 s 待つようにすると、Integration テストは 3 回中 3 回通り、一時停止した 1 MB の実行も 600 件中 600 件を Report しました。元の CI 実行がこの経路によるものかは示せていません。Issue はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 66725, "date": "2026-11-17", "github": "https://github.com/vllm-project/vllm/pull/66725", "author": "drago1234", "evidence": "https://github.com/vllm-project/vllm/pull/66725#issuecomment-6934395864", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/66725#issuecomment-6934395864"}, {"label": "b59c3b2e", "url": "https://github.com/vllm-project/vllm/pull/66725/commits/b59c3b2e9de286686b641541b3f3cb276133efeb"}], "title": "Found the new SWA admission-cap test could not run and ported its setup", "title_ko": "실행되지 않던 SWA Admission Cap 테스트의 Setup을 이식해 검증함", "title_ja": "実行できない SWA Admission Cap テストの Setup を移植して検証", "desc": "At 4523d1b91c, all four cases of test_admission_cap_counts_recyclable_held_blocks stopped with NameError, because SlidingWindowSpec was no longer defined. Ported the setup to build the manager through layer_config, as the sibling test does. On CPU, 4 of 4 failed at the merge base 0ef2a95cc8 and 4 of 4 passed at 4523d1b91c. Changing held += block.ref_cnt == 1 to held += 1 failed only the two shared cases, so they are the only coverage for the ref_cnt > 1 part. The PR author's commit b59c3b2e9d carries the same setup code. The PR is still open.", "desc_ko": "4523d1b91c에서 test_admission_cap_counts_recyclable_held_blocks의 네 케이스가 모두 NameError로 멈췄습니다. SlidingWindowSpec이 더는 정의돼 있지 않았기 때문입니다. 옆 테스트처럼 layer_config로 Manager를 만들도록 Setup을 이식했습니다. CPU에서 Merge Base 0ef2a95cc8은 4개 중 4개가 실패했습니다. 4523d1b91c는 4개 중 4개가 통과했습니다. held += block.ref_cnt == 1을 held += 1로 바꾸면 shared 케이스 두 개만 실패했습니다. 이 두 케이스가 ref_cnt > 1 부분을 덮는 유일한 테스트입니다. PR 작성자의 Commit b59c3b2e9d에 같은 Setup 코드가 들어 있습니다. PR은 아직 열려 있습니다.", "desc_ja": "4523d1b91c で test_admission_cap_counts_recyclable_held_blocks の 4 ケースがすべて NameError で止まりました。SlidingWindowSpec がもう定義されていないためです。隣のテストと同じく layer_config で Manager を作るように Setup を移植しました。CPU では Merge Base 0ef2a95cc8 で 4 件中 4 件が失敗し、4523d1b91c で 4 件中 4 件が通りました。held += block.ref_cnt == 1 を held += 1 に変えると shared の 2 ケースだけが失敗し、この 2 ケースが ref_cnt > 1 の部分を確かめる唯一のテストです。PR 作成者のコミット b59c3b2e9d に同じ Setup のコードが入っています。PR はまだ開いています。"},
        {"repo": "vllm-project/vllm", "number": 58420, "date": "2026-11-17", "github": "https://github.com/vllm-project/vllm/pull/58420", "author": "devtyagi3909", "evidence": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6939804174", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6939804174"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6979509406"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6987224085"}], "title": "Benchmarked SRPF scheduling against fcfs and priority on an A10G", "title_ko": "A10G에서 SRPF Scheduling을 fcfs, priority와 Benchmark로 비교함", "title_ja": "A10G で SRPF Scheduling を fcfs、priority と Benchmark で比較", "desc": "Replayed one frozen trace of 3,917 short and 185 long requests on one A10G with Qwen2.5-3B-Instruct, for aae949c on its merge base 5039f736. Against fcfs, SRPF lowered short TTFT p99 from 5,967 to 1,939 ms, while long-request completion p95 was +14%. The priority arm's short p99 was 1,480 ms. A threshold sweep on the new head b8b0d36 went the opposite way from the expected direction: threshold 2 gave short p99 1,717.6 ms and threshold 10 gave 2,359.4 ms. Each arm was one run, and async scheduling was off in every arm. The PR is still open.", "desc_ko": "A10G 한 장에서 Qwen2.5-3B-Instruct로 짧은 요청 3,917개와 긴 요청 185개의 고정 Trace를 Merge Base 5039f736 위의 aae949c로 재생했습니다. SRPF는 fcfs 대비 짧은 요청의 TTFT p99를 5,967ms에서 1,939ms로 낮췄습니다. 긴 요청의 완료 p95는 +14%였습니다. priority 쪽의 짧은 요청 p99는 1,480ms였습니다. 새 head b8b0d36의 Threshold Sweep은 예상과 반대 방향이었습니다. Threshold 2는 짧은 요청 p99 1,717.6ms, Threshold 10은 2,359.4ms였습니다. 각 조건은 한 번씩만 돌렸습니다(Async Scheduling은 모두 끔). PR은 아직 열려 있습니다.", "desc_ja": "A10G 1 枚で Qwen2.5-3B-Instruct を使い、短いリクエスト 3,917 件と長いリクエスト 185 件の固定 Trace を再生しました。対象は Merge Base 5039f736 上の aae949c です。SRPF は fcfs に比べ、短いリクエストの TTFT p99 を 5,967ms から 1,939ms に下げ、長いリクエストの完了 p95 は +14% でした。priority 側の短いリクエストの p99 は 1,480ms でした。新しい head b8b0d36 での Threshold Sweep は予想と逆の方向で、Threshold 2 は短いリクエストの p99 が 1,717.6ms、Threshold 10 は 2,359.4ms でした。各条件は 1 回ずつの実行で、Async Scheduling はすべての条件で無効でした。PR はまだ開いています。"},
        {"repo": "kubernetes-sigs/kueue", "number": 18834, "date": "2026-11-16", "github": "https://github.com/kubernetes-sigs/kueue/pull/18834", "author": "YevheniiOrlovEngineering", "evidence": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6912393815", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6912393815"}, {"k": "retest", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6914232846"}, {"label": "47abcb61", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834/commits/47abcb61013e70684f02005b5334635f13bf4961"}], "coauthored": true, "title": "Verified the cohort requeue fix and wrote three cycle and reparenting test cases", "title_ko": "Cohort Requeue 수정을 검증하고 Cycle과 재배치 테스트 케이스 세 개를 작성함", "title_ja": "Cohort Requeue の修正を検証し、Cycle と付け替えのテストケースを 3 件作成", "desc": "At edd7897f4, the queue package tests passed, and the new integration spec passed in a focused run. With pkg/cache/queue/manager.go from the parent commit, the three new TestQueueInadmissibleWorkloads cases failed. Wrote three more cases: a ClusterQueue moving between child cohorts of one root, a ClusterQueue moving into a cohort cycle, and a Cohort reparented under its own child. All three passed and were shared as a diff. Commit 47abcb61 in the PR carries a Co-authored-by: lkhun9311 trailer. The PR was merged.", "desc_ko": "edd7897f4에서 queue Package 테스트가 통과했습니다. 새 Integration Spec도 단독 실행에서 통과했습니다. 부모 Commit의 pkg/cache/queue/manager.go로 바꾸면 새 TestQueueInadmissibleWorkloads 케이스 세 개가 실패했습니다. 같은 Root의 하위 Cohort 사이 이동, Cohort Cycle로의 이동, 자기 하위 Cohort 아래로의 재배치를 다루는 케이스 세 개를 더 작성했습니다. 모두 통과한 세 케이스를 diff로 공유했습니다. PR의 Commit 47abcb61에는 Co-authored-by: lkhun9311이 붙어 있습니다. PR은 병합됐습니다.", "desc_ja": "edd7897f4 で queue Package のテストが通り、新しい Integration Spec も単独実行で通りました。親コミットの pkg/cache/queue/manager.go に戻すと、新しい TestQueueInadmissibleWorkloads の 3 ケースが失敗しました。同じ Root の子 Cohort 間の移動、Cohort Cycle への移動、自分の子 Cohort の下への付け替えを扱うケースを 3 件追加で作成しました。3 件とも通り、diff として共有しました。PR のコミット 47abcb61 には Co-authored-by: lkhun9311 が付いています。PR はマージされました。"},
        {"repo": "llm-d/llm-d-router", "number": 4280, "date": "2026-11-16", "github": "https://github.com/llm-d/llm-d-router/pull/4280", "author": "satyamg1620", "evidence": "https://github.com/llm-d/llm-d-router/pull/4280#issuecomment-6912395319", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/pull/4280#issuecomment-6912395319"}], "title": "Ran the prompt-charging tests with and without the fix and tried three extra cases", "title_ko": "Usage 없는 Stream의 Prompt 과금 테스트를 수정 전후로 돌리고 추가 케이스 세 개를 확인함", "title_ja": "Usage のない Stream の Prompt 課金テストを修正前後で実行し、追加ケース 3 件を確認", "desc": "At 7bfb521a, go test -race on the weightedfairshare package passed. With weightedfairshare.go reverted to 93d930f5, TestResponseBody_TokenizedPromptFallback failed (70 vs 170, 35 vs 60), and so did TestResponseBody_MissingUsageChargedLikeReportedUsage (200 vs 1650). In extra local cases, a body with a nil TokenizedRequest was charged output only (70), and multi-prompt completions of 10 + 30 tokens were charged 40 prompt tokens. Usage with CompletionTokens > 0 and PromptTokens == 0 got no prompt fallback, which was raised as a question of intent. The PR was merged.", "desc_ko": "7bfb521a에서 weightedfairshare Package의 go test -race가 통과했습니다. weightedfairshare.go를 93d930f5로 되돌리면 TestResponseBody_TokenizedPromptFallback이 실패했습니다(70 vs 170, 35 vs 60). TestResponseBody_MissingUsageChargedLikeReportedUsage도 실패했습니다(200 vs 1650). 추가로 돌린 로컬 케이스에서 TokenizedRequest가 nil인 Body는 출력만 과금됐습니다(70). 10 + 30 Token의 Multi-prompt Completion은 Prompt 40 Token이 과금됐습니다. CompletionTokens > 0이고 PromptTokens == 0인 Usage에는 Prompt 대체 과금이 없어서 의도를 묻는 질문으로 남겼습니다. PR은 병합됐습니다.", "desc_ja": "7bfb521a で weightedfairshare Package の go test -race が通りました。weightedfairshare.go を 93d930f5 に戻すと TestResponseBody_TokenizedPromptFallback が失敗し(70 vs 170、35 vs 60)、TestResponseBody_MissingUsageChargedLikeReportedUsage も失敗しました(200 vs 1650)。追加のローカルケースでは、TokenizedRequest が nil の Body は出力分だけが課金されました(70)。10 + 30 Token の Multi-prompt Completion では Prompt 40 Token が課金されました。CompletionTokens > 0 かつ PromptTokens == 0 の Usage では Prompt の代替課金がなく、意図を確認する質問として残しました。PR はマージされました。"},
        {"repo": "vllm-project/vllm", "number": 67385, "date": "2026-11-16", "github": "https://github.com/vllm-project/vllm/pull/67385", "author": "jjbuck", "evidence": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6912394514", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6912394514"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6933175724"}], "title": "Reproduced a hold on windows with no embeddings and re-ran the fix on CPU", "title_ko": "Embedding 없는 구간에서도 요청을 붙잡는 동작을 재현하고 수정본을 CPU에서 재검증함", "title_ja": "Embedding のない範囲でもリクエストを保留する動作を再現し、修正版を CPU で再検証", "desc": "Pointed out that the CPU configuration turns async scheduling off, so the new async tests did not exercise their path; a wrapper restoring it gave 9 passed. In a synthetic LLaVA scheduler test, a later request whose remaining window held no embeddings was held after an encoder deferral: the baseline scheduled {'tail': 288} and the PR scheduled {}. At 40da635fdf on CPU, tests/v1/core/test_scheduler.py gave 310 passed. With the previous head's scheduler.py (8835e461c1) swapped in, three of the encoder_deferral cases failed. The original repro scheduled {'tail': 288} at 40da635fdf. The PR was merged.", "desc_ko": "CPU 설정이 Async Scheduling을 꺼서 새 Async 테스트가 해당 경로를 타지 않는다는 점을 짚었습니다. 설정을 되살리는 Wrapper로는 9개가 통과했습니다. LLaVA 설정의 합성 Scheduler 테스트에서 Encoder 지연 뒤 Embedding이 없는 구간만 남은 요청이 붙잡히는 것을 재현했습니다. 기준선은 {'tail': 288}을 Scheduling했습니다. PR은 {}였습니다. 40da635fdf에서 CPU로 돌린 tests/v1/core/test_scheduler.py는 310개가 통과했습니다. 이전 head의 scheduler.py(8835e461c1)로 바꾸면 encoder_deferral 케이스 중 세 개가 실패했습니다. 원래 재현 코드는 40da635fdf에서 {'tail': 288}을 Scheduling했습니다. PR은 병합됐습니다.", "desc_ja": "CPU の設定が Async Scheduling を無効にするため、新しい Async テストが対象の経路を通らないことを指摘しました。設定を戻す Wrapper では 9 件が通りました。LLaVA 設定の合成 Scheduler テストで、Encoder の延期の後に Embedding のない範囲だけが残ったリクエストが保留されることを再現しました。ベースラインは {'tail': 288} を Scheduling し、PR は {} でした。40da635fdf の CPU 実行で tests/v1/core/test_scheduler.py は 310 件通りました。以前の head の scheduler.py(8835e461c1)に差し替えると、encoder_deferral のケースのうち 3 件が失敗しました。元の再現コードは 40da635fdf で {'tail': 288} を Scheduling しました。PR はマージされました。"},
        {"repo": "vllm-project/vllm", "number": 59963, "date": "2026-11-16", "github": "https://github.com/vllm-project/vllm/pull/59963", "author": "sudhanshu112233shukla", "evidence": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6909375881", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6909375881"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6966397185"}], "title": "Measured decode stalls from same-step priority eviction at the scheduler level", "title_ko": "Scheduler 수준에서 같은 Step 우선순위 Eviction이 만드는 Decode 정체를 측정함", "title_ja": "Scheduler 単位で同一ステップの優先度 Eviction による Decode の停滞を測定", "desc": "Ran a scheduler-level comparison on CPU, with no model execution, between adac0c0f29 and its merge base bb23c0a817. With 8 low-priority decodes and priority-0 arrivals, low decode tokens scheduled fell from 600 to as few as 178 of 600, and up to 52 of 75 steps scheduled no low request. The run measured the decode side only. Also found that test_repro_step_unschedule.py failed to import at that head. At 71b5530883 all 24 cases matched the merge base, but the five repro tests still failed, and in three of them the higher-priority request was the one preempted. The PR is still open.", "desc_ko": "모델 실행 없이 CPU에서 adac0c0f29와 Merge Base bb23c0a817을 Scheduler 수준으로 비교했습니다. 낮은 우선순위 Decode 8개와 priority-0 요청 도착을 두자 낮은 쪽 Decode Token은 600개 중 최소 178개까지 줄었습니다. 75 Step 중 최대 52 Step에서 낮은 쪽 요청이 하나도 Scheduling되지 않았습니다. 이 실행은 Decode 쪽만 측정했습니다. 그 head에서 test_repro_step_unschedule.py가 Import에 실패하는 것도 찾았습니다. 71b5530883에서는 24개 케이스가 모두 Merge Base와 같았습니다. 다만 재현 테스트 다섯 개는 여전히 실패했습니다. 그중 세 개에서는 더 높은 우선순위 요청이 Preempt됐습니다. PR은 아직 열려 있습니다.", "desc_ja": "モデルを実行せず、CPU 上で adac0c0f29 と Merge Base bb23c0a817 を Scheduler 単位で比べました。低優先度の Decode 8 件に priority-0 のリクエストが到着すると、低優先度の Decode Token は 600 のうち最少で 178 まで減り、75 Step のうち最大 52 Step で低優先度のリクエストが 1 件も Scheduling されませんでした。この実行は Decode 側だけを測っています。その head で test_repro_step_unschedule.py が Import に失敗することも見つけました。71b5530883 では 24 ケースすべてが Merge Base と一致しましたが、再現テスト 5 件はまだ失敗し、そのうち 3 件ではより高い優先度のリクエストが Preempt されました。PR はまだ開いています。"}
      ]
    },

    ossfeedback: {
      items: [
        {"repo": "kubernetes-sigs/kueue", "number": 20249, "date": "2026-12-03", "github": "https://github.com/kubernetes-sigs/kueue/pull/20249", "author": "reruno", "evidence": "https://github.com/kubernetes-sigs/kueue/pull/20249#issuecomment-7373161852", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/pull/20249#issuecomment-7373161852"}, {"label": "PR #19708", "url": "https://github.com/kubernetes-sigs/kueue/pull/19708"}], "title": "Asked which order the KEP allows when a reactivated workload slice scales up", "title_ko": "다시 활성화된 Workload Slice가 확장될 때 KEP가 어떤 순서를 허용하는지 질문함", "title_ja": "再び有効になった Workload Slice が拡張されるとき、KEP がどの順序を許すかを質問", "desc": "While writing the integration test in my #19708, I saw that the current code can either resize the slice before admission or admit it at its original count first, and pointed to the line in workloadslicing/manager.go. I asked which behaviour the KEP should require and offered a follow-up PR with regression tests. The PR is still open.", "desc_ko": "제 #19708의 통합 테스트를 쓰다가, 지금 코드는 Slice를 승인 전에 키울 수도 있고 원래 개수로 먼저 승인할 수도 있다는 것을 보았습니다. 그래서 workloadslicing/manager.go의 해당 줄을 짚었습니다. KEP가 어느 동작을 요구해야 하는지 물었습니다. 회귀 테스트를 담은 후속 PR도 제안했습니다. PR은 아직 열려 있습니다.", "desc_ja": "私の #19708 の結合テストを書いていて、今のコードは Slice を承認前に広げることも、元の数で先に承認することもあり得ると気づき、workloadslicing/manager.go の該当行を示しました。KEP がどちらの動作を求めるべきかを尋ね、回帰テストを含む後続の PR を提案しました。PR はまだ開いています。"},
        {"repo": "kserve/kserve", "number": 6041, "date": "2026-11-25", "github": "https://github.com/kserve/kserve/pull/6041", "author": "atharvamhaske", "evidence": "https://github.com/kserve/kserve/pull/6041#pullrequestreview-6050844456", "links": [{"k": "review", "url": "https://github.com/kserve/kserve/pull/6041#pullrequestreview-6050844456"}, {"label": "PR #6613", "url": "https://github.com/kserve/kserve/pull/6613"}], "title": "Closed my own PR in favour of an earlier one and reviewed three gaps in it", "title_ko": "먼저 열린 PR에 작업을 모으려고 제 PR을 닫은 뒤 그 PR의 빈틈 세 가지를 리뷰함", "title_ja": "先に開かれた PR に作業をまとめるため自分の PR を閉じ、その PR の抜け 3 件をレビュー", "desc": "From building #6613, I pointed out that the named storage container is ignored for hf:// and s3:// URIs, that a ClusterStorageContainer change is not watched, and that LoRA adapters skip the multi-download check the InferenceService injector enforces. Checked against 72961645. The PR is still open.", "desc_ko": "#6613을 만들며 본 것을 바탕으로, hf://와 s3:// 경로에서는 지정한 Storage Container가 무시된다는 점, ClusterStorageContainer 변경을 감시하지 않는다는 점, LoRA Adapter가 InferenceService 쪽에서 막는 다중 다운로드 검사를 건너뛴다는 점을 짚었습니다. 72961645 기준으로 확인했습니다. PR은 아직 열려 있습니다.", "desc_ja": "#6613 を作ったときに見たことをもとに、hf:// と s3:// のパスでは指定した Storage Container が無視されること、ClusterStorageContainer の変更を監視していないこと、LoRA Adapter が InferenceService 側で止めている複数ダウンロードの検査を飛ばすことを指摘しました。72961645 で確認しています。PR はまだ開いています。"},
        {"repo": "llm-d/llm-d-router", "number": 3077, "date": "2026-11-14", "github": "https://github.com/llm-d/llm-d-router/issues/3077", "author": "elevran", "evidence": "https://github.com/llm-d/llm-d-router/issues/3077#issuecomment-6877307772", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/3077#issuecomment-6877307772"}], "title": "Traced how flow control and legacy admission call Locate and proposed two scopes", "title_ko": "Flow Control과 기존 Admission의 Locate 호출을 추적하고 두 가지 범위를 제안함", "title_ja": "Flow Control と従来の Admission による Locate の呼び出しを追い、2 つの対応範囲を提案", "desc": "Read current main at 3d0b21d. Flow control calls Locate(ctx, nil) and compares one pool saturation value with each priority band's ceiling. Legacy admission and routing pass request metadata to Locate. Noted that the Endpoint Picker Protocol's MUST covers endpoint selection, and that admission and saturation are outside it. Proposed two scopes: pool-wide saturation gating under both strategies, or deprecating endpoint subsetting under an N+2 policy. The issue was closed.", "desc_ko": "현재 main 3d0b21d의 코드를 읽었습니다. Flow Control은 Locate(ctx, nil)을 호출해 Pool 전체의 Saturation 값 하나를 Priority Band마다의 상한과 비교합니다. 기존 Admission과 Routing은 요청 Metadata를 Locate에 넘깁니다. Endpoint Picker Protocol의 MUST는 Endpoint 선택에만 적용된다는 점을 짚었습니다. Admission과 Saturation은 그 범위 밖입니다. Pool 전체 Saturation 판정으로 통일하는 범위와 Endpoint Subsetting을 N+2 정책으로 폐기하는 범위, 두 가지를 제안했습니다. 이슈는 닫혔습니다.", "desc_ja": "現在の main 3d0b21d のコードを読みました。Flow Control は Locate(ctx, nil) を呼び、Pool 全体の Saturation 値 1 つを Priority Band ごとの上限と比べます。従来の Admission と Routing はリクエストの Metadata を Locate に渡します。Endpoint Picker Protocol の MUST は Endpoint の選択だけに適用され、Admission と Saturation はその外にあることを指摘しました。Pool 全体の Saturation 判定にそろえる範囲と、Endpoint Subsetting を N+2 のポリシーで廃止する範囲の 2 つを提案しました。Issue はクローズされました。"}
      ]
    },

    opensource: {
      tagGroups: { "Project": ["vLLM", "SGLang", "llm-d", "Kubernetes SIGs", "Volcano", "ROS 2"] },
      items: [
        {"repo": "sgl-project/sglang", "number": 51644, "date": "2026-12-08", "title": "[Perf] scheduler: Vectorize the bounded-LPM gate prefix comparison", "github": "https://github.com/sgl-project/sglang/pull/51644", "tags": ["SGLang"], "kind": "Perf", "labels": []},
        {"repo": "vllm-project/vllm", "number": 72220, "date": "2026-12-07", "title": "[Bugfix][KV Offload] Refresh sliding-window block ids from the scheduler on cache reset", "github": "https://github.com/vllm-project/vllm/pull/72220", "tags": ["vLLM"], "rank": 1, "desc": "With a sliding-window attention group, resetting the prefix cache while requests ran let the KV offloading connector read block ids the scheduler had already freed. The fix copies the scheduler's block ids into the connector on reset. Checked with unit tests and on an A10G.", "desc_ko": "Sliding Window Attention 그룹이 있을 때 요청 처리 중에 Prefix Cache를 초기화하면, KV Offloading Connector가 Scheduler가 이미 해제한 Block ID를 읽을 수 있었습니다. 초기화할 때 Scheduler의 Block ID를 Connector로 복사하도록 고쳤습니다. 단위 테스트와 A10G에서 확인했습니다.", "desc_ja": "Sliding Window Attention のグループがあるとき、リクエスト処理中に Prefix Cache を初期化すると、KV Offloading Connector が Scheduler の解放済み Block ID を読む状態になっていました。初期化時に Scheduler の Block ID を Connector へコピーするよう直しました。単体テストと A10G で確認しました。", "kind": "Fix", "labels": [["bug", "d73a4a"], ["kv-connector", "4417cb"], ["kv-cache-manager", "d065a7"]]},
        {"repo": "llm-d/llm-d-router", "number": 4751, "date": "2026-12-05", "title": "fix: return 429 rejected-saturated when a saturation filter drains the candidates", "github": "https://github.com/llm-d/llm-d-router/pull/4751", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["area/flowcontrol", "ebd368"], ["size/XL", "ee5500"]]},
        {"repo": "llm-d/llm-d-router", "number": 4412, "date": "2026-12-05", "title": "handlers: forward passthrough response chunks as they arrive", "github": "https://github.com/llm-d/llm-d-router/pull/4412", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/XXL", "ee0000"]]},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1147, "date": "2026-12-02", "title": "fix: log while waiting for workers to exit and test the wait on the preprocessing failure path", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1147", "tags": ["Kubernetes SIGs"], "kind": "Test", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]]},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1130, "date": "2026-12-02", "title": "fix: re-check the clock after each timer wake so requests never dispatch early", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1130", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/XL", "ee5500"]]},
        {"repo": "kubernetes-sigs/node-readiness-controller", "number": 508, "date": "2026-12-01", "title": "fix: retry bootstrap completion when the annotation write fails", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/pull/508", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]]},
        {"repo": "ros-controls/ros2_controllers", "number": 2762, "date": "2026-11-30", "title": "cartesian_trajectory_controller: accept joints in any order", "github": "https://github.com/ros-controls/ros2_controllers/pull/2762", "tags": ["ROS 2"], "kind": "Feature", "labels": []},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1120, "date": "2026-11-29", "title": "fix: wait for workers to exit before the collector sentinel", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1120", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]]},
        {"repo": "kubernetes-sigs/kueue", "number": 19219, "date": "2026-11-27", "title": "Elastic partial scale-up: Start a suspended job on the admitted slice its pending scale-up probe replaces", "github": "https://github.com/kubernetes-sigs/kueue/pull/19219", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/integrations", "0052cc"], ["size/L", "ee9900"]]},
        {"repo": "llm-d/llm-d-router", "number": 4592, "date": "2026-11-26", "title": "fix: drop the null arg kind-dev-env.sh renders for an empty VLLM_EXTRA_ARGS_* value", "github": "https://github.com/llm-d/llm-d-router/pull/4592", "tags": ["llm-d"], "kind": "Fix", "labels": [["area/dev", "ebd368"], ["size/XS", "009900"]]},
        {"repo": "kubernetes-sigs/model-serving-signals", "number": 84, "date": "2026-11-25", "title": "docs: note vllm tpot zero samples for single-token requests", "github": "https://github.com/kubernetes-sigs/model-serving-signals/pull/84", "tags": ["Kubernetes SIGs"], "kind": "Docs", "labels": [["kind/documentation", "c7def8"], ["size/XS", "009900"]]},
        {"repo": "llm-d/llm-d-router", "number": 4411, "date": "2026-11-24", "title": "epp: write logs to stdout without blocking request handlers", "github": "https://github.com/llm-d/llm-d-router/pull/4411", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/telemetry", "ebd368"]]},
        {"repo": "volcano-sh/volcano", "number": 6364, "date": "2026-11-23", "title": "scheduler: assign pods to subgroup policies without matchLabelKeys", "github": "https://github.com/volcano-sh/volcano/pull/6364", "tags": ["Volcano"], "post": "open-source/volcano-subgroup-policy-without-match-labels.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]]},
        {"repo": "kubernetes-sigs/lws", "number": 1341, "date": "2026-11-23", "title": "fix: reuse the existing revision when a leaderworkerset rolls back during an update", "github": "https://github.com/kubernetes-sigs/lws/pull/1341", "tags": ["Kubernetes SIGs"], "post": "open-source/lws-rollback-reuses-revision.html", "rank": 3, "desc": "Rolling a LeaderWorkerSet back to its previous template during a rolling update created a second ControllerRevision for the same template. The fix reuses the existing revision. Checked with unit tests, envtest and kind.", "desc_ko": "Rolling Update 중에 LeaderWorkerSet을 이전 Template으로 되돌리면 같은 Template의 ControllerRevision이 하나 더 생겼습니다. 기존 Revision을 다시 쓰도록 고쳤습니다. 단위 테스트, envtest, kind로 확인했습니다.", "desc_ja": "Rolling Update の途中で LeaderWorkerSet を前の Template に戻すと、同じ Template の ControllerRevision がもう一つ作られていました。既存の Revision を再利用するよう直しました。単体テスト、envtest、kind で確認しました。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]]},
        {"repo": "kubernetes-sigs/jobset", "number": 1411, "date": "2026-11-23", "title": "Validate the coordinator on elastic ReplicatedJob scale-down", "github": "https://github.com/kubernetes-sigs/jobset/pull/1411", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]]},
        {"repo": "ros-controls/ros2_control", "number": 3814, "date": "2026-11-22", "title": "Add int64 and uint64 handle data types", "github": "https://github.com/ros-controls/ros2_control/pull/3814", "tags": ["ROS 2"], "post": "open-source/ros2-control-int64-handles.html", "kind": "Feature", "labels": []},
        {"repo": "kubernetes-sigs/kwok", "number": 1816, "date": "2026-11-19", "title": "Keep node cumulative usage separate per resource", "github": "https://github.com/kubernetes-sigs/kwok/pull/1816", "tags": ["Kubernetes SIGs"], "post": "open-source/kwok-cumulative-usage-per-resource.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]]},
        {"repo": "llm-d/llm-d-router", "number": 4310, "date": "2026-11-18", "title": "sidecar: report the prefill cached tokens on the P2P connector", "github": "https://github.com/llm-d/llm-d-router/pull/4310", "tags": ["llm-d"], "post": "open-source/llm-d-router-prefill-cached-tokens.html", "rank": 2, "desc": "With the P2P KV connector, clients received the decode pod's cached token count, which counts the pulled prompt as cached. The fix reports the prefill pod's count instead, in JSON and SSE responses. Tested with fake backends, CPU only.", "desc_ko": "P2P KV Connector를 쓰면 Client가 Decode Pod의 cached token 수를 받았는데, 이 값은 Prefill에서 가져온 Prompt까지 Cache로 셉니다. JSON과 SSE 응답 모두 Prefill Pod의 값을 보내도록 고쳤습니다. 가짜 Backend로 CPU에서만 확인했습니다.", "desc_ja": "P2P KV Connector を使うと、Client は Decode Pod の cached token 数を受け取っていました。この値は Prefill から取り込んだ Prompt まで Cache として数えます。JSON と SSE の両方の応答で Prefill Pod の値を返すよう直しました。偽の Backend を使い、CPU だけで確認しました。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/sidecar", "ebd368"], ["area/docs", "ebd368"], ["size/L", "ee9900"]]},
        {"repo": "llm-d/llm-d-router", "number": 4259, "date": "2026-11-18", "title": "scripts: split unquoted VLLM_EXTRA_ARGS_* items into separate args", "github": "https://github.com/llm-d/llm-d-router/pull/4259", "tags": ["llm-d"], "post": "open-source/llm-d-router-extra-args-split.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/dev", "ebd368"], ["area/docs", "ebd368"], ["size/L", "ee9900"]]},
        {"repo": "llm-d/llm-d-router", "number": 4258, "date": "2026-11-18", "title": "preciseprefixcache: register the endpoint-notification source in pull mode", "github": "https://github.com/llm-d/llm-d-router/pull/4258", "tags": ["llm-d"], "post": "open-source/llm-d-router-pull-mode-kv-events.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/L", "ee9900"]]},
        {"repo": "llm-d/llm-d-inference-sim", "number": 920, "date": "2026-11-17", "title": "Exit non-zero when the simulator or dataset tool fails to start", "github": "https://github.com/llm-d/llm-d-inference-sim/pull/920", "tags": ["llm-d"], "post": "open-source/inference-sim-exit-non-zero.html", "kind": "Fix", "labels": []},
        {"repo": "llm-d/llm-d-inference-sim", "number": 915, "date": "2026-11-17", "title": "Count only started requests in the latency histograms and running gauge", "github": "https://github.com/llm-d/llm-d-inference-sim/pull/915", "tags": ["llm-d"], "post": "open-source/inference-sim-started-requests-only.html", "kind": "Fix", "labels": []}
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
      /* Writing과 같은 축으로 나눈다 — 섹션마다 기준이 달라지면 왼쪽 레일을 매번 다시 배운다. */
      tagGroups: {
        "Area": ["GPU", "Kubernetes", "Backend", "IaaS", "Control Plane", "Data Platform"],
        "Perspective": ["Operations"]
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
          tags: ["GPU", "Kubernetes", "Control Plane"],
          stacks: [["Kubernetes", "kubernetes"], ["Python", "python"], ["Go", "go"], ["GPU", "gpu"], ["vLLM", "vllm"], ["Prometheus", "prometheus"], ["Grafana", "grafana"], ["AWS", "aws"]]
        },
        {
          title: "IaaS Backend Engineering: Cloud Control Plane and Operations",
          authors: "Company Work",
          date: "2026-01-28",
          dateLabel: "Jan 28, 2026",
          url: "projects/iaas-backend.html",
          github: "https://github.com/lkhun9311",
          desc: "Backend engineering experience across IaaS infrastructure systems, including compute, storage, identity, monitoring, automation, production troubleshooting, Linux-based operations, and operational response.",
          desc_ko: "IaaS 인프라 시스템 전반의 백엔드 엔지니어링 경험입니다. 컴퓨트 · 스토리지 · 인증 · 모니터링 · 자동화와 운영 장애 대응, 리눅스 기반 운영을 포함합니다.",
          desc_ja: "IaaS インフラ全般のバックエンドエンジニアリング経験です。コンピュート・ストレージ・認証・監視・自動化と、本番障害対応、Linux ベースの運用を含みます.",
          tags: ["IaaS", "Backend", "Operations"],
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
        "Project": ["GPUaaS Control Plane"],
        "Area": ["GPU", "Kubernetes", "Backend", "IaaS", "Control Plane"],
        "Perspective": ["Method", "Observability", "Reliability", "Performance",
                "Security", "Cost", "Operations", "Migration"]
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
          tags: ["Product Retrieval Studio", "Method"]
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
          tags: ["Product Retrieval Studio", "Method", "Design"]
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
          tags: ["Product Retrieval Studio", "Method", "Operations"]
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
          tags: ["Product Retrieval Studio", "Method"]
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
          tags: ["Product Retrieval Studio", "Method", "Design"]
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
          tags: ["Product Retrieval Studio", "Method", "Design"]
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
          tags: ["Product Retrieval Studio", "Method"]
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
          tags: ["Product Retrieval Studio", "Method"]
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
          tags: ["Product Retrieval Studio", "Method", "Design"]
        },
        */
        {
          title: "GPUaaS Input Length: One Character Still Cost 30 Tokens",
          title_ko: "GPUaaS 입력 길이: 문자 1개에도 30 Token이 들었습니다",
          title_ja: "GPUaaS の入力長: 1文字でも30 Token かかった",
          url: "writing/gpu-input-length-in-characters.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10", dateLabel: "Oct 2026",
          desc: "The CRD declares input length in tokens and the trace generator takes characters. The ceil(chars/4) estimate that joined them puts 50 tokens against a measured 68 at 200 characters and 10,000 against 7,695 at 40,000, so the direction flips, and the characters-to-tokens curve is not monotone either. Measured inside the serving image, 256 tokens is 1,174 characters and 8,192 is 42,579.",
          desc_ko: "CRD는 입력 길이를 토큰으로 선언하고 트레이스 생성기는 문자 수를 받습니다. 둘을 잇는 ceil(chars/4) 어림은 200자에서 50토큰을 추정했는데 실측이 68이고 40,000자에서 10,000을 추정했는데 실측이 7,695여서 방향이 뒤집혔고 문자에서 토큰으로 가는 곡선은 단조도 아니었습니다. 서빙 이미지 안에서 재서 256토큰은 1,174자, 8,192토큰은 42,579자로 고정했습니다.",
          desc_ja: "CRD は入力長をトークンで宣言し、トレース生成器は文字数を受け取ります。両者をつなぐ ceil(chars/4) の目安は 200 文字で 50 トークンと見積もったのに実測は 68 で、40,000 文字で 10,000 と見積もったのに実測は 7,695 でした。方向が逆転します。文字からトークンへの曲線は単調でもありません。Serving Image の中で測り、256 トークンは 1,174 文字、8,192 トークンは 42,579 文字に固定しました。",
          tags: ["GPUaaS Control Plane", "GPU", "Method", "Observability"]
        },
        /* archived 2026-11-23: autonomy-9-no-optimistic-approve.ko
        {
          title: "Why the Console Does Not Show \"Approved\" When You Click Approve",
          url: "writing/autonomy-9-no-optimistic-approve.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "The operator console changes a release badge only after the event arrives, borrows AWS console and CI/CD grammar, and keeps one name in three languages.",
          desc_ko: "승인을 눌러도 결과 이벤트가 오기 전에는 「승인됨」을 띄우지 않습니다. AWS 콘솔과 CI/CD 도구의 화면 문법을 빌린 운영 콘솔 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Method"]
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
          tags: ["Driving Data Studio", "Data Platform", "Method"]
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
          tags: ["Driving Data Studio", "Data Platform", "Method"]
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
          tags: ["Driving Data Studio", "Data Platform", "Method"]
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
          tags: ["IaaS", "Backend", "Frontend", "Observability", "Reliability", "Method"]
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
          tags: ["IaaS", "Backend", "Reliability", "Design", "Method"]
        },
        {
          title: "Instance HA ⑧: Recovery Succeeded and It Still Was Not Over",
          title_ko: "Instance HA ⑧: 복구는 성공했지만 아직 끝나지 않았습니다",
          title_ja: "Instance HA ⑧: 復旧は成功しても、まだ終わっていなかった",
          url: "writing/what-recovery-leaves-behind.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 8 of the Instance HA design series. A successful move makes recovery look finished, but an allocation stays where the instance left, the failed node's compute service is still off, a shared state file can be overwritten, and the agent may not come back. The next recovery is the one that fails for it.",
          desc_ko: "Instance HA 설계 8편. 옮기는 데 성공하면 끝난 것처럼 보이지만 떠난 자리에 자원 할당이 남고 장애 Node의 Compute 서비스는 꺼진 채이며 공유된 상태 파일이 덮어써지기도 하고 Agent가 돌아오지 않기도 합니다. 그 대가는 다음 복구가 치릅니다.",
          desc_ja: "Instance HA 設計の第8編。移すのに成功すると終わったように見えますが、去った場所に資源の割り当てが残り、障害ノードの Compute サービスは切れたままで、共有された状態ファイルが上書きされ、Agent が戻らないこともあります。その代償は次の復旧が払います。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Method"]
        },
        {
          title: "Instance HA ⑦: A GPU Instance Only Goes to a Host That Has the Device",
          title_ko: "Instance HA ⑦: GPU Instance는 장치가 있는 Host로만 옮길 수 있습니다",
          title_ja: "Instance HA ⑦: GPU Instance はデバイスを備えた Host にしか移せない",
          url: "writing/recovery-host-must-have-the-device.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 7 of the Instance HA design series. Recovery evacuation names its target host outright, so no scheduler picks a suitable one. Required resources and traits are read from the flavor and matched against what each host actually holds across its provider tree. Two quiet defects in that logic are written up with what each one did.",
          desc_ko: "Instance HA 설계 7편. 복구의 evacuate는 타깃 Host를 강제로 지정해 Scheduler가 끼어들지 않습니다. flavor에서 요구 자원과 필수 특성을 읽고 Host가 공급자 트리에 실제로 가진 것과 맞춰 봅니다. 그 로직에서 조용히 틀린 두 곳도 증상과 함께 적었습니다.",
          desc_ja: "Instance HA 設計の第7編。復旧の evacuate は対象ホストを強制で指定するため、スケジューラが入りません。flavor から要求資源と必須の特性を読み、ホストが提供者ツリーに実際に持つものと突き合わせます。その処理で静かに間違えた二箇所も症状とともに書きました。",
          tags: ["IaaS", "Backend", "Reliability", "GPU", "Method"]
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
          tags: ["GPUaaS Control Plane", "Method", "Observability", "Reliability"]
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
          tags: ["GPUaaS Control Plane", "Method", "Observability", "Reliability"]
        },
        {
          title: "Instance HA ⑥: Recovery Time Would Not Fit in One Number",
          title_ko: "Instance HA ⑥: 복구 시간을 숫자 1개로 표현할 수 없었습니다",
          title_ja: "Instance HA ⑥: 復旧時間は1つの数値では表せなかった",
          url: "writing/instance-ha-6-100-seconds-is-a-service-decision.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Final part of the Instance HA design series. Recovery time broken into detection, fencing, and evacuation, coming to roughly 100 to 160 seconds, then split across stateless, database backed, and NFV services. An estimate, not a measurement, and the design marks it as needing team agreement. The shortened option is written down with its cost.",
          desc_ko: "Instance HA 설계 마지막 편. 복구 시간을 감지와 Fencing과 Evacuate 세 단계로 나눠 약 100~160초로 산정하고 Stateless와 DB와 NFV로 허용 기준을 갈랐습니다. 실측이 아니라 산정치이며 팀 합의가 필요한 값입니다. 단축안은 대가와 함께 적었습니다.",
          desc_ja: "Instance HA 設計の最終編。復旧時間を検知と Fencing と Evacuate の三段階に分けて約100〜160秒と試算し、Stateless と DB と NFV で許容基準を分けました。実測ではなく試算値で、チームの合意が要る値です。短縮案は代償と一緒に書きました。",
          tags: ["IaaS", "Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "Instance HA ⑤: Quorum Cannot Cut the Power",
          title_ko: "Instance HA ⑤: Quorum으로는 전원을 차단할 수 없습니다",
          title_ja: "Instance HA ⑤: Quorum では電源を切れない",
          url: "writing/instance-ha-5-quorum-does-not-cut-power.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 5 of the Instance HA design series. Three architectures compared on one yardstick. The original table lined them up under a single row called consensus mechanism, which hid the real difference; split into four layers, only the bottom one is empty. Galera has its own quorum, so what a DB lock fails to prevent is not split brain but a double attachment.",
          desc_ko: "Instance HA 설계 5편. 세 아키텍처를 같은 기준으로 비교했습니다. 「합의 방식」 한 줄이 차이를 가리고 있어 Membership과 Quorum 판정과 실행 Lock과 Fencing 네 층으로 갈랐더니 비어 있는 칸은 맨 아래 하나뿐이었습니다. Galera에도 자체 Quorum이 있으므로 DB Lock이 못 막는 것은 Split-Brain이 아니라 이중 접속입니다.",
          desc_ja: "Instance HA 設計の第5編。三つのアーキテクチャを同じ物差しで比べました。「合意方式」という一行が違いを隠していたため、Membership と Quorum 判定と実行 Lock と Fencing の四層に分けたところ、空いている枠は一番下の一つだけでした。Galera にも自前の Quorum があるので、DB Lock が防げないのは Split-Brain ではなく二重接続です。",
          tags: ["IaaS", "Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "Instance HA ④: The Design Asked for Fencing and the Build Kills Processes",
          title_ko: "Instance HA ④: 설계는 Fencing을 요구했고 구현은 Process를 종료합니다",
          title_ja: "Instance HA ④: 設計は Fencing を求め、実装は Process を終了する",
          url: "writing/instance-ha-4-no-fencing-no-recovery.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 4 of the Instance HA design series. The design required cutting power and confirming it went down before moving anything. The shipped build has no such confirmation, and in its place a node that decides it has failed kills the VM processes running on itself, with an exempt list for anything being moved.",
          desc_ko: "Instance HA 설계 4편. 설계는 전원을 내리고 내려갔는지 확인한 뒤에만 옮기라고 요구했습니다. 그런데 현재 구현에는 그 확인이 없고 대신 Node가 스스로 장애를 확정하면 자기 위의 VM Process를 종료합니다. 이주 중인 VM은 종료 제외 목록으로 따로 둡니다.",
          desc_ja: "Instance HA 設計の第4編。設計は電源を落として落ちたと確認できてから移すよう求めました。ところが現在の実装にはその確認がなく、代わりにノードが自分で障害を確定すると自分の上の VM プロセスを終了します。移動中の VM は除外リストで別に扱います。",
          tags: ["IaaS", "Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "Instance HA ②: Each Signal Can See Something Different",
          title_ko: "Instance HA ②: 신호마다 볼 수 있는 범위가 다릅니다",
          title_ja: "Instance HA ②: シグナルごとに見える範囲が違う",
          url: "writing/instance-ha-2-what-each-signal-can-say.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 2 of the Instance HA design series. When the observer is isolated, no amount of extra precision makes its observation trustworthy. So instead of sharpening detection we decided what each signal can actually see, putting the Agent HeartBeat highest and the EXT Probe lowest. Each of the six EXT Probe parameters carries the reason for the value it holds. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 2편. 관측자가 고립되면 정확도를 아무리 올려도 그 관측을 믿을 수 없습니다. 그래서 감지를 정교하게 만드는 대신 신호마다 볼 수 있는 범위를 정했고 Agent HeartBeat를 Highest로 EXT Probe를 Low로 두었습니다. EXT Probe 파라미터 여섯 개에는 각각 무엇을 구별하려는 값인지 근거를 붙였습니다.",
          desc_ja: "Instance HA 設計の第2編。観測者が孤立していれば精度をいくら上げてもその観測を信じられません。そこで検知を精緻にする代わりに信号ごとに見えている範囲を決め、Agent HeartBeat を Highest に、EXT Probe を Low に置きました。EXT Probe のパラメータ六つにはそれぞれ何を区別するための値かという根拠を付けました。",
          tags: ["IaaS", "Backend", "Reliability", "Method", "Operations"]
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
          tags: ["GPUaaS Control Plane", "Operations", "Cost", "Method"]
        },
        */
        {
          title: "Instance HA ①: We Judged a Live Node Dead",
          title_ko: "Instance HA ①: 살아 있는 Node를 장애로 판정했습니다",
          title_ja: "Instance HA ①: 稼働中の Node を障害と判定した",
          url: "writing/the-hard-part-of-ha-was-not-recovery.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-19", dateLabel: "Sep 19, 2026",
          desc: "Part 1 of the Instance HA design series. An L2/L3 switch failure cut the controllers from each other rather than the compute nodes, and in that state a leader controller judged a live Compute dead and fired Nova Evacuate at scale. This part covers how four network strands ended up in different states and how an observer's isolation was read as the target's failure. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 1편. L2/L3 Switch가 죽었는데 끊긴 것은 Compute가 아니라 Controller끼리의 통신이었고 그 상태에서 Leader Controller가 살아 있는 Compute를 죽었다고 판정해 Nova Evacuate가 대량 실행됐습니다. 네트워크 네 갈래가 서로 다른 상태가 되는 구조와 관측자의 고립을 대상의 장애로 읽은 경로를 정리했습니다.",
          desc_ja: "Instance HA 設計の第1編。L2/L3 スイッチが死んだとき切れたのは Compute ではなく Controller 同士の通信で、その状態で Leader Controller が生きている Compute を死んだと判定して Nova Evacuate が大量に実行されました。四本のネットワークが別々の状態になる構造と、観測者の孤立を対象の障害として読んだ経路をまとめました。",
          tags: ["IaaS", "Backend", "Reliability", "Method", "Operations"]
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
          tags: ["IaaS", "Backend", "Method", "Performance", "Reliability"]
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
          tags: ["IaaS", "Backend", "Reliability", "Method"]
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
          tags: ["IaaS", "Backend", "Reliability", "Method"]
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
          tags: ["IaaS", "Backend", "Observability", "Reliability", "Method"]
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
          tags: ["IaaS", "Backend", "Reliability", "Method"]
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
          tags: ["GPUaaS Control Plane", "Performance", "Method"]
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
          tags: ["GPUaaS Control Plane", "Kubernetes", "Reliability", "Method"]
        },
        {
          title: "Splitting One Card Meets a Latency Target the Shared Engine Never Does",
          title_ko: "공유 엔진이 한 번도 맞추지 못한 지연 목표를 카드 1장 분할로 달성했습니다",
          title_ja: "共有エンジンでは一度も満たせなかった遅延目標を、カード1枚の分割で達成した",
          url: "writing/the-ladder-that-could-not-be-climbed.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "GPU 한 장을 두 테넌트가 나눠 쓸 때, 엔진을 따로 주면 통짜 구성이 어떤 부하에서도 맞추지 못하는 139 ms 목표를 1.16과 2.31 req/s에서 맞춥니다. 그걸 알아내기 전에, 답이 이미 정해져 있던 사다리에 돈을 썼습니다. 기준도 판정도 정지 규칙도 옳았고 틀린 것은 검색 방향이었습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          desc_ja: "A10G 1 枚を 2 テナントで分け合うとき、テナントごとにエンジンを与えると 1.16 と 2.31 req/s で 139 ms の目標を満たします。共有構成は測ったどの負荷でも満たしません。それを知る前に、答えがすでに決まっていた梯子にお金を使いました。誤っていたのは基準でも判定でもなく探索の向きでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Two tenants on one A10G. An engine each meets a 139 ms premium tail target at 1.16 and 2.31 requests per second, where one shared engine misses it at every rate measured. Before finding that out I paid for a ladder whose answer was already decided: the criterion and the readings were right, the search direction was not. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "GPU", "Performance", "Method"]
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
          tags: ["GPUaaS Control Plane", "Kubernetes", "Security", "GPU"]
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
          tags: ["GPUaaS Control Plane", "Cost", "Operations", "Method"]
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
          tags: ["GPUaaS Control Plane", "GPU", "Method", "Observability"]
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
          tags: ["IaaS", "Backend", "Migration", "Method"]
        },
        {
          title: "Instance HA ③: Of Eight Failures, Only One Should Recover",
          title_ko: "Instance HA ③: 장애 8건 중 1건만 복구해야 합니다",
          title_ja: "Instance HA ③: 障害8件のうち復旧すべきなのは1件だけ",
          url: "writing/seven-of-eight-should-not-recover.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Instance HA 설계 3편. 「정말 장애인가」와 「지금 실행해도 되는가」가 한 판정에 섞여 있어 Storage 장애가 Compute 장애로 읽혔습니다. 두 질문을 Phase 1과 Phase 2로 가르고 판정 순서를 의사코드로 고정했습니다. 같은 기준으로 시나리오 여덟 개를 판정하니 Fencing 1건에 Hold 7건이었습니다.",
          desc_ja: "Instance HA 設計の第3編。「本当に障害か」と「今実行してよいか」が一つの判定に混ざり、Storage の障害が Compute の障害として読まれていました。二つを Phase 1 と Phase 2 に分け、判定順序を擬似コードで固定しました。同じ基準で八つのシナリオを判定すると Fencing 1 件と Hold 7 件でした。",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 3 of the Instance HA design series. Asking whether a node failed and whether recovery may run were welded into one verdict, which let a storage fault read as a compute fault. Splitting them into Phase 1 and Phase 2 and pinning the order in pseudocode left one fencing and seven holds across eight scenarios. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Reliability", "Method"]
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
          tags: ["GPUaaS Control Plane", "Verification", "Method", "GPU"]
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
          tags: ["IaaS", "Backend", "Concurrency", "Reliability", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Method", "Observability"]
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
          tags: ["IaaS", "Backend", "Observability", "Reliability", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Concurrency", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Method", "Verification"]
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
          tags: ["IaaS", "Backend", "Performance", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Method"]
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
          tags: ["IaaS", "Backend", "Frontend", "Performance", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Method"]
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
          tags: ["IaaS", "Backend", "Performance", "Method"]
        },
        {
          title: "Listing Volumes: 10min Timeout → P99 23ms",
          title_ko: "Volume 목록 조회: 10min Timeout → P99 23ms",
          title_ja: "Volume一覧取得：10min Timeout → P99 23ms",
          url: "writing/slow-screens-1-volume-list.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "관리 Volume 목록 조회가 부하 테스트에서 54건 중 45건 Timeout으로 실패했습니다. 고친 뒤 여섯 구성을 같은 부하로 따로 측정하니, 평균을 가장 크게 줄인 것은 Cache였고 Cache를 둔 채 병렬로 바꾸면 median과 P99가 반대로 움직였습니다. 느린 화면 연작 01.",
          desc_ja: "管理ボリューム一覧が 6 回に 5 回 Timeout しました。直したあと構成を 6 通りに分けて同じ負荷で測ると、秒を最も減らしたのは Cache 1 つで、並列化は中央値と裾を逆方向に動かしました。連載「遅い画面」①。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "An admin volume list timed out five runs out of six. Measured across six configurations under the same load: one cache bought the largest drop in seconds, and parallelising moved the median and the tail in opposite directions. Slow Screens, part one. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Method"]
        },
        {
          title: "Going Parallel Made the Volume List p99 1.85 Times Worse",
          title_ko: "병렬화하자 Volume 목록의 p99가 1.85배로 늘었습니다",
          title_ja: "並列化したら Volume 一覧の p99 が1.85倍に悪化した",
          url: "writing/parallelism-made-the-tail-worse.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Cache 설정을 고정한 채 순차를 병렬로 바꾸니 P99가 42.6s에서 79.0s로 나빠졌습니다. computeIfAbsent 안에서 외부 API를 부르면 그 자리가 잠깁니다. 여섯 구성을 같은 조건으로 재고 나서야 보였습니다. Volume/Snapshot 조회 성능 개선 연작 02.",
          desc_ja: "キャッシュ設定を固定したまま逐次を並列に変えると、p99 が 42.6 秒から 79.0 秒へ悪化した。computeIfAbsent の中で外部 API を呼ぶとそのビンがロックされる。6 構成を同条件で測って初めて見えたこと。連載「遅い画面」⑤。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "With the cache held fixed, going parallel took p99 from 42.6s to 79.0s. An external call inside computeIfAbsent, and the six-configuration test that made it visible. Slow Screens, part five. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Method"]
        },
        {
          title: "Reclaim Admitted the Owner in 120 ms. The Device Came 10 Seconds Later.",
          title_ko: "Reclaim으로 소유자가 120ms 만에 입장했습니다. 장치는 10s 뒤에 할당되었습니다.",
          title_ja: "Reclaim で所有者は 120ms で受け入れられた。デバイスが割り当てられたのは 10s 後だった。",
          url: "writing/gpu-quota-control-plane.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "테넌트 예산을 한 번 선언하고 일의 종류마다 다른 엔진이 집행합니다. Kueue의 회수 손잡이를 같은 원장에서 양방향으로 쟀더니, 끄면 낭비 0에 소유자 10.1s 대기, 켜면 120 ms 입장에 39.3 GPU-초 폐기였습니다. 그 두 번째 숫자에 대한 첫 발표가 「왜」를 틀렸고 적대적 리뷰가 만든 대조 실험이 그것을 고쳤습니다. 숫자는 살아남고 메커니즘은 죽었습니다.",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A tenant GPU budget declared once and enforced where the work is admitted. Kueue reclaim measured both ways on one ledger: 0 wasted GPU-seconds against 39.3, and what the admission figure turned out not to mean.",
          tags: ["GPUaaS Control Plane", "Kubernetes", "GPU", "Design"]
        },
        {
          title: "A Stopped Kubelet Quarantined the Node in 46 Seconds",
          title_ko: "Kubelet이 멈추자 46s 만에 Node가 격리되었습니다",
          title_ja: "Kubelet が停止すると 46s で Node が隔離された",
          url: "writing/gpu-node-readiness.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "GPU Node의 「Ready」가 무엇에 대한 주장이어야 하는지를 CRD로 명시했습니다. 관측을 먼저 집행을 나중에 두 단계로 만들었고 cordon·유예 기간·결함 신호 트리거·자동 drain 네 가지는 미룬 것이 아니라 거절했습니다. kind 워커의 kubelet을 멈추자 Ready → Quarantine → Ready가 0s·46s·48초에 나왔고 그 46초가 컨트롤러가 아니라는 것은 측정이 아니라 설계에서 읽은 것이라고 적었습니다.",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Node readiness as an explicit CRD phase rather than an operational assumption. Observation first, then one taint, and four things declined on purpose.",
          tags: ["GPUaaS Control Plane", "Kubernetes", "GPU", "Observability"]
        },
        {
          title: "Thirteen Write-Ups, and Two Results That Came Out Backwards",
          title_ko: "글 13편과 예상과 반대로 나온 결과 2건",
          title_ja: "13本の記事と、予想とは逆に出た2つの結果",
          url: "writing/iaas-backend-performance.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four screens that each looked like a slow query and were not, six configurations measured one at a time, and the two results that came out the opposite way round from what the review expected. English only.",
          tags: ["IaaS", "Backend", "Performance", "Method"]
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
          tags: ["GPUaaS Control Plane", "Kubernetes", "Observability", "GPU"]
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
          tags: ["Admission Control", "Design"]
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
          tags: ["TTL", "Design"]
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
          tags: ["Timeout", "Performance"]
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
          tags: ["Grace Period", "Design"]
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
          tags: ["Bin Lock", "Performance"]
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
          tags: ["Apdex", "Performance"]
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
          tags: ["SSE", "Performance"]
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
          tags: ["Harness", "Performance"]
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
          tags: ["Percentile", "Performance"]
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
          tags: ["Fail-closed", "Design"]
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
          tags: ["Arm", "Performance"]
        }
      ]
    }
  };

  // News items are filtered by year — derive a "#YYYY" tag from each date.
  DATA.news.items.forEach(function (it) {
    if (!it.tags) it.tags = [String(it.date).slice(0, 4)];
  });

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

  function cardMini(it) {
    return (
      '<div class="dated-card' + (it.github ? " has-gh" : "") + '"><a class="mini-line-card" href="' + BASE + esc(it.url) + '">' +
      '<h3 class="notranslate">' + esc(f(it, "title")) + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" + sourceTag(it) +
      "<p>" + esc(f(it, "desc")) + "</p></a>" + prLink(it) + "</div>"
    );
  }

  /* 섹션 Index는 **행**으로 그린다.
     카드 격자였을 때는 열세 장이 전부 같은 무게로 서 있고 카드마다 요약이 네댓 줄이라
     "먼저 읽을 것"이 보이지 않았다. 행으로 바꾸면 제목이 왼쪽 한 줄로 정렬돼 훑는 축이 하나가
     되고 요약을 한 줄로 자르면 행 높이가 균일해져 눈이 흔들리지 않는다. 테두리도 사라진다.
     날짜·배지는 **제목 위**에 둔다(사용자 지시, 2026-09-11). 왼쪽 칸에 두면 훑는 축이 둘이 된다. */
  function cardArticle(it) {
    /* 날짜는 목록에서 빼고 상세 쪽에만 둔다(사용자 지시, 2026-09-12).
       배지가 없으면 `.entry-meta` 자체를 안 그린다 — 빈 칸이 남으면 행 높이만 들쭉날쭉해진다. */
    var badge = sourceTag(it);
    return (
      '<div class="entry-wrap' + (it.github ? " has-gh" : "") + '"><a class="entry-row" href="' + BASE + esc(it.url) + '">' +
      (badge ? '<div class="entry-meta">' + badge + "</div>" : "") +
      '<div class="entry-main">' +
      '<h2 class="entry-title notranslate">' + esc(f(it, "title")) + "</h2>" +
      '<p class="entry-desc">' + esc(f(it, "desc")) + "</p></div></a>" + prLink(it) + "</div>"
    );
  }

  function cardNews(it) {
    return (
      '<div class="news-row">' +
      '<span class="date notranslate">' + esc(dateLabel(it)) + "</span>" +
      "<p>" + linkify(esc(f(it, "text")), it.links) + "</p></div>"
    );
  }

  /* A news line names its pull request or project; each name in it.links becomes a link in every language.
     The label is matched after escaping, so a label must be plain text that appears as is in each translation.
     Links are listed in text order, and each search starts after the previous link.
     Otherwise a label such as "kubernetes" would match inside an earlier "kubernetes-sigs" link. */
  function linkify(html, links) {
    var from = 0;
    (links || []).forEach(function (l) {
      var label = esc(l[0]), url = /^https?:/.test(l[1]) ? l[1] : BASE + l[1];
      var ext = /^https?:/.test(l[1]) ? ' target="_blank" rel="noopener noreferrer"' : "";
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
      '<div class="project-image" aria-hidden="true"></div>' +
      '<div class="card-content"><div class="project-top"><div>' +
      '<h3 class="card-title notranslate">' + title + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" +
      '<div class="card-chips"><span class="card-source author notranslate">' + esc(it.authors) + "</span></div>" +
      '</div><div class="project-actions notranslate">' + repo + "</div></div>" +
      /* The stack chips moved to each project's own page (user request, 2026-11-26). */
      '<div class="detail-block"><p>' + esc(f(it, "desc")) + "</p></div>" +
      "</div></article></div>"
    );
  }

  /* Open Source rows link the pull request itself, since the merged change is the evidence.
     A case study under Writing, when one exists, is a second link beside the row, not inside it. */
  var OSS_L = ({
    ko: { post: "사례 글", by: "{a}의 PR", byReport: "{a}의 PR, {r}의 제보에 이어서",
          link: { comment: "댓글", review: "리뷰", approve: "승인 리뷰", retest: "재검증 댓글", report: "최초 제보", branch: "수정 브랜치" } },
    ja: { post: "事例記事", by: "{a} の PR", byReport: "{a} の PR、{r} の報告に続いて",
          link: { comment: "コメント", review: "レビュー", approve: "承認レビュー", retest: "再検証コメント", report: "最初の報告", branch: "修正ブランチ" } }
  })[LANG] || { post: "Case study", by: "PR by {a}", byReport: "PR by {a}, following {r}'s report",
          link: { comment: "Comment", review: "Review", approve: "Approving review", retest: "Re-test comment", report: "Original report", branch: "Fix branch" } };

  /* The kind is drawn like the tag filter above the list, so the row keeps the site's look (user decision, 2026-12-08).
     Projects label the same kind differently (kind/bug, bug, [Bugfix]), so one name per kind is used here. */
  function kindChip(it) {
    return it.kind ? '<span class="kind-pill notranslate">' + esc(it.kind) + "</span>" : "";
  }

  function prChips(it) {
    return '<span class="card-chips">' +
      '<span class="card-source project notranslate">' + esc(it.repo) + "</span>" + kindChip(it) + "</span>";
  }

  function prPost(it) {
    if (!it.post) return "";
    return '<a class="pr-post" href="' + BASE + esc(it.post) + '">' + esc(OSS_L.post) + " →</a>";
  }

  function ext(url, cls, text) {
    return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
  }

  /* The title starts with #number in pink, and the number links the pull request itself (user decision, 2026-12-08).
     The title link stretches over the whole row, so the row stays one click target while the number keeps its own link. */
  function prTitle(it, href, title) {
    return '<h2 class="entry-title notranslate">' + ext(it.github, "pr-num", "#" + it.number) + " " +
      ext(href, "row-link", esc(title)) + "</h2>";
  }

  function cardPR(it) {
    var desc = f(it, "desc");
    return (
      '<div class="entry-wrap pr-row"><div class="entry-row">' +
      '<div class="entry-meta">' + prChips(it) + '<span class="card-date notranslate">' + esc(dateLabel(it)) + "</span></div>" +
      '<div class="entry-main">' + prTitle(it, it.github, it.title) +
      (desc ? '<p class="entry-desc">' + esc(desc) + "</p>" : "") + "</div></div>" + prPost(it) + "</div>"
    );
  }

  /* The featured cards lead with the repository and number, which a reader can check on GitHub. */
  function cardPRFeatured(it) {
    return (
      '<div class="dated-card pr-card"><a class="mini-line-card" href="' + esc(it.github) + '" target="_blank" rel="noopener noreferrer">' +
      '<h3 class="notranslate">' + esc(it.repo) + " #" + it.number + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it)) + "</span>" +
      '<span class="card-chips">' + kindChip(it) + "</span>" +
      "<p>" + esc(f(it, "desc")) + "</p></a>" + prPost(it) + "</div>"
    );
  }

  /* A Testing or Feedback row opens my own comment or review, since that is what I did.
     Co-authored marks a row whose pull request carries commits I wrote or a Co-authored-by trailer for me.
     The pull request, its change and its numbers stay its author's, so the author is named under the title. */
  function cardContrib(it) {
    var credit = (it.reporter ? OSS_L.byReport : OSS_L.by).replace("{a}", it.author).replace("{r}", it.reporter || "");
    var links = (it.links || []).map(function (l) {
      return ext(l.url, "pr-post" + (l.label ? " notranslate" : ""), esc(l.label || OSS_L.link[l.k]) + " →");
    }).join("");
    return (
      '<div class="entry-wrap pr-row"><div class="entry-row">' +
      '<div class="entry-meta"><span class="card-chips"><span class="card-source project notranslate">' + esc(it.repo) + "</span>" +
      (it.coauthored ? '<span class="kind-pill notranslate">Co-authored</span>' : "") + "</span>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it)) + "</span></div>" +
      '<div class="entry-main">' + prTitle(it, it.evidence, f(it, "title")) +
      '<p class="entry-desc oss-credit notranslate">' + esc(credit) + "</p>" +
      '<p class="entry-desc">' + esc(f(it, "desc")) + "</p></div></div>" + links + "</div>"
    );
  }

  window.renderOpenSourceContrib = function (key, el) {
    if (!el || !DATA[key]) return;
    el.innerHTML = DATA[key].items.map(cardContrib).join("");
  };

  window.renderOpenSourceFeatured = function (el) {
    if (!el || !DATA.opensource) return;
    el.innerHTML = DATA.opensource.items
      .filter(function (it) { return it.rank; })
      .sort(function (a, b) { return a.rank - b.rank; })
      .map(cardPRFeatured).join("");
  };

  var CARDS = { mini: cardMini, article: cardArticle, news: cardNews, project: cardProject, pr: cardPR };

  /* Generic renderer.
     opts: { card, limit (0=all), tagRow (element|null), allLabel }
       allLabel: label for the leading "show-all" button ("Recent"/"All"/"Main Project"…)
                 pass null/false to omit it (only the real tags are shown). */
  function render(key, cardsEl, opts) {
    var sec = DATA[key];
    if (!sec || !cardsEl) return;
    opts = opts || {};
    var limit = opts.limit || 0;
    var card = CARDS[opts.card] || cardMini;
    var tagRowEl = opts.tagRow || null;
    var hasAll = !(opts.allLabel === null || opts.allLabel === false);
    var allLabel = hasAll ? (opts.allLabel || "Recent") : null;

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

    /* 태그는 **제목 아래 가로 버튼 줄**로 그린다(사용자 지시, 2026-09-12).
       묶음(Term·Kind)과 개수는 그대로 두고 줄을 감는 대신 가로로 민다 — 25개가 세 줄로 감기면
       목록이 그만큼 아래로 밀린다. 홈에는 태그 줄 자체가 없다 — 미리보기 5건에 필터는 번잡하기만 하다. */

    function countOf(tag) {
      if (tag === allLabel) return sec.items.length;
      return sec.items.filter(function (it) { return (it.tags || []).indexOf(tag) !== -1; }).length;
    }

    function facetRow(t, active) {
      return (
        '<button type="button" class="facet' + (active ? " active" : "") + '" data-tag="' + esc(t) + '">' +
        '<span class="facet-label">' + esc(t) + "</span>" +
        '<span class="n">' + countOf(t) + "</span></button>"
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
      var html = hasAll ? facetRow(allLabel, initial === allLabel) : "";
      if (groups) {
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
        /* 묶음이 하나뿐이면 이름표는 군더더기다 — 버튼만 낸다. */
        var oneGroup = shown.length === 1;
        shown.forEach(function (name) {
          // 묶음 안에서는 **개수 많은 순**으로. 큰 덩어리가 먼저 보여야 훑는 값이 있다.
          // 같은 개수면 이름순 — 순서가 실행마다 바뀌면 "어디 있었더라"가 매번 새로 시작된다.
          var inGroup = groups[name]
            .filter(function (t) { return tagList.indexOf(t) !== -1; })
            .sort(function (a, b) { return countOf(b) - countOf(a) || a.localeCompare(b); });
          if (!inGroup.length) return;
          html += '<div class="facet-group">' +
                  (oneGroup ? "" : "<h3>" + esc(name) + "</h3>") +
                  inGroup.map(function (t) { return facetRow(t, t === initial); }).join("") + "</div>";
        });
        var rest = tagList.filter(function (t) { return !placed[t]; })
          .sort(function (a, b) { return countOf(b) - countOf(a) || a.localeCompare(b); });
        if (rest.length) {
          html += '<div class="facet-group"><h3>' + esc("Other") + "</h3>" +
                  rest.map(function (t) { return facetRow(t, t === initial); }).join("") + "</div>";
        }
      } else {
        html += '<div class="facet-group">' +
                tagList.slice()
                  .sort(function (a, b) { return countOf(b) - countOf(a) || a.localeCompare(b); })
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

    function draw(tag) {
      var items = sortItems(sec.items);
      if (tag && tag !== allLabel) {
        items = items.filter(function (it) { return (it.tags || []).indexOf(tag) !== -1; });
      }
      if (limit > 0) items = items.slice(0, limit);
      cardsEl.innerHTML = items.map(card).join("");
    }

    if (tagRowEl) {
      tagRowEl.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-tag]");
        if (!btn) return;
        var bs = tagRowEl.querySelectorAll(".facet");
        for (var i = 0; i < bs.length; i++) bs[i].classList.remove("active");
        btn.classList.add("active");
        /* 누른 칩이 줄 밖으로 반쯤 걸쳐 있으면 안으로 끌어 온다. 어느 것을 눌렀는지 안 보이면
           방금 한 일이 지워진다. */
        if (btn.scrollIntoView) btn.scrollIntoView({ inline: "nearest", block: "nearest" });
        draw(btn.getAttribute("data-tag"));
      });
    }

    draw(initial);
  }

  window.renderSection = render;

  /* Convenience wrappers (Home uses #Recent, index pages use #All). */
  window.renderHomeSection = function (key, cardsEl, limit, tag) {
    render(key, cardsEl, { card: "mini", limit: limit || 5, allLabel: "Recent", tag: tag });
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
      for (var i = 0; i < a.length; i++) if (tags.indexOf(a[i]) >= 0) n += 1 / df[a[i]];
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
