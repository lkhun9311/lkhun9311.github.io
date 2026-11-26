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

  /* 되풀이되는 짧은 라벨은 항목마다 번역하지 않는다.
     여러 군데에 같은 「Personal project」가 있는데
     항목마다 `sourceLabel_ko` 를 달면 곧 그중 하나만 고쳐지는 날이 온다. */
  var LABEL_KEY = {
    "Company Work": "cards.company", "Company work": "cards.company",
    "Main Project": "cards.main", "Solo": "cards.solo", "Company": "cards.companyAuthor",
    "Personal project": "cards.personal", "Open source": "cards.oss",
    "Open Source Contribution": "cards.oss"
  };

  function trLabel(v) {
    return LABEL_KEY[v] ? tr(LABEL_KEY[v], v) : v;
  }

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
      items: [
        { date: "2026-11-23", dateLabel: "Nov 23, 2026",
          text: "Merged volcano-sh/volcano#6364: a PodGroup whose subgroup policies have a labelSelector and no matchLabelKeys is now scheduled instead of being skipped by the gang check in every cycle.",
          text_ko: "volcano-sh/volcano#6364 병합: labelSelector만 있고 matchLabelKeys가 없는 subgroup 정책의 PodGroup이 이제 gang 검사에서 매 주기 건너뛰어지지 않고 스케줄됩니다.",
          text_ja: "volcano-sh/volcano#6364 がマージされました。labelSelector だけで matchLabelKeys のない subgroup ポリシーを持つ PodGroup が、gang チェックで毎サイクルスキップされず、スケジュールされるようになります。" },
        { date: "2026-11-23", dateLabel: "Nov 23, 2026",
          text: "Merged kubernetes-sigs/lws#1341: rolling a LeaderWorkerSet back to its previous template during a rolling update now reuses that template's ControllerRevision instead of creating a second one.",
          text_ko: "kubernetes-sigs/lws#1341 병합: 롤링 업데이트 도중 LeaderWorkerSet을 이전 템플릿으로 되돌리면, 같은 템플릿의 ControllerRevision을 하나 더 만들지 않고 기존 것을 재사용합니다.",
          text_ja: "kubernetes-sigs/lws#1341 がマージされました。ローリングアップデートの途中で LeaderWorkerSet を前のテンプレートに戻すと、同じテンプレートの ControllerRevision を 2 つ目として作らず、既存のものを再利用します。" },
        { date: "2026-11-22", dateLabel: "Nov 22, 2026",
          text: "Merged ros-controls/ros2_control#3814: handles gain int64 and uint64 types that read back 64-bit values exactly, so a 64-bit id or nanosecond timestamp no longer needs two uint32 interfaces.",
          text_ko: "ros-controls/ros2_control#3814 병합: 핸들에 int64와 uint64 타입이 추가되어 64비트 값을 정확히 읽을 수 있으므로, 64비트 id나 나노초 타임스탬프를 uint32 인터페이스 두 개로 나누지 않아도 됩니다.",
          text_ja: "ros-controls/ros2_control#3814 がマージされました。ハンドルに int64 と uint64 の型が加わり、64 ビットの値を正確に読み戻せるため、64 ビットの id やナノ秒のタイムスタンプを uint32 のインターフェース 2 つに分ける必要がなくなります。" },
        { date: "2026-11-19", dateLabel: "Nov 19, 2026",
          text: "Merged kubernetes-sigs/kwok#1816: node.CumulativeUsage now keeps a separate running total for each resource of a node, so a node's GPU counter no longer follows its CPU counter.",
          text_ko: "kubernetes-sigs/kwok#1816 병합: node.CumulativeUsage가 노드의 자원마다 누적값을 따로 두어, 노드의 GPU 카운터가 더 이상 CPU 카운터를 따라가지 않습니다.",
          text_ja: "kubernetes-sigs/kwok#1816 がマージされました。node.CumulativeUsage がノードのリソースごとに累積値を別々に持つようになり、ノードの GPU カウンターが CPU カウンターに追従しなくなりました。" },
        { date: "2026-11-18", dateLabel: "Nov 18, 2026",
          text: "Merged llm-d/llm-d-router#4310: with the offloading (P2P) KV connector over HTTP, the sidecar now reports the prefill pod's cached token count to the client instead of the decode pod's.",
          text_ko: "llm-d/llm-d-router#4310 병합: offloading(P2P) KV 커넥터의 HTTP 경로에서 사이드카가 클라이언트에 Decode Pod 대신 Prefill Pod의 cached token 수를 보고합니다.",
          text_ja: "llm-d/llm-d-router#4310 がマージされました。offloading(P2P) KV コネクタの HTTP 経路で、サイドカーがクライアントへ Decode Pod ではなく Prefill Pod の cached token 数を報告します。" },
        { date: "2026-11-18", dateLabel: "Nov 18, 2026",
          text: "Merged llm-d/llm-d-router#4259: make env-dev-kind now passes multiple plain flags in VLLM_EXTRA_ARGS_E, _P and _D to the model server as separate arguments.",
          text_ko: "llm-d/llm-d-router#4259 병합: make env-dev-kind가 VLLM_EXTRA_ARGS_E, _P, _D의 여러 일반 플래그를 모델 서버에 별개 인자로 전달합니다.",
          text_ja: "llm-d/llm-d-router#4259 がマージされました。make env-dev-kind が VLLM_EXTRA_ARGS_E、_P、_D の複数の通常フラグをモデルサーバーへ別々の引数として渡します。" },
        { date: "2026-11-18", dateLabel: "Nov 18, 2026",
          text: "Merged llm-d/llm-d-router#4258: in pull mode the precise prefix cache producer now subscribes to each pod's KV events without explicit dataLayer wiring.",
          text_ko: "llm-d/llm-d-router#4258 병합: Pull Mode에서 Precise Prefix Cache Producer가 dataLayer 설정 없이도 Pod마다 KV event를 구독합니다.",
          text_ja: "llm-d/llm-d-router#4258 がマージされました。Pull モードで Precise Prefix Cache の Producer が dataLayer の設定なしでも Pod ごとに KV イベントを購読します。" },
        { date: "2026-11-17", dateLabel: "Nov 17, 2026",
          text: "Merged llm-d/llm-d-inference-sim#920: the simulator and its dataset tool now exit 1 when they fail to start, and one failed data-parallel rank stops the others, while a requested stop still exits 0.",
          text_ko: "llm-d/llm-d-inference-sim#920 병합: 시뮬레이터와 dataset tool이 시작에 실패하면 이제 1로 종료하고, 데이터 병렬 rank 하나가 실패하면 나머지가 멈춥니다. 요청된 종료는 여전히 0입니다.",
          text_ja: "llm-d/llm-d-inference-sim#920 がマージされました。シミュレーターと dataset tool は起動に失敗すると 1 で終了し、データ並列の rank が 1 つ失敗すると残りが止まります。要求された停止は引き続き 0 です。" },
        { date: "2026-11-17", dateLabel: "Nov 17, 2026",
          text: "Merged llm-d/llm-d-inference-sim#915: the simulator now counts a request as started only after tokenization and validation, so a rejected request no longer reaches the running gauge or the latency histograms.",
          text_ko: "llm-d/llm-d-inference-sim#915 병합: 시뮬레이터가 토큰화와 검증을 마친 뒤에만 요청을 시작된 것으로 세어, 거절된 요청이 running gauge와 지연 histogram에 들어가지 않습니다.",
          text_ja: "llm-d/llm-d-inference-sim#915 がマージされました。シミュレーターはトークン化と検証を終えた後にだけリクエストを開始済みとして数え、拒否されたリクエストが running gauge と遅延ヒストグラムに入らなくなります。" },
        { date: "2026-09-21", dateLabel: "Sep 21, 2026",
          text: "Rewrote the Instance HA series against eighteen implementation documents. Each part now shows where what the design asked for and what was actually built came apart.",
          text_ko: "Instance HA 연작을 구현 기록 열여덟 건과 맞대어 다시 썼습니다. 설계가 요구한 것과 실제로 만들어진 것이 갈라지는 지점을 편마다 드러냈습니다.",
          text_ja: "Instance HA の連作を実装記録十八件と突き合わせて書き直しました。設計が求めたものと実際に作られたものが分かれる地点を編ごとに示しました。" },
        { date: "2026-09-20", dateLabel: "Sep 20, 2026",
          text: "Published the Instance HA design series in three languages. It starts with one observation point calling a live node dead. Everything after that is about dividing up the grounds for a decision.",
          text_ko: "Instance HA 설계 연작을 세 언어로 냈습니다. 관측 지점 하나를 믿어 살아 있는 Node를 죽었다고 판정한 것이 시작입니다. 그 뒤로는 전부 판단의 근거를 나누는 이야기입니다.",
          text_ja: "Instance HA 設計の連作を三言語で公開しました。観測地点を一つ信じて生きているノードを死んだと判定したのが始まりです。そのあとはすべて判断の根拠を分ける話です。" },
        { date: "2026-09-13", dateLabel: "Sep 13, 2026",
          text: "Published \u201cLogging Out When Validation Fails Evicts Only the Busiest Users\u201d in three languages. The browser drives the polling, so the check is stopped at exactly the moments that are risky.",
          text_ko: "‘Session 검증이 실패할 때 로그아웃하면 가장 열심히 쓰는 사용자만 쫓겨납니다’를 세 언어로 냈습니다. Polling을 브라우저가 돌리므로 정작 위험한 순간에는 그 검사가 멈춰 있습니다.",
          text_ja: "「セッション検証が失敗したときにログアウトさせると、最も熱心に使う人だけが追い出されます」を三言語で公開しました。ポーリングを回すのはブラウザなので、危険な瞬間にこそその検査は止まっています。" },
        { date: "2026-09-07", dateLabel: "Sep 7, 2026",
          text: "Korean, English and Japanese are now written, not machine-translated: the menus, the section pages and every card carry authored text.",
          text_ko: "한국어 · 영어 · 일본어를 기계번역이 아니라 손으로 씁니다. 메뉴와 목록 페이지, 카드 문구까지 사람이 쓴 문장으로 바뀌었습니다.",
          text_ja: "韓国語・英語・日本語を機械翻訳ではなく人が書きます。メニューと一覧ページ、カードの文言まで書き下ろしに変えました。" },
        { date: "2026-02-06", dateLabel: "Feb 6, 2026",
          text: "Started building a Kubernetes-native GPUaaS platform control plane.",
          text_ko: "Kubernetes 기반 GPUaaS 플랫폼 Control Plane을 만들기 시작했습니다.",
          text_ja: "Kubernetes ネイティブな GPUaaS プラットフォームのコントロールプレーンを作り始めました。" },
        { date: "2026-02-01", dateLabel: "Feb 1, 2026",
          text: "Built this technical homepage with GitHub Pages.",
          text_ko: "이 기술 홈페이지를 GitHub Pages로 만들었습니다.",
          text_ja: "この技術ホームページを GitHub Pages で作りました。" }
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
          label: "Main Project",
          title: "GPUaaS Platform Control Plane: Kubernetes-native AI Infrastructure",
          title_ko: "GPUaaS 플랫폼 Control Plane: Kubernetes 기반 AI 인프라",
          title_ja: "GPUaaS プラットフォームのコントロールプレーン: Kubernetes ネイティブな AI インフラ",
          authors: "Solo",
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
          label: "Company Work",
          title: "IaaS Backend Engineering: Cloud Control Plane and Operations",
          title_ko: "IaaS 백엔드 엔지니어링: 클라우드 Control Plane과 운영",
          title_ja: "IaaS バックエンドエンジニアリング: クラウドのコントロールプレーンと運用",
          authors: "Company",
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
        "Project": ["GPUaaS Control Plane", "IaaS Backend", "Open Source"],
        /* The upstream projects behind the Open Source posts, one button each. */
        "Open Source": ["llm-d", "Volcano", "LWS", "KWOK", "ros2_control"],
        "Area": ["GPU", "Kubernetes", "Backend", "IaaS", "Control Plane"],
        "Perspective": ["Method", "Observability", "Reliability", "Performance",
                "Security", "Cost", "Operations", "Migration"]
      },
      items: [
        /* archived 2026-11-23: product-retrieval-09-crop-before-search.ko
        {
          title: "Product Retrieval 09. Searching a whole room photo found one product in ten",
          title_ko: "상품 검색 09. 방 사진을 통째로 검색해 상품 10개 중 1개를 찾았습니다",
          url: "writing/product-retrieval-09-crop-before-search.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "On 205 IKEA room photos, searching the whole photo put 11.8% of each room's products in the top 10. Detecting objects, searching each crop and merging by rank raised that to 24.8% (+0.1295, 95% interval +0.1116 to +0.1475). The settings were chosen after seeing aggregate numbers, so this is exploratory. Korean only.",
          desc_ko: "IKEA 방 사진 205장을 통째로 검색하면 상위 10개에 방에 있는 상품의 11.8%가 들어왔습니다. 검출기로 잘라 검색하고 순위로 합치자 24.8%였습니다. 설정을 결과를 본 뒤에 골라 탐색 결과로만 보고합니다.",
          tags: ["Product Retrieval Studio", "Method"]
        },
        */
        /* archived 2026-11-23: product-retrieval-08-graded-labels.ko
        {
          title: "Product Retrieval 08. Graded relevance labels are not adopted for now",
          title_ko: "상품 검색 08. 세 단계 판단은 지금 적용하지 않습니다",
          url: "writing/product-retrieval-08-graded-labels.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Industry datasets collect graded relevance, but people disagree at the boundaries. Simulated corrections cannot produce a similar label and the preregistered target is same-product R@5, so M1 keeps two levels. A 200-pair pilot and its pass criteria are fixed in advance. Korean only.",
          desc_ko: "업계는 판단을 여러 단계로 받지만 경계에서 의견이 갈립니다. 모의 교정은 유사를 만들 수 없고 사전등록 기준과도 맞지 않아 M1은 두 단계로 두었습니다. 200쌍 시험과 통과 기준을 먼저 정했습니다.",
          tags: ["Product Retrieval Studio", "Method", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-07-noisy-corrections.ko
        {
          title: "Product Retrieval 07. With 20% of simulated corrections wrong, R@5 fell from 0.857 to 0.299",
          title_ko: "상품 검색 07. 모의 교정의 20%가 틀리자 R@5가 0.857에서 0.299로 떨어졌습니다",
          url: "writing/product-retrieval-07-noisy-corrections.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Flipping 20% of simulated answers dropped one seed to R@5 0.2985 at 100 labels, and the 3,000-label mean stayed below baseline. Because positives are rare, a 20% flip makes about 80% of positive labels fake by calculation. A deployment gate on R@5, positive-label rate and R@1 is designed but not built. Korean only.",
          desc_ko: "모의 교정의 20%를 뒤집자 라벨 100개에서 R@5가 0.2985까지 떨어진 seed가 있었습니다. 정답이 드물어서 뒤집기 20%가 정답 라벨에서는 계산상 80%의 오염이 됩니다. R@5, 정답 라벨 비율, R@1을 확인하는 배포 게이트를 설계했고 아직 구현하지 않았습니다.",
          tags: ["Product Retrieval Studio", "Method", "Operations"]
        },
        */
        /* archived 2026-11-23: product-retrieval-06-learning-curve.ko
        {
          title: "Product Retrieval 06. 108 runs and the R@5 0.887 target was not reached",
          title_ko: "상품 검색 06. 108번 실행했지만 목표 R@5 0.887에 미치지 못했습니다",
          url: "writing/product-retrieval-06-learning-curve.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "All 108 preregistered runs completed. No seed reached validation R@5 0.887 within 3,000 labels, and the one-time test check came in at +0.0096 over baseline, 0.0204 short of the success line. The small gain reproduced on both splits; the +0.03 target did not. Korean only.",
          desc_ko: "사전등록한 108개 조건을 모두 실행했습니다. 어느 seed도 라벨 3,000개까지 목표 R@5 0.887에 도달하지 못했습니다. 한 번 연 시험셋에서도 기준선보다 0.0096 높아 성공 기준에 0.0204 모자랐습니다.",
          tags: ["Product Retrieval Studio", "Method"]
        },
        */
        /* archived 2026-11-23: product-retrieval-05-reranker-features.ko
        {
          title: "Product Retrieval 05. A reranker stuck at R@5 0.858 even with 100,000 labels",
          title_ko: "상품 검색 05. 라벨 10만 개로도 R@5가 0.858에 머문 재정렬 모델",
          url: "writing/product-retrieval-05-reranker-features.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Rerankers fed score features and image statistics stayed at R@5 0.858 even with 33 times the label budget, because every feature came from the cosine similarity the search had already used. Feeding the vector components directly (v2) was the first model that improved as labels grew. Korean only.",
          desc_ko: "점수와 이미지 통계를 넣은 재정렬 모델은 라벨을 예산의 33배로 늘려도 R@5가 0.858에 머물렀습니다. 특징이 모두 검색이 이미 쓴 코사인 유사도에서 나왔기 때문입니다. 벡터 성분을 직접 넣은 v2에서 처음으로 라벨이 늘수록 R@5가 올랐습니다.",
          tags: ["Product Retrieval Studio", "Method", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-04-event-labels.ko
        {
          title: "Product Retrieval 04. Candidates nobody clicked are not negative labels",
          title_ko: "상품 검색 04. 누르지 않은 후보는 오답 라벨로 쓰지 않습니다",
          url: "writing/product-retrieval-04-event-labels.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Only match and not-match become labels; skips and no-response do not. When judgements on the same candidate disagree, the last one within a session wins and sessions vote, with the winning share kept as a weight. Simulated corrections produced no conflicts. Korean only.",
          desc_ko: "\"맞다\"와 \"아니다\"만 라벨이 됩니다. 건너뛰기와 무반응은 라벨을 만들지 않습니다. 같은 후보에 판단이 엇갈리면 세션 안에서는 고친 판단을, 세션 사이에서는 다수결을 씁니다. 모의 교정에서는 충돌이 없었습니다.",
          tags: ["Product Retrieval Studio", "Method", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-03-preregistration.ko
        {
          title: "Product Retrieval 03. Fixing the order to collect 3,000 correction labels before running",
          title_ko: "상품 검색 03. 교정 라벨 3,000개를 모을 순서를 미리 정했습니다",
          url: "writing/product-retrieval-03-preregistration.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Before the experiment, a contract fixed how candidates are picked for labels (alternating across three rank bands), nine measurement points from 100 to 3,000, and the target of validation R@5 0.887. Same seed, same labels and same answers. Korean only.",
          desc_ko: "실험 전에 계약으로 라벨 고르는 방법, 측정 지점, 성공 기준을 고정했습니다. 후보는 순위 구간 세 층에서 번갈아 고릅니다. 목표는 검증셋 R@5 0.887입니다. 같은 seed면 같은 후보와 같은 답이 나옵니다.",
          tags: ["Product Retrieval Studio", "Method"]
        },
        */
        /* archived 2026-11-23: product-retrieval-02-query-id-leak.ko
        {
          title: "Product Retrieval 02. The IDs of all 53,882 training queries contained the answer",
          title_ko: "상품 검색 02. 학습 질의 53,882개의 ID에 정답 상품 ID를 넣었습니다",
          url: "writing/product-retrieval-02-query-id-leak.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Every one of the 53,882 training query IDs carried its answer product ID, so any code could read the answer by splitting a string. Found in a contract review before any experiment; the ID became a hash and the old format is now refused. Korean only.",
          desc_ko: "학습셋 질의 53,882개 전부의 ID에 정답 상품 ID가 그대로 들어 있었습니다. 문자열을 나누기만 하면 정답을 읽을 수 있었습니다. 실험 전 계약 검토에서 찾아 ID를 Hash로 바꿨습니다. 옛 형식이 다시 들어오면 실행을 거부하게 했습니다.",
          tags: ["Product Retrieval Studio", "Method"]
        },
        */
        /* archived 2026-11-23: product-retrieval-01-reorder-not-retrain.ko
        {
          title: "Product Retrieval 01. If 98% of answers are already in the top 100, what should change",
          title_ko: "상품 검색 01. 정답의 98%가 이미 후보 100개 안에 있다면 무엇을 고쳐야 할까",
          url: "writing/product-retrieval-01-reorder-not-retrain.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Changing the embedding model means re-embedding the whole gallery. On 3,243 validation products, product-level R@100 was 98.1% and R@5 was 85.7%, so I fixed the embedding and decided to change only the order of candidates. The code is split into three layers to match. Korean only.",
          desc_ko: "임베딩 모델을 바꾸면 갤러리 전체를 다시 임베딩해야 합니다. 검증셋 상품 3,243개에서 상품 단위 R@100은 98.1%, R@5는 85.7%였습니다. 임베딩은 고정한 채 후보의 순서만 고치기로 했습니다. 그 결정에 맞춰 코드를 세 층으로 나눈 방식도 다룹니다.",
          tags: ["Product Retrieval Studio", "Method", "Design"]
        },
        */
        {
          title: "Why did llm-d-inference-sim exit 0 when it failed to start?",
          url: "writing/oss-inference-sim-exit-non-zero.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-inference-sim/pull/920",
          date: "2026-11-17", dateLabel: "Nov 17, 2026",
          desc: "llm-d/llm-d-inference-sim #920. The simulator and its dataset tool logged a startup error and returned from main, so the process exited 0, and with data parallelism one failed rank left the others serving. The merged fix exits 1 on those errors, stops every rank when one fails and keeps a requested stop at 0. Subprocess tests of the built binaries and unit tests of the rank logic, CPU only, no GPU and no cluster. English only.",
          tags: ["Open Source", "llm-d", "Reliability"]
        },
        {
          title: "Why did llm-d-inference-sim count rejected requests as started?",
          url: "writing/oss-inference-sim-started-requests-only.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-inference-sim/pull/915",
          date: "2026-11-17", dateLabel: "Nov 17, 2026",
          desc: "llm-d/llm-d-inference-sim #915. The simulator announced a request as started before tokenizing and validating it, so a 400 for an over-long prompt entered the running gauge and both latency histograms, although vLLM rejects such a request before its engine. The merged fix moves the start after validation and keeps LoRA waiting references with the requests that queued. Unit tests and a manual run of the binary, no GPU. English only.",
          tags: ["Open Source", "llm-d", "Observability"]
        },
        {
          title: "Why did llm-d's P2P connector report the decode pod's cached tokens to the client?",
          url: "writing/oss-llm-d-router-prefill-cached-tokens.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4310",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4310. With the offloading (P2P) KV connector over HTTP, the client received the decode pod's cached_tokens, which counts the pulled prompt as cached. When the prefill response has usage, the merged fix rewrites decode's count to prefill's, in JSON and SSE responses. Tested with in-process fake backends, CPU only, no GPU. English only.",
          tags: ["Open Source", "llm-d", "Backend", "Observability"]
        },
        {
          title: "Why did make env-dev-kind pass two flags to the simulator as one argument?",
          url: "writing/oss-llm-d-router-extra-args-split.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4259",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4259. kustomize v5.8.1 renders the VLLM_EXTRA_ARGS placeholders without quotes, so the script's quoted-item splitter never ran and a two-flag value reached the simulator as one argument. The merged fix adds one narrow awk step. Checked with a committed test on a rendered Deployment fixture and a separate render comparison, CPU only, no cluster run after the fix. English only.",
          tags: ["Open Source", "llm-d", "Kubernetes", "Operations"]
        },
        {
          title: "Why did llm-d's precise prefix cache subscribe to no pods in pull mode?",
          url: "writing/oss-llm-d-router-pull-mode-kv-events.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4258",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4258. In pull mode the precise prefix cache producer never declared the endpoint-notification source it depends on, so two configurations started with no KV-event subscribers and no error. The merged fix registers that source with a default. Checked with unit tests through the runtime and on kind with simulator pods, CPU only. English only.",
          tags: ["Open Source", "llm-d", "Kubernetes", "Reliability"]
        },
        {
          title: "Why did a Volcano subgroup policy with only a labelSelector never schedule its pods?",
          url: "writing/oss-volcano-subgroup-policy-without-match-labels.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "Volcano",
          github: "https://github.com/volcano-sh/volcano/pull/6364",
          date: "2026-11-23", dateLabel: "Nov 23, 2026",
          desc: "volcano-sh/volcano #6364. A PodGroup whose subgroup policies had a labelSelector, no matchLabelKeys and minSubGroups above zero was never scheduled, because the scheduler read an empty slice meaning matched as no match. The merged fix checks for nil. Checked with a unit test and on a one-node kind cluster against master, with a pause container, no GPU. English only.",
          tags: ["Open Source", "Volcano", "Kubernetes", "Reliability"]
        },
        {
          title: "Why did rolling back a LeaderWorkerSet mid-update create a second ControllerRevision?",
          url: "writing/oss-lws-rollback-reuses-revision.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "LWS",
          github: "https://github.com/kubernetes-sigs/lws/pull/1341",
          date: "2026-11-23", dateLabel: "Nov 23, 2026",
          desc: "kubernetes-sigs/lws #1341. Reverting a LeaderWorkerSet to its previous template before a rolling update finished created a second ControllerRevision for the same template and an ERROR log line on every later lookup of that revision. The merged fix reuses the existing revision. Checked with unit tests and envtest, and on kind against an earlier version of the fix with a pause container, no GPU. English only.",
          tags: ["Open Source", "LWS", "Kubernetes", "Reliability"]
        },
        {
          title: "Why did ros2_control handles need their own int64 and uint64 types?",
          url: "writing/oss-ros2-control-int64-handles.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "ros2_control",
          github: "https://github.com/ros-controls/ros2_control/pull/3814",
          date: "2026-11-22", dateLabel: "Nov 22, 2026",
          desc: "ros-controls/ros2_control #3814. A handle could not hold a 64-bit integer and a double is exact only up to 2^53, so 64-bit ids and nanosecond timestamps were split into two uint32 interfaces. The merged change adds int64 and uint64 handle types that are not castable to double. Checked with unit tests in a ROS 2 Rolling container, no robot hardware, no GPU. English only.",
          tags: ["Open Source", "ros2_control", "Reliability"]
        },
        {
          title: "Why did KWOK's node GPU counter grow at the CPU rate?",
          url: "writing/oss-kwok-cumulative-usage-per-resource.html",
          source: "oss", sourceLabel: "Open Source Contribution", project: "KWOK",
          github: "https://github.com/kubernetes-sigs/kwok/pull/1816",
          date: "2026-11-19", dateLabel: "Nov 19, 2026",
          desc: "kubernetes-sigs/kwok #1816. KWOK kept one running total per node under the node name alone, so with CPU and GPU usage configured the node's GPU counter grew at the CPU rate while the pod's grew at the GPU rate. The merged fix keys node totals by resource and node. A unit test with fake getters and a kwokctl binary run on one simulated node from the issue, no GPU hardware. English only.",
          tags: ["Open Source", "KWOK", "Kubernetes", "Observability"]
        },
        {
          title: "GPUaaS Input Length: One Character Still Cost 30 Tokens",
          title_ko: "GPUaaS 플랫폼 입력 길이: 1자를 보내도 30토큰이었습니다",
          title_ja: "GPUaaS プラットフォームの入力長: 1 文字でも 30 トークンでした",
          url: "writing/gpu-input-length-in-characters.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10", dateLabel: "Oct 2026",
          desc: "The CRD declares input length in tokens and the trace generator takes characters. The ceil(chars/4) estimate that joined them puts 50 tokens against a measured 68 at 200 characters and 10,000 against 7,695 at 40,000, so the direction flips, and the characters-to-tokens curve is not monotone either. Measured inside the serving image, 256 tokens is 1,174 characters and 8,192 is 42,579.",
          desc_ko: "CRD는 입력 길이를 토큰으로 선언하고 트레이스 생성기는 문자 수를 받습니다. 둘을 잇는 ceil(chars/4) 어림은 200자에서 50토큰을 추정했는데 실측이 68이고 40,000자에서 10,000을 추정했는데 실측이 7,695여서 방향이 뒤집혔고 문자에서 토큰으로 가는 곡선은 단조도 아니었습니다. 서빙 이미지 안에서 재서 256토큰은 1,174자, 8,192토큰은 42,579자로 고정했습니다.",
          desc_ja: "CRD は入力長をトークンで宣言し、トレース生成器は文字数を受け取ります。両者をつなぐ ceil(chars/4) の目安は 200 文字で 50 トークンと見積もったのに実測は 68 で、40,000 文字で 10,000 と見積もったのに実測は 7,695 でした。方向が逆転します。文字からトークンへの曲線は単調でもありません。Serving Image の中で測り、256 トークンは 1,174 文字、8,192 トークンは 42,579 文字に固定しました。",
          tags: ["GPUaaS Control Plane", "GPU", "Method", "Observability"]
        },
        /* archived 2026-11-23: autonomy-9-no-optimistic-approve.ko
        {
          title: "Why the Console Does Not Show \"Approved\" When You Click Approve",
          title_ko: "자율주행 데이터 플랫폼 09. 운영 콘솔은 승인 버튼을 눌러도 왜 바로 「승인됨」을 띄우지 않을까",
          url: "writing/autonomy-9-no-optimistic-approve.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "The operator console changes a release badge only after the event arrives, borrows AWS console and CI/CD grammar, and keeps one name in three languages.",
          desc_ko: "승인을 눌러도 결과 이벤트가 오기 전에는 「승인됨」을 띄우지 않습니다. AWS 콘솔과 CI/CD 도구의 화면 문법을 빌린 운영 콘솔 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Method"]
        },
        */
        /* archived 2026-11-23: autonomy-8-borrowed-instruments.ko
        {
          title: "Three Outside Instruments Instead of Grading Ourselves",
          title_ko: "자율주행 데이터 플랫폼 08. 자기 채점을 피하려고 외부 계측기 3개를 붙였습니다",
          url: "writing/autonomy-8-borrowed-instruments.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "MLPerf Storage, Croissant and RefAV score three results; reading the MLPerf rules split M2 into a closed-division run and a separate format comparison.",
          desc_ko: "스스로 정한 숫자만 내놓지 않으려고 외부 계측기 셋을 붙였습니다. MLPerf Storage 규칙을 끝까지 읽고 M2를 Closed 실행과 별도 포맷 비교로 나눈 과정도 적었습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Performance"]
        },
        */
        /* archived 2026-11-23: autonomy-7-counting-skipped-gates.ko
        {
          title: "Why Sensor Gates Count Evaluations and Skips",
          title_ko: "자율주행 데이터 플랫폼 07. 센서 품질 Gate는 왜 건너뜀과 평가 횟수까지 셀까",
          url: "writing/autonomy-7-counting-skipped-gates.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Six sensor-level checks, four counters per gate, and separating \"incomplete\" from \"skipped\" so a stopped check never looks green.",
          desc_ko: "「실패 0건」은 깨끗한 날과 검사가 멈춘 날에 똑같이 나옵니다. 평가 횟수와 건너뜀을 함께 세고 미완료를 따로 둔 센서 품질 Gate 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Observability"]
        },
        */
        /* archived 2026-11-23: autonomy-6-how-far-equivalence-goes.ko
        {
          title: "How Far Can \"Batch and Streaming Agree\" Go?",
          title_ko: "자율주행 데이터 플랫폼 06. 배치와 스트리밍 결과가 같다는 주장은 어디까지 할 수 있을까",
          url: "writing/autonomy-6-how-far-equivalence-goes.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Two README claims were retracted: sensor rates do not reorder events by themselves, and equal final tables do not prove exactly-once.",
          desc_ko: "센서 주기가 순서를 뒤섞는다는 문장과 결과가 같으면 exactly-once라는 문장을 폐기하고 주장을 출고된 테이블의 다중집합 비교로 좁혔습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Method"]
        },
        */
        /* archived 2026-11-23: autonomy-5-outbox-defaults.ko
        {
          title: "Four Defaults That Break a Transactional Outbox",
          title_ko: "자율주행 데이터 플랫폼 05. Outbox로 Release 상태를 알릴 때 기본값 4개가 만드는 실패",
          url: "writing/autonomy-5-outbox-defaults.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "An adversarial review turned a ten-row failure table into thirty findings; four documented defaults in Kafka, Debezium and Postgres anchor them.",
          desc_ko: "실패 처리 표 10행을 공격받아 30줄이 돌아왔습니다. Kafka · Debezium · Postgres 기본값 넷이 만드는 실패와, 그 결과로 바뀐 원칙 다섯입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-4-where-kafka-sits.ko
        {
          title: "Kafka Stays Out of the M1 Data Path Because Batch Is the Reference",
          title_ko: "자율주행 데이터 플랫폼 04. Kafka를 M1 데이터 경로에서 뺀 이유: 배치가 스트리밍의 비교 기준입니다",
          url: "writing/autonomy-4-where-kafka-sits.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Kafka was placed seven times in a month; the M1 data path never used it, and why that changed from \"static data\" to \"batch is the oracle\".",
          desc_ko: "Kafka의 자리는 한 달 사이 일곱 번 정해졌습니다. M1 데이터 경로에는 한 번도 들어가지 않았고 그 이유가 정적 데이터에서 비교 기준으로 바뀐 기록입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Method"]
        },
        */
        /* archived 2026-11-23: autonomy-3-snapshots-do-not-guard-blobs.ko
        {
          title: "Does an Iceberg Snapshot Protect the File Behind blob_uri?",
          title_ko: "자율주행 데이터 플랫폼 03. Iceberg Snapshot은 blob_uri가 가리키는 파일까지 지켜 줄까",
          url: "writing/autonomy-3-snapshots-do-not-guard-blobs.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "A snapshot guards table files, not the sensor files rows point to; content-addressed names, immutability and read-time checks fill the gap.",
          desc_ko: "Snapshot은 Iceberg가 관리하는 테이블 파일만 지킵니다. 행이 가리키는 센서 파일을 지키려고 내용 기반 이름 · 덮어쓰기 금지 · 읽을 때 대조를 더했습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-2-what-a-release-pins.ko
        {
          title: "What a Release Id Has to Pin to Return the Same Rows and Bytes",
          title_ko: "자율주행 데이터 플랫폼 02. Release id 하나로 같은 rows와 bytes를 다시 받으려면 무엇을 고정해야 할까",
          url: "writing/autonomy-2-what-a-release-pins.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Five things a dataset release pins, publishing across Iceberg and Postgres in one transaction, and fixing the pin when evaluation starts.",
          desc_ko: "Snapshot id · 파일 Hash · 변환과 정책 버전 · 검사 결과 · 선택된 행을 함께 고정합니다. Iceberg와 Postgres에 걸친 공개를 한 Transaction으로 묶고 평가 시작에 Pin을 고정한 이유입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-1-why-a-data-platform.ko
        {
          title: "Why a Solo Autonomous-Driving Project Became a Data Platform",
          title_ko: "자율주행 데이터 플랫폼 01. 로컬 GPU 없이 시작한 자율주행 프로젝트는 왜 데이터 플랫폼이 됐을까",
          url: "writing/autonomy-1-why-a-data-platform.ko.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Measuring the machine first, finding the AWS path, and narrowing twelve planned directories to one data platform with a release contract.",
          desc_ko: "로컬 GPU가 없다는 이유로 범위를 줄이려던 첫 판정이 틀렸습니다. 제약을 시간과 예산으로 다시 적고 Iceberg가 해 주는 일과 직접 만들 일을 가른 과정입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Method"]
        },
        */
        {
          title: "A Half-Filled Cache Erased the Project Boxes on Cold Start",
          title_ko: "통합 모니터링 이슈 01. UI Rendering 부분 실패: Cold Cache Regression",
          url: "writing/cold-cache-hid-the-boxes.ko.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-22", dateLabel: "Sep 22, 2026",
          desc: "A shared-cache refactor that made partial failures robust created a cold-start state where node was filled but instance was empty; the front end read that empty half as the source for project boxes, and the REST fallback that should have saved it had been a self-assignment no-op for years.",
          desc_ko: "부분 실패에 강하게 만든 공유 Cache 리팩터가 cold에서 node는 채우고 instance는 비운 반쪽 상태를 만들었고, 프론트가 그 빈 목록을 프로젝트 박스 소스로 읽었습니다. 살렸어야 할 REST Fallback은 자기대입 no-op으로 죽어 있었고, 결정론적 재현으로 단일 소스 수정을 검증했습니다.",
          tags: ["IaaS Backend", "Frontend", "Observability", "Reliability", "Method"]
        },
        {
          title: "Self-Heal Is a Mechanism, Not a Fixed Number",
          title_ko: "Snapshot Scheduler 이슈 01. Quota가 만든 Snapshot 회전 Deadlock: 여유 한 칸을 확보하기 위한 단계적 해결 방안",
          url: "writing/self-heal-is-not-a-fixed-number.ko.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Lossless snapshot rotation needs one spare slot at the moment it rotates; when a hard quota equals the retention count, that slot never appears and every run fails forever. Why lowering retention or raising the quota both fail, how three major clouds avoid it, and the serialization, reservation, and tiering design we backlogged.",
          desc_ko: "무손실 회전은 회전 순간 보관수+1칸이 필요한데, 하드 Quota가 보관수와 같으면 그 칸이 사라져 매 실행이 영구 실패합니다. 보관수를 줄여도 Quota를 키워도 안 되는 이유, 클라우드 3사가 피하는 원리, 직렬화·예약·지연 재시도와 티어링 설계를 코드 착수 전 설계 판단으로 정리했습니다.",
          tags: ["IaaS Backend", "Reliability", "Design", "Method"]
        },
        {
          title: "Instance HA ⑧: Recovery Succeeded and It Still Was Not Over",
          title_ko: "Instance HA 08. 왜 Evacuate가 성공해도 다음 복구는 실패할까: 정리되지 않은 자원 할당과 서비스 상태",
          title_ja: "Instance HA ⑧: 復旧が成功しても終わりではありませんでした",
          url: "writing/what-recovery-leaves-behind.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 8 of the Instance HA design series. A successful move makes recovery look finished, but an allocation stays where the instance left, the failed node's compute service is still off, a shared state file can be overwritten, and the agent may not come back. The next recovery is the one that fails for it.",
          desc_ko: "Instance HA 설계 8편. 옮기는 데 성공하면 끝난 것처럼 보이지만 떠난 자리에 자원 할당이 남고 장애 Node의 Compute 서비스는 꺼진 채이며 공유된 상태 파일이 덮어써지기도 하고 Agent가 돌아오지 않기도 합니다. 그 대가는 다음 복구가 치릅니다.",
          desc_ja: "Instance HA 設計の第8編。移すのに成功すると終わったように見えますが、去った場所に資源の割り当てが残り、障害ノードの Compute サービスは切れたままで、共有された状態ファイルが上書きされ、Agent が戻らないこともあります。その代償は次の復旧が払います。",
          tags: ["IaaS Backend", "Reliability", "Operations", "Method"]
        },
        {
          title: "Instance HA ⑦: A GPU Instance Only Goes to a Host That Has the Device",
          title_ko: "Instance HA 07. GPU Instance는 Device를 가진 Host로만 Evacuate된다",
          title_ja: "Instance HA ⑦: GPU Instance は装置を持つホストにだけ行きます",
          url: "writing/recovery-host-must-have-the-device.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 7 of the Instance HA design series. Recovery evacuation names its target host outright, so no scheduler picks a suitable one. Required resources and traits are read from the flavor and matched against what each host actually holds across its provider tree. Two quiet defects in that logic are written up with what each one did.",
          desc_ko: "Instance HA 설계 7편. 복구의 evacuate는 타깃 Host를 강제로 지정해 Scheduler가 끼어들지 않습니다. flavor에서 요구 자원과 필수 특성을 읽고 Host가 공급자 트리에 실제로 가진 것과 맞춰 봅니다. 그 로직에서 조용히 틀린 두 곳도 증상과 함께 적었습니다.",
          desc_ja: "Instance HA 設計の第7編。復旧の evacuate は対象ホストを強制で指定するため、スケジューラが入りません。flavor から要求資源と必須の特性を読み、ホストが提供者ツリーに実際に持つものと突き合わせます。その処理で静かに間違えた二箇所も症状とともに書きました。",
          tags: ["IaaS Backend", "Reliability", "GPU", "Method"]
        },
        {
          title: "All Twenty-Three Recorded Runs Used the Same Condition",
          title_ko: "GPU 큐 정책 실측 23건이 전부 같은 조건이었습니다",
          title_ja: "記録された実測23件がすべて同じ条件でした",
          url: "writing/twenty-three-runs-one-condition.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "This harness exists to compare a workload that honours the termination signal against one that ignores it. Twenty-three recorded runs had piled up and every one was the no-preemption condition. After firing the refusal paths for real I ran all three side by side, then five times each. Owner wait separated into 23.40, 2.79 and 19.42 seconds, and the 19 turned out to be computed rather than measured.",
          desc_ko: "선점을 존중하는 작업과 무시하는 작업을 비교하려고 만든 도구인데 쌓인 실측 23건이 전부 선점 없는 조건이었습니다. 거부 경로를 실물로 행사한 뒤 세 조건을 처음 나란히 돌리고 다섯 번씩 반복했습니다. 소유자 대기가 23.40초와 2.79초와 19.42초로 갈렸고 그 19초는 재는 값이 아니라 계산되는 값이었습니다.",
          desc_ja: "終了信号を尊重する作業と無視する作業を比べるために作った道具なのに、溜まった実測23件はすべて先取りのない条件でした。拒否経路を実物で行使したあと三つの条件を初めて並べ、五回ずつ繰り返しました。所有者の待ちは23.40秒と2.79秒と19.42秒に分かれ、その19秒は測る値ではなく計算される値でした。",
          tags: ["GPUaaS Control Plane", "Method", "Observability", "Reliability"]
        },
        {
          title: "I Fired Every Refusal Path in a GPU Experiment Harness for Real",
          title_ko: "GPU 실험 Harness의 거부 경로를 실물로 돌려 봤습니다",
          title_ja: "GPU 実験 Harness の拒否経路を実物で動かしてみました",
          url: "writing/refusal-paths-exercised-for-real.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Numbers from an experiment harness are worth something only when the cluster is proven clean at the start and at the end. Four gates went up, and each refusal path was fired for real by cutting one verb from a role and injecting a defect into a file. Fixing observation continuity showed the old collector's 4.8 seconds had been measurement error, with an unmoved row inside the same run as the control.",
          desc_ko: "실험 Harness가 내놓는 숫자는 클러스터가 시작할 때 깨끗했고 끝날 때도 깨끗함이 증명될 때만 값어치가 있습니다. 게이트 넷을 세우고 권한을 한 동사만 잘라 내거나 파일에 결함을 넣어 거부 경로를 실제로 발화시켰습니다. 관측 연속성을 고치자 구 컬렉터가 재던 4.8초가 측정 오차였음이 드러났고 같은 실행 안의 움직이지 않는 행이 대조군이 됐습니다.",
          desc_ja: "実験 Harness が出す数字は、クラスタが始まるときに綺麗で終わるときにも綺麗だと証明できるときにだけ価値があります。ゲートを四つ立て、権限を一つの動詞だけ削ったりファイルに欠陥を入れたりして拒否経路を実際に発火させました。観測の連続性を直すと、旧コレクタが測っていた4.8秒は測定誤差だったと分かりました。",
          tags: ["GPUaaS Control Plane", "Method", "Observability", "Reliability"]
        },
        {
          title: "Instance HA ⑥: Recovery Time Would Not Fit in One Number",
          title_ko: "Instance HA 06. 왜 복구 시간은 단일 목표치로 정할 수 없을까: 단계와 서비스 유형마다 다른 허용치",
          title_ja: "Instance HA ⑥: 復旧時間は一つの数字では書けませんでした",
          url: "writing/instance-ha-6-100-seconds-is-a-service-decision.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Final part of the Instance HA design series. Recovery time broken into detection, fencing, and evacuation, coming to roughly 100 to 160 seconds, then split across stateless, database backed, and NFV services. An estimate, not a measurement, and the design marks it as needing team agreement. The shortened option is written down with its cost.",
          desc_ko: "Instance HA 설계 마지막 편. 복구 시간을 감지와 Fencing과 Evacuate 세 단계로 나눠 약 100~160초로 산정하고 Stateless와 DB와 NFV로 허용 기준을 갈랐습니다. 실측이 아니라 산정치이며 팀 합의가 필요한 값입니다. 단축안은 대가와 함께 적었습니다.",
          desc_ja: "Instance HA 設計の最終編。復旧時間を検知と Fencing と Evacuate の三段階に分けて約100〜160秒と試算し、Stateless と DB と NFV で許容基準を分けました。実測ではなく試算値で、チームの合意が要る値です。短縮案は代償と一緒に書きました。",
          tags: ["IaaS Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "Instance HA ⑤: Quorum Cannot Cut the Power",
          title_ko: "Instance HA 05. 3가지 아키텍처를 가른 기준: 전원 차단 수단(STONITH) 유무",
          title_ja: "Instance HA ⑤: Quorum は電源を落とせません",
          url: "writing/instance-ha-5-quorum-does-not-cut-power.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 5 of the Instance HA design series. Three architectures compared on one yardstick. The original table lined them up under a single row called consensus mechanism, which hid the real difference; split into four layers, only the bottom one is empty. Galera has its own quorum, so what a DB lock fails to prevent is not split brain but a double attachment.",
          desc_ko: "Instance HA 설계 5편. 세 아키텍처를 같은 기준으로 비교했습니다. 「합의 방식」 한 줄이 차이를 가리고 있어 Membership과 Quorum 판정과 실행 Lock과 Fencing 네 층으로 갈랐더니 비어 있는 칸은 맨 아래 하나뿐이었습니다. Galera에도 자체 Quorum이 있으므로 DB Lock이 못 막는 것은 Split-Brain이 아니라 이중 접속입니다.",
          desc_ja: "Instance HA 設計の第5編。三つのアーキテクチャを同じ物差しで比べました。「合意方式」という一行が違いを隠していたため、Membership と Quorum 判定と実行 Lock と Fencing の四層に分けたところ、空いている枠は一番下の一つだけでした。Galera にも自前の Quorum があるので、DB Lock が防げないのは Split-Brain ではなく二重接続です。",
          tags: ["IaaS Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "Instance HA ④: The Design Asked for Fencing and the Build Kills Processes",
          title_ko: "Instance HA 04. Process 종료만으로는 Fencing이 아니다",
          title_ja: "Instance HA ④: Fencing の代わりにプロセスを終了していました",
          url: "writing/instance-ha-4-no-fencing-no-recovery.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 4 of the Instance HA design series. The design required cutting power and confirming it went down before moving anything. The shipped build has no such confirmation, and in its place a node that decides it has failed kills the VM processes running on itself, with an exempt list for anything being moved.",
          desc_ko: "Instance HA 설계 4편. 설계는 전원을 내리고 내려갔는지 확인한 뒤에만 옮기라고 요구했습니다. 그런데 현재 구현에는 그 확인이 없고 대신 Node가 스스로 장애를 확정하면 자기 위의 VM Process를 종료합니다. 이주 중인 VM은 종료 제외 목록으로 따로 둡니다.",
          desc_ja: "Instance HA 設計の第4編。設計は電源を落として落ちたと確認できてから移すよう求めました。ところが現在の実装にはその確認がなく、代わりにノードが自分で障害を確定すると自分の上の VM プロセスを終了します。移動中の VM は除外リストで別に扱います。",
          tags: ["IaaS Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "Instance HA ②: Each Signal Can See Something Different",
          title_ko: "Instance HA 02. HeartBeat와 외부 Probe: 무엇을 더 믿어야 할까",
          title_ja: "Instance HA ②: 信号ごとに見えているものが違います",
          url: "writing/instance-ha-2-what-each-signal-can-say.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 2 of the Instance HA design series. When the observer is isolated, no amount of extra precision makes its observation trustworthy. So instead of sharpening detection we decided what each signal can actually see, putting the Agent HeartBeat highest and the EXT Probe lowest. Each of the six EXT Probe parameters carries the reason for the value it holds. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 2편. 관측자가 고립되면 정확도를 아무리 올려도 그 관측을 믿을 수 없습니다. 그래서 감지를 정교하게 만드는 대신 신호마다 볼 수 있는 범위를 정했고 Agent HeartBeat를 Highest로 EXT Probe를 Low로 두었습니다. EXT Probe 파라미터 여섯 개에는 각각 무엇을 구별하려는 값인지 근거를 붙였습니다.",
          desc_ja: "Instance HA 設計の第2編。観測者が孤立していれば精度をいくら上げてもその観測を信じられません。そこで検知を精緻にする代わりに信号ごとに見えている範囲を決め、Agent HeartBeat を Highest に、EXT Probe を Low に置きました。EXT Probe のパラメータ六つにはそれぞれ何を区別するための値かという根拠を付けました。",
          tags: ["IaaS Backend", "Reliability", "Method", "Operations"]
        },
        /* unlisted 2026-11-23: two-lines-that-asked-nothing
        {
          title: "The AWS Teardown Report's [No Remnants] Was Not [Empty] but [Not Queried]",
          title_ko: "AWS 자원 정리 Report의 [잔여 없음]: Load Balancer와 ENI는 조회하지 않았다",
          title_ja: "AWS Teardown Report の [残存なし] は [Empty] ではなく [Not Queried] だった",
          url: "writing/two-lines-that-asked-nothing.html",
          source: "side", sourceLabel: "Personal project",
          date: "2026-09-18", dateLabel: "Sep 18, 2026",
          desc: "A nightly AWS Teardown always reported [No Remnants] as success. But some of that output was an empty value that AWS was never even queried for, because the VPC was already gone — [Not Queried], not [Empty].",
          desc_ko: "밤마다 도는 AWS Teardown이 늘 [잔여 없음]으로 성공했습니다. 그러나 출력 일부는 VPC가 이미 없어 AWS에 조회조차 하지 않은 빈 값이었습니다 — [Empty]가 아니라 [Not Queried]이었습니다.",
          desc_ja: "毎晩走る AWS Teardown はいつも [残存なし] で成功していました。しかし出力の一部は、VPC がすでに無いため AWS に照会すらしていない空値でした — [Empty] ではなく [Not Queried] でした。",
          tags: ["GPUaaS Control Plane", "Operations", "Cost", "Method"]
        },
        */
        {
          title: "Instance HA ①: We Judged a Live Node Dead",
          title_ko: "Instance HA 01. 왜 Switch 한 대에 장애가 발생하면 Controller는 살아 있는 Compute Node를 [Down]으로 판정할까",
          title_ja: "Instance HA ①: 生きているノードを死んだと判定しました",
          url: "writing/the-hard-part-of-ha-was-not-recovery.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-19", dateLabel: "Sep 19, 2026",
          desc: "Part 1 of the Instance HA design series. An L2/L3 switch failure cut the controllers from each other rather than the compute nodes, and in that state a leader controller judged a live Compute dead and fired Nova Evacuate at scale. This part covers how four network strands ended up in different states and how an observer's isolation was read as the target's failure. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 1편. L2/L3 Switch가 죽었는데 끊긴 것은 Compute가 아니라 Controller끼리의 통신이었고 그 상태에서 Leader Controller가 살아 있는 Compute를 죽었다고 판정해 Nova Evacuate가 대량 실행됐습니다. 네트워크 네 갈래가 서로 다른 상태가 되는 구조와 관측자의 고립을 대상의 장애로 읽은 경로를 정리했습니다.",
          desc_ja: "Instance HA 設計の第1編。L2/L3 スイッチが死んだとき切れたのは Compute ではなく Controller 同士の通信で、その状態で Leader Controller が生きている Compute を死んだと判定して Nova Evacuate が大量に実行されました。四本のネットワークが別々の状態になる構造と、観測者の孤立を対象の障害として読んだ経路をまとめました。",
          tags: ["IaaS Backend", "Reliability", "Method", "Operations"]
        },
        {
          title: "I Thought 40 GiB Was Moving. The Real Data Was 1.8 GiB.",
          title_ko: "40 GiB가 흐르는 줄 알았는데 실제 데이터는 1.8 GiB뿐이었습니다",
          title_ja: "40 GiB が流れると思っていたら、実データは 1.8 GiB でした",
          url: "writing/the-40-gib-that-did-not-move.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-18", dateLabel: "Sep 18, 2026",
          desc: "A snapshot was said to take three hours, so I wrote the cause down first — then measured two real snapshots and watched the 40 GiB model fall apart: the bytes tracked the real ~1.8 GiB and it finished in minutes. Instead of guessing why 'three hours' was real, I filled a disk on purpose and timed snapshots at 1.8, 5.7, and 11 GiB — 11 GiB alone took 30 minutes. Also in Korean and Japanese.",
          desc_ko: "느린 Snapshot의 원인을 문서로 먼저 적었다가, 실제 Snapshot 두 건을 재보며 40 GiB 모델을 지웠습니다. 바이트는 실데이터(약 1.8 GiB)를 따라갔고 실행은 몇 분에 끝났습니다. '세 시간'을 추측으로 메우는 대신 디스크를 직접 채워 1.8·5.7·11 GiB에서 Snapshot을 쟀고 11 GiB만으로 30분이 걸렸습니다. 영어·일본어로도 볼 수 있습니다.",
          desc_ja: "遅いスナップショットの原因を先に書きましたが、実際のスナップショット2件を測って 40 GiB モデルを消しました。バイトは実データ（約 1.8 GiB）に沿い、実行は数分で終わりました。「3時間」を推測で埋める代わりにディスクを直接埋めて 1.8・5.7・11 GiB でスナップショットを測り、11 GiB だけで 30 分かかりました。韓国語・英語でも読めます。",
          tags: ["IaaS Backend", "Method", "Performance", "Reliability"]
        },
        {
          title: "Did the Snapshot Scheduler Run? Making Invisible Automation Trustworthy",
          title_ko: "Snapshot Scheduler 실행 이력: 자동화의 추적과 기록",
          url: "writing/snapshot-scheduler-observability.ko.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "A Korean series overview about designing and implementing run history after quota failures looked like scheduler defects, then extending OpenStack4j to identify root volumes correctly.",
          desc_ko: "Snapshot 생성 여부를 확인할 수 없어 할당량 부족도 Scheduler 장애로 오인됐습니다. 실행 이력을 직접 설계·구현해 동작을 추적하고 고객 신뢰를 높인 과정과 OpenStack4j 확장까지 정리했습니다.",
          tags: ["IaaS Backend", "Backend", "Observability", "Operations"]
        },
        {
          title: "Which Volume Is Root When Both Are Bootable?",
          title_ko: "Snapshot Scheduler 실행 이력 05. Root Volume 식별: OpenStack4j를 확장한다",
          url: "writing/snapshot-root-volume-identity.ko.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The third article in a Korean series on Snapshot Scheduler run history follows root-volume identity through Nova microversions and an SDK's ThreadLocal session context.",
          desc_ko: "실행 이력 설계 상세 3편. OpenStack4j에 Nova root_device_name을 직접 확장하고 microversion과 ThreadLocal session 경계까지 바로잡아 Root 오분류를 해결했습니다.",
          tags: ["IaaS Backend", "Backend", "Reliability", "Method"]
        },
        {
          title: "Run History Should Outlive Its Schedule",
          title_ko: "Snapshot Scheduler 실행 이력 04. 사후 보존: 추적은 사후에도 필요하다",
          url: "writing/snapshot-history-outlives-schedule.ko.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The second article in a Korean series separates mutable schedule state from execution evidence with an append-only row, a frozen JSON snapshot, and ownership fallback after deletion.",
          desc_ko: "실행 이력 설계 상세 2편. 삭제되는 현재 상태와 보존할 실행 증거를 분리하기 위해 FK와 세 삭제 경로를 걷어내고 실행 시점 설정을 JSON으로 남겼습니다.",
          tags: ["IaaS Backend", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Why Is a 2/2 Run Only Partially Successful?",
          title_ko: "Snapshot Scheduler 실행 이력 03. 일부 작업 실패: 보조 작업도 실행 이력에 남긴다",
          url: "writing/snapshot-history-result-model.ko.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The first article in a Korean series models snapshot creation counts separately from retention and local-save outcomes so that 2/2 and PARTIAL can both be true without contradiction.",
          desc_ko: "실행 이력 설계 상세 1편. Snapshot 생성 Count와 보관 정리·로컬 저장 결과를 분리해 2/2와 일부 작업 실패가 모순 없이 함께 참이 되게 했습니다.",
          tags: ["IaaS Backend", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Logging Out When Validation Fails Evicts Only the Busiest Users",
          title_ko: "Session 검증이 실패할 때 로그아웃하면 가장 열심히 쓰는 사용자만 쫓겨납니다",
          title_ja: "セッション検証が失敗したときにログアウトさせると、最も熱心に使う人だけが追い出されます",
          url: "writing/validation-failed-is-not-invalid.html",
          source: "company", sourceLabel: "cards.company",
          date: "2026-09-13", dateLabel: "Sep 13, 2026",
          desc: "An upstream identity portal returned 500 while pushing a session-expired notice, and users were thrown out in silence. The prescription that followed, log out when validation fails, would have evicted only the users still working: the browser drives the polling, so it stops exactly when the risk is real.",
          desc_ko: "상위 인증 Portal이 500을 내면서 Session 만료를 밀어 보냈고 사용자가 조용히 튕겼습니다. 뒤이어 나온 처방 「검증이 안 되면 로그아웃」은 계속 쓰고 있는 사용자만 쫓아냅니다. Polling을 브라우저가 돌리므로 위험이 진짜인 순간에 오히려 멈추기 때문입니다.",
          desc_ja: "上位の認証ポータルが 500 を返しながらセッション満了を押し出し、ユーザーが静かに弾き出されました。続いて出た処方「検証できなければログアウト」は、使い続けている人だけを追い出します。ポーリングを回すのはブラウザなので、危険が本物になる瞬間にこそ止まるからです。",
          tags: ["IaaS Backend", "Backend", "Reliability", "Method"]
        },
        {
          title: "The Run History Tab Had a Path That Left No History",
          url: "writing/the-history-tab-that-had-a-hole.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Snapshot Scheduler 실행 이력 02. 정지와 재시도의 기준: 대상 부재는 정지, 오류는 이력을 남기고 재시도한다",
          desc_ko: "대상이 사라져 중단된 실행까지 기록해야 미실행과 실패를 구분할 수 있었습니다. 모든 종료 경로가 한 줄의 증거를 남기게 만든 과정입니다.",
          title_ja: "履歴タブを作ってみたら履歴が残らない経路がありました",
          desc_ja: "スナップショットスケジューラの実行履歴を画面に付けたのに、対象が消えて停止した実行は履歴が一行も残りませんでした。照会の失敗を対象無しと読み、一時的な障害が永久停止になっていました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A run history was attached to the scheduler, and a run stopped by a deleted target left no row at all. A failed lookup was read as absent, turning a transient error into a permanent stop. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Observability", "Reliability", "Method"]
        },
        {
          title: "A Snapshot Schedule Failed Every Run and the Screen Said STARTED",
          url: "writing/a-schedule-that-failed-in-silence.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Snapshot Scheduler 실행 이력 01. 실패해도 Status [STARTED]를 표시하는 현상: [FAILED] Enum을 정의만 하고 사용하지 않았다",
          desc_ko: "할당량 부족으로 Snapshot 생성이 거절됐지만 실패가 화면에 전달되지 않아 Scheduler 장애로 오인됐습니다. 실패 경로와 이전 백업을 먼저 지우던 보관 순서를 바로잡았습니다.",
          title_ja: "スナップショットスケジューラが毎回失敗しても画面は STARTED でした",
          desc_ja: "プロジェクトのスナップショットクォータが満杯だとスケジューラが毎回失敗するのに画面は STARTED でした。FAILED という状態値はすでにあり、それを書くコードがありませんでした。そしてその瞬間にコードは前のバックアップを先に消していました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A full snapshot quota made every run fail while the screen stayed healthy. The FAILED state already existed and nothing wrote it, and the code was deleting the previous backup first. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Reliability", "Backend", "Method"]
        },
        {
          title: "Why the Go Benchmark Harness Could Not Reuse a Connection",
          url: "writing/every-rejection-opened-a-new-connection.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "왜 Go Benchmark Harness는 Connection을 재사용하지 못했을까",
          desc_ko: "pooled 모드인 Go Benchmark Harness가 요청마다 새 Connection을 열고 있었습니다. 429 Response의 Body를 읽지 않고 닫아 Connection이 Pool로 돌아가지 못했기 때문입니다. Pool 효과의 근거였던 431→6은 거부가 0건인 Trace에서 잰 값이었습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          title_ja: "なぜ Go Benchmark Harness は Connection を再利用できなかったのか",
          desc_ja: "pooled モードの Go Benchmark Harness が要求ごとに新しい Connection を開いていました。429 Response の Body を読まずに閉じたため、Connection が Pool へ戻らなかったからです。Pool の効果を示した 431 → 6 は、拒否が 0 件の Trace で測った数字でした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The Go Benchmark Harness ran in pooled mode yet opened a new Connection for every request. It closed each 429 Response without reading the Body, so the Connection never returned to the Pool. The 431 → 6 figure that showed the Pool working had been measured on a Trace with zero rejections. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "Performance", "Method"]
        },
        {
          title: "An Operator Green in Every Test Crashed Six Times on EKS",
          url: "writing/the-dependency-only-the-tests-installed.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "테스트에서 늘 초록이던 Operator가 EKS에서 6번 죽었습니다",
          desc_ko: "Kueue CRD를 테스트 환경 셋은 각자 설치했고 GitOps 배포 경로만 설치하지 않았습니다. 그래서 Operator의 시작 실패 분기는 테스트에서 한 번도 실행되지 않았습니다. 손으로 CRD를 넣어 원인은 확인했고 GitOps로 고친 경로는 확인하지 않았습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          title_ja: "テストでは常に緑だった Operator が EKS で6回落ちました",
          desc_ja: "Kueue CRD をテスト環境の3つはそれぞれ入れていて、GitOps のデプロイ経路だけが入れていませんでした。そのため Operator の起動失敗の分岐はテストで一度も実行されませんでした。CRD を手で入れて原因は確かめましたが、GitOps で直した経路は確かめていません。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Three test environments each installed the Kueue CRDs and the GitOps deployment path was the only one that did not, so the operator's start-up failure branch never ran in a test. Installing the CRDs by hand confirmed the cause; the GitOps fix was not confirmed. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "Kubernetes", "Reliability", "Method"]
        },
        {
          title: "Splitting One Card Meets a Latency Target the Shared Engine Never Does",
          url: "writing/the-ladder-that-could-not-be-climbed.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "GPU 한 장을 쪼개면 통짜가 못 맞추는 지연 목표를 맞춥니다",
          desc_ko: "GPU 한 장을 두 테넌트가 나눠 쓸 때, 엔진을 따로 주면 통짜 구성이 어떤 부하에서도 맞추지 못하는 139 ms 목표를 1.16과 2.31 req/s에서 맞춥니다. 그걸 알아내기 전에, 답이 이미 정해져 있던 사다리에 돈을 썼습니다. 기준도 판정도 정지 규칙도 옳았고 틀린 것은 검색 방향이었습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          title_ja: "GPU 1 枚を分けると、共有エンジンが届かない遅延目標に届きます",
          desc_ja: "A10G 1 枚を 2 テナントで分け合うとき、テナントごとにエンジンを与えると 1.16 と 2.31 req/s で 139 ms の目標を満たします。共有構成は測ったどの負荷でも満たしません。それを知る前に、答えがすでに決まっていた梯子にお金を使いました。誤っていたのは基準でも判定でもなく探索の向きでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Two tenants on one A10G. An engine each meets a 139 ms premium tail target at 1.16 and 2.31 requests per second, where one shared engine misses it at every rate measured. Before finding that out I paid for a ladder whose answer was already decided: the criterion and the readings were right, the search direction was not. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "GPU", "Performance", "Method"]
        },
        {
          title: "Four GPU Quota Defences Broke the Same Way",
          url: "writing/every-guarantee-ends-at-a-writable-field.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "GPU Quota 방어 4건이 같은 방식으로 뚫렸습니다",
          desc_ko: "같은 방식으로 뚫린 방어 4건. 전부 읽어서가 아니라 공격해서 찾았습니다. 검사는 자기가 읽은 것에 대해 옳았고 틀린 것은 테넌트가 쓰는 값을 테넌트에 관한 증거로 읽은 쪽이었습니다.",
          title_ja: "GPU クォータの防御 4 件が同じ形で破れました",
          desc_ja: "同じやり方で破られた防御が 4 件。すべて読んで見つけたのではなく攻撃して見つけた。検査は自分が読んだものについては正しく、誤っていたのはテナントが書く値をテナントについての証拠として読んだ側だった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four quota defences broken the same way, each found by attacking it. Forged ownerReferences, a self-granted exemption, a grace period the victim sets, and a reservation for Pods that can never exist. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "Kubernetes", "Security", "GPU"]
        },
        /* unlisted 2026-11-23: the-only-control-that-caught-something
        {
          title: "Only the Budget Alert Caught a Cost Error in My AWS GPU Lab",
          url: "writing/the-only-control-that-caught-something.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "AWS GPU 랩 비용 오류를 잡은 것은 예산 알람뿐이었습니다",
          desc_ko: "개인 AWS GPU 랩 계정의 비용 통제 기록. 손으로 만든 예산 알람 하나가 제 추정에서 통째로 빠져 있던 항목을 찾아냈고 Terraform이 그 알람을 조용히 지울 뻔했습니다.",
          title_ja: "AWS GPU ラボのコスト誤りを捕まえたのは予算アラートだけでした",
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
          source: "side", sourceLabel: "Personal project",
          title_ko: "GPU 요청 거절 0건 Report: 413 Response 1,788건을 집계하지 않았다",
          desc_ko: "단일 GPU 4-arm 실험에서 p99를 지켰다던 Admission Control Arm이 실은 요청 1,788건을 413으로 버렸습니다. Report가 429만 집계하고 413을 빼서 유료 실험 네 번 내내 드러나지 않았습니다.",
          title_ja: "413 Response を落とした GPU Admission Control Report の Hallucination",
          desc_ja: "GPU 1 枚の 4-arm 実験で、p99 を守ったとされた Admission Control Arm が、実際には要求 1,788 件を 413 で捨てていました。Report が 429 だけを集計して 413 を除いたため、有料の実験 4 回のあいだ表に出ませんでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "On a single-GPU four-arm experiment, the Admission Control Arm that supposedly protected p99 had in fact dropped 1,788 requests with 413. The Report counted only 429 and left 413 out, so it stayed hidden across four paid experiments. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "GPU", "Method", "Observability"]
        },
        */
        {
          title: "A 2,255-Commit Migration Made Three Runbooks Wrong",
          url: "writing/three-documents-on-a-false-premise.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "2,255 Commit을 건너뛴 이관에서 절차서 세 편이 틀렸습니다",
          desc_ko: "2,255 Commit을 건너뛰는 버전 이관. 문서 추론으로는 어디서 깨질지 알 수 없어 격리 환경에 옛 버전을 세우고 한 번 깨뜨려 봤습니다. 그러자 제 앞선 문서 세 편의 전제가 틀렸다는 게 나왔습니다.",
          title_ja: "2,255 コミットを飛ばす移行で手順書 3 本が誤っていました",
          desc_ja: "2,255 コミットを飛び越えるバージョン移行。文書からの推論ではどこで壊れるか分からないので、隔離環境に旧バージョンを立てて一度壊してみた。すると私が先に書いた文書 3 本の前提が誤りだと分かった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A migration across 2,255 commits. Reasoning from documents could not say where it breaks, so the old version went up in an isolated container and broke once. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Migration", "Method"]
        },
        {
          title: "Instance HA ③: Of Eight Failures, Only One Should Recover",
          url: "writing/seven-of-eight-should-not-recover.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Instance HA 03. 왜 8가지 장애 중 복구해도 되는 것은 하나뿐일까",
          desc_ko: "Instance HA 설계 3편. 「정말 장애인가」와 「지금 실행해도 되는가」가 한 판정에 섞여 있어 Storage 장애가 Compute 장애로 읽혔습니다. 두 질문을 Phase 1과 Phase 2로 가르고 판정 순서를 의사코드로 고정했습니다. 같은 기준으로 시나리오 여덟 개를 판정하니 Fencing 1건에 Hold 7건이었습니다.",
          title_ja: "Instance HA ③: 八つの障害のうち復旧してよいのは一つでした",
          desc_ja: "Instance HA 設計の第3編。「本当に障害か」と「今実行してよいか」が一つの判定に混ざり、Storage の障害が Compute の障害として読まれていました。二つを Phase 1 と Phase 2 に分け、判定順序を擬似コードで固定しました。同じ基準で八つのシナリオを判定すると Fencing 1 件と Hold 7 件でした。",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 3 of the Instance HA design series. Asking whether a node failed and whether recovery may run were welded into one verdict, which let a storage fault read as a compute fault. Splitting them into Phase 1 and Phase 2 and pinning the order in pseudocode left one fencing and seven holds across eight scenarios. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Reliability", "Method"]
        },
        /* unlisted 2026-11-23: four-fixes-that-were-not-there
        {
          title: "Four GPU Guard Fixes I Reported Were Not in the Commits",
          url: "writing/four-fixes-that-were-not-there.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "고쳤다고 보고한 GPU 가드 4건이 Commit에 없었습니다",
          desc_ko: "처음으로 돈을 내고 GPU를 빌리기 직전에, 완료로 보고한 가드 4건이 코드에서는 그 모습이 아니었습니다. 셋은 과금이 계속되는 것을 막는 장치입니다. 저장소에 물어보니 넷 다 제 Commit에서 처음 들어왔는데 git은 잃어버린 편집과 하지 않은 편집을 가르지 못합니다. 나머지를 세는 스크립트를 짰더니 이번엔 판정식이 틀렸습니다.",
          title_ja: "直したと報告した GPU ガード 4 件がコミットにありませんでした",
          desc_ja: "はじめてお金を払って GPU を借りる直前に、完了と報告したガード 4 件がコードではその姿ではありませんでした。3 つは課金が続くのを止める装置です。リポジトリに聞くと 4 つとも私のコミットではじめて入っていましたが、git は失った編集と書かなかった編集を分けられません。残りを数えるスクリプトを書いたら、今度は判定式が誤っていました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Right before renting a GPU with real money for the first time, four guards I had reported complete did not look that way in the code. Three of them stop billing from continuing. The repository says all four first appear in my own commits, though git cannot tell a lost edit from one never made. Then I wrote a script to count the rest, and its own test was wrong. Also in Korean and Japanese.",
          tags: ["GPUaaS Control Plane", "Verification", "Method", "GPU"]
        },
        */
        {
          title: "Merging Three Monitoring Caches Made Them Erase Each Other",
          url: "writing/monitoring-one-shared-cache.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "통합 모니터링 성능 개선 05. 공유 Cache 설계: 대시보드, 물리 Node, 가상자원 Cache를 통합한다",
          desc_ko: "세 화면이 같은 원천을 따로 수집하고 있어 Cache 셋을 하나로 합쳤습니다. 합치자마자 한 화면만 열어 두면 다른 화면의 마지막 값이 사라지는 회귀가 나왔습니다. 분리된 Cache가 암묵적으로 지키던 규칙이 사라진 것이고 아무도 그것을 적어 둔 적이 없었습니다. 연작 ‘통합 모니터링’ ⑤, 마지막 편.",
          title_ja: "モニタリングの Cache 三つをまとめたら互いの値を消しました",
          desc_ja: "三画面が同じ源を別々に収集していたので Cache 三つを一つにまとめました。まとめた直後に、一つの画面だけ開いていると別の画面の最後の値が消える回帰が出ました。分離された Cache が黙って持っていた契約が消えたのであり、誰もそれを書き残していませんでした。連載「統合モニタリング」⑤、最終編。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The three screens were collecting the same source separately, so the three caches became one. Merging produced a regression at once: with only one screen open, another screen's last value disappeared. The contract the separated caches had been keeping silently was gone, and nobody had ever written it down. Unified Monitoring, part five and last. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Concurrency", "Reliability", "Method"]
        },
        {
          title: "Fixing Only REST or Only SSE Left the Screen Where It Was",
          url: "writing/monitoring-two-gates-one-screen.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "통합 모니터링 성능 개선 04. 화면 로딩 병목 분석: REST Response와 SSE Connection 두 경로 중 오래 걸리는 경로가 화면 완료 시점을 정한다",
          desc_ko: "가상자원 화면에는 따로 시작하는 경로가 둘 있어 한쪽만 고쳐서는 빨라지지 않았습니다. 프로젝트마다 도는 호출을 병렬화 대신 요청에서 떼어 냈고 빈 목록을 성공으로 받으면 기존 값이 0으로 덮인다는 지적을 받았습니다. 그리고 SSE가 빨라지자 숨어 있던 순서 의존이 드러났습니다. 연작 ‘통합 모니터링’ ④.",
          title_ja: "REST と SSE の片方だけ直しても画面はそのままでした",
          desc_ja: "仮想リソース画面には別々に始まる経路が二つあり、片方だけ直しても速くなりませんでした。プロジェクトごとに回る呼び出しを並列化ではなくリクエストから外し、空のリストを成功として受け取ると既存の値が 0 で塗り替えられるという指摘を受けました。そして SSE が速くなると隠れていた順序依存が表に出ました。連載「統合モニタリング」④。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The virtual resources screen had two independently starting paths, so fixing one did not make it faster. The per-project fan-out came off the request instead of being parallelised, a review caught that an empty list accepted as success overwrites the value with zero, and speeding up SSE exposed a hidden ordering dependency. Unified Monitoring, part four. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Method", "Observability"]
        },
        {
          title: "An Empty List Could Mean Zero Nodes or a Failed Query",
          url: "writing/monitoring-empty-is-not-zero.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "통합 모니터링 성능 개선 03. Empty Metric 판별 설계: Metric 수집 실패와 실제 Node 0대를 구분한다",
          desc_ko: "물리 Node 화면에 같은 serve-stale 패턴을 옮기다가 ‘빈 결과를 0대로 발행해도 되는가’에서 멈췄습니다. 대상이 없어서 빈 것과 못 가져와서 빈 것이 같은 모양으로 옵니다. 빈 결과를 다섯 갈래로 갈라 둘만 새 값으로 발행하고 나머지는 마지막 정상값을 유지하도록 했습니다. 연작 ‘통합 모니터링’ ③.",
          title_ja: "空のリストがノード 0 台なのか取得失敗なのか分かりませんでした",
          desc_ja: "物理ノード画面に同じ serve-stale のパターンを移す途中で「空の結果を 0 台として公開してよいのか」で止まりました。対象が無くて空なのと、取れなくて空なのが同じ形で届きます。空の結果を五つに分け、二つだけを新しい値として公開しました。連載「統合モニタリング」③。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Carrying the same serve-stale pattern to the physical nodes screen stopped at one question: may an empty result be published as zero nodes? Empty because nothing is there and empty because nothing could be fetched arrive in the same shape. Empty results were split five ways, two published as new values and the rest keeping the last good one. Unified Monitoring, part three. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Observability", "Reliability", "Method"]
        },
        {
          title: "Adding One Cache to a Monitoring Screen Created Three Kinds of Race",
          url: "writing/monitoring-three-races-in-one-cache.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "통합 모니터링 성능 개선 02. Cache 동시성 설계: 공유 상태의 Update와 Publish를 Single Coordinator로 제어한다",
          desc_ko: "대시보드의 첫 데이터가 6.8s였던 이유는 접속이 곧 계산이었기 때문입니다. 요청 경로에서 계산을 떼어 내 10ms가 됐는데 그 과정에서 갱신이 취소되는 것·같은 값을 전체에 여러 번 뿌리는 것·Timeout 하나가 남의 Query를 끊는 것, 경합 셋이 나왔습니다. 연작 ‘통합 모니터링’ ②.",
          title_ja: "モニタリング画面に Cache を入れたら三種類の競合が生まれました",
          desc_ja: "ダッシュボードの最初のデータが 6.8 秒だった理由は、接続がそのまま計算だったからです。リクエスト経路から計算を外して 10ms になりましたが、その過程で更新が取り消されること・同じ値を全体に何度も配ること・Timeout 一つが他人のクエリを切ることという競合が三つ出てきました。連載「統合モニタリング」②。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "First data on the dashboard took 6.8 seconds because connecting was computing. Moving the computation off the request path brought it to 10 ms, and along the way three races appeared: a cancelled refresh, the same value broadcast many times, and one timeout cutting somebody else's query. Unified Monitoring, part two. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Concurrency", "Method"]
        },
        {
          title: "The Screen I Found No Case to Fix Took 6.8 Seconds",
          url: "writing/monitoring-the-screen-i-said-not-to-fix.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "통합 모니터링 성능 개선 01. 성능 측정 사각지대: 개발자는 REST Response 조회 성능을 보지만 사용자는 실제 화면을 본다",
          desc_ko: "모니터링 화면 3개를 검토하고 ‘고칠 근거를 못 찾았다’고 발행했는데 같은 화면의 첫 데이터가 6.8s였습니다. 저는 REST 응답을 쟀고 사용자는 SSE의 첫 data를 기다리고 있었습니다. 요청 경로에서 계산을 떼어 내자 세 화면 모두 약 23ms가 됐습니다. 연작 ‘통합 모니터링’ ①.",
          title_ja: "直す根拠が見つからないと書いた画面が 6.8 秒でした",
          desc_ja: "モニタリング画面 3 つをレビューして「直す根拠が見つからなかった」と公開したのに、同じ画面の最初のデータが 6.8 秒でした。私は REST の応答を測り、利用者は SSE の最初の data を待っていました。リクエスト経路から計算を外すと、三画面とも約 23ms になりました。連載「統合モニタリング」①。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "I reviewed three monitoring screens, published that there was no case for a change, and first data on the same screen took 6.8 seconds. I had measured the REST response while users waited for the first SSE data event. Taking the computation off the request path brought all three screens to about 23 ms. Unified Monitoring, part one. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Method", "Verification"]
        },
        {
          title: "I Pinned the Declared Load Conditions Across Six Runs",
          url: "writing/slow-screens-8-load-test-harness.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Volume/Snapshot 조회 성능 개선 04. JMeter Harness 설계 및 구축: 부하 조건을 코드로 고정하고 동일 조건으로 비교",
          desc_ko: "구성 6가지를 비교하려면 같은 조건으로 6번을 돌려야 합니다. 부하 조건을 상수로 옮겨 JMX를 생성하는 Harness를 짰습니다. 그런데 결과 파일이 하나도 없어도 실행 스크립트는 ‘완료’를 찍고 0으로 끝났고 어느 회차가 어느 구성이었는지는 도구 밖에만 남았습니다. Volume/Snapshot 조회 성능 개선 연작 04, 마지막 편.",
          title_ja: "宣言した負荷条件を定数で固定して 6 回測りました",
          desc_ja: "構成 6 通りを比べるには同じ条件で 6 回まわす必要があります。負荷条件を定数に移して JMX を生成する Harness を書きました。ところが結果ファイルが 1 つもなくても実行スクリプトは「完了」と出して 0 で終わり、どの回がどの構成だったかは道具の外にしか残りませんでした。連載「遅い画面」⑧、最終編。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Comparing six configurations means six runs under the same conditions. I moved the load conditions into constants and generated the JMX from them. Then I found the run script printing a completion message and exiting zero with no result files at all, and nothing in the output naming which run was which. Slow Screens, part eight and last. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Method"]
        },
        /* unlisted 2026-11-23: slow-screens-7-nothing-to-fix
        {
          title: "A Performance Review That Found No Case to Change Anything",
          url: "writing/slow-screens-7-nothing-to-fix.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "모니터링 화면 3개를 고치지 않은 판단: 측정 대상을 잘못 골랐다",
          desc_ko: "모니터링 화면 3개를 검토했는데 새로 최적화할 근거를 못 찾았습니다. Cache를 더 넣으려던 자리는 줄일 것이 작아 보였고 과해 보이던 설정 하나는 화면 깜빡임을 막고 있었습니다. 부하 테스트는 돌리지 않았고 왜 안 돌렸는지도 적었습니다.",
          title_ja: "モニタリングの性能レビューで、直す根拠が見つかりませんでした",
          desc_ja: "モニタリング画面 3 つをレビューしましたが、新しく最適化する根拠が見つかりませんでした。Cache を足そうとした場所は削れるものが小さく、過剰に見えた設定 1 つはグラフのちらつきを防いでいました。負荷試験は回しておらず、なぜ回さなかったのかも書きます。連載「遅い画面」⑦。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "I reviewed three monitoring screens and found no case for a new optimisation. Where a cache would have gone there was little to save, and a setting that looked excessive was keeping the graph from flickering. I never ran a load test, and the article says why. Slow Screens, part seven. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Method"]
        },
        */
        {
          title: "The Request Pileup in the Cloud Console Made by Prefetch and 5s Polling",
          url: "writing/slow-screens-6-polling-pileup.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Volume/Snapshot 조회 성능 개선 03. 생성 Modal 조회 지연: 세부 항목을 선택하기 전 Prefetch Request 적체",
          desc_ko: "Volume 생성 Modal이 열리지 않았습니다. 안 고른 선택지까지 전부 미리 조회하는 Prefetch와, 10s 넘는 목록을 5s마다 다시 부르는 Polling이 겹쳐 요청 적체를 만들었습니다. 그리고 그 5s가 Backend Cache 결정의 근거가 됐습니다. Volume/Snapshot 조회 성능 개선 연작 03.",
          title_ja: "Prefetch と 5s Polling が生んだ Cloud Console の Request Pileup",
          desc_ja: "Volume 作成 Modal が開きませんでした。選んでいない選択肢まで先に取る Prefetch と、10s を超える一覧を 5s ごとに取り直す Polling が重なって Request Pileup を作りました。そしてその 5s が Backend Cache の判断の根拠になりました。連載「遅い画面」⑥。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The Volume create Modal would not open. A Prefetch that fetched every option no one had selected, layered over Polling that re-ran a 10s list every 5s, combined into a Request Pileup — and those 5s became the reason behind a Backend Cache setting. Slow Screens, part six. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Frontend", "Performance", "Method"]
        },
        /* unlisted 2026-11-23: slow-screens-4-client-per-loop
        {
          title: "A Monitoring Screen's Initial Load Authenticated Once Per Project",
          url: "writing/slow-screens-4-client-per-loop.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "모니터링 화면의 초기 로드가 느린 이유는 프로젝트마다 Client를 생성해 Keystone 인증을 반복했기 때문입니다",
          desc_ko: "시계열 그래프를 그리는 화면이라 Query를 의심했는데 아니었습니다. 초기 로드가 프로젝트마다 Client를 새로 만들고 있었고 우리가 쓰던 팩터리는 Client를 줄 때마다 Keystone에 인증합니다. 다만 이 글에는 전후를 잰 숫자가 없습니다. 왜 없는지가 글의 절반입니다.",
          title_ja: "モニタリング画面の初期ロードがプロジェクトの数だけ認証していました",
          desc_ja: "時系列グラフを描く画面なのでクエリを疑いましたが違いました。初期ロードがプロジェクトごとに Client を作り直しており、使っていたファクトリは Client を渡すたびに Keystone へ認証します。ただしこの記事には前後を測った数値がありません。なぜ無いのかが記事の半分です。連載「遅い画面」④。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "It draws time-series graphs, so the query looked like the suspect. It was not. The initial load built a new client per project, and that factory authenticates to Keystone every time it hands one out. This article has no before-and-after numbers, and why it does not is half the story. Slow Screens, part four. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Backend", "Method"]
        },
        */
        {
          title: "A Project Role Lookup: 1,409 ms → 1 ms",
          url: "writing/slow-screens-3-role-lookup.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "역할 목록 조회 지연: 없는 프로젝트 ID마다 전체 목록을 다시 조회했다",
          desc_ko: "화면에 Cache가 이미 있었는데 그 Cache 때문에 느렸습니다. 찾은 8줄은 전부 0ms였고 못 찾은 6줄을 더하면 1,409ms로 타이머가 찍은 총계와 같았습니다. 못 찾을 때마다 프로젝트 전체 목록을 다시 부르고 있었는데 그 6개 id는 다시 받아도 없는 프로젝트였습니다.",
          title_ja: "プロジェクトのロール取得が 1,409ms → 1ms に減りました",
          desc_ja: "画面にはすでに Cache があり、その Cache のせいで遅くなっていました。解決できた 8 行はすべて 0ms、できなかった 6 行を足すと 1,409ms でタイマーの合計と同じでした。解決できないたびにプロジェクト全件を取り直しており、その 6 つの id は取り直しても存在しません。連載「遅い画面」③。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The screen already had a cache, and the cache was why it was slow. The eight rows that resolved cost 0 ms; the six that did not sum to 1,409 ms, the whole recorded span. Every failed lookup refetched the entire project list, and those six ids were never in it. Slow Screens, part three. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Backend", "Method"]
        },
        {
          title: "Listing Instances: 54-Second CLI Query → One Second",
          url: "writing/slow-screens-2-instance-list.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Instance 목록 조회 지연: Swap 포화와 soft-delete로 남은 1,021행",
          desc_ko: "Instance는 20개인데 목록이 Timeout이 났습니다. CLI로 불러도 54s여서 느린 구간이 Backend 아래에 있다는 것까지는 알았습니다. Swap이 8.0GiB 전부 차 있었고 instances Table에는 삭제 표시만 된 행이 1,021개 남아 있었습니다. 그리고 제가 쓴 명령은 운영에서 쓰면 안 되는 것이었습니다.",
          title_ja: "CLI で 54 秒かかった Instance 一覧が 1 秒になりました",
          desc_ja: "Instance は 20 個なのに一覧が Timeout しました。同じ取得を CLI で実行しても 54 秒で、コードが容疑から外れました。Swap が 8.0GiB すべて埋まり、instances テーブルには削除の印だけが付いた行が 1,021 件。そして私が使ったコマンドは本番で使ってはいけないものでした。連載「遅い画面」②。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Twenty instances, and the list screen timed out. The same query from the CLI also took 54 seconds, which ruled the application code out. Swap was full and the instances table held 1,021 rows only marked deleted. The commands that fixed it are not ones to run in production, and this article says so. Slow Screens, part two. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Backend", "Method"]
        },
        {
          title: "A Volume List: Ten-Minute Timeout → 23 ms",
          url: "writing/slow-screens-1-volume-list.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Volume/Snapshot 조회 성능 개선 01. 목록 조회 Caching: Caffeine LoadingCache로 Cache Stampede 해결",
          desc_ko: "관리 Volume 목록이 6번에 5번 Timeout이 났습니다. 고친 뒤 구성을 6가지로 나눠 같은 부하로 따로 쟀더니, 초를 가장 많이 줄인 것은 Cache 하나였고 병렬화는 중앙값과 꼬리를 반대 방향으로 움직였습니다. Volume/Snapshot 조회 성능 개선 연작 01.",
          title_ja: "ボリューム一覧の P99 が 10 分の Timeout → 23ms になりました",
          desc_ja: "管理ボリューム一覧が 6 回に 5 回 Timeout しました。直したあと構成を 6 通りに分けて同じ負荷で測ると、秒を最も減らしたのは Cache 1 つで、並列化は中央値と裾を逆方向に動かしました。連載「遅い画面」①。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "An admin volume list timed out five runs out of six. Measured across six configurations under the same load: one cache bought the largest drop in seconds, and parallelising moved the median and the tail in opposite directions. Slow Screens, part one. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Backend", "Method"]
        },
        {
          title: "Going Parallel Made the Volume List p99 1.85 Times Worse",
          url: "writing/parallelism-made-the-tail-worse.html",
          source: "company", sourceLabel: "Company work",
          title_ko: "Volume/Snapshot 조회 성능 개선 02. 병렬 조회 P99 악화: 공유 Thread Pool 포화와 CallerRunsPolicy의 Request Thread 실행",
          desc_ko: "Cache 설정을 고정한 채 순차를 병렬로 바꾸니 P99가 42.6s에서 79.0s로 나빠졌습니다. computeIfAbsent 안에서 외부 API를 부르면 그 자리가 잠깁니다. 여섯 구성을 같은 조건으로 재고 나서야 보였습니다. Volume/Snapshot 조회 성능 개선 연작 02.",
          title_ja: "ボリューム一覧を並列にしたら P99 が 1.85 倍悪化しました",
          desc_ja: "キャッシュ設定を固定したまま逐次を並列に変えると、p99 が 42.6 秒から 79.0 秒へ悪化した。computeIfAbsent の中で外部 API を呼ぶとそのビンがロックされる。6 構成を同条件で測って初めて見えたこと。連載「遅い画面」⑤。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "With the cache held fixed, going parallel took p99 from 42.6s to 79.0s. An external call inside computeIfAbsent, and the six-configuration test that made it visible. Slow Screens, part five. Also in Korean and Japanese.",
          tags: ["IaaS Backend", "Performance", "Method"]
        },
        {
          title: "Reclaim Admitted the Owner in 120 ms. The Device Came 10 Seconds Later.",
          url: "writing/gpu-quota-control-plane.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "회수 정책은 소유자를 120 ms 만에 입장시켰고 장치는 10s 뒤에 왔습니다",
          desc_ko: "테넌트 예산을 한 번 선언하고 일의 종류마다 다른 엔진이 집행합니다. Kueue의 회수 손잡이를 같은 원장에서 양방향으로 쟀더니, 끄면 낭비 0에 소유자 10.1s 대기, 켜면 120 ms 입장에 39.3 GPU-초 폐기였습니다. 그 두 번째 숫자에 대한 첫 발표가 「왜」를 틀렸고 적대적 리뷰가 만든 대조 실험이 그것을 고쳤습니다. 숫자는 살아남고 메커니즘은 죽었습니다.",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A tenant GPU budget declared once and enforced where the work is admitted. Kueue reclaim measured both ways on one ledger: 0 wasted GPU-seconds against 39.3, and what the admission figure turned out not to mean.",
          tags: ["GPUaaS Control Plane", "Kubernetes", "GPU", "Design"]
        },
        {
          title: "A Stopped Kubelet Quarantined the Node in 46 Seconds",
          url: "writing/gpu-node-readiness.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "kubelet을 멈췄더니 46s 만에 Node가 격리됐습니다",
          desc_ko: "GPU Node의 「Ready」가 무엇에 대한 주장이어야 하는지를 CRD로 명시했습니다. 관측을 먼저 집행을 나중에 두 단계로 만들었고 cordon·유예 기간·결함 신호 트리거·자동 drain 네 가지는 미룬 것이 아니라 거절했습니다. kind 워커의 kubelet을 멈추자 Ready → Quarantine → Ready가 0s·46s·48초에 나왔고 그 46초가 컨트롤러가 아니라는 것은 측정이 아니라 설계에서 읽은 것이라고 적었습니다.",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Node readiness as an explicit CRD phase rather than an operational assumption. Observation first, then one taint, and four things declined on purpose.",
          tags: ["GPUaaS Control Plane", "Kubernetes", "GPU", "Observability"]
        },
        {
          title: "Thirteen Write-Ups, and Two Results That Came Out Backwards",
          url: "writing/iaas-backend-performance.html",
          source: "company", sourceLabel: "Company work",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four screens that each looked like a slow query and were not, six configurations measured one at a time, and the two results that came out the opposite way round from what the review expected. English only.",
          tags: ["IaaS Backend", "Performance", "Backend", "Method"]
        },
        {
          title: "Why Every Kubernetes GPU Scheduling Test Passed With the Implementation as Its Oracle",
          url: "writing/bugs-that-return-exit-code-zero.html",
          source: "side", sourceLabel: "Personal project",
          title_ko: "왜 Implementation을 Oracle로 삼은 Kubernetes GPU Scheduling Test는 모두 통과했나",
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
          url: "notes/admission-control.html",
          title_ko: "Admission Control", title_ja: "Admission Control",
          desc: "Deciding whether to take work before it starts. It stands in front of the engine, so switching it on quietly changes the population the latency metric is computed over.",
          desc_ko: "일이 시작되기 전에 받을지 말지를 정하는 장치. 엔진 앞에 서기 때문에, 켜는 순간 지연 지표가 계산되는 모수가 조용히 바뀝니다.",
          desc_ja: "仕事が始まる前に受けるかどうかを決める仕掛け。エンジンの前に立つので、入れた瞬間に遅延指標の母数が静かに変わります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Admission Control", "Design"]
        },
        {
          title: "Stub",
          url: "notes/stub.html",
          title_ko: "Stub", title_ja: "Stub",
          desc: "A fake server standing in for an external dependency while you measure. Confirm it answers with the value you asked for by identity, not by timing.",
          desc_ko: "측정하는 동안 외부 의존을 대신 세워 두는 가짜 서버. 요청한 값으로 답하는지는 시간이 아니라 신원으로 확인합니다.",
          desc_ja: "測定のあいだ外部依存の代わりに立てる偽のサーバー。要求した値で答えているかは時間ではなく素性で確かめます。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Stub", "Verification"]
        },
        {
          title: "Quorum",
          url: "notes/quorum.html",
          title_ko: "Quorum", title_ja: "Quorum",
          desc: "The minimum number needed to reach agreement. It tells you whether you have standing to decide, not whether the other side died.",
          desc_ko: "합의를 이루는 데 필요한 최소 인원. 상대가 죽었는지가 아니라 지금 판정할 자격이 있는지를 말해 줍니다.",
          desc_ja: "合意を作るのに必要な最小の数。相手が死んだかではなく、今判定する資格があるかを教えます。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Quorum", "Reliability"]
        },
        {
          title: "TTL",
          url: "notes/ttl.html",
          title_ko: "TTL", title_ja: "TTL",
          desc: "How long a value counts as valid. Expiry means unknown rather than absent, and for published aggregates the interval is a security knob.",
          desc_ko: "값을 언제까지 유효하다고 볼지 정하는 시간. 만료는 「없음」이 아니라 「모름」이고 공개 집계에서는 그 간격이 보안 손잡이입니다.",
          desc_ja: "値をいつまで有効と見るかを決める時間。期限切れは「無い」ではなく「分からない」で、公開集計ではその間隔が安全のつまみです。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["TTL", "Design"]
        },
        {
          title: "Timeout",
          url: "notes/timeout.html",
          title_ko: "Timeout", title_ja: "Timeout",
          desc: "A ceiling placed on waiting. Connect and read cut different intervals, a configured value is not a measured one, and a number pinned to the ceiling is not a latency.",
          desc_ko: "기다림에 걸어 두는 상한. Connect와 Read는 다른 구간을 자르고 설정값은 측정값이 아니며 상한에 걸린 숫자는 지연이 아닙니다.",
          desc_ja: "待つことに掛ける上限。Connect と Read は別の区間を切り、設定値は測定値ではなく、上限に貼り付いた数字は遅延ではありません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Timeout", "Performance"]
        },
        {
          title: "Grace Period",
          url: "notes/grace-period.html",
          title_ko: "Grace Period", title_ja: "Grace Period",
          desc: "How long a process gets after the termination signal before it is killed. Reclaim waits on it, and the side being reclaimed is the side that writes the value.",
          desc_ko: "종료 신호를 보낸 뒤 강제로 죽이기까지 기다려 주는 시간. 회수가 그 시간을 기다리는데 값을 적는 쪽은 회수당하는 쪽입니다.",
          desc_ja: "終了信号を送ったあと強制的に殺すまで待つ時間。回収がその時間を待ちますが、値を書くのは回収される側です。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Grace Period", "Design"]
        },
        {
          title: "Bin Lock",
          url: "notes/bin-lock.html",
          title_ko: "Bin Lock", title_ja: "Bin Lock",
          desc: "How ConcurrentHashMap locks just the bucket a key falls into. The mapping function of computeIfAbsent runs inside that lock, so an external call there keeps the bin locked for a whole round trip.",
          desc_ko: "ConcurrentHashMap이 키가 속한 Bucket 하나만 잠그는 방식. computeIfAbsent의 매핑 함수가 그 잠금 안에서 돌기 때문에 거기서 외부 호출을 하면 왕복 시간 내내 Bucket이 잠깁니다.",
          desc_ja: "ConcurrentHashMap がキーの属するバケット一つだけをロックする方式。computeIfAbsent のマッピング関数がその中で回るので、そこで外部呼び出しをすると往復のあいだずっとバケットがロックされます.",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Bin Lock", "Performance"]
        },
        {
          title: "Cache Stampede",
          url: "notes/cache-stampede.html",
          title_ko: "Cache Stampede", title_ja: "Cache Stampede",
          desc: "One key goes missing and everyone who needed it calls the origin at once. The companion defect is not caching “nothing”, which makes the cache useless in the most frequent case.",
          desc_ko: "키 하나가 비는 순간 그 키를 필요로 하던 여럿이 동시에 원본을 부르는 일. 짝이 되는 결함은 「없음」을 담지 않는 것이고 그러면 가장 흔한 경우에 Cache가 통째로 작동하지 않습니다.",
          desc_ja: "あるキーが空になった瞬間に、それを必要としていた複数が同時に原本を呼ぶ事象。対になる欠陥は「無い」を保存しないことで、最も頻繁な場合に Cache がまるごと効かなくなります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Cache Stampede", "Performance"]
        },
        {
          title: "Swap",
          url: "notes/swap.html",
          title_ko: "Swap", title_ja: "Swap",
          desc: "The place the kernel parks pages on disk when RAM runs short. A full swap is circumstance, not cause \u2014 the verdict is in the flow, si and so and major page faults.",
          desc_ko: "RAM이 모자랄 때 페이지를 디스크로 내려두는 자리. 꽉 찬 것은 정황일 뿐이고 판정은 오가는 양, 즉 si · so와 major page fault에 있습니다.",
          desc_ja: "RAM が足りないときにページをディスクへ退避させる場所。埋まっているのは状況にすぎず、判定は流量、つまり si · so と major page fault にあります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Swap", "Performance"]
        },
        {
          title: "Soft Delete",
          url: "notes/soft-delete.html",
          title_ko: "Soft Delete", title_ja: "Soft Delete",
          desc: "Flipping a deletion marker instead of removing the row. It disappears from reads and stays in the table, so the pile has to be archived and purged somewhere other than the main table.",
          desc_ko: "행을 없애지 않고 삭제 표시만 바꾸는 방식. 조회에서는 사라지고 Table에는 남으므로 쌓인 것은 본 Table이 아닌 다른 자리에서 Archive 하고 Purge 해야 합니다.",
          desc_ja: "行を消さずに削除マークだけ変える方式。読み取りからは消えテーブルには残るので、積もったものは本テーブルではない場所で Archive し Purge する必要があります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Soft Delete", "Database"]
        },
        {
          title: "Fencing",
          url: "notes/fencing.html",
          title_ko: "Fencing", title_ja: "Fencing",
          desc: "Making sure the original is off before recovery starts. Not answering is not the same as being dead, and if the original cannot be turned off nothing may be started.",
          desc_ko: "복구를 시작하기 전에 원본을 확실히 끄는 일. 응답이 없다는 것은 죽었다는 뜻이 아니고 끌 수 없으면 띄우면 안 됩니다.",
          desc_ja: "復旧を始める前に元を確実に切ること。応答が無いことは死んだという意味ではなく、切れなければ立ててはいけません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Fencing", "Reliability"]
        },
        {
          title: "Apdex",
          url: "notes/apdex.html",
          title_ko: "Apdex", title_ja: "Apdex",
          desc: "Response times turned into one score between 0 and 1, using a threshold T. Without its T an Apdex cannot be placed next to one from another report.",
          desc_ko: "응답 시간을 기준 시간 T로 나눠 0에서 1 사이 점수 하나로 바꾼 값. T를 안 적은 Apdex는 다른 보고서의 Apdex와 견줄 수 없습니다.",
          desc_ja: "応答時間を基準時間 T で分け、0 から 1 の点数一つに変えた値。T を書いていない Apdex はほかのレポートと並べられません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Apdex", "Performance"]
        },
        {
          title: "SSE",
          url: "notes/sse.html",
          title_ko: "SSE", title_ja: "SSE",
          desc: "One connection held open while the server pushes values into it. Opening the connection is not the same as the first value arriving, and one slow consumer can block the rest.",
          desc_ko: "연결을 한 번 맺어 두고 서버가 값을 밀어 넣는 방식. 연결이 열린 시각과 첫 값이 온 시각은 다르고 느린 소비자 하나가 나머지를 막을 수 있습니다.",
          desc_ja: "接続を一度張っておきサーバーが値を押し込む方式。接続が開いたことと最初の値が来たことは違い、遅い消費者一つが残りを塞ぐことがあります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["SSE", "Performance"]
        },
        {
          title: "Harness",
          url: "notes/load-test-harness.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A set of tools bundled so load can be generated and the result measured the same way, repeatedly.",
          desc_ko: "부하를 만들어 걸고 결과를 같은 방식으로 반복 측정할 수 있게 묶어 둔 도구 모음.",
          desc_ja: "負荷をかけて結果を同じやり方で繰り返し測れるようにまとめた道具一式。",
          tags: ["Harness", "Performance"]
        },
        {
          title: "Percentile",
          url: "notes/percentile.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "p50 · p95 · p99. Line the response times up and take the value at one position. p95 means 5% were slower.",
          desc_ko: "p50 · p95 · p99. 응답시간을 줄 세웠을 때 특정 위치의 값. p95는 5%가 그보다 느렸다는 뜻.",
          desc_ja: "p50 · p95 · p99。応答時間を並べたときの特定の位置の値。p95 は 5% がそれより遅かったという意味。",
          tags: ["Percentile", "Performance"]
        },
        {
          title: "Connection Pooler",
          url: "notes/connection-pooler.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A middle server that folds thousands of app connections into dozens of database connections. RDS Proxy, PgBouncer.",
          desc_ko: "앱 Connection 수천 개를 DB Connection 수십 개로 묶어 주는 중간 서버. RDS Proxy·PgBouncer 등.",
          desc_ja: "アプリの Connection 数千本を DB の Connection 数十本にまとめる中間サーバ。RDS Proxy・PgBouncer など。",
          tags: ["Connection Pooler", "Database"]
        },
        {
          title: "Transaction Pooling",
          url: "notes/transaction-pooling.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The mode in which a connection pooler lends out a connection per transaction and takes it back.",
          desc_ko: "Connection Pooler가 Transaction 단위로 Connection을 빌려주고 돌려받는 방식.",
          desc_ja: "Connection Pooler が Transaction 単位で Connection を貸し出して返してもらう方式。",
          tags: ["Transaction Pooling", "Database"]
        },
        {
          title: "Connection Pool",
          url: "notes/connection-pool.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The list of database connections an app holds in order to reuse them. HikariCP by default in Spring Boot.",
          desc_ko: "앱이 DB Connection을 재사용하려고 들고 있는 목록. Spring Boot 기본은 HikariCP.",
          desc_ja: "アプリが DB Connection を再利用するために持っている一覧。Spring Boot の既定は HikariCP。",
          tags: ["Connection Pool", "Database"]
        },
        {
          title: "Mutation Testing",
          url: "notes/mutation-testing.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Break the code on purpose and see whether a test goes red.",
          desc_ko: "코드를 일부러 망가뜨린 뒤 테스트가 빨간불이 되는지 보는 방법.",
          desc_ja: "コードをわざと壊して、テストが赤くなるかを見る方法。",
          tags: ["Mutation Testing", "Verification"]
        },
        {
          title: "Fail-closed",
          url: "notes/fail-closed.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A design that falls towards blocking when it breaks. The opposite is Fail-open.",
          desc_ko: "고장 났을 때 막는 쪽으로 넘어지는 설계. 반대는 Fail-open.",
          desc_ja: "壊れたときに止める側へ倒れる設計。反対は Fail-open。",
          tags: ["Fail-closed", "Design"]
        },
        {
          title: "Warm-up",
          url: "notes/warmup.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The stretch at the front of a measurement that gets thrown away. It is not steady state.",
          desc_ko: "측정 앞부분을 버리는 구간. 그 구간은 정상 상태가 아닙니다.",
          desc_ja: "測定の先頭を捨てる区間。そこは定常状態ではない。",
          tags: ["Warm-up", "Performance"]
        },
        {
          title: "Arm",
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
    return '<span class="card-chips"><span class="card-source ' + esc(it.source) + '">' + esc(trLabel(it.sourceLabel)) + "</span>" +
      (it.project ? '<span class="card-source project notranslate">' + esc(it.project) + "</span>" : "") + "</span>";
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
      '<article class="news-card">' +
      '<span class="date notranslate">' + esc(dateLabel(it)) + "</span>" +
      "<p>" + esc(f(it, "text")) + "</p></article>"
    );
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
    var stacks = (it.stacks || []).map(function (s) {
      return '<span class="stack ' + esc(s[1]) + '">' + esc(s[0]) + "</span>";
    }).join("");
    /* The whole card is the link to the detail page, not a "Details" button beside the title. A card that
       looks clickable and is not is a worse affordance than no affordance, and a reader who wants the detail
       page is aiming at the title anyway. The anchor stays on the title and stretches over the card with a
       pseudo-element, because nesting the GitHub link inside an anchor would be invalid; the actions row is
       raised above it so that link still receives its own clicks. */
    var title = esc(f(it, "title"));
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
      '<div class="label notranslate">' + esc(trLabel(f(it, "label"))) + "</div>" +
      '<h3 class="card-title notranslate">' + title + "</h3>" +
      '<p class="authors notranslate">' + esc(trLabel(f(it, "authors"))) + "</p>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it)) + "</span>" +
      '</div><div class="project-actions notranslate">' + repo + "</div></div>" +
      '<div class="detail-block"><p>' + esc(f(it, "desc")) + "</p>" +
      '<div class="stack-list notranslate">' + stacks + "</div></div>" +
      "</div></article></div>"
    );
  }

  var CARDS = { mini: cardMini, article: cardArticle, news: cardNews, project: cardProject };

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
      var suffix = ({ ko: ".ko", ja: ".ja" })[lang] || "";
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
            ? BASE + "notes/" + x[0] + suffix + ".html"
            : BASE + "notes/" + sl + suffix + ".html#" + x[0];
          var cur = isPage && slug === x[0];
          var no = ("0" + (i + 1)).slice(-2);
          return '<li><a href="' + esc(href) + '"' + (cur ? ' aria-current="page" class="is-here"' : "") +
                 '><span class="sec-no">' + no + "</span>" + esc(x[1]) + "</a></li>";
        }).join("");
        if (!pages) {
          return '<li class="term-leaf"><a href="' + esc(BASE + "notes/" + sl + suffix + ".html") +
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

    /* 제목만 넣으면 무슨 글인지 안 읽힌다(사용자 지시, 2026-09-12).
       카드 요약의 **첫 문장**을 제목 밑에 회색 한 줄로 붙인다. 요약 전체는 너무 길다. */
    function firstSentence(t) {
      if (!t) return "";
      /* ⚠️ `[.。]` 만 보면 **소수점에서 끊긴다** — 「6.8s」가 「6.」이 됐다.
         마침표 뒤가 숫자면 문장 끝이 아니다. */
      var m = /^[\s\S]*?(?:다\.|요\.|니다\.|。|\.(?!\d))/.exec(t);
      var out = (m ? m[0] : t).trim();
      return out.length > 90 ? out.slice(0, 88).replace(/\s+\S*$/, "") + "…" : out;
    }
    if (siblings.length) {
      html += '<div class="aside-group aside-more"><p class="aside-label">' + esc(L.more) +
        '</p><ul>' + siblings.map(function (it) {
          var sub = firstSentence(f(it, "desc"));
          return '<li><a class="notranslate" href="' + BASE + esc(it.url) + '">' +
            '<span class="aside-more-title">' + esc(f(it, "title")) + "</span>" +
            (sub ? '<span class="aside-more-sub">' + esc(sub) + "</span>" : "") +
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
