# lkhun9311.github.io — 기술 블로그 작업 가이드

이광훈(Kwanghun Lee)의 개인 기술 블로그(GitHub Pages). 제목·문구를 다듬는 작업이 반복되므로, 아래 **제목/문체 규칙과 참고 블로그**를 기준으로 삼는다. (새 세션에서도 이 파일을 먼저 읽고 적용할 것 — 참고 블로그를 다시 물어보지 말 것.)

## 다국어 파일 구조 (한 글 = 최대 3파일)
- `writing/<slug>.ko.html`(한국어) · `writing/<slug>.html`(영어) · `writing/<slug>.ja.html`(일본어). 일부 글은 en/ko만 있고 ja 없음.
- **목록/홈 카드**는 `assets/content.js` 매니페스트가 구동한다. 글마다 `title`(en)·`title_ko`·`title_ja` + `desc`·`desc_ko`·`desc_ja`. **제목을 바꾸면 여기도 반드시 갱신**(안 하면 목록에 옛 제목이 남음).
- 한 글의 제목이 등장하는 곳: 각 언어 파일의 `<title>` / `og:title` / `twitter:title` / `<h1>`, + `content.js`, + **다른 글·notes에서 그 글을 인용한 교차링크 텍스트**. 제목 변경 시 전부 정합시킬 것.
- `notes/`는 용어 사전, `projects/`는 프로젝트 페이지. "Where it is used" / "Related writing" 목록이 글 제목을 전체 인용한다(교차링크 대상).

## Open Source 섹션 (사용자 결정 2026-12-08)
- 상단 메뉴 About 다음에 **Open Source**가 있다. 홈 섹션 `#open-source`, 목록 페이지 `open-source/index.html`(ko/ja는 `build-lang-pages.py`가 만든다).
- 목록은 `assets/content.js`의 `opensource`(다른 사람이 관리하는 프로젝트에 **병합된** 본인 PR만, `gh pr view`로 확인한 값). 열린 PR, 리뷰, 이슈는 올리지 않는다.
- **OSS 사례 글은 Writing에 올리지 않는다.** `open-source/<slug>.html`에 두고 `content.js`의 `"open-source"` 목록에 넣는다. 옛 주소 `writing/oss-*.html`은 `moved-to` 이동 안내 페이지이고, 검사기는 `tools/sitefiles.py`로 새 페이지를 읽는다.

## 글 페이지 기본 스타일 (사용자 결정 2026-12-09, 기준 글 `writing/slow-screens-1-volume-list.ko.html`)
- Writing 글을 정리할 때 이 Volume 글의 형식을 기본으로 맞춘다.
- **요약 패널:** 독자가 들어와 빠르게 훑는 용도다. 항목은 **대상, 현상, 원인 분석, 해결 방안, 결과** 5개뿐이다(사용자 지시 2026-12-09, 「요약에 너무 많이 작성하고 있다」). 측정 조건과 한계는 본문 패널에 둔다. 원인 분석에서 측정으로 확인하지 않은 원인은 「추정」으로 끝내 가설임을 적는다. 중간 단계 수치(예: DTO 조립 뒤 6.9s)는 요약에 넣지 않는다. 바탕은 파랑, 아이콘은 원 안의 큰 별이다. 내용은 문장이 아니라 **명사형 항목**으로 쓴다(예: `Cache를 둔 채 병렬 호출: P99 42.6s → 79.0s 증가`). 패널 안에서도 핵심 수치는 형광펜으로 칠한다. 한 항목에 쉼표가 여럿 들어갈 만큼 내용이 많으면 쉼표로 잇지 말고 「분석」 줄처럼 글머리 목록(`<ul><li>`)으로 한 줄에 하나씩 쓴다(사용자 지시 2026-12-09). 「항목: 값」처럼 콜론으로 잇지 말고, 항목 아래에 한 단계 들여 쓴 하위 목록으로 값을 한 줄씩 쓴다. 하위 목록 기호는 Confluence처럼 첫 단계 점, 둘째 단계 빈 원, 셋째 단계 네모다(사용자 지시 2026-12-09). 괄호로 덧붙인 설명(예: `Caffeine 교체(옛 값 먼저 반환, 갱신은 뒤에서)`)도 하위 목록으로 풀어 쓴다. 이 규칙은 요약 패널뿐 아니라 본문의 모든 패널과 목록에 적용한다. 문장으로 쓴 본문 단락은 대상이 아니다. 패널의 항목 이름(dt) 아래 값은 하나뿐이어도 구분 점을 붙인 목록으로 쓴다(사용자 지시 2026-12-09, 「전부 구분 점 포함」). 하위 항목도 명사형으로 끝내고 뜻을 풀어 쓴다(예: `갱신은 뒤에서` → `새 값 조회는 응답을 막지 않고 뒤에서 갱신`). 수치 변화(`A → B`) 뒤에는 반댓말 짝을 맞춘 명사를 붙여(문맥에 따라 고른다: 수치 하나의 방향을 말할 때는 「감소/증가」, 시간도 「단축」이 아니라 「감소」로 쓴다. 수치가 아니라 성능, 응답성처럼 좋고 나쁨 자체를 말할 때는 「향상/저하」. 「오류율 0% 향상」처럼 방향과 평가가 엇갈리는 조합은 쓰지 않는다) 좋아졌는지 나빠졌는지 글자로도 말한다. 소제목은 콜론(`Cache만 추가: Timeout 해소`)을 그대로 쓴다(사용자 결정 2026-12-09).
- **형광펜:** 좋아짐 `em-hot hl-good`, 나빠짐 `em-hot hl-bad`(글자 #cc0022, 바탕 #fed9d2 유지), 원인 `em-hot hl-key`, 관찰은 `em-hot`만. 색만으로 뜻을 전하지 않도록 문장에도 줄었다, 늘었다, 가설이다를 적는다.
- **뜻별 패널 글자:** 아이콘, 패널 제목, 항목 이름은 강조색, 본문은 강조색과 #3a3340을 반씩 섞은 색(`--hl-*-body`).
- **표의 강조값:** 「변화」 행처럼 짚는 값은 검정 대신 진한 분홍 #c2185b(`.dn`, `.pt`)로 쓴다. 나빠진 값은 빨강 #cc0022(`.up`)이고, 뜻은 화살표와 「짧아짐/길어짐」 글자로도 적는다(사용자 지시 2026-12-09).
- **본문 안 코드 이름:** `refreshAfterWrite` 같은 인라인 코드는 Notion 모양으로 쓴다. 테두리 없이 회색 바탕 rgba(135,131,120,0.15)에 빨간 글자 #eb5757이고, 글자는 얇은 외곽선(0.35px)으로 조금만 두껍게 한다(600은 너무 두꺼움). 빨강이 「나빠짐」 형광펜과 같은 계열이라는 점을 비교한 뒤에 사용자가 Notion 모양을 골랐다(사용자 결정 2026-12-09).
- **오른쪽 레일:** 목차 아래에 태그, 그 아래에 관련 글. 태그는 레일에만 둔다. 목차 현재 항목은 글자 색으로만 표시하고 상자는 마우스를 올렸을 때만 보인다.
- **조사 순서:** 버린 가설이 있으면 시간 순서로 적는다(사실 확인 후에만 「처음에는 ~라고 봤다」).

## 쉼표와 가운데 점 (사용자 지시 2026-12-11, 한국어 일본어 영어 공통)
- 쉼표(일본어 `、` 포함)는 낱말이나 명사구를 나열할 때만 쓴다. 연결어미 뒤, 문장 첫 부사 뒤, 절 사이의 쉼표는 지우고, 지우기만 해서 어색하면 문장을 나누거나 어순을 바꿔 다르게 쓴다.
- 가운데 점(`·`, `・`)은 쓰지 않는다. 나열은 쉼표로, 둘의 짝은 「A와 B」로 쓴다.
- 코드, 그대로 인용한 원문, 수의 자릿점은 대상이 아니다. 전문은 `storage/blog/WRITING-KO.md` 4-1절, 검사는 `tools/check-punct.py`.

## 그래프 색 (사용자 결정 2026-12-09, 바꿀 수 있음)
- 데이터 그래프는 아래 10색을 **번호 순서대로** 쓴다. 계열이 n개면 1번부터 n번까지. 색은 `assets/styles.css` 의 `--chart-1` ~ `--chart-10` 에도 있다(인라인 SVG 는 같은 hex 를 쓴다).

| 번호 | 색 | hex |
|---|---|---|
| 1 | 연분홍 | #ef99ad |
| 2 | 바이올렛 | #7266bc |
| 3 | 크림 | #efdcae |
| 4 | 와인 | #8d364b |
| 5 | 분홍 | #d42d76 |
| 6 | 연보라 | #c79be0 |
| 7 | 로즈 | #bf6583 |
| 8 | 보라 | #9932b9 |
| 9 | 복숭아 | #f19d88 |
| 10 | 모브 | #bd78a6 |

- 5번 분홍, 6번 연보라, 8번 보라는 블로그 Logo의 색이다(사용자 결정 2026-12-09, 라벤더, 체리, 플럼을 대신함). 로즈와 모브는 서로 거의 같은 색이라 이웃 번호에 두지 않는다.

- **색 수별:** 1개는 1번(범례 없이 제목으로 말함), 2개는 1·2번, 3개는 1~3번, 4개는 1~4번. 5개 이상이면 범례와 막대 끝 수치를 꼭 두고, 그래프를 나눌 수 있는지 먼저 본다. 11개 이상이면 앞 9개만 색을 주고 나머지는 「기타」(팔레트 밖 회색) 하나로 묶는다.
- **구분 범위:** 1~4번은 어떤 둘이든 색각 이상에서도 구분된다. 5~10번은 바로 앞뒤 번호끼리만 구분된다(검증에서 떨어지는 번호 짝: 1-6, 1-9, 1-10, 2-8, 2-10, 5-7, 5-10, 6-9, 6-10, 7-10. 이웃 번호 중 가장 비슷한 짝은 9 복숭아와 10 모브로 정상 시력 ΔE 15.0, 기준을 겨우 넘는다). 그래프 색 검증 스크립트로 확인했다. 3번 크림은 일부러 밝게 둔 예외라 검증에서 밝기·채도 미달로 나오고 흰 그래프 바탕 대비가 1.33:1이다. 3개 이상 그래프에는 막대 끝 수치를 적는다.
- **같은 대상은 같은 색:** 한 글 안에서 같은 계열은 모든 그래프에서 같은 색이다. 어떤 그래프에서 계열이 빠져도 나머지를 당겨 칠하지 않는다.
- **전후 비교:** 바꾸기 전 1번 연분홍, 바꾼 뒤 2번 바이올렛. 하나만 짚을 때는 그 계열만 바이올렛, 나머지는 연분홍.
- **좋아짐·나빠짐은 색으로 말하지 않는다.** 형광펜과 문장으로만 말한다.
- **빗금(예: Timeout에서 끊긴 값)** 은 그 계열 색의 선을 같은 색의 옅은 바탕(`--chart-1-tint` #fde9ec, `--chart-2-tint` #deddf2) 위에 긋는다. SVG `<pattern>` id 는 그래프마다 달라야 한다(같은 id 면 페이지의 첫 정의를 따라간다).
- **분포 표기는 Volume 글의 그래프와 같게 한다(사용자 지시 2027-01-02):** Min → Max는 양 끝에 눈금이 있는 바이올렛 선, Median → P95는 바탕 #deddf2에 바이올렛 테두리 상자, P90은 원 #f19d88, P99는 삼각형 #9932b9, 평균은 마름모 #d42d76. 상자 없이 중앙값만 표시할 때는 와인 #8d364b 세로 막대. 행마다 색을 바꾸지 않고 범례를 그래프 위에 둔다. notes의 개념 그림도 같다.
- **그래프 틀은 데이터 색과 따로 둔다:** 축 글씨 #7d5fa3, 눈금선 #ece3f7, 기준 점선 #a58fe0, 축선 #6b4a94. 개념도(상자·화살표 그림)는 이 팔레트 대상이 아니다.
- 적용: Volume 글(`writing/slow-screens-1-volume-list.ko.html`)의 데이터 그래프 8개. 다른 글은 정리할 때 함께 바꾼다.

## 제목 규칙 (확정 기준)
1. **부제 없음.** 예전 `<h1>제목<br><span class="h1-sub">부제</span></h1>` 형태는 부제를 제거하고 한 줄로 완결.
   - **전환 유예:** 규약 전환 전에 쓰인 92파일은 부제를 아직 들고 있다. 일괄 재작성하지 않고 글을 손볼 때 함께 전환한다. 유예 대상은 `tools/check-title.py` 의 `SUBTITLE_GRANDFATHERED` 가 **파일별로** 들고 있고, 전환하면서 그 목록에서도 지운다(지우지 않으면 검사기가 낡은 항목을 실패로 알린다).
   - **새 글·새 번역본·전환을 마친 파일에 부제를 두거나 되살리면 실패다.** 총건수만 비교하면 한쪽을 고치며 다른 쪽을 새로 어기는 경우가 가려지므로 두 방향을 모두 본다.
2. **영어인 용어는 영문으로 표기.** 발음이 외래어이거나 원래 영어인 기술어는 한글 음차 금지: 노드→Node, 스위치→Switch, 프로세스→Process, 펜싱→Fencing, 호스트→Host, 스케줄러→Scheduler, 벤치→Benchmark, 캐시→Cache, 타임아웃→Timeout, 컨트롤러→Controller. 이미 영문인 것 유지(Quorum, evacuate, GPU Instance, HeartBeat, Probe, Compute, Keystone, Swap). **복구/신호/장애/전원/판정/자원/목록/조회/화면** 같은 한국어 일반어는 한글 유지(무리한 영어화 금지). **2026-12-29 확장(사용자 지시 「영문」):** 기술어뿐 아니라 데이터, 버전, 파일, 프로젝트, 스크롤 같은 일반 외래어도 ko와 ja 모두 영문으로 쓴다(ja는 가타카나 외래어). 한자어와 고유어는 그대로 둔다. 뜻이 둘인 배치(placement/batch), 셀, 풀, パス, ミス는 문맥을 보고 손으로 고친다. 용어집은 `tools/translation/loanwords-ko.tsv`, `loanwords-ja.tsv`, 치환은 `python3 tools/apply-loanwords.py [--write] <파일>`.
3. **문제 상황과 결론을 보인다(사용자 지시 2026-12-28).** 제목만 읽어도 무엇이 문제였고 어떻게 끝났는지 보이게 쓴다(예: 「SIEVE로 llm-d KV Index의 Read Lock 제거」, 「Kubelet이 멈추면 46초 뒤 격리되는 GPU Node」). 질문형은 드물게만 쓴다(「~일까?」가 너무 많다는 지시). 「~방법」 「~과정」 끝맺음, 「~ 수정」처럼 업무 티켓 같은 끝맺음, 「~이유」 끝맺음의 반복은 쓰지 않는다. 명사는 조사 없이 많아야 3개까지만 잇는다.
4. **콜론(:)은 제목 내부 '정답' 연결 전용.** 연작 회차 표기는 **마침표 + 아라비아 숫자**: `Instance HA 1.` ~ `8.` (동그라미 `①` 금지, 대시 금지).
5. **사실만.** 글에 없는 수치·주장 금지. 은유·과장 금지(과거 "빨간불/red-light", "착시", "계약" 같은 표현은 걷어냄). 결과·원인 프레이밍, "궁금증 훅 → 구체 정답" 구조 선호.
6. 한국어 문법 정확 + **한 번에 읽히는 전달력**. 수식어를 2~3겹 쌓아 서술어 없이 명사로 끝나는 애매한 조각(예: "…가 만든 …의 …") 금지.
7. **강조는 대괄호 `[]` (남용 금지, 저자 결정).** 볼드 대신 `[]`를 쓰되 **기본은 미사용**이다. 강조가 꼭 필요하고 문맥상 자연스러울 때만 핵심어 하나에 쓴다(예: `[Down]`). 어색하면 쓰지 않는다. 리터럴 라벨은 `[]`(예: [잔여 없음]). 쓸지 말지는 저자가 편별로 판단.
8. **질문 종결은 `~까/~ㄹ까/~일까`**를 쓰고 궁금증을 드러내도록 물음표(`?`)를 붙인다(예: "판정할까?", "하나뿐일까?"). 2026-12-27 사용자 지시로 「붙이지 않는다」를 바꿨다. 조사를 빼고 명사만 나열한 제목은 쓰지 않는다(사용자 지시 2026-12-27). "A가 아니라 B" 같은 상투적(AI투) 대비 구문은 피한다. 제목에 「」를 쓰지 않는다. 인용이 꼭 필요하면 `[]`를 쓴다(사용자 지시 2026-12-28, 「」가 AI처럼 보인다).

### 본문 검토 시(제목과 함께) 체크
- 음차 교정(벤치→Benchmark 등), 남은 은유 제거, 제목과 본문 용어 일관성.
- 리터럴 라벨은 제목 표기와 통일(예: 「잔여 없음」→ [잔여 없음]). "①편/앞 편/part six" 같은 연작·산문 인용은 유지.

## 참고 기술 블로그 (말투·문장 구성 기준 — 이미 확정된 목록)
- 국내: 토스 `toss.tech`(구어체·질문 후킹) · 네이버 D2 `d2.naver.com`(담백 회고, "~기/N편") · CLOVA `clova.ai/tech-blog`(시적 훅 + 콜론 기술 페이로드) · LINE/LY `engineering.linecorp.com/ko/blog`(화두:부제 균형) · 오늘의집 `bucketplace.com/culture/Tech`("#2. 소제목") · 당근(질문형 강함) · `velopers.kr`.
- 해외: AWS `aws.amazon.com/blogs`(How [Company] …) · NVIDIA `developer.nvidia.com/blog`(명령형 튜토리얼, 제품·버전) · OpenAI `developers.openai.com/blog`(How/gerund + 제품명) · Anthropic(How we…/effective) · Google Research(명명형 콜론) · Waymo/Tesla(개념 명사 + 콜론, "From X to Y").
- 공통 교훈: 완결 문장/질문형, 문장 케이스(영어), 고유명사 1개, 콜론 부제로 시리즈·범위, 순번은 "Part 1"/"N." 표기, 영어 기술어는 원어 표기.

## 새 글의 언어 순서 (사용자 결정 2026-12-22)
- ChatGPT(웹) 검토 → 영어로 작성 → 한국어 번역 → 일본어 번역. 영어판 `writing/<slug>.html`이 원문이다.
- 번역은 ChatGPT 웹에 요청하고 `tools/check-translation.py <slug>`로 대조한다. 순서, 요청문, 용어집은 `tools/translation/README.md`에 있다.
- 아래 배치 워크플로의 「ko 먼저」는 이 결정 이전에 쓴 글을 정리할 때의 순서다.

## 작업 워크플로 (배치 단위)
연작 또는 5편 단위로: **① 제목·형태(부제 제거)** → **② 본문 상세 검토(은유·음차·단어)** → **③ ko·en·ja 반영 + `content.js`(title_x·desc_x) + 교차링크 정합** → **④ codex 문법·전달력 검토** → **⑤ 커밋·푸시**. ("한국어만 우선"처럼 ko 먼저 갈 수 있음 — 그땐 en/ja는 다음 패스.)

### codex 검토 (제목/문장 QA 게이트)
비대화 실행: 프롬프트를 파일로 만들고
```bash
codex exec --skip-git-repo-check -c sandbox_mode=read-only - < prompt.md
```
codex에 사실 요약 + 후보안 + 위 규칙을 주고, 편별 최선안·형식·이유를 받는다. 파일 수정은 시키지 말 것(제목 문구만 검토).

### 커밋 메시지
`type: 한 줄 요약` 한 줄만 쓴다. 본문 없음.
**AI 표기 금지:** `Co-Authored-By: Claude`, `Claude-Session:`, `Generated with Claude Code` 등 AI 도구 표기를
커밋·PR·이슈·댓글·글 본문 어디에도 붙이지 않는다. 하네스 기본값보다 이 규칙이 우선한다(사용자 지시 2026-10-05).

**언어는 영어다.** 여기 원래 「한국어」라고 적혀 있었는데, 전역 규범(`~/.claude/CLAUDE.md`, 사용자 지시
2026-10-05)이 **「English only for commit messages … in every repository — including `storage` and the blog」**
로 이 저장소를 **명시적으로 포함**한다. 과거 이력이 한국어인 것은 그 규범 이전이라 그대로 둔다.
적용 대상은 **커밋 메시지·PR 제목과 본문·이슈·댓글**이고, 글 본문·제목·카피는 계속 한국어다.

## 진행 상태 (ko 2026-09-29): 45편 중 33 정리됨 / 12 남음
- **[신규 회사 업무 2편 0fa31ccc→c7da041d]** 로컬 자료(`/home/iaas/workspace/storage/innogrid/openstackit`)로 게시 적합성 필터링 후 작성(ko-only). **"이슈 0N." 병행 시리즈 신설**(개선/실행이력과 구분): (1) `통합 모니터링 이슈 01. UI Rendering 부분 실패: Cold Cache Regression`(slug cold-cache-hid-the-boxes) — 성능개선 05 공유Cache 후속·cold 반쪽상태·죽은 no-op·단일 소스, 교차링크 monitoring-one-shared-cache. (2) `Snapshot Scheduler 이슈 01. Quota가 부족하면 Snapshot 보관 개수 최신화 실패: Quota에 막혀 새 Snapshot을 만들 수 없어 선회전 불가`(slug self-heal-is-not-a-fixed-number) — 설계 판단·백로그, 교차링크 snapshot-scheduler-observability. ko-only 템플릿=snapshot-history-outlives-schedule.ko.html. **회사 업무 게시 적합성 판정 결과**: 게시=이 2편, 제외=DMZ 생체인증(보안기능)·트리아지(내부문서)·백로그(내부티켓), 중복=OPIT-2038(실행이력 01에 반영), efarm 40GiB→1.8GiB(#7)는 곡률실험이 개발 팜 회수로 미완이라 보류, three-documents(2,255 Commit 이관)는 storage 근거 없음. 남은 회사 업무 후보: OPIT-2133 IDOR 가드(신중).
판정 신호: ko 파일에 `h1-sub`(부제) 있으면 "미정리". `grep -L h1-sub writing/*.ko.html`로 확인 가능.
- **[Volume/Snapshot 조회 성능 개선 연작 f1de0b37, 01~04]** slow-screens-1-volume-list(01), parallelism-made-the-tail-worse(02), slow-screens-6-polling-pileup(03), slow-screens-8-load-test-harness(04)를 `Volume/Snapshot 조회 성능 개선 0N.` 접두어로 통일. 실제 코드 근거: 01=Caffeine LoadingCache single-flight+5초 stale-while-refresh(구 CacheManager 전역 synchronized stampede 대체), 02=병렬 조회 P99 악화 원인은 공유 Thread Pool 포화·CallerRunsPolicy(TaskExecutorConfiguration core5/max100/queue0), 03=생성 Modal Prefetch 몰림(Polling은 코드 미확인→제목서 제거), 04=자작 JMeter JMX 생성 Harness(`/home/iaas/Desktop/openstackit/26-07-07-kwater/server/jmeter/`). 04 본문에 "설계는 사람, 구현은 Claude 반복 대화" 절 추가. instance-list·role-lookup은 독립 유지(연작 아님).
- **정리됨 ko 29편**: [배치1 e315774d] bugs-that-return-exit-code-zero, every-rejection-opened-a-new-connection, it-deleted-the-tenant, slow-screens-6-polling-pileup, two-lines-that-asked-nothing / [배치2 d01d1d7d] slow-screens-1·2·3·4·7 / [Instance HA 0bc4ce0e, 01~08] the-hard-part-of-ha-was-not-recovery, instance-ha-2-what-each-signal-can-say, seven-of-eight-should-not-recover, instance-ha-4-no-fencing-no-recovery, instance-ha-5-quorum-does-not-cut-power, instance-ha-6-100-seconds-is-a-service-decision, recovery-host-must-have-the-device, what-recovery-leaves-behind / [monitoring 연작 ec1ee03e, "통합 모니터링 성능 개선 01~05"] monitoring-empty-is-not-zero, monitoring-one-shared-cache, monitoring-the-screen-i-said-not-to-fix, monitoring-three-races-in-one-cache, monitoring-two-gates-one-screen / [Snapshot Scheduler 실행 이력 연작 e29202c5, 개요+01~05] snapshot-scheduler-observability(개요), a-schedule-that-failed-in-silence(01), the-history-tab-that-had-a-hole(02), snapshot-history-result-model(03), snapshot-history-outlives-schedule(04), snapshot-root-volume-identity(05).
- **남음 ko 12편**: GPU 쿼터/가드 7(every-guarantee-ends-at-a-writable-field, four-fixes-that-were-not-there, gpu-quota-control-plane, the-ladder-that-could-not-be-climbed, twenty-three-runs-one-condition, refusal-paths-exercised-for-real, three-documents-on-a-false-premise) · standalone 5(gpu-node-readiness, the-40-gib-that-did-not-move, the-dependency-only-the-tests-installed, the-only-control-that-caught-something, validation-failed-is-not-invalid).
- **다음 우선순위(ko)**: ① GPU 쿼터 7 → ② standalone 5.
- **연작 접두어 규칙**: Instance HA는 `Instance HA 0N.`, 모니터링은 `통합 모니터링 성능 개선 0N.`, 스냅샷은 `Snapshot Scheduler 실행 이력 0N.`(개요글은 번호 없이 `Snapshot Scheduler 실행 이력: …`). 실제 코드 근거가 필요하면 `/home/iaas/Desktop/openstackit/develop-latest-1/openstackit-java/`(OpenStack 사설클라우드 Java 코드) 참조.
- **en·ja 미착수**: 정리된 편 모두 ko만 반영. en·ja(제목 `①→0N.` + 영문 규칙 + content.js title/title_ja + 교차링크)는 전체 별도 패스로 남음. (Snapshot 연작 중 a-schedule·the-history-tab만 en·ja 존재, 나머지 ko 전용)
