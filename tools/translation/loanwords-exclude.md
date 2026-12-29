# Words deliberately NOT converted (2026-12-29 loanword pass)

Counts are from ko_tokens.tsv (tokens with count >= 2) and ja_katakana.tsv.

## Conditions the replacement script must meet (otherwise the glossary breaks text)

- **ko: match only at a left word boundary** (start of a Hangul run, i.e. not preceded by a Hangul syllable).
  Without this, 런 hits 그런데/이런/그런 (121), 칩 hits 거칩니다/겹칩니다/놓칩니다 (26), 키 hits 가리키는/지키는/시키는 (40+), 코드 hits 의사코드, 데이터 hits 실데이터.
- **ko guards at word start:** 노트북 (do not apply 노트), 키우/키워/키운/키웠 (do not apply 키), 칩니다 (native 치다, do not apply 칩), 팀원 (see hybrids below).
- **ja: match whole katakana runs** (the frequency list was built from whole runs, and every compound has its own row).
  Partial matching would turn ノートパソコン into Noteパソコン and split compounds without spaces.
- **ja guard:** ノートPC (1 occurrence) — the run is ノート, but it means laptop. Leave it.
- **Text nodes and human-readable attributes only.** Do not touch `id`/`href` values: ko has `id="배치"`, `href="#배치"` (notes/llm-serving-basics) and `id="핀"`, `href="#핀"`. Converting them breaks in-page anchors and TOC links. `content=` of description/og:title/twitter:title should be converted so titles stay in step.

## Ambiguous: both meanings occur

| word | meanings found | decision |
|---|---|---|
| 배치 (ko) | placement (Pod를 Node에 배치, 배치 확정; most uses, notes/taint-toleration, kubernetes-scheduling, gang-scheduling, gpu-in-kubernetes, recovery-host-must-have-the-device ...) and batch | excluded; batch meaning appears in ko/writing/a-schedule-that-failed-in-silence.html (배치 로그, 배치는 생성을 호출), ko/writing/the-history-tab-that-had-a-hole.html (배치 Unit Test, 배치 로직), ko/writing/instance-ha-4-no-fencing-no-recovery.html (복구 배치), ko/writing/three-documents-on-a-false-premise.html (배치 Job 정보, 7월 배치 패치), ko/writing/it-deleted-the-tenant.html (배치 예산 = batch budget), ko/notes/llm-serving-basics.html (section anchor #배치, batching). Convert those by hand to Batch. ja バッチ is batch only and is in the glossary |
| 셀 (ko, 15) | native verb 세다 (셀 수 있는 자원, 성공으로 셀 것인가) and table cell (결과 셀, 셀마다) | excluded; cell uses in it-deleted-the-tenant, bugs-that-return-exit-code-zero and others need a hand pass. ja セル is cell only and is converted |
| 풀 (ko) | native 풀다 (풀면, 풀렸습니다) and pool (이 풀은 사본을 세 벌, 풀 이름) | excluded, pool uses are 2-3 |
| 커서 (ko) | native 커서 (크다 + 어서) vs cursor | excluded |
| 클 (ko) | native 크다 (클 수록) | excluded |
| パス (ja, 23) | path (共有パス, NumPy パス, モジュールのパス) and pass (条件を満たす最初のパス, 32パスごと in ja/open-source/sglang-lpm-gate-vectorize.html) | excluded; hand pass. Compounds コードパス (Code Path), フォワードパス (Forward Pass), スケジューリングパス (Scheduling Pass) are in the glossary with the checked meaning |
| ミス (ja, 12) | cache miss (ヒットかミスか) and mistake (分類ミス) | excluded. ko 미스 is cache miss only and is converted |
| ポイント (ja, 23) | percentage point (2%ポイント差, 1.3～2.2 ポイント) and restore point (復元ポイント) | excluded; "2% Point" would read wrong |

## Unit words and numbers

- ドル (28), セント (6), パーセント (3), パーセントポイント (3), ミリ (19, ミリ秒), ナノ (6, ナノ秒), ゼロ (12) in ja.
- 달러 (19), 센트 (4), 퍼센트 (2), 밀리초, 나노초 in ko.
- Reason: units and numerals, not terms. "30 Dollar" or "Milli秒" would read wrong.

## Colors and figure descriptions

- ピンク (72), オレンジ (1) in ja: they name figure colors in alt text and captions. ko uses native 분홍, so there is nothing to match.

## Not English loanwords or fully naturalized words

- バツ (×印, native ばつ), マス (grid square, native 升): not loanwords.
- ノートパソコン (2): wasei-eigo for laptop. 노트북 (4) in ko is the same case. Latin Notebook would mean something else.
- ベクトル (3, from German Vektor; standard Japanese math term), テーマ (2, from German Thema; means topic here), メモ (3), アルファベット (1), マイナス (1): naturalized. Latin would read as a style break, not a technical term.
- オン (1), オフ (2): switch words. "Onにする" is possible, but too few cases to be worth the risk.
- ベース standalone (83): almost always the suffix "OpenStackベース" (= OpenStack-based). "OpenStack Base" would change the meaning. Compounds ベースモデル, ベースイメージ, ベースコミット, ベースライン are converted. ko 베이스 (베이스 이미지) is converted.

## Hybrid native + loan compounds written as one word (ko)

The left-boundary rule leaves these as they are. They need the owner's call: write them with a space (실 Data), or leave them.

- 실데이터 (20), 구버전 (7), 의사코드 (5), 막대그래프 (4), 가상서버 (2), 파일공유 (2), 검증셋 (2), 재로그인 (4), 외래키 (2), 팀원 (9+).
- 릴리스본 (6) is the other way round (loan + suffix 본). It becomes Release본, which is the same pattern as Data를.

## Other ko words left out

- 컷 (5, 날짜 컷 = date cutoff): Cut would lose the meaning, and Cutoff would be a translation.
- 핀 (3): appears only as a section anchor id.
- 이주 (19), 잡 (53), 셋 (86), 존 (존재): native words that only look like loanword fragments.

## Grammar notes on converted words (not excluded, but check)

- ko particles follow the Korean reading, which does not change for most rows (데이터를 -> Data를).
  Exceptions where the Latin word is read differently: 부팅 -> Boot (부트, no 받침; current tokens are only 부팅, 부팅한, 부팅할, so no particle changes), 인프라 -> Infrastructure and 프론트 -> Frontend (both still end in a vowel). check-korean.py JOSA rules cover only its own list.
- ja na-adjectives become Latin + な: アクティブな -> Activeな, ハードな -> Hardな. 非アクティブ -> 非Active.
- ja suru-verbs become Latin + する: スキップする -> Skipする, コピーする -> Copyする.
